import { useState, useEffect, useCallback } from 'react';
import { Plus, CheckCircle2, Circle, Clock, Flag, Trash2, X, Cloud, Loader2, Droplets, Wind, Calendar as CalendarIcon, ExternalLink } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { getWeather, isWeatherConfigured } from '../../services/weatherApi';
import { getUserLocation } from '../../services/islamicApi';
import { isGoogleCalendarConfigured, initGoogleCalendar, getAuthToken, fetchTodayCalendarEvents } from '../../services/calendarApi';
import './DailyPlanner.css';

const getTodayKey = () => `planner_${new Date().toISOString().split('T')[0]}`;
const loadTasks = () => { try { return JSON.parse(localStorage.getItem(getTodayKey()) || '[]'); } catch { return []; } };

const DailyPlanner = () => {
  const { addXP, XP_REWARDS } = useData();
  const [tasks, setTasks] = useState(loadTasks);
  const [showForm, setShowForm] = useState(false);
  const [formTitle, setFormTitle] = useState('');
  const [formPriority, setFormPriority] = useState('Medium');
  const [formTime, setFormTime] = useState('');

  const [weather, setWeather] = useState(null);
  const [loadingWeather, setLoadingWeather] = useState(true);
  const [weatherError, setWeatherError] = useState('');

  // Google Calendar state
  const [gcalEvents, setGcalEvents] = useState([]);
  const [gcalConnected, setGcalConnected] = useState(false);
  const [loadingGcal, setLoadingGcal] = useState(false);

  useEffect(() => { localStorage.setItem(getTodayKey(), JSON.stringify(tasks)); }, [tasks]);

  const loadWeather = useCallback(async () => {
    setLoadingWeather(true);
    setWeatherError('');

    if (!isWeatherConfigured()) {
      setLoadingWeather(false);
      return;
    }

    try {
      const loc = await getUserLocation();
      const data = await getWeather(loc.lat, loc.lng, loc);
      if (!data) {
        setWeatherError('Weather API responded, but no weather data was returned.');
      }
      setWeather(data);
    } catch (err) {
      setWeather(null);
      setWeatherError(err?.message || 'Location permission or weather request failed.');
    } finally {
      setLoadingWeather(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    (async () => {
      if (!isWeatherConfigured()) {
        await Promise.resolve();
        if (isMounted) setLoadingWeather(false);
        return;
      }

      try {
        const loc = await getUserLocation();
        const data = await getWeather(loc.lat, loc.lng, loc);
        if (!isMounted) return;

        if (!data) {
          setWeatherError('Weather API responded, but no weather data was returned.');
        }
        setWeather(data);
      } catch (err) {
        if (!isMounted) return;
        setWeather(null);
        setWeatherError(err?.message || 'Location permission or weather request failed.');
      } finally {
        if (isMounted) setLoadingWeather(false);
      }
    })();

    return () => {
      isMounted = false;
    };
  }, []);

  const connectGoogleCalendar = async () => {
    try {
      setLoadingGcal(true);
      await initGoogleCalendar();
      const token = await getAuthToken();
      if (token) {
        setGcalConnected(true);
        const events = await fetchTodayCalendarEvents(token);
        setGcalEvents(events);
      }
    } catch (err) {
      console.error('Calendar error', err);
      alert('Failed to connect to Google Calendar.');
    } finally {
      setLoadingGcal(false);
    }
  };

  const addTask = useCallback(() => {
    if (!formTitle.trim()) return;
    setTasks(prev => [...prev, { id: `t_${Date.now()}`, title: formTitle.trim(), priority: formPriority, time: formTime, completed: false }]);
    setFormTitle(''); setFormPriority('Medium'); setFormTime(''); setShowForm(false);
  }, [formTitle, formPriority, formTime]);

  const toggleTask = (id) => {
    setTasks(prev => prev.map(t => {
      if (t.id !== id) return t;
      if (!t.completed) addXP(XP_REWARDS.PLANNER_TASK);
      return { ...t, completed: !t.completed };
    }));
  };

  const deleteTask = (id) => setTasks(prev => prev.filter(t => t.id !== id));

  const completed = tasks.filter(t => t.completed).length;
  const total = tasks.length;
  const pct = total ? Math.round((completed / total) * 100) : 0;

  const today = new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

  const priorityTag = (p) => p === 'High' ? 'tag-accent' : p === 'Medium' ? 'tag-secondary' : 'tag-primary';

  const sorted = [...tasks].sort((a, b) => {
    if (a.completed !== b.completed) return a.completed ? 1 : -1;
    if (a.time && b.time) return a.time.localeCompare(b.time);
    return 0;
  });

  const formatGcalTime = (dateTimeStr) => {
    if (!dateTimeStr) return 'All Day';
    return new Date(dateTimeStr).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="page animate-in">
      <div className="page-header flex items-center justify-between">
        <div>
          <h1>Daily Planner</h1>
          <p className="text-secondary">{today}</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}><Plus size={18} /> New Task</button>
      </div>

      <div className="planner-layout">
        {/* Main Task List */}
        <div className="planner-main">
          {/* Progress */}
          <div className="card mb-6">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold">Today's Progress</h3>
              <span className="text-sm font-bold text-primary">{completed}/{total} done</span>
            </div>
            <div className="progress-bar"><div className="progress-fill" style={{ width: `${pct}%` }} /></div>
          </div>

          {/* Tasks */}
          {sorted.length === 0 ? (
            <div className="empty-state">
              <CheckCircle2 size={48} />
              <p className="mt-4 font-semibold">No tasks yet</p>
              <p className="text-sm text-tertiary">Add your first task to get started</p>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {sorted.map(task => (
                <div key={task.id} className={`planner-task-item ${task.completed ? 'done' : ''}`}>
                  <button className="planner-check" onClick={() => toggleTask(task.id)}>
                    {task.completed ? <CheckCircle2 size={22} style={{ color: 'var(--color-primary)' }} /> : <Circle size={22} />}
                  </button>
                  <div className="flex-1">
                    <p className={`font-semibold text-sm ${task.completed ? 'planner-strike' : ''}`}>{task.title}</p>
                    <div className="flex items-center gap-3 mt-1">
                      {task.time && <span className="flex items-center gap-1 text-xs text-tertiary"><Clock size={11} />{task.time}</span>}
                      <span className={`tag ${priorityTag(task.priority)}`} style={{ fontSize: '0.625rem' }}>
                        <Flag size={9} fill={task.priority === 'High' ? 'currentColor' : 'none'} /> {task.priority}
                      </span>
                    </div>
                  </div>
                  <button className="btn-icon" onClick={() => deleteTask(task.id)}><Trash2 size={15} /></button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="planner-sidebar">
          {/* Weather */}
          <div className="card mb-6">
            <h3 className="card-title mb-4"><Cloud size={18} /> Weather</h3>
            {loadingWeather ? (
              <div className="flex items-center gap-2 text-sm text-tertiary"><Loader2 size={16} className="islamic-spinner" /> Loading...</div>
            ) : weather ? (
              <div className="planner-weather">
                {weather.iconUrl ? (
                  <img src={weather.iconUrl} alt={weather.description} className="planner-weather-icon" />
                ) : (
                  <div className="planner-weather-icon flex items-center justify-center">
                    <Cloud size={28} />
                  </div>
                )}
                <div>
                  <p className="text-2xl font-bold">{weather.temp}°C</p>
                  <p className="text-sm text-secondary" style={{ textTransform: 'capitalize' }}>{weather.description}</p>
                  <p className="text-xs text-tertiary">{weather.city}</p>
                </div>
                <div className="flex gap-4 mt-3 w-full">
                  <span className="flex items-center gap-1 text-xs text-tertiary"><Droplets size={12} />{weather.humidity}%</span>
                  <span className="flex items-center gap-1 text-xs text-tertiary"><Wind size={12} />{weather.windSpeed} m/s</span>
                </div>
              </div>
            ) : (
              <div className="text-sm text-tertiary">
                {isWeatherConfigured() ? (
                  <>
                    <p className="mb-2">Could not load weather data.</p>
                    {weatherError && <p className="text-xs mb-3">{weatherError}</p>}
                    <button className="btn btn-ghost btn-sm" onClick={loadWeather}>
                      Retry Location
                    </button>
                  </>
                ) : (
                  <><p className="mb-2">Weather not configured.</p><p className="text-xs">Weather uses Open-Meteo and does not require an API key.</p></>
                )}
              </div>
            )}
          </div>

          {/* Google Calendar */}
          <div className="card">
            <h3 className="card-title mb-4"><CalendarIcon size={18} /> Calendar Events</h3>
            {!isGoogleCalendarConfigured() ? (
               <div className="text-sm text-tertiary">
                 <p className="mb-2">Google Calendar not configured.</p>
                 <p className="text-xs">Add <code>VITE_GOOGLE_CLIENT_ID</code> to your <code>.env</code> file.</p>
               </div>
            ) : !gcalConnected ? (
              <button className="btn btn-secondary w-full" onClick={connectGoogleCalendar} disabled={loadingGcal}>
                {loadingGcal ? <Loader2 size={16} className="islamic-spinner" /> : <><ExternalLink size={16} /> Connect Google Calendar</>}
              </button>
            ) : (
              <div className="flex flex-col gap-3">
                {gcalEvents.length === 0 ? (
                  <p className="text-sm text-tertiary">No events today.</p>
                ) : (
                  gcalEvents.map(event => (
                    <div key={event.id} className="flex flex-col gap-1 p-2 rounded-md bg-surface-active border border-border-light">
                      <p className="font-semibold text-sm line-clamp-1">{event.summary}</p>
                      <p className="text-xs text-secondary flex items-center gap-1">
                        <Clock size={10} /> 
                        {formatGcalTime(event.start?.dateTime)} - {formatGcalTime(event.end?.dateTime)}
                      </p>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>

        </div>
      </div>

      {/* Add Task Modal */}
      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Add New Task</h3>
              <button className="btn-icon" onClick={() => setShowForm(false)}><X size={20} /></button>
            </div>
            <div className="flex flex-col gap-4">
              <div><label className="text-sm font-semibold mb-1" style={{ display: 'block' }}>Task Title</label><input className="input" placeholder="What do you need to do?" value={formTitle} onChange={e => setFormTitle(e.target.value)} autoFocus /></div>
              <div className="grid grid-2 gap-4">
                <div><label className="text-sm font-semibold mb-1" style={{ display: 'block' }}>Priority</label>
                  <select className="select" value={formPriority} onChange={e => setFormPriority(e.target.value)}>
                    <option value="High">High</option><option value="Medium">Medium</option><option value="Low">Low</option>
                  </select>
                </div>
                <div><label className="text-sm font-semibold mb-1" style={{ display: 'block' }}>Time</label><input className="input" type="time" value={formTime} onChange={e => setFormTime(e.target.value)} /></div>
              </div>
            </div>
            <div className="modal-actions">
              <button className="btn btn-ghost" onClick={() => setShowForm(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={addTask} disabled={!formTitle.trim()}><Plus size={16} /> Add Task</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DailyPlanner;
