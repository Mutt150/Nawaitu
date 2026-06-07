import { useState } from 'react';
import {
  AlertCircle,
  Bell,
  CheckCircle2,
  Clock,
  Download,
  Globe,
  Languages,
  Monitor,
  Moon,
  Palette,
  Shield,
  Sun,
  Trash2,
  User,
  Zap,
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import { isAIConfigured } from '../../services/aiApi';
import { useTranslation, LANGUAGES } from '../../services/i18n';
import { isWeatherConfigured } from '../../services/weatherApi';
import {
  THEME_COLORS,
  THEME_MODES,
  getStoredAccent,
  getStoredThemeMode,
  saveAccent,
  saveThemeMode,
} from '../../services/theme';
import './SettingsPage.css';

const DEFAULT_NOTIFICATIONS = {
  reminders: true,
  prayerAlerts: true,
  dailyReminderTime: '20:00',
  prayerAlertLeadMinutes: 10,
};

const getStoredNotifications = () => {
  try {
    return {
      ...DEFAULT_NOTIFICATIONS,
      ...JSON.parse(localStorage.getItem('faith_notifications') || '{}'),
    };
  } catch {
    return DEFAULT_NOTIFICATIONS;
  }
};

const themeModeIcons = {
  light: Sun,
  dark: Moon,
  system: Monitor,
};

const SettingsPage = () => {
  const { profile, setProfile } = useData();
  const { language, setLanguage } = useTranslation();
  const [name, setName] = useState(profile.name);
  const [notifications, setNotifications] = useState(getStoredNotifications);
  const [notificationPermission, setNotificationPermission] = useState(() => (
    'Notification' in window ? Notification.permission : 'unsupported'
  ));
  const [themeMode, setThemeMode] = useState(getStoredThemeMode);
  const [accentColor, setAccentColor] = useState(getStoredAccent);
  const [savedMessage, setSavedMessage] = useState('');
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const showSaved = (message) => {
    setSavedMessage(message);
    window.clearTimeout(showSaved.timeout);
    showSaved.timeout = window.setTimeout(() => setSavedMessage(''), 1800);
  };

  const handleSaveName = () => {
    const nextName = name.trim() || profile.name;
    setName(nextName);
    setProfile((prev) => ({ ...prev, name: nextName }));
    showSaved('Profil tersimpan');
  };

  const handleThemeMode = (mode) => {
    setThemeMode(mode);
    saveThemeMode(mode);
    showSaved('Tema diperbarui');
  };

  const handleAccentColor = (colorName) => {
    const color = saveAccent(colorName);
    setAccentColor(color.name);
    showSaved('Warna diperbarui');
  };

  const handleLanguage = (nextLanguage) => {
    setLanguage(nextLanguage);
    showSaved('Bahasa diperbarui');
  };

  const handleNotificationToggle = async (key) => {
    const next = { ...notifications, [key]: !notifications[key] };
    setNotifications(next);
    localStorage.setItem('faith_notifications', JSON.stringify(next));

    if (next[key] && 'Notification' in window && Notification.permission === 'default') {
      const permission = await Notification.requestPermission();
      setNotificationPermission(permission);
    }

    showSaved('Notifikasi diperbarui');
  };

  const handleNotificationPreference = (key, value) => {
    const next = { ...notifications, [key]: value };
    setNotifications(next);
    localStorage.setItem('faith_notifications', JSON.stringify(next));
    showSaved('Preferensi notifikasi tersimpan');
  };

  const handleExportData = () => {
    const data = {
      app: 'Nawaitu',
      profile,
      exportedAt: new Date().toISOString(),
      version: '1.0.0',
    };
    const keys = Object.keys(localStorage);
    const localData = {};
    keys.forEach((key) => {
      if (key.startsWith('faith_') || key.startsWith('planner_') || key.startsWith('journal_') || key.startsWith('quran_')) {
        try {
          localData[key] = JSON.parse(localStorage.getItem(key));
        } catch {
          localData[key] = localStorage.getItem(key);
        }
      }
    });
    data.localStorage = localData;

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nawaitu-export-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleResetData = () => {
    const keys = Object.keys(localStorage);
    keys.forEach((key) => {
      if (key.startsWith('faith_') || key.startsWith('planner_') || key.startsWith('journal_') || key.startsWith('quran_')) {
        localStorage.removeItem(key);
      }
    });
    setShowResetConfirm(false);
    window.location.reload();
  };

  const apiStatus = [
    { name: 'Aladhan Prayer Times', status: true, desc: 'Free - No API key needed' },
    { name: 'Al-Quran Cloud', status: true, desc: 'Free - No API key needed' },
    { name: 'Open-Meteo Weather', status: isWeatherConfigured(), desc: 'Free - No API key needed' },
    { name: 'Gemini AI', status: isAIConfigured(), desc: isAIConfigured() ? 'Connected' : 'Add VITE_GEMINI_API_KEY to .env' },
  ];

  return (
    <div className="page animate-in settings-page">
      <div className="page-header settings-page-header">
        <div>
          <h1>Settings</h1>
          <p>Atur tampilan, bahasa, notifikasi, profil, dan integrasi Nawaitu.</p>
        </div>
        {savedMessage && (
          <span className="settings-saved-pill">
            <CheckCircle2 size={15} />
            {savedMessage}
          </span>
        )}
      </div>

      <div className="settings-container">
        <section className="card settings-section">
          <div className="card-header">
            <h3 className="card-title"><User size={18} /> Profile</h3>
          </div>
          <div className="settings-field">
            <label className="settings-label">Display name</label>
            <div className="settings-inline-control">
              <input
                type="text"
                className="input"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Your name"
              />
              <button className="btn btn-primary" onClick={handleSaveName}>
                <CheckCircle2 size={16} />
                Save
              </button>
            </div>
          </div>
          <div className="settings-info-note">
            <Shield size={16} />
            Data profil masih tersimpan lokal di browser sampai login Supabase diaktifkan.
          </div>
        </section>

        <section className="card settings-section">
          <div className="card-header">
            <h3 className="card-title"><Palette size={18} /> Appearance</h3>
          </div>
          <div className="settings-field">
            <label className="settings-label">Theme mode</label>
            <div className="settings-segmented" role="group" aria-label="Theme mode">
              {THEME_MODES.map((mode) => {
                const Icon = themeModeIcons[mode.value];
                return (
                  <button
                    key={mode.value}
                    className={themeMode === mode.value ? 'active' : ''}
                    onClick={() => handleThemeMode(mode.value)}
                  >
                    <Icon size={16} />
                    {mode.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="settings-field">
            <label className="settings-label">Accent color</label>
            <div className="settings-color-grid">
              {THEME_COLORS.map((color) => (
                <button
                  key={color.name}
                  className={`settings-color-card ${accentColor === color.name ? 'active' : ''}`}
                  onClick={() => handleAccentColor(color.name)}
                >
                  <span
                    className="settings-color-swatch"
                    style={{ background: `linear-gradient(135deg, ${color.primary}, ${color.secondary} 62%, ${color.accent})` }}
                  />
                  <span>{color.label}</span>
                  {accentColor === color.name && <CheckCircle2 size={16} />}
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className="card settings-section">
          <div className="card-header">
            <h3 className="card-title"><Languages size={18} /> Language</h3>
          </div>
          <div className="settings-field">
            <label className="settings-label">App language</label>
            <div className="settings-language-grid">
              {LANGUAGES.map((item) => (
                <button
                  key={item.value}
                  className={`settings-language-option ${language === item.value ? 'active' : ''}`}
                  onClick={() => handleLanguage(item.value)}
                >
                  <Globe size={17} />
                  <span>{item.label}</span>
                  {language === item.value && <CheckCircle2 size={16} />}
                </button>
              ))}
            </div>
          </div>
          <p className="text-xs text-tertiary">Perubahan bahasa langsung berlaku di navigasi dan header utama.</p>
        </section>

        <section className="card settings-section">
          <div className="card-header">
            <h3 className="card-title"><Bell size={18} /> Notifications</h3>
          </div>
          <div className="settings-toggle-row">
            <div>
              <p className="font-semibold text-sm">Daily reminders</p>
              <p className="text-xs text-secondary">Pengingat ringan untuk habit, jurnal, dan rencana harian.</p>
            </div>
            <button
              className={`settings-toggle ${notifications.reminders ? 'active' : ''}`}
              onClick={() => handleNotificationToggle('reminders')}
              aria-pressed={notifications.reminders}
            >
              <div className="settings-toggle-thumb" />
            </button>
          </div>
          <div className="settings-time-row">
            <div>
              <p className="font-semibold text-sm">Jam reminder harian</p>
              <p className="text-xs text-secondary">Dipakai untuk jadwal push notification harian.</p>
            </div>
            <label className="settings-time-input">
              <Clock size={16} />
              <input
                type="time"
                value={notifications.dailyReminderTime}
                onChange={(event) => handleNotificationPreference('dailyReminderTime', event.target.value)}
                disabled={!notifications.reminders}
              />
            </label>
          </div>
          <div className="settings-toggle-row">
            <div>
              <p className="font-semibold text-sm">Prayer time alerts</p>
              <p className="text-xs text-secondary">Simpan preferensi alert sholat untuk integrasi browser notification.</p>
            </div>
            <button
              className={`settings-toggle ${notifications.prayerAlerts ? 'active' : ''}`}
              onClick={() => handleNotificationToggle('prayerAlerts')}
              aria-pressed={notifications.prayerAlerts}
            >
              <div className="settings-toggle-thumb" />
            </button>
          </div>
          <div className="settings-time-row">
            <div>
              <p className="font-semibold text-sm">Alert sebelum sholat</p>
              <p className="text-xs text-secondary">Berapa menit sebelum waktu sholat notifikasi dikirim.</p>
            </div>
            <label className="settings-time-input">
              <Clock size={16} />
              <select
                value={notifications.prayerAlertLeadMinutes}
                onChange={(event) => handleNotificationPreference('prayerAlertLeadMinutes', Number(event.target.value))}
                disabled={!notifications.prayerAlerts}
              >
                <option value={5}>5 menit</option>
                <option value={10}>10 menit</option>
                <option value={15}>15 menit</option>
                <option value={30}>30 menit</option>
              </select>
            </label>
          </div>
          <div className="settings-info-note">
            <Bell size={16} />
            Browser permission: {notificationPermission === 'unsupported' ? 'not supported' : notificationPermission}
          </div>
        </section>

        <section className="card settings-section">
          <div className="card-header">
            <h3 className="card-title"><Zap size={18} /> API Integrations</h3>
          </div>
          <div className="settings-api-list">
            {apiStatus.map((api) => (
              <div key={api.name} className="settings-api-row">
                <div className="flex items-center gap-3">
                  {api.status ? (
                    <CheckCircle2 size={18} style={{ color: 'var(--color-primary)' }} />
                  ) : (
                    <AlertCircle size={18} style={{ color: 'var(--color-accent)' }} />
                  )}
                  <div>
                    <p className="font-semibold text-sm">{api.name}</p>
                    <p className="text-xs text-tertiary">{api.desc}</p>
                  </div>
                </div>
                <span className={`tag ${api.status ? 'tag-primary' : 'tag-accent'}`}>
                  {api.status ? 'Active' : 'Not Set'}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="card settings-section">
          <div className="card-header">
            <h3 className="card-title"><Shield size={18} /> Data & Privacy</h3>
          </div>
          <div className="settings-data-actions">
            <div>
              <button className="btn btn-secondary" onClick={handleExportData}>
                <Download size={16} />
                Export Data
              </button>
              <p className="text-xs text-tertiary mt-2">Download seluruh data Nawaitu sebagai file JSON.</p>
            </div>
            <div>
              {showResetConfirm ? (
                <div className="settings-reset-confirm">
                  <p>Yakin mau menghapus semua data? Aksi ini tidak bisa dibatalkan.</p>
                  <div className="flex gap-3 flex-wrap">
                    <button className="btn btn-danger" onClick={handleResetData}>
                      <Trash2 size={16} />
                      Reset Everything
                    </button>
                    <button className="btn btn-ghost" onClick={() => setShowResetConfirm(false)}>Cancel</button>
                  </div>
                </div>
              ) : (
                <>
                  <button className="btn btn-danger" onClick={() => setShowResetConfirm(true)}>
                    <Trash2 size={16} />
                    Reset Data
                  </button>
                  <p className="text-xs text-tertiary mt-2">Menghapus data lokal habit, ibadah, jurnal, planner, dan profil.</p>
                </>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default SettingsPage;
