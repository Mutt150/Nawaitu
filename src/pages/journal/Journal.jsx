import React, { useState, useCallback, useEffect } from 'react';
import { Heart, BookOpen, Star, Save, CheckCircle2, ChevronDown, Sparkles, Clock, PenLine, Loader2, Brain } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { isAIConfigured, analyzeSentiment } from '../../services/aiApi';
import './Journal.css';

const MOODS = [
  { id: 'amazing', emoji: '🤩', label: 'Amazing', color: 'var(--color-primary)' },
  { id: 'good', emoji: '😊', label: 'Good', color: 'var(--color-secondary)' },
  { id: 'okay', emoji: '😐', label: 'Okay', color: 'var(--color-accent)' },
  { id: 'bad', emoji: '😔', label: 'Bad', color: 'var(--color-text-tertiary)' },
  { id: 'terrible', emoji: '😢', label: 'Terrible', color: 'var(--color-danger)' },
];

const STORAGE_KEY = 'journal_entries';
const getTodayKey = () => new Date().toISOString().split('T')[0];

const loadEntries = () => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  } catch { return []; }
};

const Journal = () => {
  const { addXP, XP_REWARDS } = useData();

  const [mood, setMood] = useState(null);
  const [gratitude, setGratitude] = useState('');
  const [reflection, setReflection] = useState('');
  const [productivity, setProductivity] = useState(0);
  const [isSaved, setIsSaved] = useState(false);
  const [pastEntries, setPastEntries] = useState([]);
  const [showPast, setShowPast] = useState(false);
  const [aiResult, setAiResult] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);

  useEffect(() => {
    const entries = loadEntries();
    setPastEntries(entries);
    const todayEntry = entries.find(e => e.date === getTodayKey());
    if (todayEntry) {
      setMood(todayEntry.mood);
      setGratitude(todayEntry.gratitude || '');
      setReflection(todayEntry.reflection || '');
      setProductivity(todayEntry.productivity || 0);
      setIsSaved(true);
      if (todayEntry.aiAnalysis) setAiResult(todayEntry.aiAnalysis);
    }
  }, []);

  const handleSave = useCallback(async () => {
    if (!mood || isSaved) return;

    let aiAnalysis = null;
    if (isAIConfigured() && reflection.trim().length > 20) {
      setAnalyzing(true);
      aiAnalysis = await analyzeSentiment(reflection);
      setAnalyzing(false);
      if (aiAnalysis) setAiResult(aiAnalysis);
    }

    const entry = {
      id: `journal_${Date.now()}`,
      date: getTodayKey(),
      mood, gratitude, reflection, productivity,
      aiAnalysis,
      timestamp: new Date().toISOString(),
    };

    const entries = loadEntries().filter(e => e.date !== getTodayKey());
    const updated = [entry, ...entries];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    setPastEntries(updated);
    addXP(XP_REWARDS.JOURNAL);
    setIsSaved(true);
  }, [mood, gratitude, reflection, productivity, isSaved, addXP, XP_REWARDS]);

  const sentimentColor = (s) => {
    if (s === 'positive') return 'var(--color-primary)';
    if (s === 'negative') return 'var(--color-danger)';
    return 'var(--color-accent)';
  };

  const formatDate = (d) => new Date(d + 'T00:00:00').toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short' });

  return (
    <div className="page animate-in">
      <div className="page-header">
        <h1>Mood & Reflection Journal</h1>
        <p className="text-secondary">Take a moment for yourself. Reflect and grow.</p>
      </div>

      <div className="journal-content">
        {isSaved ? (
          <div className="card">
            <div className="journal-saved-state">
              <div className="journal-saved-icon"><CheckCircle2 size={32} /></div>
              <h2 className="mb-2">Today's Entry Saved!</h2>
              <p className="text-secondary text-sm mb-4">You earned +{XP_REWARDS.JOURNAL} XP for journaling today.</p>
              <div className="flex gap-4 flex-wrap justify-center">
                <div className="card card-sm flex items-center gap-3">
                  <span className="text-2xl">{MOODS.find(m => m.id === mood)?.emoji || '📝'}</span>
                  <div><div className="text-xs text-tertiary">Mood</div><div className="font-semibold text-sm" style={{ textTransform: 'capitalize' }}>{mood}</div></div>
                </div>
                <div className="card card-sm flex items-center gap-3">
                  <div className="flex gap-1">{[1,2,3,4,5].map(s => <Star key={s} size={14} fill={s <= productivity ? 'var(--color-accent)' : 'none'} color={s <= productivity ? 'var(--color-accent)' : 'var(--color-border)'} />)}</div>
                  <div><div className="text-xs text-tertiary">Productivity</div><div className="font-semibold text-sm">{productivity}/5</div></div>
                </div>
              </div>
              {/* AI Analysis Result */}
              {aiResult && (
                <div className="journal-ai-result mt-6">
                  <div className="flex items-center gap-2 mb-3">
                    <Brain size={16} style={{ color: 'var(--color-secondary)' }} />
                    <span className="font-bold text-sm">AI Insight</span>
                    <span className="tag" style={{ backgroundColor: `${sentimentColor(aiResult.sentiment)}20`, color: sentimentColor(aiResult.sentiment) }}>
                      {aiResult.sentiment} ({aiResult.score}/10)
                    </span>
                  </div>
                  {aiResult.insight && <p className="text-sm mb-2">💡 {aiResult.insight}</p>}
                  {aiResult.suggestion && <p className="text-sm text-secondary">🎯 {aiResult.suggestion}</p>}
                </div>
              )}
            </div>
          </div>
        ) : (
          <>
            {/* Mood Selector */}
            <div className="card">
              <div className="card-header">
                <h3 className="card-title"><Heart size={18} className="text-primary" /> How are you feeling today?</h3>
              </div>
              <div className="journal-mood-grid">
                {MOODS.map(m => (
                  <button key={m.id} className={`journal-mood-card ${mood === m.id ? 'selected' : ''}`} onClick={() => setMood(m.id)} style={mood === m.id ? { borderColor: m.color, backgroundColor: `${m.color}10` } : {}}>
                    <span className="journal-mood-emoji">{m.emoji}</span>
                    <span className="journal-mood-label">{m.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Gratitude */}
            <div className="card">
              <div className="card-header">
                <h3 className="card-title"><Sparkles size={18} className="text-accent" /> Gratitude Journal</h3>
              </div>
              <p className="text-sm text-secondary mb-4">What are 3 things you are grateful for today?</p>
              <textarea className="textarea" placeholder="1. ...\n2. ...\n3. ..." value={gratitude} onChange={e => setGratitude(e.target.value)} rows={4} />
            </div>

            {/* Reflection */}
            <div className="card">
              <div className="card-header">
                <h3 className="card-title"><BookOpen size={18} className="text-teal" /> Daily Reflection</h3>
              </div>
              <p className="text-sm text-secondary mb-4">What did you learn today? What could be better?</p>
              <textarea className="textarea" placeholder="Write your thoughts here..." value={reflection} onChange={e => setReflection(e.target.value)} rows={5} />
              {isAIConfigured() && reflection.length > 20 && (
                <p className="text-xs text-secondary mt-2 flex items-center gap-1"><Brain size={12} /> AI will analyze your reflection after saving</p>
              )}
            </div>

            {/* Productivity Rating */}
            <div className="card">
              <div className="card-header">
                <h3 className="card-title"><PenLine size={18} /> How productive was today?</h3>
              </div>
              <div className="flex items-center gap-6">
                <div className="journal-star-rating">
                  {[1,2,3,4,5].map(s => (
                    <button key={s} className={`journal-star-btn ${s <= productivity ? 'active' : ''}`} onClick={() => setProductivity(s)}>
                      <Star size={28} fill={s <= productivity ? 'currentColor' : 'none'} strokeWidth={s <= productivity ? 0 : 1.5} />
                    </button>
                  ))}
                </div>
                {productivity > 0 && <span className="text-sm font-semibold text-accent">{['','Tough day','Could improve','Decent','Great day!','Outstanding!'][productivity]}</span>}
              </div>
            </div>

            {/* Save */}
            <div className="flex justify-end">
              <button className="btn btn-primary btn-lg" onClick={handleSave} disabled={!mood || analyzing}>
                {analyzing ? <><Loader2 size={20} className="islamic-spinner" /> Analyzing...</> : <><Save size={20} /> Save Entry (+{XP_REWARDS.JOURNAL} XP)</>}
              </button>
            </div>
          </>
        )}

        {/* Past Entries */}
        {pastEntries.length > 0 && (
          <div className="card mt-6">
            <button className="journal-past-header" onClick={() => setShowPast(!showPast)}>
              <h3 className="card-title"><Clock size={18} /> Past Entries ({pastEntries.filter(e => e.date !== getTodayKey()).length})</h3>
              <ChevronDown size={18} style={{ transform: showPast ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
            </button>
            {showPast && (
              <div className="flex flex-col gap-3 mt-4">
                {pastEntries.filter(e => e.date !== getTodayKey()).slice(0, 10).map(entry => (
                  <div key={entry.id} className="journal-past-item">
                    <span className="text-xl">{MOODS.find(m => m.id === entry.mood)?.emoji || '📝'}</span>
                    <div className="flex-1">
                      <div className="font-semibold text-sm">{formatDate(entry.date)}</div>
                      {entry.reflection && <div className="text-xs text-tertiary truncate" style={{ maxWidth: '300px' }}>{entry.reflection}</div>}
                    </div>
                    <div className="flex gap-1">{[1,2,3,4,5].map(s => <Star key={s} size={12} fill={s <= (entry.productivity||0) ? 'var(--color-accent)' : 'none'} color={s <= (entry.productivity||0) ? 'var(--color-accent)' : 'var(--color-border)'} />)}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Journal;
