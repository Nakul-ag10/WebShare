import Button from './ui/Button';
import Badge from './ui/Badge';

export default function Hero() {
  return (
    <section style={{
      padding: '80px 24px 64px',
      maxWidth: '1100px', margin: '0 auto',
      display: 'grid', gridTemplateColumns: '1fr 1fr',
      gap: '48px', alignItems: 'center',
    }}>

      {/* Left: copy */}
      <div style={{ animation: 'fade-up 0.5s ease both' }}>
        <Badge variant="cyan" style={{ marginBottom: '20px' }}>
          🔒 End-to-end encrypted
        </Badge>
        <h1 style={{
          fontSize: 'clamp(32px, 5vw, 52px)',
          fontWeight: 700,
          lineHeight: 1.1,
          letterSpacing: '-0.03em',
          marginBottom: '20px',
          color: 'var(--text-primary)',
        }}>
          Share files<br />
          <span style={{
            background: 'linear-gradient(135deg, var(--indigo-light), var(--cyan))',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}>
            directly.
          </span>
        </h1>
        <p style={{
          fontSize: '17px', color: 'var(--text-secondary)',
          lineHeight: 1.7, marginBottom: '32px', maxWidth: '440px',
        }}>
          No uploads. No storage. No accounts. Your file travels
          directly from your browser to theirs — encrypted before
          it ever leaves your device.
        </p>
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <Button
            size="lg"
            onClick={() => document.getElementById('app-section')?.scrollIntoView({ behavior: 'smooth' })}
          >
            Start sharing
          </Button>
          <Button
            variant="ghost"
            size="lg"
            onClick={() => document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' })}
          >
            How it works
          </Button>
        </div>
        <div style={{ display: 'flex', gap: '24px', marginTop: '36px' }}>
          {[['0', 'Server storage'], ['AES-256', 'Encryption'], ['P2P', 'Direct transfer']].map(([val, label]) => (
            <div key={label}>
              <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: '18px', color: 'var(--text-primary)' }}>{val}</div>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>{label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Right: animated connection diagram */}
      <div style={{ animation: 'fade-up 0.5s 0.15s ease both', opacity: 0, animationFillMode: 'forwards' }}>
        <ConnectionDiagram />
      </div>
    </section>
  );
}

function ConnectionDiagram() {
  return (
    <svg viewBox="0 0 420 260" width="100%" style={{ maxWidth: '480px', display: 'block', margin: '0 auto' }}>
      <defs>
        <filter id="glow">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
      </defs>

      {/* Left browser */}
      <rect x="20" y="80" width="110" height="100" rx="10" fill="#0F1623" stroke="rgba(99,102,241,0.4)" strokeWidth="1.5"/>
      <rect x="20" y="80" width="110" height="22" rx="10" fill="#151D2E"/>
      <rect x="20" y="92" width="110" height="10" rx="0" fill="#151D2E"/>
      <circle cx="34" cy="91" r="4" fill="#F87171" opacity="0.7"/>
      <circle cx="48" cy="91" r="4" fill="#FBBF24" opacity="0.7"/>
      <circle cx="62" cy="91" r="4" fill="#4ADE80" opacity="0.7"/>
      <rect x="32" y="114" width="70" height="6" rx="3" fill="rgba(99,102,241,0.3)"/>
      <rect x="32" y="126" width="50" height="5" rx="2.5" fill="rgba(255,255,255,0.1)"/>
      <rect x="32" y="137" width="60" height="5" rx="2.5" fill="rgba(255,255,255,0.07)"/>
      <rect x="32" y="148" width="40" height="5" rx="2.5" fill="rgba(255,255,255,0.05)"/>
      <text x="75" y="176" textAnchor="middle" fill="#94A3B8" fontSize="10" fontFamily="Inter,sans-serif">Sender</text>

      {/* Right browser */}
      <rect x="290" y="80" width="110" height="100" rx="10" fill="#0F1623" stroke="rgba(34,211,238,0.4)" strokeWidth="1.5"/>
      <rect x="290" y="80" width="110" height="22" rx="10" fill="#151D2E"/>
      <rect x="290" y="92" width="110" height="10" rx="0" fill="#151D2E"/>
      <circle cx="304" cy="91" r="4" fill="#F87171" opacity="0.7"/>
      <circle cx="318" cy="91" r="4" fill="#FBBF24" opacity="0.7"/>
      <circle cx="332" cy="91" r="4" fill="#4ADE80" opacity="0.7"/>
      <rect x="302" y="114" width="70" height="6" rx="3" fill="rgba(34,211,238,0.3)"/>
      <rect x="302" y="126" width="50" height="5" rx="2.5" fill="rgba(255,255,255,0.1)"/>
      <rect x="302" y="137" width="60" height="5" rx="2.5" fill="rgba(255,255,255,0.07)"/>
      <rect x="302" y="148" width="40" height="5" rx="2.5" fill="rgba(255,255,255,0.05)"/>
      <text x="345" y="176" textAnchor="middle" fill="#94A3B8" fontSize="10" fontFamily="Inter,sans-serif">Receiver</text>

      {/* Animated data stream */}
      <path d="M 132 130 C 200 100, 220 160, 288 130"
        fill="none" stroke="url(#streamGrad)" strokeWidth="2"
        strokeDasharray="8 4"
        style={{ animation: 'flow 1.2s linear infinite' }}
      />
      <path d="M 132 130 C 200 100, 220 160, 288 130"
        fill="none" stroke="rgba(99,102,241,0.15)" strokeWidth="6"
      />

      {/* Lock in middle */}
      <circle cx="210" cy="130" r="22" fill="#080C14" stroke="rgba(99,102,241,0.3)" strokeWidth="1.5"/>
      <text x="210" y="135" textAnchor="middle" fontSize="16">🔒</text>

      {/* Floating packets */}
      <circle cx="165" cy="112" r="5" fill="#6366F1" opacity="0.8">
        <animate attributeName="cx" values="132;288" dur="2s" repeatCount="indefinite" begin="0s"/>
        <animate attributeName="opacity" values="0;1;1;0" dur="2s" repeatCount="indefinite"/>
      </circle>
      <circle cx="200" cy="148" r="4" fill="#22D3EE" opacity="0.7">
        <animate attributeName="cx" values="132;288" dur="2s" repeatCount="indefinite" begin="0.7s"/>
        <animate attributeName="opacity" values="0;1;1;0" dur="2s" repeatCount="indefinite" begin="0.7s"/>
      </circle>

      {/* Signal server below */}
      <rect x="160" y="210" width="100" height="36" rx="8" fill="#0F1623" stroke="var(--bg-border-mid)" strokeWidth="1"/>
      <text x="210" y="231" textAnchor="middle" fill="#475569" fontSize="10" fontFamily="Inter,sans-serif">Signaling server</text>
      <text x="210" y="241" textAnchor="middle" fill="#334155" fontSize="9" fontFamily="Inter,sans-serif">handshake only</text>
      <line x1="75" y1="180" x2="160" y2="218" stroke="rgba(71,85,105,0.4)" strokeWidth="1" strokeDasharray="3 3"/>
      <line x1="345" y1="180" x2="260" y2="218" stroke="rgba(71,85,105,0.4)" strokeWidth="1" strokeDasharray="3 3"/>

      <defs>
        <linearGradient id="streamGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#6366F1"/>
          <stop offset="100%" stopColor="#22D3EE"/>
        </linearGradient>
      </defs>
    </svg>
  );
}