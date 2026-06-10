export default function ProgressBar({ progress, speedKBs }) {
  const speedLabel = speedKBs > 1024
    ? `${(speedKBs / 1024).toFixed(1)} MB/s`
    : `${speedKBs} KB/s`;

  return (
    <div style={{ width: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
        <span style={{ color: '#e5e7eb', fontSize: '14px' }}>{progress}%</span>
        <span style={{ color: '#9ca3af', fontSize: '14px' }}>{speedLabel}</span>
      </div>
      <div style={{ background: '#374151', borderRadius: '9999px', height: '8px' }}>
        <div style={{
          width: `${progress}%`,
          height: '100%',
          background: 'linear-gradient(90deg, #6366f1, #8b5cf6)',
          borderRadius: '9999px',
          transition: 'width 0.3s ease',
        }} />
      </div>
    </div>
  );
}