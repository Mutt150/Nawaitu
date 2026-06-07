// Open-Meteo Weather API (free, no API key needed)
const OPEN_METEO_BASE = 'https://api.open-meteo.com/v1/forecast';
const API_TIMEOUT_MS = 7000;

const WEATHER_CODES = {
  0: 'cerah',
  1: 'sebagian cerah',
  2: 'berawan sebagian',
  3: 'berawan',
  45: 'berkabut',
  48: 'kabut beku',
  51: 'gerimis ringan',
  53: 'gerimis sedang',
  55: 'gerimis lebat',
  56: 'gerimis beku ringan',
  57: 'gerimis beku lebat',
  61: 'hujan ringan',
  63: 'hujan sedang',
  65: 'hujan lebat',
  66: 'hujan beku ringan',
  67: 'hujan beku lebat',
  71: 'salju ringan',
  73: 'salju sedang',
  75: 'salju lebat',
  77: 'butiran salju',
  80: 'hujan lokal ringan',
  81: 'hujan lokal sedang',
  82: 'hujan lokal lebat',
  85: 'hujan salju ringan',
  86: 'hujan salju lebat',
  95: 'badai petir',
  96: 'badai petir dengan hujan es ringan',
  99: 'badai petir dengan hujan es lebat',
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

const formatLocation = (location = {}, fallback = '') => {
  const place = [location.city, location.region].filter(Boolean).join(', ');
  return place || location.country || fallback || 'Current location';
};

export const getWeather = async (lat, lon, location = {}) => {
  try {
    const params = new URLSearchParams({
      latitude: String(lat),
      longitude: String(lon),
      current: 'temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m',
      timezone: 'auto',
      forecast_days: '1',
    });

    const data = await fetchJsonWithTimeout(`${OPEN_METEO_BASE}?${params.toString()}`);
    const current = data.current;

    if (!current) return null;

    const weatherCode = current.weather_code;

    return {
      temp: Math.round(current.temperature_2m),
      feelsLike: Math.round(current.apparent_temperature),
      humidity: current.relative_humidity_2m,
      description: WEATHER_CODES[weatherCode] || 'cuaca tidak diketahui',
      icon: String(weatherCode),
      iconUrl: null,
      city: formatLocation(location, data.timezone),
      windSpeed: current.wind_speed_10m,
      source: 'Open-Meteo',
    };
  } catch (err) {
    console.error('Failed to fetch weather:', err);
    return null;
  }
};

export const isWeatherConfigured = () => true;
