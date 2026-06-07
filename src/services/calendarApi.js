// calendarApi.js
// Handles Google Calendar API and Islamic Holidays

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';
const ALADHAN_BASE = 'https://api.aladhan.com/v1';
const API_TIMEOUT_MS = 7000;
const SCRIPT_TIMEOUT_MS = 8000;

export const isGoogleCalendarConfigured = () => !!GOOGLE_CLIENT_ID;

// Script loading promise
let gapiPromise = null;
let gisPromise = null;

const fetchJsonWithTimeout = async (url, options = {}, timeoutMs = API_TIMEOUT_MS) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, { ...options, signal: controller.signal });
    return await response.json();
  } finally {
    clearTimeout(timer);
  }
};

const getFallbackIslamicHoliday = () => ({
  currentHijri: {
    date: '-- Hijri',
    month: { en: 'Offline mode', number: null },
    day: '--',
  },
  nextEvent: { name: 'Awal Ramadan', month: 9, day: 1 },
  daysLeft: '--',
  isFallback: true,
});

const loadScript = (src, timeoutMs = SCRIPT_TIMEOUT_MS) => {
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    const timer = setTimeout(() => {
      script.remove();
      reject(new Error(`Script load timed out: ${src}`));
    }, timeoutMs);

    script.src = src;
    script.onload = () => {
      clearTimeout(timer);
      resolve();
    };
    script.onerror = () => {
      clearTimeout(timer);
      reject(new Error(`Script failed to load: ${src}`));
    };
    document.body.appendChild(script);
  });
};

export const initGoogleCalendar = async () => {
  if (!isGoogleCalendarConfigured()) return null;

  if (!gapiPromise) {
    gapiPromise = loadScript('https://apis.google.com/js/api.js').then(() => {
      return new Promise((resolve, reject) => {
        window.gapi.load('client', () => {
          const timer = setTimeout(() => reject(new Error('Google API init timed out')), SCRIPT_TIMEOUT_MS);

          window.gapi.client.init({
            discoveryDocs: ['https://www.googleapis.com/discovery/v1/apis/calendar/v3/rest'],
          }).then(() => {
            clearTimeout(timer);
            resolve();
          }).catch((err) => {
            clearTimeout(timer);
            reject(err);
          });
        });
      });
    });
  }

  if (!gisPromise) {
    gisPromise = loadScript('https://accounts.google.com/gsi/client');
  }

  await Promise.all([gapiPromise, gisPromise]);
  return true;
};

export const fetchTodayCalendarEvents = async (token) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const data = await fetchJsonWithTimeout(
      `https://www.googleapis.com/calendar/v3/calendars/primary/events?timeMin=${today.toISOString()}&timeMax=${tomorrow.toISOString()}&singleEvents=true&orderBy=startTime`,
      {
        headers: { Authorization: `Bearer ${token}` }
      }
    );
    return data.items || [];
  } catch (err) {
    console.error('Failed to fetch calendar events:', err);
    return [];
  }
};

export const getAuthToken = () => {
  return new Promise((resolve, reject) => {
    let timer;
    try {
      timer = setTimeout(() => reject(new Error('Google Calendar auth timed out')), 15000);
      const client = window.google.accounts.oauth2.initTokenClient({
        client_id: GOOGLE_CLIENT_ID,
        scope: 'https://www.googleapis.com/auth/calendar.readonly',
        callback: (response) => {
          clearTimeout(timer);
          if (response.error !== undefined) {
            reject(response);
            return;
          }
          resolve(response.access_token);
        },
      });
      client.requestAccessToken();
    } catch (err) {
      if (timer) clearTimeout(timer);
      reject(err);
    }
  });
};

// --- Islamic Events (Ramadan Countdown & Next Holiday) ---

export const getNextIslamicHoliday = async () => {
  try {
    const year = new Date().getFullYear();
    const data = await fetchJsonWithTimeout(`${ALADHAN_BASE}/gToH?date=${new Date().getDate()}-${new Date().getMonth() + 1}-${year}`);
    
    if (data.code === 200) {
      const hijriMonth = data.data.hijri.month.number;
      const hijriDay = parseInt(data.data.hijri.day);
      
      let nextEvent = null;
      const events = [
        { name: 'Awal Ramadan', month: 9, day: 1 },
        { name: 'Idul Fitri', month: 10, day: 1 },
        { name: 'Idul Adha', month: 12, day: 10 },
        { name: 'Tahun Baru Hijriah', month: 1, day: 1 },
      ];

      for (let e of events) {
        if (hijriMonth < e.month || (hijriMonth === e.month && hijriDay < e.day)) {
          nextEvent = e;
          break;
        }
      }
      
      let yearOffset = 0;
      if (!nextEvent) {
        nextEvent = events[0];
        yearOffset = 1;
      }
      
      // Calculate rough estimate of days
      let monthsLeft = (nextEvent.month + (yearOffset * 12)) - hijriMonth;
      let daysLeft = 0;
      if (monthsLeft === 0) {
        daysLeft = nextEvent.day - hijriDay;
      } else {
        // Roughly 29.5 days per hijri month
        daysLeft = Math.round(((monthsLeft - 1) * 29.5) + (30 - hijriDay) + nextEvent.day);
      }
      
      return {
        currentHijri: data.data.hijri,
        nextEvent,
        daysLeft
      };
    }
  } catch (err) {
    console.error('Failed to fetch Islamic date', err);
  }
  return getFallbackIslamicHoliday();
};
