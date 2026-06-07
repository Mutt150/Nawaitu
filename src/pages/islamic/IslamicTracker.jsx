import { useState, useEffect } from 'react';
import { BookOpen, Check, MapPin, Loader2, Plus, Minus, Sun, Sunrise, Sunset, Moon, HandHeart, Dumbbell, Landmark, PenLine, Heart, Coins, Trash2, Edit2, X } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { DEFAULT_PRAYER_TIMES, getPrayerTimes, getUserLocation } from '../../services/islamicApi';
import './IslamicTracker.css';

const ICON_MAP = {
  Sunrise, Sun, Sunset, Moon, HandHeart, Landmark, BookOpen, PenLine, Dumbbell, Heart, Coins
};

const FARDHU = [
  { id: 'fajr', name: 'Subuh', key: 'Fajr', icon: 'Sunrise' },
  { id: 'dhuhr', name: 'Dzuhur', key: 'Dhuhr', icon: 'Sun' },
  { id: 'asr', name: 'Ashar', key: 'Asr', icon: 'Sunset' },
  { id: 'maghrib', name: 'Maghrib', key: 'Maghrib', icon: 'Sunrise' },
  { id: 'isha', name: 'Isya', key: 'Isha', icon: 'Moon' },
];

const DEFAULT_SUNNAH = [
  { id: 'tahajjud', name: 'Tahajjud', icon: 'Moon' },
  { id: 'dhuha', name: 'Sholat Dhuha', icon: 'Sun' },
  { id: 'rawatib', name: 'Rawatib', icon: 'Landmark' },
  { id: 'dzikir_pagi', name: 'Dzikir Pagi', icon: 'HandHeart' },
  { id: 'dzikir_sore', name: 'Dzikir Sore', icon: 'Sunset' },
];

const DEFAULT_EXTRA = [
  { id: 'sedekah', name: 'Sedekah', icon: 'Coins', xpType: 'SEDEKAH' },
  { id: 'puasa', name: 'Puasa Sunnah', icon: 'Heart', xpType: 'PUASA' },
  { id: 'kajian', name: 'Kajian', icon: 'BookOpen', xpType: 'SUNNAH' },
  { id: 'hafalan', name: 'Hafalan', icon: 'PenLine', xpType: 'SUNNAH' },
];

const RenderIcon = ({ name, size = 20 }) => {
  const Icon = ICON_MAP[name] || Heart;
  return <Icon size={size} />;
};

