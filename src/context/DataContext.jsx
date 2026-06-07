import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

const DataContext = createContext();

export const useData = () => useContext(DataContext);

const LEVEL_THRESHOLDS = [
  { level: 1, name: 'Mubtadi', minXP: 0, maxXP: 200 },
  { level: 2, name: 'Salik', minXP: 200, maxXP: 500 },
  { level: 3, name: 'Mujahid', minXP: 500, maxXP: 1000 },
  { level: 4, name: 'Arif', minXP: 1000, maxXP: 2000 },
  { level: 5, name: 'Muhsin', minXP: 2000, maxXP: 3500 },
  { level: 6, name: 'Wali', minXP: 3500, maxXP: 5500 },
  { level: 7, name: 'Siddiq', minXP: 5500, maxXP: Infinity },
];

const XP_REWARDS = {
  FARDHU: 20,
  SUNNAH: 15,
  HABIT: 10,
  QURAN_PAGE: 5,
  JOURNAL: 15,
  PLANNER_TASK: 5,
  GOAL_MILESTONE: 50,
  SEDEKAH: 15,
  PUASA: 25,
};

const ALL_BADGES = [
  { id: 'early_bird', name: 'Early Bird', icon: 'Sunrise', description: 'Complete an activity before 6 AM for 7 consecutive days' },
  { id: 'quran_companion', name: 'Quran Companion', icon: 'BookOpen', description: 'Read Quran every day for 30 days' },
  { id: 'iron_will', name: 'Iron Will', icon: 'Flame', description: 'Complete all daily habits for a full week' },
  { id: 'generous_soul', name: 'Generous Soul', icon: 'HandHeart', description: 'Log sedekah more than 4 times in a month' },
  { id: 'night_prayer', name: 'Night Devotee', icon: 'Moon', description: 'Perform Tahajjud for 7 consecutive days' },
  { id: 'streak_7', name: 'Week Warrior', icon: 'Zap', description: 'Maintain a 7-day streak' },
  { id: 'streak_30', name: 'Monthly Master', icon: 'Crown', description: 'Maintain a 30-day streak' },
  { id: 'first_goal', name: 'Goal Setter', icon: 'Target', description: 'Complete your first goal' },
];

const DEFAULT_HABITS = [
  { id: 'h1', title: 'Bangun sebelum Subuh', category: 'Morning', icon: 'Sunrise', streak: 5 },
  { id: 'h2', title: 'Minum 2 liter air', category: 'Health', icon: 'Droplet', streak: 3 },
  { id: 'h3', title: 'Membaca buku', category: 'Learning', icon: 'Book', streak: 7 },
  { id: 'h4', title: 'Workout', category: 'Health', icon: 'Dumbbell', streak: 2 },
  { id: 'h5', title: 'Belajar 2 jam', category: 'Learning', icon: 'GraduationCap', streak: 0 },
  { id: 'h6', title: 'Journaling', category: 'Wellness', icon: 'PenLine', streak: 4 },
  { id: 'h7', title: 'Membaca Al-Quran', category: 'Islamic', icon: 'BookOpen', streak: 12 },
  { id: 'h8', title: 'Dzikir pagi', category: 'Islamic', icon: 'HandHeart', streak: 8 },
  { id: 'h9', title: 'Sholat Dhuha', category: 'Islamic', icon: 'Landmark', streak: 6 },
];

const HABIT_CATEGORIES = ['Morning', 'Health', 'Learning', 'Wellness', 'Islamic', 'Productivity', 'Finance', 'Custom'];

const DEFAULT_PROFILE = {
  name: 'Ahmad',
  total_xp: 320,
  current_streak: 12,
  highest_streak: 18,
  earned_badges: ['early_bird', 'streak_7'],
  habits: DEFAULT_HABITS,
  habit_logs: {},
  weekly_data: [
    { name: 'Mon', habits: 65, ibadah: 80 },
    { name: 'Tue', habits: 72, ibadah: 85 },
    { name: 'Wed', habits: 58, ibadah: 70 },
    { name: 'Thu', habits: 85, ibadah: 90 },
    { name: 'Fri', habits: 78, ibadah: 95 },
    { name: 'Sat', habits: 90, ibadah: 88 },
    { name: 'Sun', habits: 82, ibadah: 85 },
  ],
};

