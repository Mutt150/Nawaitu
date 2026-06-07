import { NavLink } from 'react-router-dom';
import { LayoutDashboard, CheckSquare, Moon, Calendar, Target } from 'lucide-react';
import { useTranslation } from '../services/i18n';
import './BottomBar.css';

const BottomBar = () => {
  const { t } = useTranslation();

  return (
    <div className="bottom-bar show-mobile">
      <NavLink to="/" className={({ isActive }) => `bottom-nav-item ${isActive ? 'active' : ''}`}>
        <LayoutDashboard size={20} />
        <span>{t('bottomDashboard')}</span>
      </NavLink>
      <NavLink to="/habits" className={({ isActive }) => `bottom-nav-item ${isActive ? 'active' : ''}`}>
        <CheckSquare size={20} />
        <span>{t('bottomHabits')}</span>
      </NavLink>
      <NavLink to="/islamic" className={({ isActive }) => `bottom-nav-item ${isActive ? 'active' : ''}`}>
        <Moon size={20} />
        <span>{t('bottomIslamic')}</span>
      </NavLink>
      <NavLink to="/planner" className={({ isActive }) => `bottom-nav-item ${isActive ? 'active' : ''}`}>
        <Calendar size={20} />
        <span>{t('bottomPlanner')}</span>
      </NavLink>
      <NavLink to="/goals" className={({ isActive }) => `bottom-nav-item ${isActive ? 'active' : ''}`}>
        <Target size={20} />
        <span>{t('bottomGoals')}</span>
      </NavLink>
    </div>
  );
};

export default BottomBar;
