import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Target, Calendar, ChevronDown, CheckCircle2, Zap, Trophy, X, Flame, Loader2, Minus, Trash2, Link as LinkIcon, BookOpen, Dumbbell, Banknote, Book, Heart, Sunrise } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { isAIConfigured, generateDailyChallenge } from '../../services/aiApi';
import './Goals.css';

const STORAGE_KEY = 'faith_goals';

const ICON_MAP = { BookOpen, Dumbbell, Banknote, Book, Heart, Sunrise, Target, Trophy };

const DEFAULT_GOALS = [
  { id: 'g1', title: 'Khatam Al-Quran', description: 'Baca seluruh Al-Quran', target: 604, icon: 'BookOpen', category: 'Islamic', deadline: '2026-12-31', completed: false, linkedKey: 'quran_pages_total' },
  { id: 'g2', title: 'Workout 30 Hari', description: 'Olahraga setiap hari selama 30 hari', target: 30, current: 18, icon: 'Dumbbell', category: 'Health', deadline: '2026-07-06', completed: false },
  { id: 'g3', title: 'Menabung Rp1 Juta', description: 'Tabungan untuk dana darurat', target: 1000000, current: 250000, icon: 'Banknote', category: 'Finance', deadline: '2026-09-01', completed: false },
  { id: 'g4', title: 'Membaca 10 Buku', description: 'Buku self-improvement & Islami', target: 10, current: 7, icon: 'Book', category: 'Learning', deadline: '2026-12-31', completed: false },
];

const STATIC_CHALLENGES = [
  { title: 'Sholat 5 waktu berjamaah', description: 'Tunaikan semua sholat di masjid hari ini.', xp: 50, category: 'Islamic' },
  { title: 'Baca 5 halaman Al-Quran', description: 'Baca dan renungkan 5 halaman Al-Quran.', xp: 25, category: 'Islamic' },
  { title: 'Olahraga 30 menit', description: 'Gerakkan badan minimal 30 menit.', xp: 20, category: 'Health' },
  { title: 'Puasa sunnah', description: 'Berpuasa sunnah hari ini untuk pahala ekstra.', xp: 50, category: 'Islamic' },
  { title: 'Tidak mengeluh seharian', description: 'Tantang diri untuk tidak mengeluh satu hari penuh.', xp: 30, category: 'Wellness' },
  { title: 'Hafal 1 ayat baru', description: 'Hafalkan satu ayat Al-Quran baru hari ini.', xp: 35, category: 'Islamic' },
  { title: 'Sedekah ke 3 orang', description: 'Berikan sedekah ke 3 orang yang berbeda.', xp: 45, category: 'Islamic' },
];

const CATEGORY_TAG = { Islamic: 'tag-primary', Health: 'tag-secondary', Finance: 'tag-accent', Learning: 'tag-primary', Wellness: 'tag-secondary', Productivity: 'tag-accent', Custom: 'tag-accent' };

const RenderIcon = ({ name, size = 24 }) => {
  const Icon = ICON_MAP[name] || Target;
  return <Icon size={size} />;
};

