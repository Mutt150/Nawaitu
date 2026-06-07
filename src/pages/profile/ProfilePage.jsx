import { Link } from 'react-router-dom';
import {
  Award,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Flame,
  PenTool,
  Settings,
  Shield,
  Sparkles,
  Trophy,
  User,
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import './ProfilePage.css';

const ProfilePage = () => {
  const {
    profile,
    currentLevel,
    xpProgress,
    todayHabitsCompleted,
    todayIslamicCompleted,
    ALL_BADGES,
  } = useData();

  const earnedBadges = ALL_BADGES.filter((badge) => profile.earned_badges.includes(badge.id));
  const nextLevelXP = currentLevel.maxXP === Infinity ? 0 : currentLevel.maxXP - profile.total_xp;
  const initials = profile.name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join('')
    .toUpperCase() || 'N';

  return (
    <div className="page animate-in profile-page">
      <div className="page-header profile-header">
        <div>
          <h1>Profil</h1>
          <p>Ringkasan identitas, progres, dan konsistensi kamu di Nawaitu.</p>
        </div>
        <Link to="/settings" className="btn btn-secondary">
          <Settings size={16} />
          Edit profil
        </Link>
      </div>

      <section className="profile-hero card">
        <div className="profile-avatar-large">{initials}</div>
        <div className="profile-hero-copy">
          <span className="profile-kicker"><Sparkles size={15} /> Nawaitu profile</span>
          <h2>{profile.name}</h2>
          <p>Level {currentLevel.level} - {currentLevel.name}</p>
          <div className="profile-progress">
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${xpProgress}%` }} />
            </div>
            <span>
              {currentLevel.maxXP === Infinity
                ? 'Level tertinggi tercapai'
                : `${nextLevelXP} XP menuju level berikutnya`}
            </span>
          </div>
        </div>
        <div className="profile-xp-chip">
          <Trophy size={18} />
          <strong>{profile.total_xp}</strong>
          <span>Total XP</span>
        </div>
      </section>

      <div className="profile-grid">
        <section className="card profile-stat-card">
          <Flame size={22} />
          <div>
            <strong>{profile.current_streak}</strong>
            <span>Streak aktif</span>
          </div>
        </section>
        <section className="card profile-stat-card">
          <Shield size={22} />
          <div>
            <strong>{profile.highest_streak}</strong>
            <span>Streak terbaik</span>
          </div>
        </section>
        <section className="card profile-stat-card">
          <CheckCircle2 size={22} />
          <div>
            <strong>{todayHabitsCompleted + todayIslamicCompleted}</strong>
            <span>Aksi hari ini</span>
          </div>
        </section>
        <section className="card profile-stat-card">
          <Award size={22} />
          <div>
            <strong>{earnedBadges.length}</strong>
            <span>Badge terbuka</span>
          </div>
        </section>
      </div>

      <div className="profile-content-grid">
        <section className="card">
          <div className="card-header">
            <h3 className="card-title"><User size={18} /> Growth snapshot</h3>
          </div>
          <div className="profile-snapshot-list">
            <Link to="/habits" className="profile-snapshot-row">
              <CheckCircle2 size={18} />
              <div>
                <strong>{todayHabitsCompleted}/{profile.habits.length}</strong>
                <span>Habit selesai hari ini</span>
              </div>
              <ChevronRight size={16} />
            </Link>
            <Link to="/islamic" className="profile-snapshot-row">
              <BookOpen size={18} />
              <div>
                <strong>{todayIslamicCompleted}</strong>
                <span>Ibadah dicatat hari ini</span>
              </div>
              <ChevronRight size={16} />
            </Link>
            <Link to="/journal" className="profile-snapshot-row">
              <PenTool size={18} />
              <div>
                <strong>Refleksi</strong>
                <span>Tulis satu catatan kecil untuk menutup hari</span>
              </div>
              <ChevronRight size={16} />
            </Link>
          </div>
        </section>

        <section className="card">
          <div className="card-header">
            <h3 className="card-title"><Award size={18} /> Badge terbaru</h3>
          </div>
          <div className="profile-badge-list">
            {earnedBadges.length ? earnedBadges.slice(0, 4).map((badge) => (
              <div key={badge.id} className="profile-badge-row">
                <div className="profile-badge-icon"><Trophy size={18} /></div>
                <div>
                  <strong>{badge.name}</strong>
                  <span>{badge.description}</span>
                </div>
              </div>
            )) : (
              <p className="text-sm text-tertiary">Belum ada badge. Mulai dari satu aksi kecil hari ini.</p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};

export default ProfilePage;
