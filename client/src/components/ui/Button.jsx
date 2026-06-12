export default function Button({
  children, onClick, variant = 'primary',
  size = 'md', fullWidth = false, disabled = false, style: extra = {}
}) {
  const base = {
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
    gap: '8px', fontFamily: 'var(--font-sans)', fontWeight: 500,
    border: 'none', borderRadius: 'var(--radius-md)',
    cursor: disabled ? 'not-allowed' : 'pointer',
    opacity: disabled ? 0.5 : 1,
    transition: 'all 0.15s',
    width: fullWidth ? '100%' : 'auto',
    whiteSpace: 'nowrap',
  };

  const sizes = {
    sm: { padding: '7px 14px', fontSize: '13px' },
    md: { padding: '10px 20px', fontSize: '14px' },
    lg: { padding: '13px 28px', fontSize: '16px' },
  };

  const variants = {
    primary:  { background: 'var(--indigo)', color: '#fff' },
    secondary:{ background: 'var(--bg-elevated)', color: 'var(--text-primary)', border: '1px solid var(--bg-border-mid)' },
    ghost:    { background: 'transparent', color: 'var(--text-secondary)', border: '1px solid var(--bg-border)' },
    danger:   { background: 'var(--red-dim)', color: 'var(--red)', border: '1px solid rgba(248,113,113,0.2)' },
    success:  { background: 'var(--green-dim)', color: 'var(--green)', border: '1px solid rgba(74,222,128,0.2)' },
  };

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{ ...base, ...sizes[size], ...variants[variant], ...extra }}
    >
      {children}
    </button>
  );
}