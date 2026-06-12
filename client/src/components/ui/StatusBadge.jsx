import Badge from './Badge';

const CONFIG = {
  idle:         { variant: 'default', dot: '#475569', label: 'Ready' },
  waiting:      { variant: 'indigo',  dot: '#6366F1', label: 'Waiting for peer…', pulse: true },
  'peer-ready': { variant: 'cyan',    dot: '#22D3EE', label: '⚡ Peer connected', pulse: true },
  connected:    { variant: 'green',   dot: '#4ADE80', label: 'Connected' },
  transferring: { variant: 'indigo',  dot: '#6366F1', label: 'Transferring…', pulse: true },
  done:         { variant: 'green',   dot: '#4ADE80', label: '✓ Complete' },
  error:        { variant: 'red',     dot: '#F87171', label: 'Error' },
  disconnected: { variant: 'red',     dot: '#F87171', label: 'Disconnected' },
};

export default function StatusBadge({ status }) {
  const c = CONFIG[status] || CONFIG.idle;
  return (
    <Badge variant={c.variant}>
      <span style={{
        width: '6px', height: '6px', borderRadius: '50%',
        background: c.dot, flexShrink: 0,
        animation: c.pulse ? 'pulse-dot 1.4s ease-in-out infinite' : 'none',
      }} />
      {c.label}
    </Badge>
  );
}