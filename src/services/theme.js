export const THEME_COLORS = [
  {
    name: 'Matcha Green',
    label: 'Matcha Green',
    primary: '#5b8c5a',
    primaryRgb: '91, 140, 90',
    primaryHover: '#4a7a49',
    primaryLight: '#e8f0e7',
    primaryTransparent: 'rgba(91, 140, 90, 0.12)',
    secondary: '#2d7d6f',
    secondaryRgb: '45, 125, 111',
    secondaryLight: 'rgba(45, 125, 111, 0.12)',
    accent: '#c9a84c',
    accentRgb: '201, 168, 76',
    accentLight: 'rgba(201, 168, 76, 0.12)',
  },
  {
    name: 'Ocean Teal',
    label: 'Ocean Teal',
    primary: '#2d7d6f',
    primaryRgb: '45, 125, 111',
    primaryHover: '#236c60',
    primaryLight: '#e3f1ee',
    primaryTransparent: 'rgba(45, 125, 111, 0.13)',
    secondary: '#4e8b68',
    secondaryRgb: '78, 139, 104',
    secondaryLight: 'rgba(78, 139, 104, 0.12)',
    accent: '#c9a84c',
    accentRgb: '201, 168, 76',
    accentLight: 'rgba(201, 168, 76, 0.12)',
  },
  {
    name: 'Soft Gold',
    label: 'Soft Gold',
    primary: '#6f8f55',
    primaryRgb: '111, 143, 85',
    primaryHover: '#5f7e49',
    primaryLight: '#ebf1e6',
    primaryTransparent: 'rgba(111, 143, 85, 0.13)',
    secondary: '#2d7d6f',
    secondaryRgb: '45, 125, 111',
    secondaryLight: 'rgba(45, 125, 111, 0.12)',
    accent: '#b8923e',
    accentRgb: '184, 146, 62',
    accentLight: 'rgba(184, 146, 62, 0.14)',
  },
  {
    name: 'Deep Emerald',
    label: 'Deep Emerald',
    primary: '#3f7f5f',
    primaryRgb: '63, 127, 95',
    primaryHover: '#326b4e',
    primaryLight: '#e3eee8',
    primaryTransparent: 'rgba(63, 127, 95, 0.13)',
    secondary: '#1e766c',
    secondaryRgb: '30, 118, 108',
    secondaryLight: 'rgba(30, 118, 108, 0.12)',
    accent: '#d0ad58',
    accentRgb: '208, 173, 88',
    accentLight: 'rgba(208, 173, 88, 0.13)',
  },
  {
    name: 'Sage Mist',
    label: 'Sage Mist',
    primary: '#78956f',
    primaryRgb: '120, 149, 111',
    primaryHover: '#647f5d',
    primaryLight: '#edf3ea',
    primaryTransparent: 'rgba(120, 149, 111, 0.14)',
    secondary: '#458f83',
    secondaryRgb: '69, 143, 131',
    secondaryLight: 'rgba(69, 143, 131, 0.12)',
    accent: '#c0a14a',
    accentRgb: '192, 161, 74',
    accentLight: 'rgba(192, 161, 74, 0.13)',
  },
  {
    name: 'Lavender Purple',
    label: 'Lavender Purple',
    primary: '#7a68a8',
    primaryRgb: '122, 104, 168',
    primaryHover: '#685892',
    primaryLight: '#eeeaf7',
    primaryTransparent: 'rgba(122, 104, 168, 0.13)',
    secondary: '#3c8a82',
    secondaryRgb: '60, 138, 130',
    secondaryLight: 'rgba(60, 138, 130, 0.12)',
    accent: '#c4a04c',
    accentRgb: '196, 160, 76',
    accentLight: 'rgba(196, 160, 76, 0.13)',
  },
  {
    name: 'Rose Pink',
    label: 'Rose Pink',
    primary: '#bd6f8b',
    primaryRgb: '189, 111, 139',
    primaryHover: '#a65f78',
    primaryLight: '#f6e8ee',
    primaryTransparent: 'rgba(189, 111, 139, 0.13)',
    secondary: '#4b8d84',
    secondaryRgb: '75, 141, 132',
    secondaryLight: 'rgba(75, 141, 132, 0.12)',
    accent: '#c9a84c',
    accentRgb: '201, 168, 76',
    accentLight: 'rgba(201, 168, 76, 0.12)',
  },
  {
    name: 'Sky Blue',
    label: 'Sky Blue',
    primary: '#4f86c6',
    primaryRgb: '79, 134, 198',
    primaryHover: '#4075ae',
    primaryLight: '#e6eef8',
    primaryTransparent: 'rgba(79, 134, 198, 0.13)',
    secondary: '#2d7d6f',
    secondaryRgb: '45, 125, 111',
    secondaryLight: 'rgba(45, 125, 111, 0.12)',
    accent: '#c4a04c',
    accentRgb: '196, 160, 76',
    accentLight: 'rgba(196, 160, 76, 0.13)',
  },
];

const LEGACY_ACCENTS = {
  'Sunset Gold': 'Soft Gold',
  Lavender: 'Lavender Purple',
  Rose: 'Rose Pink',
};

export const THEME_MODES = [
  { value: 'system', label: 'System' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
];

export const getStoredThemeMode = () => localStorage.getItem('faith_theme') || 'system';

export const getStoredAccent = () => {
  const saved = localStorage.getItem('faith_accent') || 'Matcha Green';
  return LEGACY_ACCENTS[saved] || saved;
};

export const getAccentByName = (name) => {
  const normalized = LEGACY_ACCENTS[name] || name;
  return THEME_COLORS.find((color) => color.name === normalized) || THEME_COLORS[0];
};

export const resolveThemeMode = (mode = getStoredThemeMode()) => {
  if (mode === 'dark' || mode === 'light') return mode;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
};

export const applyThemeMode = (mode = getStoredThemeMode()) => {
  const resolvedMode = resolveThemeMode(mode);
  document.body.setAttribute('data-theme', resolvedMode);
  document.body.setAttribute('data-theme-mode', mode);
  return resolvedMode;
};

export const saveThemeMode = (mode) => {
  localStorage.setItem('faith_theme', mode);
  const resolvedMode = applyThemeMode(mode);
  window.dispatchEvent(new CustomEvent('faith-theme-change', {
    detail: { mode, resolvedMode },
  }));
  return resolvedMode;
};

export const applyAccent = (name = getStoredAccent()) => {
  const color = getAccentByName(name);
  const targets = [document.documentElement, document.body].filter(Boolean);

  targets.forEach((target) => {
    target.style.setProperty('--color-primary', color.primary);
    target.style.setProperty('--color-primary-rgb', color.primaryRgb);
    target.style.setProperty('--color-primary-hover', color.primaryHover);
    target.style.setProperty('--color-primary-light', color.primaryLight);
    target.style.setProperty('--color-primary-transparent', color.primaryTransparent);
    target.style.setProperty('--color-secondary', color.secondary);
    target.style.setProperty('--color-secondary-rgb', color.secondaryRgb);
    target.style.setProperty('--color-secondary-light', color.secondaryLight);
    target.style.setProperty('--color-accent', color.accent);
    target.style.setProperty('--color-accent-rgb', color.accentRgb);
    target.style.setProperty('--color-accent-light', color.accentLight);
  });

  return color;
};

export const saveAccent = (name) => {
  const color = applyAccent(name);
  localStorage.setItem('faith_accent', color.name);
  window.dispatchEvent(new CustomEvent('faith-accent-change', {
    detail: { accent: color.name },
  }));
  return color;
};
