import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  CheckSquare,
  BookOpen,
  Calendar,
  PenTool,
  Target,
  BarChart3,
  Settings,
  X,
  Trophy,
  LogOut,
} from 'lucide-react';
import { useData } from '../context/DataContext';
import { useTranslation } from '../services/i18n';
import { isSupabaseConfigured, supabase } from '../supabase';
import BrandLogo from './BrandLogo';

const navItems = [
  {
    label: 'main',
    items: [
      { to: '/', icon: LayoutDashboard, text: 'dashboard' },
    ],
  },
  {
    label: 'tracking',
    items: [
      { to: '/habits', icon: CheckSquare, text: 'habits' },
      { to: '/islamic', icon: BookOpen, text: 'islamic' },
      { to: '/planner', icon: Calendar, text: 'planner' },
      { to: '/journal', icon: PenTool, text: 'journal' },
    ],
  },
  {
    label: 'growth',
    items: [
      { to: '/goals', icon: Target, text: 'goals' },
      { to: '/analytics', icon: BarChart3, text: 'analytics' },
      { to: '/gamification', icon: Trophy, text: 'gamification' },
    ],
  },
  {
    label: 'system',
    items: [
      { to: '/settings', icon: Settings, text: 'settings' },
    ],
  },
];

const Sidebar = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const { profile, currentLevel, xpProgress } = useData();
  const { t } = useTranslation();

  const handleLogout = async () => {
    if (isSupabaseConfigured()) {
      await supabase.auth.signOut();
    }

    onClose?.();
    navigate('/login');
  };

  return (
    <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
      <div className="flex items-center justify-between">
        <BrandLogo className="sidebar-logo" showSubtitle />
        <button className="btn-icon show-mobile" onClick={onClose} style={{ display: 'none' }}>
          <X size={20} />
        </button>
      </div>

      <nav className="nav-links">
        {navItems.map((section) => (
          <React.Fragment key={section.label}>
            <div className="sidebar-section-label">{t(section.label)}</div>
            {section.items.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                onClick={onClose}
              >
                <item.icon size={20} />
                <span>{t(item.text)}</span>
              </NavLink>
            ))}
          </React.Fragment>
        ))}
      </nav>

      <Link to="/profile" className="sidebar-profile" onClick={onClose} aria-label={t('profile')}>
        <div className="sidebar-profile-inner">
          <div className="sidebar-profile-avatar">{profile.name.charAt(0)}</div>
          <div className="flex-1" style={{ minWidth: 0 }}>
            <p className="text-sm font-bold truncate">{profile.name}</p>
            <p className="text-xs text-tertiary">Lvl {currentLevel.level} - {currentLevel.name}</p>
          </div>
        </div>
        <div className="progress-bar progress-bar-sm mt-3" style={{ marginLeft: '12px', marginRight: '12px' }}>
          <div className="progress-fill" style={{ width: `${xpProgress}%` }} />
        </div>
        <p className="text-xs text-tertiary mt-1" style={{ marginLeft: '12px' }}>
          {profile.total_xp} / {currentLevel.maxXP === Infinity ? 'Max' : currentLevel.maxXP} XP
        </p>
      </Link>

      <button className="sidebar-logout" type="button" onClick={handleLogout}>
        <LogOut size={18} />
        <span>{t('logout')}</span>
      </button>
    </aside>
  );
};

export default Sidebar;