const IslamicTracker = () => {
  const { todayLogs, toggleIslamicLog, addXP, XP_REWARDS } = useData();

  const [prayerTimes, setPrayerTimes] = useState(null);
  const [loadingTimes, setLoadingTimes] = useState(true);
  const [locationName, setLocationName] = useState('');
  const [locationMode, setLocationMode] = useState('default');

  const [quranPages, setQuranPages] = useState(() => parseInt(localStorage.getItem('quran_pages_total') || '0'));
  const [pagesToAdd, setPagesToAdd] = useState(1);

  // Editable lists
  const [sunnahList, setSunnahList] = useState(() => {
    try { return JSON.parse(localStorage.getItem('faith_sunnah_list')) || DEFAULT_SUNNAH; } catch { return DEFAULT_SUNNAH; }
  });
  const [extraList, setExtraList] = useState(() => {
    try { return JSON.parse(localStorage.getItem('faith_extra_list')) || DEFAULT_EXTRA; } catch { return DEFAULT_EXTRA; }
  });

  const [editMode, setEditMode] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [addType, setAddType] = useState('SUNNAH'); // SUNNAH or EXTRA
  const [formName, setFormName] = useState('');
  const [formIcon, setFormIcon] = useState('Heart');

  useEffect(() => { localStorage.setItem('faith_sunnah_list', JSON.stringify(sunnahList)); }, [sunnahList]);
  useEffect(() => { localStorage.setItem('faith_extra_list', JSON.stringify(extraList)); }, [extraList]);

  // Fetch prayer times
  useEffect(() => {
    let isMounted = true;

    (async () => {
      try {
        const loc = await getUserLocation();
        const times = await getPrayerTimes(loc.lat, loc.lng);
        if (!isMounted) return;

        setPrayerTimes(times || DEFAULT_PRAYER_TIMES);
        if (times && loc.source === 'browser') {
          const accuracy = loc.accuracy ? `, accuracy ~${Math.round(loc.accuracy)}m` : '';
          setLocationMode('current');
          setLocationName(`Current location (${loc.lat.toFixed(2)}, ${loc.lng.toFixed(2)}${accuracy})`);
        } else if (times && loc.source === 'ip') {
          const place = [loc.city, loc.region].filter(Boolean).join(', ');
          setLocationMode('estimated');
          setLocationName(`Estimated from IP${place ? ` - ${place}` : ''}`);
        } else {
          setLocationMode('default');
          setLocationName('Default manual - location/API failed');
        }
      } catch {
        if (!isMounted) return;
        setPrayerTimes(DEFAULT_PRAYER_TIMES);
        setLocationMode('default');
        setLocationName('Default manual - allow location for accurate times');
      } finally {
        if (isMounted) setLoadingTimes(false);
      }
    })();

    return () => {
      isMounted = false;
    };
  }, []);

  const getCurrentPrayer = () => {
    if (!prayerTimes) return null;
    const now = new Date();
    const mins = now.getHours() * 60 + now.getMinutes();
    for (let i = FARDHU.length - 1; i >= 0; i--) {
      const t = prayerTimes[FARDHU[i].key];
      if (t) {
        const [h, m] = t.split(':').map(Number);
        if (mins >= h * 60 + m) return FARDHU[i].id;
      }
    }
    return FARDHU[FARDHU.length - 1].id;
  };

  const currentPrayer = getCurrentPrayer();

  const logQuranPages = () => {
    const newTotal = quranPages + pagesToAdd;
    setQuranPages(newTotal);
    localStorage.setItem('quran_pages_total', String(newTotal));
    addXP(XP_REWARDS.QURAN_PAGE * pagesToAdd);
    setPagesToAdd(1);
  };

  const fardhuDone = FARDHU.filter(p => todayLogs.islamic[p.id]).length;
  const sunnahDone = sunnahList.filter(s => todayLogs.islamic[s.id]).length;
  const extraDone = extraList.filter(e => todayLogs.islamic[e.id]).length;
  const totalDone = fardhuDone + sunnahDone + extraDone;
  const totalActivities = FARDHU.length + sunnahList.length + extraList.length;
  const completionPct = totalActivities ? Math.round((totalDone / totalActivities) * 100) : 0;

  const totalXPToday = fardhuDone * XP_REWARDS.FARDHU + sunnahDone * XP_REWARDS.SUNNAH +
    extraList.filter(e => todayLogs.islamic[e.id]).reduce((sum, e) => sum + (XP_REWARDS[e.xpType] || XP_REWARDS.SUNNAH), 0);

  const handleAddItem = () => {
    if (!formName.trim()) return;
    const newItem = { id: `item_${Date.now()}`, name: formName, icon: formIcon, xpType: addType === 'EXTRA' ? 'SUNNAH' : undefined };
    if (addType === 'SUNNAH') setSunnahList(prev => [...prev, newItem]);
    else setExtraList(prev => [...prev, newItem]);
    setShowAddModal(false);
    setFormName('');
  };

  const removeItem = (id, type) => {
    if (type === 'SUNNAH') setSunnahList(prev => prev.filter(i => i.id !== id));
    else setExtraList(prev => prev.filter(i => i.id !== id));
  };

  return (
    <div className="page animate-in">
      <div className="page-header flex items-center justify-between">
        <div>
          <h1>Islamic Tracker</h1>
          <p className="text-secondary">Track your daily ibadah and grow closer to Allah ﷻ</p>
        </div>
        <button className={`btn ${editMode ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setEditMode(!editMode)}>
          {editMode ? 'Done Editing' : <><Edit2 size={18} /> Edit List</>}
        </button>
      </div>

      <div className="grid grid-2 gap-6">
        {/* Fardhu Prayers */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">🕌 Sholat Fardhu</h3>
            <span className="tag tag-primary">{fardhuDone}/5</span>
          </div>
          {loadingTimes ? (
            <div className="flex items-center justify-center gap-2 py-3 text-sm text-tertiary">
              <Loader2 size={16} className="islamic-spinner" /> Loading prayer times...
            </div>
          ) : (
            <>
              {locationName && (
                <div className={`flex items-center gap-2 text-xs mb-4 ${locationMode === 'current' ? 'text-primary' : locationMode === 'estimated' ? 'text-accent' : 'text-tertiary'}`}>
                  <MapPin size={12} /> {locationName}
                </div>
              )}
              <div className="flex flex-col gap-3">
                {FARDHU.map(prayer => {
                  const done = !!todayLogs.islamic[prayer.id];
                  const isCurrent = currentPrayer === prayer.id;
                  return (
                    <div key={prayer.id} className={`islamic-item ${done ? 'done' : ''} ${isCurrent ? 'current' : ''}`}>
                      <div className={`checkbox ${done ? 'checked' : ''}`} onClick={() => toggleIslamicLog(prayer.id, 'FARDHU')}>
                        {done && <Check size={14} />}
                      </div>
                      <div className="icon-circle bg-primary-light text-primary"><RenderIcon name={prayer.icon} size={18} /></div>
                      <div className="flex-1">
                        <p className="font-semibold text-sm">{prayer.name}</p>
                        <p className="text-xs text-tertiary">{prayerTimes[prayer.key] || '--:--'}</p>
                      </div>
                      <span className="tag tag-primary text-xs">+{XP_REWARDS.FARDHU} XP</span>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>

        {/* Sunnah & Adhkar */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">🤲 Sunnah & Adhkar</h3>
            <span className="tag tag-secondary">{sunnahDone}/{sunnahList.length}</span>
          </div>
          <div className="flex flex-col gap-3 mb-4">
            {sunnahList.map(item => {
              const done = !!todayLogs.islamic[item.id];
              return (
                <div key={item.id} className={`islamic-item ${done ? 'done' : ''}`}>
                  {!editMode ? (
                    <div className={`checkbox ${done ? 'checked' : ''}`} onClick={() => toggleIslamicLog(item.id, 'SUNNAH')}>
                      {done && <Check size={14} />}
                    </div>
                  ) : (
                    <button className="btn-icon text-danger" onClick={() => removeItem(item.id, 'SUNNAH')}><Trash2 size={16} /></button>
                  )}
                  <div className="icon-circle bg-secondary-light text-secondary"><RenderIcon name={item.icon} size={18} /></div>
                  <div className="flex-1">
                    <p className="font-semibold text-sm">{item.name}</p>
                  </div>
                  <span className="tag tag-secondary text-xs">+{XP_REWARDS.SUNNAH} XP</span>
                </div>
              );
            })}
            {sunnahList.length === 0 && <p className="text-sm text-tertiary text-center py-4">No sunnah activities</p>}
          </div>
          {editMode && (
            <button className="btn btn-ghost w-full" onClick={() => { setAddType('SUNNAH'); setShowAddModal(true); }}><Plus size={16} /> Add Sunnah</button>
          )}
        </div>

        {/* Quran Reading */}
        <div className="card" style={{ gridColumn: 'span 2' }}>
          <div className="card-header">
            <h3 className="card-title">📖 Tilawah Al-Quran</h3>
            <span className="text-sm text-secondary">{quranPages} / 604 pages</span>
          </div>
          <div className="progress-bar mb-4">
            <div className="progress-fill" style={{ width: `${Math.min((quranPages / 604) * 100, 100)}%` }} />
          </div>
          <div className="flex items-center gap-4 flex-wrap">
            <div className="flex items-center gap-2">
              <button className="btn btn-icon" onClick={() => setPagesToAdd(Math.max(1, pagesToAdd - 1))}><Minus size={16} /></button>
              <span className="font-bold text-lg" style={{ minWidth: '2ch', textAlign: 'center' }}>{pagesToAdd}</span>
              <button className="btn btn-icon" onClick={() => setPagesToAdd(pagesToAdd + 1)}><Plus size={16} /></button>
              <span className="text-sm text-secondary">halaman</span>
            </div>
            <button className="btn btn-primary btn-sm" onClick={logQuranPages}>
              <BookOpen size={14} /> Log Reading (+{pagesToAdd * XP_REWARDS.QURAN_PAGE} XP)
            </button>
            <span className="text-xs text-tertiary">Juz ~{Math.floor(quranPages / 20) + 1} • {Math.round((quranPages / 604) * 100)}% Khatam</span>
          </div>
        </div>

        {/* Additional Ibadah */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">✨ Ibadah Tambahan</h3>
            <span className="tag tag-accent">{extraDone}/{extraList.length}</span>
          </div>
          <div className="flex flex-col gap-3 mb-4">
            {extraList.map(item => {
              const done = !!todayLogs.islamic[item.id];
              return (
                <div key={item.id} className={`islamic-item ${done ? 'done' : ''}`}>
                  {!editMode ? (
                    <div className={`checkbox ${done ? 'checked' : ''}`} onClick={() => toggleIslamicLog(item.id, item.xpType)}>
                      {done && <Check size={14} />}
                    </div>
                  ) : (
                    <button className="btn-icon text-danger" onClick={() => removeItem(item.id, 'EXTRA')}><Trash2 size={16} /></button>
                  )}
                  <div className="icon-circle bg-accent-light text-accent"><RenderIcon name={item.icon} size={18} /></div>
                  <div className="flex-1">
                    <p className="font-semibold text-sm">{item.name}</p>
                  </div>
                  <span className="tag tag-accent text-xs">+{XP_REWARDS[item.xpType] || XP_REWARDS.SUNNAH} XP</span>
                </div>
              );
            })}
            {extraList.length === 0 && <p className="text-sm text-tertiary text-center py-4">No extra activities</p>}
          </div>
          {editMode && (
            <button className="btn btn-ghost w-full" onClick={() => { setAddType('EXTRA'); setShowAddModal(true); }}><Plus size={16} /> Add Ibadah</button>
          )}
        </div>

        {/* Summary */}
        <div className="card islamic-summary-card">
          <h3 className="font-bold mb-4">📊 Ringkasan Hari Ini</h3>
          <div className="flex gap-6 mb-6">
            <div className="text-center">
              <p className="text-3xl font-extrabold text-primary">{totalXPToday}</p>
              <p className="text-xs text-secondary">XP Earned</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-extrabold">{completionPct}%</p>
              <p className="text-xs text-secondary">Completed</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-extrabold text-accent">{totalDone}</p>
              <p className="text-xs text-secondary">Activities</p>
            </div>
          </div>
          <div className="progress-bar mb-6">
            <div className="progress-fill" style={{ width: `${completionPct}%` }} />
          </div>
        </div>
      </div>

      {/* Add Item Modal */}
      {showAddModal && (
        <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Add {addType === 'SUNNAH' ? 'Sunnah' : 'Ibadah'}</h3>
              <button className="btn-icon" onClick={() => setShowAddModal(false)}><X size={20} /></button>
            </div>
            <div className="flex flex-col gap-4">
              <div>
                <label className="text-sm font-semibold mb-1 block">Name</label>
                <input className="input" placeholder="Activity name..." value={formName} onChange={e => setFormName(e.target.value)} autoFocus />
              </div>
              <div>
                <label className="text-sm font-semibold mb-1 block">Icon</label>
                <select className="select" value={formIcon} onChange={e => setFormIcon(e.target.value)}>
                  {Object.keys(ICON_MAP).map(key => <option key={key} value={key}>{key}</option>)}
                </select>
              </div>
            </div>
            <div className="modal-actions">
              <button className="btn btn-ghost" onClick={() => setShowAddModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleAddItem} disabled={!formName.trim()}>Add</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default IslamicTracker;
