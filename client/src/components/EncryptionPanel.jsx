import { useEffect, useRef } from 'react';

export default function EncryptionPanel({ chunksSent, chunksTotal, status }) {
  const isActive    = status === 'transferring';
  const isDone      = status === 'done';
  const showCounter = isActive || isDone;

  // Animated lock pulse ref
  const lockRef = useRef(null);

  useEffect(() => {
    if (!lockRef.current) return;
    if (isActive) {
      lockRef.current.style.animation = 'lockPulse 1.2s ease-in-out infinite';
    } else {
      lockRef.current.style.animation = 'none';
    }
  }, [isActive]);

  return (
    <div style={{ marginTop: '24px' }}>

      {/* Zero-Knowledge banner — always visible */}
      <div style={{
        background: '#0d1f0f',
        border: '1px solid #166534',
        borderRadius: '10px',
        padding: '14px 16px',
        marginBottom: showCounter ? '12px' : '0',
      }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
          <span
            ref={lockRef}
            style={{
              fontSize: '20px',
              flexShrink: 0,
              marginTop: '1px',
              display: 'inline-block',
            }}
          >
            🔒
          </span>
          <div>
            <div style={{
              color: '#4ade80', fontWeight: 600,
              fontSize: '13px', marginBottom: '4px',
              letterSpacing: '0.05em',
            }}>
              ZERO-KNOWLEDGE ENCRYPTION
            </div>
            <div style={{ color: '#86efac', fontSize: '13px', lineHeight: '1.6' }}>
              Your file is encrypted with <strong style={{ color: '#bbf7d0' }}>AES-GCM 256-bit</strong> directly
              in your browser before any data leaves your device. The encryption key exists
              only in the <code style={{
                background: '#052e16', color: '#4ade80',
                padding: '1px 5px', borderRadius: '4px', fontSize: '12px'
              }}>#hash</code> fragment of the share URL — which browsers
              never send to servers. <strong style={{ color: '#bbf7d0' }}>Not even the signaling
              server can read your file.</strong>
            </div>
            <div style={{
              display: 'flex', gap: '16px', marginTop: '10px', flexWrap: 'wrap'
            }}>
              {[
                ['AES-GCM 256', 'Encryption cipher'],
                ['SHA-256', 'Chunk integrity'],
                ['URL #hash key', 'Zero server knowledge'],
              ].map(([label, sub]) => (
                <div key={label} style={{
                  background: '#052e16', borderRadius: '6px',
                  padding: '6px 10px', textAlign: 'center',
                }}>
                  <div style={{ color: '#4ade80', fontWeight: 600, fontSize: '12px' }}>
                    {label}
                  </div>
                  <div style={{ color: '#6b7280', fontSize: '11px', marginTop: '2px' }}>
                    {sub}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Chunk encryption counter */}
      {showCounter && (
        <div style={{
          background: '#111827',
          border: '1px solid #1f2937',
          borderRadius: '10px',
          padding: '14px 16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
        }}>
          <div>
            <div style={{ color: '#9ca3af', fontSize: '12px', marginBottom: '4px' }}>
              {isDone ? 'Chunks encrypted & verified' : 'Encrypting chunks'}
            </div>
            <div style={{
              fontFamily: 'monospace',
              fontSize: '22px',
              fontWeight: 700,
              color: isDone ? '#4ade80' : '#a5b4fc',
            }}>
              {chunksSent}
              <span style={{ color: '#374151', fontSize: '16px' }}>
                {' '}/ {chunksTotal || '?'}
              </span>
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ color: '#9ca3af', fontSize: '12px', marginBottom: '4px' }}>
              Chunk size
            </div>
            <div style={{
              fontFamily: 'monospace',
              fontSize: '16px',
              color: '#6b7280',
            }}>
              64 KB
            </div>
          </div>
          {/* Mini chunk visualizer — last 8 chunks as animated bars */}
          <ChunkVisualizer count={chunksSent} done={isDone} />
        </div>
      )}

      <style>{`
        @keyframes lockPulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.15); }
        }
        @keyframes chunkPop {
          0% { transform: scaleY(0.3); opacity: 0.4; }
          60% { transform: scaleY(1.15); }
          100% { transform: scaleY(1); opacity: 1; }
        }
      `}</style>
    </div>
  );
}

// Shows last 8 chunks as animated bars
function ChunkVisualizer({ count, done }) {
  const bars = 8;
  return (
    <div style={{
      display: 'flex', alignItems: 'flex-end',
      gap: '3px', height: '32px',
    }}>
      {Array.from({ length: bars }).map((_, i) => {
        const chunkNum = count - (bars - 1 - i);
        const filled = chunkNum > 0;
        const isLatest = chunkNum === count && !done;
        return (
          <div
            key={i}
            style={{
              width: '6px',
              height: `${10 + (i / bars) * 22}px`,
              borderRadius: '3px',
              background: filled
                ? done ? '#4ade80' : '#6366f1'
                : '#1f2937',
              animation: isLatest ? 'chunkPop 0.25s ease-out' : 'none',
              transition: 'background 0.3s',
            }}
          />
        );
      })}
    </div>
  );
}