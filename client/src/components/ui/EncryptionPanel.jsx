export default function EncryptionPanel({ chunksSent, chunksTotal, status }) {
  const isTransferring = status === 'transferring';
  const isDone = status === 'done';

  return (
    <div style={{ marginTop: '20px', display: 'flex', flexDirection: 'column', gap: '10px' }}>

      {/* Zero-knowledge banner */}
      <div style={{
        background: 'var(--green-dim)',
        border: '1px solid rgba(74,222,128,0.2)',
        borderRadius: 'var(--radius-md)',
        padding: '14px 16px',
      }}>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
          <span style={{ fontSize: '16px', marginTop: '1px', flexShrink: 0 }}>🔒</span>
          <div>
            <div style={{ color: 'var(--green)', fontWeight: 600, fontSize: '12px', letterSpacing: '0.06em', marginBottom: '4px' }}>
              ZERO-KNOWLEDGE ENCRYPTION
            </div>
            <div style={{ color: '#86efac', fontSize: '13px', lineHeight: '1.6' }}>
              Encrypted with <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--green)' }}>AES-GCM-256</span> in your browser.
              The key lives only in the URL <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--green)', background: 'rgba(74,222,128,0.1)', padding: '1px 5px', borderRadius: '4px' }}>#hash</span> — never sent to any server.
            </div>
            <div style={{ display: 'flex', gap: '8px', marginTop: '10px', flexWrap: 'wrap' }}>
              {[['AES-GCM 256', 'Cipher'], ['SHA-256', 'Integrity'], ['#hash key', 'Zero-server']].map(([label, sub]) => (
                <div key={label} style={{
                  background: 'rgba(74,222,128,0.08)', border: '1px solid rgba(74,222,128,0.15)',
                  borderRadius: 'var(--radius-sm)', padding: '5px 10px', textAlign: 'center',
                }}>
                  <div style={{ fontFamily: 'var(--font-mono)', color: 'var(--green)', fontSize: '11px', fontWeight: 600 }}>{label}</div>
                  <div style={{ color: 'var(--text-muted)', fontSize: '11px' }}>{sub}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Chunk counter */}
      {(isTransferring || isDone) && (
        <div style={{
          background: 'var(--bg-elevated)', border: '1px solid var(--bg-border)',
          borderRadius: 'var(--radius-md)', padding: '14px 16px',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        }}>
          <div>
            <div style={{ color: 'var(--text-muted)', fontSize: '12px', marginBottom: '4px' }}>
              {isDone ? 'Chunks encrypted + verified' : 'Encrypting…'}
            </div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '20px', fontWeight: 600, color: isDone ? 'var(--green)' : 'var(--indigo-light)' }}>
              {chunksSent}
              <span style={{ color: 'var(--text-muted)', fontSize: '14px' }}> / {chunksTotal || '?'}</span>
            </div>
          </div>
          <ChunkBars count={chunksSent} done={isDone} />
        </div>
      )}
    </div>
  );
}

function ChunkBars({ count, done }) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: '3px', height: '28px' }}>
      {Array.from({ length: 8 }).map((_, i) => {
        const chunkNum = count - (7 - i);
        const filled = chunkNum > 0;
        const isLatest = chunkNum === count && !done;
        return (
          <div key={i} style={{
            width: '5px',
            height: `${8 + (i / 7) * 20}px`,
            borderRadius: '3px',
            background: filled ? (done ? 'var(--green)' : 'var(--indigo)') : 'var(--bg-surface)',
            animation: isLatest ? 'chunk-pop 0.25s ease-out' : 'none',
            transition: 'background 0.3s',
          }} />
        );
      })}
    </div>
  );
}