// Aladhan API - Prayer Times (FREE, no API key needed)
const ALADHAN_BASE = 'https://api.aladhan.com/v1';
const QURAN_BASE = 'https://api.alquran.cloud/v1';
const IP_LOCATION_URL = 'https://ipwho.is/';
const API_TIMEOUT_MS = 7000;
const LOCATION_TIMEOUT_MS = 15000;

// Aladhan method 20 = Kementerian Agama Republik Indonesia.
export const DEFAULT_PRAYER_METHOD = 20;

const QURAN_TRANSLATION_EDITIONS = {
  id: 'id.indonesian',
  en: 'en.sahih',
  ar: 'ar.muyassar',
};

export const DEFAULT_PRAYER_TIMES = {
  Fajr: '04:35',
  Dhuhr: '11:55',
  Asr: '15:15',
  Maghrib: '17:45',
  Isha: '19:00',
};

const fetchJsonWithTimeout = async (url, timeoutMs = API_TIMEOUT_MS) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(url, { signal: controller.signal });
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
};

const getGeolocationErrorMessage = (err) => {
  if (!err) return 'Location request failed';
  if (err.code === 1) return 'Location permission was denied';
  if (err.code === 2) return 'Location is unavailable on this device/network';
  if (err.code === 3) return 'Location request timed out';
  return err.message || 'Location request failed';
};

export const getPrayerTimes = async (latitude, longitude, method = DEFAULT_PRAYER_METHOD) => {
  try {
    const today = new Date();
    const dd = String(today.getDate()).padStart(2, '0');
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const yyyy = today.getFullYear();
    const data = await fetchJsonWithTimeout(
      `${ALADHAN_BASE}/timings/${dd}-${mm}-${yyyy}?latitude=${latitude}&longitude=${longitude}&method=${method}`
    );
    if (data.code === 200) {
      return data.data.timings;
    }
    return null;
  } catch (err) {
    console.error('Failed to fetch prayer times:', err);
    return null;
  }
};

const getBrowserLocation = (timeoutMs = LOCATION_TIMEOUT_MS) => {
  return new Promise((resolve, reject) => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      reject(new Error('Geolocation not supported'));
      return;
    }

    let settled = false;
    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      reject(new Error('Geolocation timed out'));
    }, timeoutMs);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        resolve({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
          source: 'browser',
        });
      },
      (err) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        reject(new Error(getGeolocationErrorMessage(err)));
      },
      { timeout: timeoutMs, maximumAge: 600000, enableHighAccuracy: false }
    );
  });
};

const getIpLocation = async (browserError) => {
  const data = await fetchJsonWithTimeout(IP_LOCATION_URL);
  const lat = Number(data.latitude);
  const lng = Number(data.longitude);

  if (data.success === false || !Number.isFinite(lat) || !Number.isFinite(lng)) {
    throw new Error(browserError?.message || 'Could not detect location');
  }

  return {
    lat,
    lng,
    city: data.city,
    region: data.region,
    country: data.country,
    source: 'ip',
    browserError: browserError?.message,
  };
};

export const getUserLocation = async (timeoutMs = LOCATION_TIMEOUT_MS) => {
  try {
    return await getBrowserLocation(timeoutMs);
  } catch (err) {
    console.warn('Browser geolocation failed, trying IP fallback:', err);
    return getIpLocation(err);
  }
};

const getTranslationEdition = (language = 'id') => (
  QURAN_TRANSLATION_EDITIONS[language] || QURAN_TRANSLATION_EDITIONS.id
);

// Al-Quran Cloud API (FREE, no API key needed)
export const getRandomAyah = async (language = 'id') => {
  try {
    const randomAyah = Math.floor(Math.random() * 6236) + 1;
    const translationEdition = getTranslationEdition(language);
    let data = await fetchJsonWithTimeout(
      `${QURAN_BASE}/ayah/${randomAyah}/editions/quran-uthmani,${translationEdition}`
    );

    if (data.code !== 200 && translationEdition !== QURAN_TRANSLATION_EDITIONS.en) {
      data = await fetchJsonWithTimeout(
        `${QURAN_BASE}/ayah/${randomAyah}/editions/quran-uthmani,${QURAN_TRANSLATION_EDITIONS.en}`
      );
    }

    if (data.code === 200) {
      return {
        arabic: data.data[0].text,
        translation: data.data[1].text,
        surah: data.data[0].surah.englishName,
        surahArabic: data.data[0].surah.name,
        numberInSurah: data.data[0].numberInSurah,
        juz: data.data[0].juz,
      };
    }
    return null;
  } catch (err) {
    console.error('Failed to fetch ayah:', err);
    return null;
  }
};

export const getSurahList = async () => {
  try {
    const data = await fetchJsonWithTimeout(`${QURAN_BASE}/surah`);
    if (data.code === 200) return data.data;
    return [];
  } catch {
    return [];
  }
};
