export default function Card({ children, style: extra = {}, glow = false }) {
  return (
    <div style={{
      background: 'var(--bg-surface)',
      border: '1px solid var(--bg-border)',
      borderRadius: 'var(--radius-lg)',
      padding: '24px',
      boxShadow: glow ? '0 0 0 1px var(--indigo-dim), 0 4px 24px rgba(99,102,241,0.08)' : 'none',
      ...extra,
    }}>
      {children}
    </div>
  );
}