export default function Footer() {
  return (
    <footer style={{
      borderTop: '1px solid var(--bg-border)',
      padding: '32px 24px',
    }}>
      <div style={{
        maxWidth: '1100px', margin: '0 auto',
        display: 'flex', alignItems: 'center',
        justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '16px' }}>⚡</span>
          <span style={{ fontWeight: 700, fontSize: '15px' }}>
            P2P<span style={{ color: 'var(--indigo-light)' }}>Share</span>
          </span>
          <span style={{ color: 'var(--text-muted)', fontSize: '13px', marginLeft: '4px' }}>
            · No servers. No storage. No surveillance.
          </span>
        </div>
        <div style={{ display: 'flex', gap: '20px' }}>
          {[
            ['WebRTC', 'https://developer.mozilla.org/en-US/docs/Web/API/WebRTC_API'],
            ['Web Crypto API', 'https://developer.mozilla.org/en-US/docs/Web/API/Web_Crypto_API'],
            ['GitHub', 'https://github.com'],
          ].map(([label, href]) => (
            <a key={label} href={href} target="_blank" rel="noreferrer" style={{
              color: 'var(--text-muted)', fontSize: '13px',
              textDecoration: 'none',
            }}>
              {label}
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}