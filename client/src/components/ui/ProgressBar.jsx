export default function ProgressBar({ progress, speedKBs }) {
  const speed = speedKBs > 1024
    ? `${(speedKBs / 1024).toFixed(1)} MB/s`
    : `${speedKBs} KB/s`;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
        <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
          {progress}% complete
        </span>
        <span style={{ fontSize: '13px', fontFamily: 'var(--font-mono)', color: 'var(--cyan)' }}>
          {speedKBs > 0 ? speed : '—'}
        </span>
      </div>
      <div style={{
        height: '6px', borderRadius: '999px',
        background: 'var(--bg-elevated)', overflow: 'hidden',
      }}>
        <div style={{
          height: '100%', borderRadius: '999px',
          width: `${progress}%`,
          background: 'linear-gradient(90deg, var(--indigo), var(--cyan))',
          transition: 'width 0.3s ease',
          boxShadow: '0 0 8px rgba(34,211,238,0.4)',
        }} />
      </div>
    </div>
  );
}