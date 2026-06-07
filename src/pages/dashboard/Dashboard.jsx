import { useCallback, useEffect, useMemo, useState } from 'react';
import { AreaChart, Area, XAxis, Tooltip, ResponsiveContainer } from 'recharts';
import {
  Activity,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Clock,
  Flame,
  Loader2,
  Moon,
  RefreshCw,
  Shield,
  Sparkles,
  Target,
  Trophy,
  Zap,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useData } from '../../context/DataContext';
import { getRandomAyah } from '../../services/islamicApi';
import { getNextIslamicHoliday } from '../../services/calendarApi';
import { useTranslation } from '../../services/i18n';
import './Dashboard.css';

const DashboardChartTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;

  return (
    <div className="dashboard-chart-tooltip">
      <strong>{label}</strong>
      {payload.map((item) => (
        <span key={item.dataKey}>
          <i style={{ backgroundColor: item.color }} />
          {item.name}: {item.value}%
        </span>
      ))}
    </div>
  );
};

const Dashboard = () => {
  const { profile, currentLevel, xpProgress, todayLogs, ALL_BADGES } = useData();
  const { language, locale } = useTranslation();
  const [ayah, setAyah] = useState(null);
  const [loadingAyah, setLoadingAyah] = useState(true);
  const [hijriEvent, setHijriEvent] = useState(null);
  const [quranPages] = useState(() => parseInt(localStorage.getItem('quran_pages_total') || '0', 10));

  const fetchAyah = useCallback(async () => {
    setLoadingAyah(true);
    const data = await getRandomAyah(language);
    setAyah(data);
    setLoadingAyah(false);
  }, [language]);

  useEffect(() => {
    let isMounted = true;

    setLoadingAyah(true);
    getRandomAyah(language).then((data) => {
      if (!isMounted) return;
      setAyah(data);
      setLoadingAyah(false);
    });

    getNextIslamicHoliday().then((data) => {
      if (isMounted && data) setHijriEvent(data);
    });

    return () => {
      isMounted = false;
    };
  }, [language]);

  const today = useMemo(() => (
    new Date().toLocaleDateString(locale, {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    })
  ), [locale]);

  const firstName = profile.name.split(' ')[0];
  const todayHabitsCompleted = profile.habits.filter(h => todayLogs.habits[h.id]).length;
  const todayIslamicCompleted = Object.values(todayLogs.islamic).filter(Boolean).length;
  const totalDailyTarget = profile.habits.length + 5;
  const dailyCompletion = totalDailyTarget
    ? Math.min(Math.round(((todayHabitsCompleted + Math.min(todayIslamicCompleted, 5)) / totalDailyTarget) * 100), 100)
    : 0;
  const totalActivitiesToday = todayHabitsCompleted + todayIslamicCompleted;
  const latestBadges = profile.earned_badges
    .map(badgeId => ALL_BADGES.find(badge => badge.id === badgeId))
    .filter(Boolean)
    .slice(0, 3);
  const hijriDate = hijriEvent?.currentHijri?.date || '--';
  const nextIslamicEvent = hijriEvent?.nextEvent?.name || 'Loading event';
  const coreIbadahDone = Math.min(todayIslamicCompleted, 5);
  const nextFocus = todayHabitsCompleted < profile.habits.length
    ? 'Complete one habit'
    : coreIbadahDone < 5
      ? 'Log one fardhu prayer'
      : 'Write a short reflection';
  const quranProgress = Math.min(Math.round((quranPages / 604) * 100), 100);
  const currentJuz = quranPages > 0 ? Math.min(Math.floor(quranPages / 20) + 1, 30) : 1;

  return (
    <div className="page animate-in dashboard-page">
      <div className="dashboard-frame">
        <div className="dashboard-topbar">
          <div>
            <p className="dashboard-kicker">Nawaitu</p>
            <h1>Assalamu'alaikum, {firstName}</h1>
            <p>{today} - keep the rhythm gentle and steady.</p>
          </div>

          <div className="dashboard-tabs" aria-label="Dashboard shortcuts">
            <span className="active">Popular</span>
            <Link to="/habits">Habits</Link>
            <Link to="/islamic">Ibadah</Link>
            <Link to="/journal">Diary</Link>
          </div>

          <Link to="/analytics" className="dashboard-insight-link">
            <Activity size={16} />
            Insights
            <ArrowUpRight size={15} />
          </Link>
        </div>

        <div className="dashboard-mosaic">
          <section className="dashboard-panel dashboard-ayah-panel">
            <div className="dashboard-panel-heading">
              <span>Ayat of the day</span>
              <button className="dashboard-icon-button" onClick={fetchAyah} disabled={loadingAyah} aria-label="Refresh ayat">
                <RefreshCw size={15} className={loadingAyah ? 'islamic-spinner' : ''} />
              </button>
            </div>
            {loadingAyah ? (
              <div className="dashboard-loading">
                <Loader2 size={22} className="islamic-spinner" />
              </div>
            ) : ayah ? (
              <div className="dashboard-ayah-content">
                <p className="dashboard-ayah-arabic">{ayah.arabic}</p>
                <div>
                  <p className="dashboard-ayah-translation">"{ayah.translation}"</p>
                  <p className="dashboard-muted">Q.S. {ayah.surah} : {ayah.numberInSurah}</p>
                </div>
              </div>
            ) : (
              <p>Bismillahir-rahmanir-rahim</p>
            )}
          </section>

          <section className="dashboard-panel dashboard-hero-panel">
            <div className="dashboard-hero-copy">
              <span className="dashboard-panel-label">
                <Sparkles size={15} />
                Today's flow
              </span>
              <div className="dashboard-hero-number">
                <span>{totalActivitiesToday}</span>
                <small>done</small>
              </div>
              <p>{todayHabitsCompleted} habits and {todayIslamicCompleted} ibadah logged today.</p>
              <div className="dashboard-hero-meta">
                <span><Clock size={13} /> Streak {profile.current_streak} days</span>
                <span><Zap size={13} /> {profile.total_xp} XP</span>
              </div>
            </div>

            <div className="dashboard-hero-chart" aria-label="Weekly progress chart">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={profile.weekly_data} margin={{ top: 12, right: 10, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="dashboardHabit" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="rgba(255,255,255,0.95)" stopOpacity={0.75} />
                      <stop offset="95%" stopColor="rgba(255,255,255,0.08)" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="dashboardIbadah" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="rgba(201,168,76,0.85)" stopOpacity={0.75} />
                      <stop offset="95%" stopColor="rgba(201,168,76,0.05)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: 'rgba(255,255,255,0.78)' }} />
                  <Tooltip content={<DashboardChartTooltip />} />
                  <Area type="monotone" dataKey="habits" stroke="rgba(255,255,255,0.95)" strokeWidth={3} fill="url(#dashboardHabit)" name="Habits" />
                  <Area type="monotone" dataKey="ibadah" stroke="rgba(201,168,76,0.95)" strokeWidth={2} fill="url(#dashboardIbadah)" name="Ibadah" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </section>

          <section className="dashboard-panel dashboard-progress-panel">
            <div className="dashboard-panel-heading">
              <span>Overall progress</span>
              <Shield size={17} />
            </div>
            <div
              className="dashboard-progress-ring"
              style={{ '--progress': dailyCompletion }}
              role="progressbar"
              aria-valuenow={dailyCompletion}
              aria-valuemin="0"
              aria-valuemax="100"
            >
              <div>
                <strong>{dailyCompletion}%</strong>
                <span>today</span>
              </div>
            </div>
            <p>{todayHabitsCompleted + Math.min(todayIslamicCompleted, 5)} of {totalDailyTarget} core actions completed.</p>
          </section>

          <section className="dashboard-panel dashboard-level-panel">
            <div className="dashboard-level-badge">
              <span>Lvl</span>
              <strong>{currentLevel.level}</strong>
            </div>
            <div>
              <p className="dashboard-panel-label">Current rank</p>
              <h3>{currentLevel.name}</h3>
              <div className="dashboard-level-progress">
                <div style={{ width: `${xpProgress}%` }} />
              </div>
              <p className="dashboard-muted">{profile.total_xp} XP collected</p>
            </div>
          </section>

          <section className="dashboard-panel dashboard-focus-panel">
            <div className="dashboard-panel-heading">
              <span>Daily focus</span>
              <Link to="/planner" aria-label="Open planner"><ChevronRight size={16} /></Link>
            </div>
            <div className="dashboard-focus-list">
              <div className="dashboard-focus-row">
                <Target size={17} />
                <span>Habit target</span>
                <strong>{todayHabitsCompleted}/{profile.habits.length}</strong>
              </div>
              <div className="dashboard-focus-row">
                <Moon size={17} />
                <span>Core ibadah</span>
                <strong>{coreIbadahDone}/5</strong>
              </div>
              <div className="dashboard-focus-row">
                <CheckCircle2 size={17} />
                <span>Next step</span>
                <strong>{nextFocus}</strong>
              </div>
            </div>
          </section>

          <section className="dashboard-panel dashboard-countdown-panel">
            <div className="dashboard-panel-heading">
              <span>Next Islamic event</span>
              <Moon size={17} />
            </div>
            {hijriEvent ? (
              <>
                <span className="dashboard-date-pill">{hijriDate}</span>
                <h3>Menuju {nextIslamicEvent}</h3>
                <div className="dashboard-countdown-number">
                  <strong>{hijriEvent.daysLeft}</strong>
                  <span>hari lagi</span>
                </div>
              </>
            ) : (
              <div className="dashboard-loading">
                <Loader2 size={20} className="islamic-spinner" />
              </div>
            )}
          </section>

          <section className="dashboard-panel dashboard-badges-panel">
            <div className="dashboard-panel-heading">
              <span>Group</span>
              <Link to="/gamification" aria-label="Open gamification"><ChevronRight size={16} /></Link>
            </div>
            <div className="dashboard-badge-list">
              {latestBadges.length ? latestBadges.map((badge) => (
                <div key={badge.id} className="dashboard-badge-row">
                  <div className="dashboard-badge-icon">
                    {badge.icon === 'BookOpen' ? <BookOpen size={17} /> : badge.icon === 'Sunrise' ? <Sparkles size={17} /> : <Trophy size={17} />}
                  </div>
                  <div>
                    <strong>{badge.name}</strong>
                    <span>{badge.description}</span>
                  </div>
                </div>
              )) : (
                <p className="dashboard-muted">No badges earned yet.</p>
              )}
            </div>
          </section>

          <section className="dashboard-panel dashboard-streak-panel">
            <Flame size={22} />
            <div>
              <span>{profile.current_streak}</span>
              <p>day streak</p>
            </div>
          </section>

          <section className="dashboard-panel dashboard-quran-panel">
            <div className="dashboard-panel-heading">
              <span>Qur'an journey</span>
              <Link to="/islamic" aria-label="Open Quran tracker"><ChevronRight size={16} /></Link>
            </div>
            <div className="dashboard-quran-main">
              <BookOpen size={24} />
              <div>
                <strong>{quranPages}</strong>
                <span>pages logged</span>
              </div>
            </div>
            <div className="dashboard-quran-progress">
              <div style={{ width: `${quranProgress}%` }} />
            </div>
            <p className="dashboard-muted">Juz {currentJuz} - {quranProgress}% khatam</p>
          </section>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
