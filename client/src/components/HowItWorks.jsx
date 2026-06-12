const STEPS = [
  {
    n: '01',
    title: 'Create a room',
    desc: 'Click "Start sharing." A unique room is generated and an AES-256 key is created in your browser. The key is appended to your share link as a URL hash — never sent to our server.',
    detail: 'Room ID + #key generated locally',
    color: 'var(--indigo)',
  },
  {
    n: '02',
    title: 'Receiver joins',
    desc: 'Share the link via any channel. When the receiver opens it, their browser extracts the key from the URL hash and a direct WebRTC connection is negotiated between your two browsers.',
    detail: 'Direct P2P handshake via STUN',
    color: 'var(--cyan)',
  },
  {
    n: '03',
    title: 'Pick and send',
    desc: 'Once connected, drop your file. It\'s sliced into 64KB chunks, each encrypted with AES-GCM and SHA-256 verified. The receiver assembles and downloads the file automatically.',
    detail: 'Encrypted chunks, verified on arrival',
    color: 'var(--green)',
  },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" style={{
      padding: '64px 24px',
      borderTop: '1px solid var(--bg-border)',
      borderBottom: '1px solid var(--bg-border)',
      background: 'var(--bg-surface)',
    }}>
      <div style={{ maxWidth: '900px', margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: '48px' }}>
          <p style={{ color: 'var(--indigo-light)', fontSize: '13px', fontWeight: 600, letterSpacing: '0.08em', marginBottom: '10px' }}>
            HOW IT WORKS
          </p>
          <h2 style={{ fontSize: 'clamp(24px, 4vw, 36px)', fontWeight: 700, letterSpacing: '-0.02em' }}>
            Three steps, zero servers
          </h2>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0' }}>
          {STEPS.map((step, i) => (
            <div key={step.n} style={{ display: 'flex', gap: '24px', alignItems: 'flex-start' }}>

              {/* Timeline */}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flexShrink: 0 }}>
                <div style={{
                  width: '44px', height: '44px', borderRadius: '50%',
                  background: 'var(--bg-elevated)',
                  border: `1.5px solid ${step.color}`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontFamily: 'var(--font-mono)', fontWeight: 700,
                  fontSize: '13px', color: step.color,
                }}>
                  {step.n}
                </div>
                {i < STEPS.length - 1 && (
                  <div style={{ width: '1px', height: '40px', background: 'var(--bg-border-mid)', margin: '8px 0' }} />
                )}
              </div>

              {/* Content */}
              <div style={{ paddingBottom: i < STEPS.length - 1 ? '40px' : '0' }}>
                <h3 style={{ fontWeight: 600, fontSize: '17px', marginBottom: '8px', marginTop: '10px' }}>
                  {step.title}
                </h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '14px', lineHeight: 1.7, marginBottom: '10px' }}>
                  {step.desc}
                </p>
                <span style={{
                  fontFamily: 'var(--font-mono)', fontSize: '12px',
                  color: step.color, background: `${step.color}18`,
                  padding: '3px 10px', borderRadius: '999px',
                  border: `1px solid ${step.color}30`,
                }}>
                  {step.detail}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}