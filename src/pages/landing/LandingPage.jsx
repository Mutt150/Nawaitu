import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  CheckCircle2,
  Moon,
  CalendarCheck,
  BookOpen,
  Target,
  BarChart3,
  Zap,
  Trophy,
  Award,
  ArrowRight,
  ChevronDown,
  Star,
  Heart,
} from 'lucide-react';
import BrandLogo from '../../components/BrandLogo';
import './LandingPage.css';

const FEATURES = [
  {
    icon: CheckCircle2,
    title: 'Habit Tracker',
    description:
      'Build and maintain positive daily habits with visual streaks, custom categories, and progress tracking.',
    color: 'green',
  },
  {
    icon: Moon,
    title: 'Islamic Tracker',
    description:
      'Track your daily Fardhu and Sunnah prayers, Quran reading, sedekah, and fasting with dedicated Islamic activity logging.',
    color: 'teal',
  },
  {
    icon: CalendarCheck,
    title: 'Daily Planner',
    description:
      'Organize your day with a structured planner. Prioritize tasks, set time blocks, and stay productive.',
    color: 'green',
  },
  {
    icon: BookOpen,
    title: 'Reflective Journal',
    description:
      'Capture daily reflections, gratitude, and thoughts. Build self-awareness through consistent journaling.',
    color: 'gold',
  },
  {
    icon: Target,
    title: 'Goal Setting',
    description:
      'Define meaningful life goals with milestones. Track progress and celebrate achievements along the way.',
    color: 'teal',
  },
  {
    icon: BarChart3,
    title: 'Analytics & Insights',
    description:
      'Visualize your growth journey with detailed charts, weekly summaries, and actionable insights.',
    color: 'green',
  },
];

const GAMIFICATION = [
  {
    icon: Zap,
    type: 'xp',
    title: 'Intentional XP',
    description:
      'Every prayer logged, habit completed, and journal entry earns you experience points to fuel your progress.',
  },
  {
    icon: Trophy,
    type: 'level',
    title: 'Grow Through Ranks',
    descriptionOverride:
      'Progress through meaningful ranks, from Mubtadi to Siddiq, as your daily consistency grows.',
    description:
      'Progress through 20 unique levels — from Seedling to Legend. Each level unlocks a new title for your journey.',
  },
  {
    icon: Award,
    type: 'badge',
    title: 'Collect Badges',
    description:
      'Unlock beautiful badges for milestones like 7-day streaks, 100 habits completed, and more achievements.',
  },
];

export default function LandingPage() {
  const [scrolled, setScrolled] = useState(false);

  const handleScroll = useCallback(() => {
    setScrolled(window.scrollY > 60);
  }, []);

  useEffect(() => {
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [handleScroll]);

  return (
    <div className="landing-page">
      {/* ====== Navbar ====== */}
      <nav className={`landing-nav ${scrolled ? 'scrolled' : ''}`}>
        <div className="landing-nav-logo">
          <BrandLogo inverted={!scrolled} />
        </div>

        <Link to="/" className="landing-nav-cta">
          Get Started
          <ArrowRight size={16} />
        </Link>
      </nav>

      {/* ====== Hero Section ====== */}
      <section className="landing-hero">
        <div className="landing-hero-pattern" />

        <div className="landing-hero-content">
          <div className="landing-hero-badge">
            <Star size={14} />
            Your growth journey starts here
          </div>

          <h1>
            Personal Growth Companion
            <br />
            for Muslim Lifestyle
          </h1>

          <p className="landing-hero-subtitle">
            Track your ibadah, build powerful habits, journal your reflections,
            and level up your personal growth — all in one beautiful platform
            designed with Islamic values at its core.
          </p>

          <div className="landing-hero-actions">
            <Link to="/" className="landing-hero-btn-primary">
              Start Your Journey
              <ArrowRight size={18} />
            </Link>
            <a href="#features" className="landing-hero-btn-secondary">
              Explore Features
              <ChevronDown size={18} />
            </a>
          </div>
        </div>

        <div className="landing-scroll-indicator">
          <div className="landing-scroll-indicator-dot" />
          Scroll
        </div>
      </section>

      {/* ====== Features Section ====== */}
      <section id="features" className="landing-features-bg">
        <div className="landing-section">
          <div className="landing-section-header">
            <div className="landing-section-label">
              <Sparkles size={14} />
              Features
            </div>
            <h2 className="landing-section-title">
              Everything You Need to Grow
            </h2>
            <p className="landing-section-desc">
              A comprehensive suite of tools carefully crafted to support your
              spiritual and personal development journey.
            </p>
          </div>

          <div className="landing-features-grid">
            {FEATURES.map((feature) => (
              <div key={feature.title} className="landing-feature-card">
                <div className={`landing-feature-icon ${feature.color}`}>
                  <feature.icon size={26} />
                </div>
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ====== Gamification Section ====== */}
      <section className="landing-gamification-bg">
        <div className="landing-section">
          <div className="landing-section-header">
            <div className="landing-section-label">
              <Zap size={14} />
              Growth Path
            </div>
            <h2 className="landing-section-title">
              Make Growth Feel Rewarding
            </h2>
            <p className="landing-section-desc">
              Stay motivated with a built-in gamification system that turns
              your daily consistency into tangible progress.
            </p>
          </div>

          <div className="landing-gamification-grid">
            {GAMIFICATION.map((item) => (
              <div key={item.title} className="landing-gamification-card">
                <div className={`landing-gamification-icon ${item.type}`}>
                  <item.icon size={32} />
                </div>
                <h3>{item.title}</h3>
                <p>{item.descriptionOverride || item.description}</p>

                {/* Visual accents per card */}
                {item.type === 'xp' && (
                  <div className="landing-xp-bar">
                    <div className="landing-xp-fill" />
                  </div>
                )}

                {item.type === 'level' && (
                  <div className="landing-xp-bar" style={{ marginTop: 'var(--space-5)' }}>
                    <div
                      className="landing-xp-fill"
                      style={{ width: '45%', animationDelay: '0.8s' }}
                    />
                  </div>
                )}

                {item.type === 'badge' && (
                  <div className="landing-badge-row">
                    <span className="landing-badge-item">🌱</span>
                    <span className="landing-badge-item">⭐</span>
                    <span className="landing-badge-item">🔥</span>
                    <span className="landing-badge-item">💎</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ====== CTA Banner ====== */}
      <section className="landing-cta-section">
        <div className="landing-cta-banner">
          <h2>Ready to Begin Your Journey?</h2>
          <p>
            Join a platform built with love for the Muslim community. Start
            tracking, growing, and leveling up today.
          </p>
          <Link to="/" className="landing-hero-btn-primary">
            Get Started — It's Free
            <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      {/* ====== Footer ====== */}
      <footer className="landing-footer">
        <div className="landing-footer-inner">
          <div className="landing-footer-brand">
            <BrandLogo inverted showSubtitle size="sm" />
          </div>

          <div className="landing-footer-links">
            <Link to="/">Dashboard</Link>
            <a href="#features">Features</a>
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub
            </a>
          </div>

          <div className="landing-footer-copy">
            <p>
              Made with <Heart size={12} style={{ display: 'inline', verticalAlign: 'middle', color: '#d45b5b' }} /> for the ummah
              &nbsp;·&nbsp; © {new Date().getFullYear()} Nawaitu
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
