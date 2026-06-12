import Card from './ui/Card';

const FEATURES = [
  {
    icon: '🔒',
    title: 'Zero-knowledge encryption',
    desc: 'AES-GCM 256-bit encryption happens in your browser. The key lives only in your URL — never transmitted to any server.',
    tag: 'AES-GCM 256',
    tagColor: 'var(--green)',
  },
  {
    icon: '⚡',
    title: 'True peer-to-peer',
    desc: 'WebRTC creates a direct channel between browsers. Your file never touches our infrastructure — not even for a millisecond.',
    tag: 'WebRTC',
    tagColor: 'var(--indigo-light)',
  },
  {
    icon: '✅',
    title: 'Chunk integrity',
    desc: 'Every 64KB chunk is SHA-256 hashed before sending and verified on arrival. Zero-tolerance for data corruption.',
    tag: 'SHA-256',
    tagColor: 'var(--cyan)',
  },
  {
    icon: '🚀',
    title: 'No accounts, no limits',
    desc: 'No sign-up, no storage quotas, no subscription. Create a room, share the link, transfer your file.',
    tag: 'Instant',
    tagColor: '#FBBF24',
  },
  {
    icon: '🛡️',
    title: 'Nothing stored',
    desc: 'When the transfer ends, everything disappears. No copy on a server, no logs, nothing to breach or subpoena.',
    tag: 'Ephemeral',
    tagColor: 'var(--green)',
  },
  {
    icon: '🌐',
    title: 'Works everywhere',
    desc: 'Any modern browser, any device, any network. No app install, no plugin, no desktop client required.',
    tag: 'Universal',
    tagColor: 'var(--indigo-light)',
  },
];

export default function FeatureGrid() {
  return (
    <section style={{ padding: '64px 24px', maxWidth: '1100px', margin: '0 auto' }}>
      <div style={{ textAlign: 'center', marginBottom: '48px' }}>
        <p style={{ color: 'var(--indigo-light)', fontSize: '13px', fontWeight: 600, letterSpacing: '0.08em', marginBottom: '10px' }}>
          WHY P2PSHARE
        </p>
        <h2 style={{ fontSize: 'clamp(24px, 4vw, 36px)', fontWeight: 700, letterSpacing: '-0.02em' }}>
          Built different by design
        </h2>
        <p style={{ color: 'var(--text-secondary)', marginTop: '12px', maxWidth: '480px', margin: '12px auto 0', fontSize: '16px' }}>
          Google Drive and Dropbox route your files through their servers.
          P2PShare doesn't.
        </p>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: '16px',
      }}>
        {FEATURES.map((f) => (
          <Card key={f.title} style={{ transition: 'border-color 0.2s' }}>
            <div style={{ fontSize: '28px', marginBottom: '14px' }}>{f.icon}</div>
            <div style={{
              fontFamily: 'var(--font-mono)', fontSize: '11px',
              color: f.tagColor, letterSpacing: '0.06em',
              marginBottom: '8px', fontWeight: 600,
            }}>
              {f.tag}
            </div>
            <h3 style={{ fontWeight: 600, fontSize: '15px', marginBottom: '8px' }}>
              {f.title}
            </h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '14px', lineHeight: 1.65 }}>
              {f.desc}
            </p>
          </Card>
        ))}
      </div>
    </section>
  );
}