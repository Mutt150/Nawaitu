import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Sparkles,
  User,
} from 'lucide-react';
import BrandLogo from '../../components/BrandLogo';
import { isSupabaseConfigured, supabase } from '../../supabase';
import './AuthPage.css';

const GoogleLogo = () => (
  <svg className="auth-google-logo" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path
      fill="#4285F4"
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
    />
    <path
      fill="#34A853"
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C4 20.53 7.7 23 12 23z"
    />
    <path
      fill="#FBBC05"
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.86-2.23.8-.61z"
    />
    <path
      fill="#EA4335"
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 4 3.47 2.18 7.07l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z"
    />
  </svg>
);

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

const AuthPage = ({ mode = 'signin' }) => {
  const navigate = useNavigate();
  const isSignup = mode === 'signup';
  const [showPassword, setShowPassword] = useState(false);
  const [formMessage, setFormMessage] = useState('');
  const [googleLoading, setGoogleLoading] = useState(false);

  const pageCopy = useMemo(() => ({
    title: isSignup ? 'Buat akun Nawaitu' : 'Masuk ke Nawaitu',
    eyebrow: isSignup ? 'Start with intention' : 'Welcome back',
    subtitle: isSignup
      ? 'Bangun ruang pribadi untuk habit, ibadah, jurnal, dan tujuan harianmu.'
      : 'Lanjutkan ritme kecil yang sudah kamu rawat hari ini.',
    button: isSignup ? 'Sign up' : 'Sign in',
    switchText: isSignup ? 'Sudah punya akun?' : 'Belum punya akun?',
    switchAction: isSignup ? 'Sign in' : 'Sign up',
    switchTo: isSignup ? '/login' : '/signup',
  }), [isSignup]);

  const handleSubmit = (event) => {
    event.preventDefault();
    setFormMessage('Desain auth sudah siap. Step berikutnya: sambungkan email dan password ke Supabase Auth.');
  };

  const handleGoogleAuth = async () => {
    if (!isSupabaseConfigured()) {
      setFormMessage('Supabase belum dikonfigurasi. Isi VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY dulu, lalu aktifkan Google provider di Supabase.');
      return;
    }

    setGoogleLoading(true);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.origin,
      },
    });

    if (error) {
      setFormMessage(error.message);
      setGoogleLoading(false);
    }
  };

  const handleVisualPointerMove = (event) => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    const panel = event.currentTarget;
    const rect = panel.getBoundingClientRect();
    const x = clamp((event.clientX - rect.left) / rect.width, 0, 1);
    const y = clamp((event.clientY - rect.top) / rect.height, 0, 1);

    panel.style.setProperty('--auth-pointer-x', `${x * 100}%`);
    panel.style.setProperty('--auth-pointer-y', `${y * 100}%`);
    panel.style.setProperty('--auth-tilt-x', `${(0.5 - y) * 9}deg`);
    panel.style.setProperty('--auth-tilt-y', `${(x - 0.5) * 11}deg`);
    panel.style.setProperty('--auth-card-x', `${(x - 0.5) * 12}px`);
    panel.style.setProperty('--auth-card-y', `${(y - 0.5) * 10}px`);
    panel.style.setProperty('--auth-symbol-x', `${(x - 0.5) * 14}px`);
    panel.style.setProperty('--auth-symbol-y', `${(y - 0.5) * 12}px`);
    panel.style.setProperty('--auth-symbol-rotate', `${(x - 0.5) * 16}deg`);
  };

  const handleVisualPointerLeave = (event) => {
    const panel = event.currentTarget;

    panel.style.setProperty('--auth-pointer-x', '50%');
    panel.style.setProperty('--auth-pointer-y', '45%');
    panel.style.setProperty('--auth-tilt-x', '0deg');
    panel.style.setProperty('--auth-tilt-y', '0deg');
    panel.style.setProperty('--auth-card-x', '0px');
    panel.style.setProperty('--auth-card-y', '0px');
    panel.style.setProperty('--auth-symbol-x', '0px');
    panel.style.setProperty('--auth-symbol-y', '0px');
    panel.style.setProperty('--auth-symbol-rotate', '0deg');
  };

  return (
    <main className="auth-page">
      <section className={`auth-shell ${isSignup ? 'auth-shell--signup' : ''}`}>
        <div className="auth-form-panel">
          <Link to="/" className="auth-brand" aria-label="Back to dashboard">
            <BrandLogo showSubtitle size="lg" />
          </Link>

          <div className="auth-heading">
            <span className="auth-kicker"><Sparkles size={14} /> {pageCopy.eyebrow}</span>
            <h1>{pageCopy.title}</h1>
            <p>{pageCopy.subtitle}</p>
          </div>

          <form className="auth-form" onSubmit={handleSubmit}>
            {isSignup && (
              <label className="auth-field">
                <span>Nama</span>
                <div>
                  <User size={17} />
                  <input type="text" placeholder="Nama kamu" autoComplete="name" />
                </div>
              </label>
            )}

            <label className="auth-field">
              <span>Email</span>
              <div>
                <Mail size={17} />
                <input type="email" placeholder="nama@email.com" autoComplete="email" required />
              </div>
            </label>

            <label className="auth-field">
              <span>Password</span>
              <div>
                <Lock size={17} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Masukkan password"
                  autoComplete={isSignup ? 'new-password' : 'current-password'}
                  required
                />
                <button type="button" onClick={() => setShowPassword((value) => !value)} aria-label="Toggle password">
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </label>

            {isSignup && (
              <label className="auth-field">
                <span>Konfirmasi password</span>
                <div>
                  <Lock size={17} />
                  <input type="password" placeholder="Ulangi password" autoComplete="new-password" />
                </div>
              </label>
            )}

            {!isSignup && (
              <div className="auth-form-row">
                <label className="auth-check">
                  <input type="checkbox" />
                  <span>Ingat saya</span>
                </label>
                <button type="button">Lupa password?</button>
              </div>
            )}

            <button className="auth-submit" type="submit">
              {pageCopy.button}
              <ArrowRight size={18} />
            </button>
          </form>

          <div className="auth-divider">
            <span />
            <strong>atau</strong>
            <span />
          </div>

          <button className="auth-google-button" type="button" onClick={handleGoogleAuth} disabled={googleLoading}>
            <span className="auth-google-mark"><GoogleLogo /></span>
            {googleLoading ? 'Mengarahkan ke Google...' : `${isSignup ? 'Daftar' : 'Masuk'} dengan Google`}
          </button>

          {formMessage && (
            <div className="auth-message">
              <CheckCircle2 size={16} />
              <span>{formMessage}</span>
            </div>
          )}

          <div className="auth-switch">
            <span>{pageCopy.switchText}</span>
            <Link to={pageCopy.switchTo}>{pageCopy.switchAction}</Link>
          </div>

          <button className="auth-soft-link" onClick={() => navigate('/')}>
            Masuk sebagai mode lokal
          </button>
        </div>

        <aside
          className="auth-visual-panel"
          aria-label="Nawaitu welcome"
          onPointerMove={handleVisualPointerMove}
          onPointerLeave={handleVisualPointerLeave}
        >
          <div className="auth-visual-pattern" />
          <div className="auth-visual-content">
            <div className="auth-symbol">
              <BrandLogo markOnly inverted size="xl" />
            </div>
            <span>Bismillah</span>
            <h2>Niat kecil, langkah tenang.</h2>
            <p>
              Catat habit, jaga ibadah, dan pulang ke progresmu dengan hati yang lebih ringan.
            </p>
            <div className="auth-visual-pills">
              <span><BookOpen size={14} /> Ibadah</span>
              <span><Sparkles size={14} /> Growth</span>
            </div>
          </div>
        </aside>
      </section>
    </main>
  );
};

export default AuthPage;
