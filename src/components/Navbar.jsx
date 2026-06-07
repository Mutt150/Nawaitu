import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Sun, Moon, Bell, Menu, Flame, Hand, CheckCircle2, Settings } from 'lucide-react';
import { useData } from '../context/DataContext';
import { useTranslation } from '../services/i18n';

const Navbar = ({ toggleTheme, isDarkMode, onMenuClick }) => {
  const { profile } = useData();
  const { locale, t } = useTranslation();
  const [showNotifs, setShowNotifs] = useState(false);
  const notifRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setShowNotifs(false);
      }
    };
    if (showNotifs) document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showNotifs]);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 5) return t('greetingNight');
    if (hour < 12) return t('greetingMorning');
    if (hour < 15) return t('greetingNoon');
    if (hour < 18) return t('greetingAfternoon');
    return t('greetingNight');
  };

  const today = new Date().toLocaleDateString(locale, {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
  });

  return (
    <header className="navbar">
      <div className="flex items-center gap-4">
        <button className="btn-icon show-mobile" onClick={onMenuClick} style={{ display: 'none' }}>
          <Menu size={22} />
        </button>
        <div>
          <h2 className="text-base font-bold flex items-center gap-2" style={{ marginBottom: '2px' }}>
            {getGreeting()}, {profile.name}! <Hand size={18} className="text-accent" />
          </h2>
          <p className="text-xs text-tertiary">{today}</p>
        </div>
      </div>

      <div className="navbar-actions">
        {profile.current_streak > 0 && (
          <div className="navbar-streak-pill">
            <Flame size={16} className="text-accent" fill="currentColor" />
            <span className="text-sm font-bold">{profile.current_streak}</span>
            <span className="text-xs text-tertiary hide-mobile">{t('dayStreak')}</span>
          </div>
        )}

        <button className="btn-icon" onClick={toggleTheme} aria-label="Toggle Theme">
          {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
        </button>

        <div ref={notifRef} className="notification-wrapper">
          <button
            className={`btn-icon notification-trigger ${showNotifs ? 'active' : ''}`}
            aria-label="Notifications"
            aria-expanded={showNotifs}
            onClick={() => setShowNotifs(!showNotifs)}
          >
            <Bell size={20} />
            <span className="notification-dot" />
          </button>
          
          {showNotifs && (
            <div className="notification-popover" role="menu">
              <div className="notification-header">
                <div>
                  <strong>{t('notifications')}</strong>
                  <span>2 reminder aktif</span>
                </div>
                <span className="notification-count">2</span>
              </div>
              <div className="notification-list">
                <div className="notification-item unread">
                  <div className="notification-item-icon primary"><CheckCircle2 size={17} /></div>
                  <div className="notification-item-copy">
                    <strong>{t('welcomeNotification')}</strong>
                    <span>{t('welcomeNotificationDesc')}</span>
                  </div>
                </div>
                <div className="notification-item">
                  <div className="notification-item-icon accent"><Flame size={17} /></div>
                  <div className="notification-item-copy">
                    <strong>{t('streakNotification')}</strong>
                    <span>{t('streakNotificationDesc')}</span>
                  </div>
                </div>
              </div>
              <Link to="/settings" className="notification-footer" onClick={() => setShowNotifs(false)}>
                <Settings size={15} />
                Atur notifikasi
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
