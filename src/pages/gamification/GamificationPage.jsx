import { Link } from 'react-router-dom';
import {
  Award,
  BookOpen,
  CalendarCheck,
  CheckCircle2,
  Crown,
  Flame,
  HandHeart,
  Lock,
  Moon,
  MoonStar,
  PenTool,
  Shield,
  Sparkles,
  Star,
  Sunrise,
  Target,
  Trophy,
  Zap,
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import './GamificationPage.css';

const badgeIcons = {
  Sunrise,
  BookOpen,
  Flame,
  HandHeart,
  Moon,
  Zap,
  Crown,
  Target,
};

const GamificationPage = () => {
  const {
    profile,
    currentLevel,
    xpProgress,
    LEVEL_THRESHOLDS,
    XP_REWARDS,
    ALL_BADGES,
    todayHabitsCompleted,
    todayIslamicCompleted,
  } = useData();

  const earnedBadges = ALL_BADGES.filter((badge) => profile.earned_badges.includes(badge.id));
  const nextLevel = LEVEL_THRESHOLDS.find((level) => level.level === currentLevel.level + 1);
  const nextLevelXP = currentLevel.maxXP === Infinity ? 0 : Math.max(currentLevel.maxXP - profile.total_xp, 0);
  const completedQuestCount = [
    todayHabitsCompleted > 0,
    todayIslamicCompleted > 0,
    profile.current_streak > 0,
  ].filter(Boolean).length;

  const dailyQuests = [
    {
      title: 'Mulai dengan satu habit',
      desc: 'Selesaikan minimal satu habit untuk membuka momentum hari ini.',
      done: todayHabitsCompleted > 0,
      reward: XP_REWARDS.HABIT,
      icon: CheckCircle2,
      to: '/habits',
    },
    {
      title: 'Jaga ibadah inti',
      desc: 'Catat satu sholat atau amalan sunnah yang sudah kamu lakukan.',
      done: todayIslamicCompleted > 0,
      reward: XP_REWARDS.FARDHU,
      icon: MoonStar,
      to: '/islamic',
    },
    {
      title: 'Tutup hari dengan refleksi',
      desc: 'Tulis catatan singkat tentang niat, syukur, atau pelajaran hari ini.',
      done: false,
      reward: XP_REWARDS.JOURNAL,
      icon: PenTool,
      to: '/journal',
    },
  ];

  const xpActions = [
    { label: 'Sholat fardhu', xp: XP_REWARDS.FARDHU, icon: MoonStar },
    { label: 'Sunnah / dzikir', xp: XP_REWARDS.SUNNAH, icon: HandHeart },
    { label: 'Habit selesai', xp: XP_REWARDS.HABIT, icon: CheckCircle2 },
    { label: 'Baca Qur\'an per halaman', xp: XP_REWARDS.QURAN_PAGE, icon: BookOpen },
    { label: 'Jurnal refleksi', xp: XP_REWARDS.JOURNAL, icon: PenTool },
    { label: 'Task planner', xp: XP_REWARDS.PLANNER_TASK, icon: CalendarCheck },
    { label: 'Milestone tujuan', xp: XP_REWARDS.GOAL_MILESTONE, icon: Target },
  ];

  return (
    <div className="page animate-in gamification-page">
      <div className="page-header gamification-header">
        <div>
          <span className="gamification-kicker"><Sparkles size={15} /> Nawaitu growth path</span>
          <h1>Jalur Tumbuh</h1>
          <p>Ringkasan progres, quest harian, level, XP, dan badge yang kamu kumpulkan.</p>
        </div>
      </div>

      <section className="growth-hero card">
        <div className="growth-level-orb">
          <span>Level</span>
          <strong>{currentLevel.level}</strong>
        </div>
        <div className="growth-hero-copy">
          <span className="gamification-kicker"><Shield size={15} /> Rank saat ini</span>
          <h2>{currentLevel.name}</h2>
          <p>
            {currentLevel.maxXP === Infinity
              ? 'Kamu sudah mencapai level tertinggi. Fokus berikutnya adalah menjaga kualitas.'
              : `${nextLevelXP} XP lagi menuju ${nextLevel?.name || 'level berikutnya'}.`}
          </p>
          <div className="growth-progress">
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${xpProgress}%` }} />
            </div>
            <span>{xpProgress}% progress level ini</span>
          </div>
        </div>
      </section>

      <div className="growth-summary-grid">
        <section className="card growth-summary-card">
          <Zap size={22} />
          <div>
            <strong>{profile.total_xp}</strong>
            <span>Total XP</span>
          </div>
        </section>
        <section className="card growth-summary-card">
          <Flame size={22} />
          <div>
            <strong>{profile.current_streak}</strong>
            <span>Hari streak</span>
          </div>
        </section>
        <section className="card growth-summary-card">
          <Award size={22} />
          <div>
            <strong>{earnedBadges.length}/{ALL_BADGES.length}</strong>
            <span>Badge terbuka</span>
          </div>
        </section>
        <section className="card growth-summary-card">
          <Star size={22} />
          <div>
            <strong>{completedQuestCount}/3</strong>
            <span>Quest aktif</span>
          </div>
        </section>
      </div>

      <section className="card daily-quest-card">
        <div className="card-header">
          <h3 className="card-title"><Star size={18} /> Quest hari ini</h3>
          <span className="tag tag-primary">{completedQuestCount}/3 aktif</span>
        </div>
        <div className="daily-quest-list">
          {dailyQuests.map((quest) => (
            <Link key={quest.title} to={quest.to} className={`daily-quest-row ${quest.done ? 'done' : ''}`}>
              <div className="daily-quest-icon">
                <quest.icon size={19} />
              </div>
              <div>
                <strong>{quest.title}</strong>
                <span>{quest.desc}</span>
              </div>
              <div className="daily-quest-reward">
                {quest.done ? <CheckCircle2 size={18} /> : `+${quest.reward} XP`}
              </div>
            </Link>
          ))}
        </div>
      </section>

      <div className="growth-detail-grid">
        <section className="card level-path-card">
          <div className="card-header">
            <h3 className="card-title"><Trophy size={18} /> Peta level</h3>
          </div>
          <div className="level-path-list">
            {LEVEL_THRESHOLDS.map((level) => {
              const isCurrent = currentLevel.level === level.level;
              const isDone = profile.total_xp >= level.maxXP;
              return (
                <div key={level.level} className={`level-path-row ${isCurrent ? 'active' : ''} ${isDone ? 'done' : ''}`}>
                  <div className="level-path-marker">
                    {isDone ? <CheckCircle2 size={18} /> : level.level}
                  </div>
                  <div>
                    <strong>{level.name}</strong>
                    <span>{level.minXP} - {level.maxXP === Infinity ? 'Max' : level.maxXP} XP</span>
                  </div>
                  {isCurrent && <span className="tag tag-primary">Sekarang</span>}
                </div>
              );
            })}
          </div>
        </section>

        <section className="card xp-guide-card">
          <div className="card-header">
            <h3 className="card-title"><Zap size={18} /> Cara dapat XP</h3>
          </div>
          <div className="xp-action-grid">
            {xpActions.map((action) => (
              <div key={action.label} className="xp-action-card">
                <action.icon size={18} />
                <span>{action.label}</span>
                <strong>+{action.xp}</strong>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="card badge-garden-card">
        <div className="card-header">
          <h3 className="card-title"><Award size={18} /> Badge garden</h3>
          <span className="text-xs text-tertiary">{earnedBadges.length}/{ALL_BADGES.length}</span>
        </div>
        <div className="badge-garden-grid">
          {ALL_BADGES.map((badge) => {
            const isEarned = profile.earned_badges.includes(badge.id);
            const Icon = badgeIcons[badge.icon] || Award;
            return (
              <div key={badge.id} className={`badge-garden-item ${isEarned ? 'earned' : 'locked'}`}>
                <div className="badge-garden-icon">
                  {isEarned ? <Icon size={23} /> : <Lock size={22} />}
                </div>
                <strong>{badge.name}</strong>
                <span>{badge.description}</span>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

export default GamificationPage;