const Goals = () => {
  const { addXP, XP_REWARDS, profile, todayLogs } = useData();

  const [goals, setGoals] = useState(() => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || DEFAULT_GOALS; } catch { return DEFAULT_GOALS; }
  });

  const [showModal, setShowModal] = useState(false);
  const [showCompleted, setShowCompleted] = useState(false);
  const [challengeCompleted, setChallengeCompleted] = useState(false);
  const [dailyChallenge, setDailyChallenge] = useState(null);
  const [loadingChallenge, setLoadingChallenge] = useState(false);

  const [formTitle, setFormTitle] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [formTarget, setFormTarget] = useState('');
  const [formDeadline, setFormDeadline] = useState('');
  const [formCategory, setFormCategory] = useState('Islamic');
  const [formIcon, setFormIcon] = useState('Target');
  const [formLinkedHabit, setFormLinkedHabit] = useState('');

  useEffect(() => { localStorage.setItem(STORAGE_KEY, JSON.stringify(goals)); }, [goals]);

  // Generate daily challenge
  useEffect(() => {
    (async () => {
      if (isAIConfigured()) {
        setLoadingChallenge(true);
        const missed = profile.habits.filter(h => !todayLogs.habits[h.id]).map(h => h.title);
        const completed = profile.habits.filter(h => todayLogs.habits[h.id]).map(h => h.title);
        const result = await generateDailyChallenge(missed.slice(0, 5), completed.slice(0, 5));
        if (result) { setDailyChallenge(result); setLoadingChallenge(false); return; }
      }
      const idx = Math.floor((Date.now() / 86400000) % STATIC_CHALLENGES.length);
      setDailyChallenge(STATIC_CHALLENGES[idx]);
      setLoadingChallenge(false);
    })();
  }, []); // eslint-disable-line

  const getGoalProgress = useCallback((goal) => {
    if (goal.linkedKey === 'quran_pages_total') {
      const pages = parseInt(localStorage.getItem('quran_pages_total') || '0');
      return Math.min(Math.round((pages / goal.target) * 100), 100);
    }
    if (goal.linkedHabitId) {
      const habit = profile.habits.find(h => h.id === goal.linkedHabitId);
      if (habit) return Math.min(Math.round((habit.streak / goal.target) * 100), 100);
    }
    if (goal.current !== undefined) return Math.min(Math.round((goal.current / goal.target) * 100), 100);
    return 0;
  }, [profile.habits]);

  const activeGoals = goals.filter(g => !g.completed);
  const completedGoals = goals.filter(g => g.completed);

  const handleAddGoal = useCallback(() => {
    if (!formTitle.trim()) return;
    setGoals(prev => [...prev, {
      id: `g_${Date.now()}`, title: formTitle.trim(), description: formDesc.trim(),
      target: parseInt(formTarget) || 100, current: 0, icon: formIcon,
      category: formCategory, deadline: formDeadline, completed: false,
      linkedHabitId: formLinkedHabit || null
    }]);
    setFormTitle(''); setFormDesc(''); setFormTarget(''); setFormDeadline(''); setFormIcon('Target'); setFormLinkedHabit('');
    setShowModal(false);
  }, [formTitle, formDesc, formTarget, formDeadline, formCategory, formIcon, formLinkedHabit]);

  const updateGoalProgress = (goalId, delta) => {
    setGoals(prev => prev.map(g => {
      if (g.id !== goalId || g.linkedKey || g.linkedHabitId) return g;
      const newCurrent = Math.max(0, Math.min((g.current || 0) + delta, g.target));
      return { ...g, current: newCurrent };
    }));
  };

  const completeGoal = (goalId) => {
    setGoals(prev => prev.map(g => g.id === goalId ? { ...g, completed: true, completedDate: new Date().toISOString().split('T')[0] } : g));
    addXP(XP_REWARDS.GOAL_MILESTONE);
  };

  const deleteGoal = (goalId) => setGoals(prev => prev.filter(g => g.id !== goalId));

  const daysUntil = (d) => { if (!d) return null; return Math.ceil((new Date(d + 'T00:00:00').getTime() - Date.now()) / 86400000); };
  const formatDate = (d) => d ? new Date(d + 'T00:00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : '';

  return (
    <div className="page animate-in">
      <div className="page-header flex items-center justify-between">
        <div>
          <h1>Goals & Challenges</h1>
          <p className="text-secondary">Track your progress, conquer your goals</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}><Plus size={18} /> New Goal</button>
      </div>

      <div className="grid grid-3 gap-6 mb-8">
        <div className="card card-sm flex items-center gap-4">
          <div className="stat-icon stat-icon-primary"><Target size={22} /></div>
          <div><p className="text-xs text-secondary">Active Goals</p><p className="text-xl font-bold">{activeGoals.length}</p></div>
        </div>
        <div className="card card-sm flex items-center gap-4">
          <div className="stat-icon stat-icon-accent"><Trophy size={22} /></div>
          <div><p className="text-xs text-secondary">Completed</p><p className="text-xl font-bold">{completedGoals.length}</p></div>
        </div>
        <div className="card card-sm flex items-center gap-4">
          <div className="stat-icon stat-icon-secondary"><Zap size={22} /></div>
          <div><p className="text-xs text-secondary">Avg. Progress</p><p className="text-xl font-bold">{activeGoals.length ? Math.round(activeGoals.reduce((s, g) => s + getGoalProgress(g), 0) / activeGoals.length) : 0}%</p></div>
        </div>
      </div>

      {/* Daily Challenge */}
      <div className="card goals-challenge mb-6">
        <div className="goals-challenge-inner">
          <div className="flex items-center gap-2 mb-2">
            <Flame size={14} /> <span className="font-bold text-sm">Daily Challenge</span>
            {isAIConfigured() && <span className="tag goals-ai-tag">AI Generated</span>}
          </div>
          {loadingChallenge ? (
            <div className="flex items-center gap-2 py-2"><Loader2 size={16} className="islamic-spinner" /> Generating challenge...</div>
          ) : dailyChallenge ? (
            <>
              <h3 className="text-lg font-bold mb-1">{dailyChallenge.title}</h3>
              <p className="goals-challenge-desc mb-3">{dailyChallenge.description}</p>
              <div className="flex items-center gap-4">
                <span className="goals-xp-reward"><Zap size={14} /> +{dailyChallenge.xp} XP</span>
                <button className="btn btn-sm goals-challenge-action"
                  onClick={() => { if (!challengeCompleted) { addXP(dailyChallenge.xp); setChallengeCompleted(true); } }}
                  disabled={challengeCompleted}>
                  {challengeCompleted ? <><CheckCircle2 size={14} /> Done!</> : <><Target size={14} /> Complete</>}
                </button>
              </div>
            </>
          ) : null}
        </div>
      </div>

      {/* Active Goals */}
      <h2 className="font-bold text-lg mb-4 flex items-center gap-2"><Target size={20} className="text-primary" /> Active Goals <span className="tag tag-primary">{activeGoals.length}</span></h2>
      <div className="grid grid-2 gap-6 mb-8">
        {activeGoals.map(goal => {
          const progress = getGoalProgress(goal);
          const days = daysUntil(goal.deadline);
          
          let currentValue = goal.current || 0;
          if (goal.linkedKey === 'quran_pages_total') currentValue = parseInt(localStorage.getItem('quran_pages_total') || '0');
          if (goal.linkedHabitId) {
            const h = profile.habits.find(x => x.id === goal.linkedHabitId);
            if (h) currentValue = h.streak;
          }

          return (
            <div key={goal.id} className="card card-hover goals-card">
              <div className="flex items-center gap-3 mb-4">
                <div className="goals-icon text-primary"><RenderIcon name={goal.icon} /></div>
                <div className="flex-1">
                  <h3 className="font-bold">{goal.title}</h3>
                  <p className="text-xs text-secondary">{goal.description}</p>
                </div>
                <button className="btn-icon" onClick={() => deleteGoal(goal.id)}><Trash2 size={14} /></button>
              </div>

              <div className="flex items-center justify-between text-sm mb-2">
                <span className="text-secondary">Progress</span>
                <span className="text-primary font-bold">{progress}%</span>
              </div>
              <div className="progress-bar mb-4"><div className="progress-fill" style={{ width: `${progress}%` }} /></div>

              {(!goal.linkedKey && !goal.linkedHabitId) && (
                <div className="flex items-center gap-3 mb-4">
                  <button className="btn btn-ghost btn-sm" onClick={() => updateGoalProgress(goal.id, -1)}><Minus size={14} /></button>
                  <span className="text-sm font-semibold">{currentValue} / {goal.target}</span>
                  <button className="btn btn-ghost btn-sm" onClick={() => updateGoalProgress(goal.id, 1)}><Plus size={14} /></button>
                  {progress >= 100 && <button className="btn btn-primary btn-sm" onClick={() => completeGoal(goal.id)}>🎉 Complete (+{XP_REWARDS.GOAL_MILESTONE} XP)</button>}
                </div>
              )}
              {goal.linkedKey && (
                <div className="flex items-center justify-between mb-4">
                  <p className="text-xs text-secondary flex items-center gap-1"><LinkIcon size={12}/> Auto-tracked (Quran)</p>
                  <span className="text-sm font-semibold">{currentValue} / {goal.target}</span>
                </div>
              )}
              {goal.linkedHabitId && (
                <div className="flex items-center justify-between mb-4">
                  <p className="text-xs text-secondary flex items-center gap-1"><LinkIcon size={12}/> Auto-tracked (Habit Streak)</p>
                  <span className="text-sm font-semibold">{currentValue} / {goal.target} days</span>
                </div>
              )}

              <div className="flex items-center justify-between">
                <span className={`tag ${CATEGORY_TAG[goal.category] || 'tag-primary'}`}>{goal.category}</span>
                {goal.deadline && (
                  <div className="flex items-center gap-1 text-xs text-tertiary">
                    <Calendar size={12} /> {formatDate(goal.deadline)}
                    {days !== null && days > 0 && <span className="tag tag-secondary">{days}d</span>}
                    {days !== null && days <= 0 && <span className="tag tag-danger">Overdue</span>}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Completed Goals */}
      <div className="card">
        <button className="journal-past-header" onClick={() => setShowCompleted(!showCompleted)} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', cursor: 'pointer', padding: 0, background: 'none', border: 'none' }}>
          <h3 className="card-title"><Trophy size={18} /> Completed ({completedGoals.length})</h3>
          <ChevronDown size={18} style={{ transform: showCompleted ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
        </button>
        {showCompleted && (
          <div className="flex flex-col gap-2 mt-4">
            {completedGoals.length === 0 ? (
              <p className="text-sm text-tertiary text-center p-6">No completed goals yet.</p>
            ) : completedGoals.map(g => (
              <div key={g.id} className="flex items-center gap-3 p-4" style={{ borderRadius: 'var(--radius-md)', backgroundColor: 'var(--color-bg)' }}>
                <CheckCircle2 size={20} style={{ color: 'var(--color-primary)' }} />
                <div className="text-primary"><RenderIcon name={g.icon} /></div>
                <span className="flex-1 font-semibold text-sm">{g.title}</span>
                <span className="text-xs text-tertiary">{formatDate(g.completedDate)}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add Goal Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Create New Goal</h3>
              <button className="btn-icon" onClick={() => setShowModal(false)}><X size={20} /></button>
            </div>
            <div className="flex flex-col gap-4">
              <div><label className="text-sm font-semibold mb-1 block">Title</label><input className="input" placeholder="e.g., Hafal Juz 1" value={formTitle} onChange={e => setFormTitle(e.target.value)} autoFocus /></div>
              <div><label className="text-sm font-semibold mb-1 block">Description</label><textarea className="textarea" placeholder="Describe your goal..." value={formDesc} onChange={e => setFormDesc(e.target.value)} rows={2} style={{ minHeight: '60px' }} /></div>
              <div className="grid grid-2 gap-4">
                <div><label className="text-sm font-semibold mb-1 block">Target Number</label><input className="input" type="number" placeholder="30" value={formTarget} onChange={e => setFormTarget(e.target.value)} /></div>
                <div><label className="text-sm font-semibold mb-1 block">Deadline</label><input className="input" type="date" value={formDeadline} onChange={e => setFormDeadline(e.target.value)} /></div>
              </div>
              <div className="grid grid-2 gap-4">
                <div><label className="text-sm font-semibold mb-1 block">Category</label>
                  <select className="select" value={formCategory} onChange={e => setFormCategory(e.target.value)}>
                    <option value="Islamic">Islamic</option><option value="Health">Health</option><option value="Finance">Finance</option>
                    <option value="Learning">Learning</option><option value="Productivity">Productivity</option><option value="Custom">Custom</option>
                  </select>
                </div>
                <div><label className="text-sm font-semibold mb-1 block">Icon</label>
                  <select className="select" value={formIcon} onChange={e => setFormIcon(e.target.value)}>
                    {Object.keys(ICON_MAP).map(k => <option key={k} value={k}>{k}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="text-sm font-semibold mb-1 block">Link to Habit (Optional)</label>
                <select className="select" value={formLinkedHabit} onChange={e => setFormLinkedHabit(e.target.value)}>
                  <option value="">-- No link (Manual Progress) --</option>
                  {profile.habits.map(h => <option key={h.id} value={h.id}>{h.title}</option>)}
                </select>
                {formLinkedHabit && <p className="text-xs text-secondary mt-1">Goal progress will equal this habit's streak length.</p>}
              </div>
            </div>
            <div className="modal-actions">
              <button className="btn btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleAddGoal} disabled={!formTitle.trim()}><Plus size={16} /> Create Goal</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Goals;
