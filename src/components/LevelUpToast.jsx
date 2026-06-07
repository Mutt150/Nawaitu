import React from 'react';
import { Award, Sparkles } from 'lucide-react';

const LevelUpToast = ({ level }) => {
  return (
    <div style={{
      position: 'fixed',
      top: '50%',
      left: '50%',
      transform: 'translate(-50%, -50%)',
      zIndex: 200,
      animation: 'levelUpIn 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)',
    }}>
      <div style={{
        background: 'linear-gradient(135deg, var(--color-primary), var(--color-secondary))',
        color: 'white',
        borderRadius: 'var(--radius-2xl)',
        padding: '48px 64px',
        textAlign: 'center',
        boxShadow: '0 32px 64px rgba(0,0,0,0.3)',
      }}>
        <Sparkles size={48} style={{ marginBottom: '16px', opacity: 0.8 }} />
        <h2 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '8px' }}>Level Up!</h2>
        <p style={{ fontSize: '1.25rem', opacity: 0.9 }}>
          You are now <strong>Level {level.level}</strong>
        </p>
        <p style={{ fontSize: '1rem', opacity: 0.7, marginTop: '4px' }}>
          {level.name}
        </p>
        <div style={{ marginTop: '20px' }}>
          <Award size={32} style={{ opacity: 0.6 }} />
        </div>
      </div>

      <style>{`
        @keyframes levelUpIn {
          0% { opacity: 0; transform: translate(-50%, -50%) scale(0.5); }
          100% { opacity: 1; transform: translate(-50%, -50%) scale(1); }
        }
      `}</style>
    </div>
  );
};

export default LevelUpToast;