export const DataProvider = ({ children }) => {
  const [profile, setProfile] = useState(() => {
    const saved = localStorage.getItem('faith_tracker_data');
    return saved ? JSON.parse(saved) : DEFAULT_PROFILE;
  });

  const [todayLogs, setTodayLogs] = useState(() => {
    const today = new Date().toISOString().split('T')[0];
    const saved = localStorage.getItem(`faith_logs_${today}`);
    return saved ? JSON.parse(saved) : { habits: {}, islamic: {}, planner: {} };
  });

  const [levelUpAnimation, setLevelUpAnimation] = useState(false);

  useEffect(() => {
    localStorage.setItem('faith_tracker_data', JSON.stringify(profile));
  }, [profile]);

  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    localStorage.setItem(`faith_logs_${today}`, JSON.stringify(todayLogs));
  }, [todayLogs]);

  const getLevel = useCallback((xp) => {
    const lvl = LEVEL_THRESHOLDS.find(l => xp >= l.minXP && xp < l.maxXP);
    return lvl || LEVEL_THRESHOLDS[LEVEL_THRESHOLDS.length - 1];
  }, []);

  const currentLevel = getLevel(profile.total_xp);

  const xpProgress = currentLevel.maxXP === Infinity
    ? 100
    : Math.round(((profile.total_xp - currentLevel.minXP) / (currentLevel.maxXP - currentLevel.minXP)) * 100);

  const addXP = useCallback((amount) => {
    setProfile(prev => {
      const newXP = prev.total_xp + amount;
      const oldLevel = getLevel(prev.total_xp);
      const newLevel = getLevel(newXP);

      if (newLevel.level > oldLevel.level) {
        setLevelUpAnimation(true);
        setTimeout(() => setLevelUpAnimation(false), 3000);
      }

      return { ...prev, total_xp: newXP };
    });
  }, [getLevel]);

  const toggleHabitLog = useCallback((habitId) => {
    setTodayLogs(prev => {
      const isCompleted = prev.habits[habitId];
      if (!isCompleted) {
        addXP(XP_REWARDS.HABIT);
      }
      return { ...prev, habits: { ...prev.habits, [habitId]: !isCompleted } };
    });
  }, [addXP]);

  const toggleIslamicLog = useCallback((activityId, xpType = 'SUNNAH') => {
    setTodayLogs(prev => {
      const isCompleted = prev.islamic[activityId];
      if (!isCompleted) {
        addXP(XP_REWARDS[xpType] || XP_REWARDS.SUNNAH);
      }
      return { ...prev, islamic: { ...prev.islamic, [activityId]: !isCompleted } };
    });
  }, [addXP]);

  const addHabit = useCallback((habit) => {
    setProfile(prev => ({
      ...prev,
      habits: [...prev.habits, { ...habit, id: `h_${Date.now()}`, streak: 0 }]
    }));
  }, []);

  const editHabit = useCallback((habitId, updates) => {
    setProfile(prev => ({
      ...prev,
      habits: prev.habits.map(h => h.id === habitId ? { ...h, ...updates } : h)
    }));
  }, []);

  const deleteHabit = useCallback((habitId) => {
    setProfile(prev => ({
      ...prev,
      habits: prev.habits.filter(h => h.id !== habitId)
    }));
  }, []);

  const todayHabitsCompleted = Object.values(todayLogs.habits).filter(Boolean).length;
  const todayIslamicCompleted = Object.values(todayLogs.islamic).filter(Boolean).length;

  const value = {
    profile,
    setProfile,
    todayLogs,
    setTodayLogs,
    currentLevel,
    xpProgress,
    addXP,
    toggleHabitLog,
    toggleIslamicLog,
    addHabit,
    editHabit,
    deleteHabit,
    todayHabitsCompleted,
    todayIslamicCompleted,
    levelUpAnimation,
    XP_REWARDS,
    ALL_BADGES,
    HABIT_CATEGORIES,
    LEVEL_THRESHOLDS,
  };

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
};
