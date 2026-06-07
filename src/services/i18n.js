import { useEffect, useMemo, useState } from 'react';

export const LANGUAGES = [
  { value: 'id', label: 'Bahasa Indonesia', locale: 'id-ID' },
  { value: 'en', label: 'English', locale: 'en-US' },
  { value: 'ar', label: 'العربية', locale: 'ar-SA' },
];

export const translations = {
  en: {
    dashboard: 'Dashboard',
    habits: 'Habit Tracker',
    islamic: 'Islamic Tracker',
    planner: 'Daily Planner',
    journal: 'Journal',
    goals: 'Goals',
    analytics: 'Analytics',
    gamification: 'Growth Path',
    settings: 'Settings',
    logout: 'Log out',
    main: 'MAIN',
    tracking: 'TRACKING',
    growth: 'GROWTH',
    system: 'SYSTEM',
    profile: 'Profile',
    welcome: 'Welcome back',
    language: 'Language',
    dayStreak: 'day streak',
    notifications: 'Notifications',
    welcomeNotification: 'Welcome to Nawaitu!',
    welcomeNotificationDesc: 'Start tracking your habits and ibadah today.',
    streakNotification: 'Keep your streak alive',
    streakNotificationDesc: 'Complete at least one activity today.',
    bottomDashboard: 'Home',
    bottomHabits: 'Habits',
    bottomIslamic: 'Ibadah',
    bottomPlanner: 'Planner',
    bottomGoals: 'Goals',
    greetingMorning: 'Good morning',
    greetingNoon: 'Good afternoon',
    greetingAfternoon: 'Good evening',
    greetingNight: 'Good night',
  },
  id: {
    dashboard: 'Dasbor',
    habits: 'Pelacak Habit',
    islamic: 'Pelacak Ibadah',
    planner: 'Rencana Harian',
    journal: 'Jurnal',
    goals: 'Tujuan',
    analytics: 'Analitik',
    gamification: 'Jalur Tumbuh',
    settings: 'Pengaturan',
    logout: 'Keluar',
    main: 'UTAMA',
    tracking: 'PELACAKAN',
    growth: 'PERTUMBUHAN',
    system: 'SISTEM',
    profile: 'Profil',
    welcome: 'Selamat datang kembali',
    language: 'Bahasa',
    dayStreak: 'hari streak',
    notifications: 'Notifikasi',
    welcomeNotification: 'Selamat datang di Nawaitu!',
    welcomeNotificationDesc: 'Mulai catat habit dan ibadahmu hari ini.',
    streakNotification: 'Jaga streak kamu',
    streakNotificationDesc: 'Selesaikan minimal satu aktivitas hari ini.',
    bottomDashboard: 'Home',
    bottomHabits: 'Habit',
    bottomIslamic: 'Ibadah',
    bottomPlanner: 'Plan',
    bottomGoals: 'Goals',
    greetingMorning: 'Selamat pagi',
    greetingNoon: 'Selamat siang',
    greetingAfternoon: 'Selamat sore',
    greetingNight: 'Selamat malam',
  },
  ar: {
    dashboard: 'لوحة التحكم',
    habits: 'العادات',
    islamic: 'العبادات',
    planner: 'الخطة اليومية',
    journal: 'المذكرات',
    goals: 'الأهداف',
    analytics: 'التحليلات',
    gamification: 'مسار النمو',
    settings: 'الإعدادات',
    main: 'الرئيسية',
    tracking: 'المتابعة',
    growth: 'النمو',
    system: 'النظام',
    profile: 'الملف الشخصي',
    welcome: 'أهلا بعودتك',
    language: 'اللغة',
    dayStreak: 'أيام متتالية',
    notifications: 'الإشعارات',
    welcomeNotification: 'مرحبا بك في نوايتو!',
    welcomeNotificationDesc: 'ابدأ بتتبع عاداتك وعباداتك اليوم.',
    streakNotification: 'حافظ على استمراريتك',
    streakNotificationDesc: 'أكمل نشاطا واحدا على الأقل اليوم.',
    bottomDashboard: 'الرئيسية',
    bottomHabits: 'العادات',
    bottomIslamic: 'العبادة',
    bottomPlanner: 'الخطة',
    bottomGoals: 'الأهداف',
    greetingMorning: 'صباح الخير',
    greetingNoon: 'مساء الخير',
    greetingAfternoon: 'مساء الخير',
    greetingNight: 'تصبح على خير',
  },
};

export const getLanguage = () => localStorage.getItem('faith_lang') || 'id';

export const getLanguageMeta = (lang = getLanguage()) => (
  LANGUAGES.find((item) => item.value === lang) || LANGUAGES[0]
);

export const getTranslation = (key, lang = getLanguage()) => (
  translations[lang]?.[key] || translations.id[key] || translations.en[key] || key
);

export const saveLanguage = (lang) => {
  localStorage.setItem('faith_lang', lang);
  window.dispatchEvent(new CustomEvent('faith-language-change', {
    detail: { lang },
  }));
};

export const useTranslation = () => {
  const [language, setLanguageState] = useState(getLanguage);

  useEffect(() => {
    const syncLanguage = () => setLanguageState(getLanguage());
    window.addEventListener('faith-language-change', syncLanguage);
    window.addEventListener('storage', syncLanguage);
    return () => {
      window.removeEventListener('faith-language-change', syncLanguage);
      window.removeEventListener('storage', syncLanguage);
    };
  }, []);

  return useMemo(() => ({
    language,
    locale: getLanguageMeta(language).locale,
    t: (key) => getTranslation(key, language),
    setLanguage: saveLanguage,
  }), [language]);
};
