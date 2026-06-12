export default function Badge({ children, variant = 'default' }) {
  const variants = {
    default: { background: 'var(--bg-elevated)', color: 'var(--text-secondary)', border: '1px solid var(--bg-border)' },
    indigo:  { background: 'var(--indigo-dim)',  color: 'var(--indigo-light)',   border: '1px solid rgba(99,102,241,0.25)' },
    cyan:    { background: 'var(--cyan-dim)',     color: 'var(--cyan)',           border: '1px solid rgba(34,211,238,0.25)' },
    green:   { background: 'var(--green-dim)',    color: 'var(--green)',          border: '1px solid rgba(74,222,128,0.25)' },
    red:     { background: 'var(--red-dim)',      color: 'var(--red)',            border: '1px solid rgba(248,113,113,0.25)' },
  };
  return (
    <span style={{
      ...variants[variant],
      display: 'inline-flex', alignItems: 'center', gap: '5px',
      padding: '3px 10px', borderRadius: '999px',
      fontSize: '12px', fontWeight: 500,
    }}>
      {children}
    </span>
  );
}