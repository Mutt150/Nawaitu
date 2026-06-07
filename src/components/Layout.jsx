import { useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import BottomBar from './BottomBar';
import LevelUpToast from './LevelUpToast';
import { useData } from '../context/DataContext';
import { applyAccent, applyThemeMode, getStoredAccent, getStoredThemeMode, saveThemeMode } from '../services/theme';

const Layout = () => {
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const saved = getStoredThemeMode();
    if (saved === 'dark') return true;
    if (saved === 'light') return false;
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { levelUpAnimation, currentLevel } = useData();

  useEffect(() => {
    const syncTheme = () => {
      setIsDarkMode(applyThemeMode(getStoredThemeMode()) === 'dark');
      applyAccent(getStoredAccent());
    };
    const media = window.matchMedia('(prefers-color-scheme: dark)');

    syncTheme();
    window.addEventListener('faith-theme-change', syncTheme);
    window.addEventListener('faith-accent-change', syncTheme);
    media.addEventListener('change', syncTheme);

    return () => {
      window.removeEventListener('faith-theme-change', syncTheme);
      window.removeEventListener('faith-accent-change', syncTheme);
      media.removeEventListener('change', syncTheme);
    };
  }, []);

  const toggleTheme = () => {
    const resolvedMode = saveThemeMode(isDarkMode ? 'light' : 'dark');
    setIsDarkMode(resolvedMode === 'dark');
  };

  return (
    <div className="app-layout">
      <div
        className={`sidebar-overlay ${sidebarOpen ? 'open' : ''}`}
        onClick={() => setSidebarOpen(false)}
      />
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="main-wrapper">
        <Navbar
          toggleTheme={toggleTheme}
          isDarkMode={isDarkMode}
          onMenuClick={() => setSidebarOpen(true)}
        />
        <main className="content-area">
          <Outlet />
        </main>
      </div>
      <BottomBar />
      {levelUpAnimation && <LevelUpToast level={currentLevel} />}
    </div>
  );
};

export default Layout;
