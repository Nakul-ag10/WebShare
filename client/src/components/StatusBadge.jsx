const COLORS = {
  idle:         { bg: '#1f2937', text: '#9ca3af' },
  waiting:      { bg: '#1e3a5f', text: '#60a5fa' },
  'peer-ready': { bg: '#1a2e1a', text: '#4ade80' },
  connected:    { bg: '#14532d', text: '#4ade80' },
  transferring: { bg: '#312e81', text: '#a5b4fc' },
  done:         { bg: '#14532d', text: '#4ade80' },
  error:        { bg: '#450a0a', text: '#f87171' },
  disconnected: { bg: '#450a0a', text: '#f87171' },
};

const LABELS = {
  idle:         'Ready',
  waiting:      'Waiting for peer…',
  'peer-ready': '⚡ Peer connected — pick a file',
  connected:    'Connected',
  transferring: 'Transferring…',
  done:         'Complete',
  error:        'Error',
  disconnected: 'Peer disconnected',
};

export default function StatusBadge({ status }) {
  const c = COLORS[status] || COLORS.idle;
  return (
    <span style={{
      background: c.bg, color: c.text,
      borderRadius: '9999px', padding: '4px 14px',
      fontSize: '13px', fontWeight: 500,
      display: 'inline-block',
      transition: 'all 0.3s',
    }}>
      {LABELS[status] || status}
    </span>
  );
}