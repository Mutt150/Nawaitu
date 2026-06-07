import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import LandingPage from './pages/landing/LandingPage';
import Dashboard from './pages/dashboard/Dashboard';
import Habits from './pages/habits/Habits';
import IslamicTracker from './pages/islamic/IslamicTracker';
import DailyPlanner from './pages/planner/DailyPlanner';
import Journal from './pages/journal/Journal';
import Goals from './pages/goals/Goals';
import GamificationPage from './pages/gamification/GamificationPage';
import Analytics from './pages/analytics/Analytics';
import SettingsPage from './pages/settings/SettingsPage';
import ProfilePage from './pages/profile/ProfilePage';
import AuthPage from './pages/auth/AuthPage';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/welcome" element={<LandingPage />} />
        <Route path="/login" element={<AuthPage mode="signin" />} />
        <Route path="/signup" element={<AuthPage mode="signup" />} />
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="habits" element={<Habits />} />
          <Route path="islamic" element={<IslamicTracker />} />
          <Route path="planner" element={<DailyPlanner />} />
          <Route path="journal" element={<Journal />} />
          <Route path="goals" element={<Goals />} />
          <Route path="gamification" element={<GamificationPage />} />
          <Route path="analytics" element={<Analytics />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="profile" element={<ProfilePage />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
