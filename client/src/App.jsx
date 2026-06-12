import { useState, useEffect } from 'react';
import { useWebRTC } from './hooks/useWebRTC';
import DropZone from './components/DropZone';
import ProgressBar from './components/ProgressBar';
import StatusBadge from './components/StatusBadge';
import EncryptionPanel from './components/EncryptionPanel';

export default function App() {
  const {
    status, progress, speedKBs,
    roomId, fileName, errorMsg,
    chunksSent, chunksTotal,
    createRoom, joinRoom, startTransfer,
  } = useWebRTC();

  const [mode, setMode]           = useState(null);
  const [joinInput, setJoinInput] = useState('');
  const [copied, setCopied]       = useState(false);

  // Auto-join from URL
  useEffect(() => {
    const match = window.location.pathname.match(/\/room\/([a-f0-9]{8})/);
    if (match && window.location.hash.includes('key=')) {
      setMode('receive');
      joinRoom(match[1]);
    }
  }, []);

  const shareLink = roomId
    ? `${window.location.origin}/room/${roomId}${window.location.hash}`
    : null;

  function handleJoin() {
    const url    = joinInput.trim();
    const match  = url.match(/\/room\/([a-f0-9]{8})/);
    const id     = match ? match[1] : url.replace(/[^a-f0-9]/g, '').slice(0, 8);
    const keyMatch = url.match(/#key=([^&]+)/);
    if (keyMatch) window.location.hash = `key=${keyMatch[1]}`;
    if (id.length === 8) { setMode('receive'); joinRoom(id); }
  }

  function copyLink() {
    navigator.clipboard.writeText(shareLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  // Step indicator for sender
  const senderStep =
    !mode                          ? 0 :  // choose mode
    status === 'waiting'           ? 1 :  // waiting for peer
    status === 'peer-ready'        ? 2 :  // peer joined, pick file
    status === 'transferring'      ? 3 :  // sending
    status === 'done'              ? 4 : 1;

  return (
    <div style={{
      minHeight: '100vh', background: '#0f1117',
      color: '#f9fafb', display: 'flex',
      alignItems: 'center', justifyContent: 'center',
      fontFamily: 'system-ui, sans-serif', padding: '24px',
    }}>
      <div style={{ width: '100%', maxWidth: '560px' }}>

        {/* Header */}
        <div style={{ marginBottom: '28px' }}>
          <h1 style={{ fontSize: '26px', fontWeight: 700, margin: '0 0 6px' }}>
            P2P Web Share
          </h1>
          <p style={{ color: '#6b7280', fontSize: '14px', margin: 0 }}>
            Browser-to-browser · End-to-end encrypted · No file ever hits a server
          </p>
        </div>

        {/* Status badge */}
        <div style={{ marginBottom: '20px' }}>
          <StatusBadge status={status} />
        </div>

        {/* Error */}
        {errorMsg && (
          <div style={{
            background: '#1c0a0a', border: '1px solid #7f1d1d',
            color: '#f87171', padding: '12px 16px',
            borderRadius: '8px', marginBottom: '20px', fontSize: '14px',
          }}>
            ⚠ {errorMsg}
          </div>
        )}

        {/* ════════════════════════════════════════
            STEP 0 — Choose mode (landing)
        ════════════════════════════════════════ */}
        {!mode && status === 'idle' && (
          <div>
            <button
              onClick={() => { setMode('send'); createRoom(); }}
              style={{
                ...btnStyle('#4f46e5'),
                width: '100%', padding: '16px',
                fontSize: '16px', marginBottom: '12px',
                display: 'flex', alignItems: 'center',
                justifyContent: 'center', gap: '10px',
              }}
            >
              <span style={{ fontSize: '20px' }}>📤</span>
              Create a share room
            </button>

            <div style={{
              display: 'flex', alignItems: 'center',
              gap: '12px', margin: '16px 0',
            }}>
              <div style={{ flex: 1, height: '1px', background: '#1f2937' }} />
              <span style={{ color: '#4b5563', fontSize: '13px' }}>or join an existing room</span>
              <div style={{ flex: 1, height: '1px', background: '#1f2937' }} />
            </div>

            <div style={{ display: 'flex', gap: '8px' }}>
              <input
                value={joinInput}
                onChange={(e) => setJoinInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleJoin()}
                placeholder="Paste room link or ID"
                style={inputStyle}
              />
              <button onClick={handleJoin} style={btnStyle('#4f46e5')}>
                Join room
              </button>
            </div>
          </div>
        )}

        {/* ════════════════════════════════════════
            SENDER FLOW
        ════════════════════════════════════════ */}
        {mode === 'send' && (
          <div>

            {/* Step tracker */}
            {senderStep < 4 && (
              <StepTracker
                steps={['Room created', 'Peer joins', 'Pick file', 'Transfer']}
                current={senderStep}
              />
            )}

            {/* Step 1: Show share link, waiting */}
            {senderStep === 1 && shareLink && (
              <div style={{ marginTop: '20px' }}>
                <p style={{ color: '#9ca3af', fontSize: '14px', marginBottom: '10px' }}>
                  Share this link with the receiver. The{' '}
                  <code style={{ color: '#a5b4fc', background: '#1e1b4b', padding: '1px 5px', borderRadius: '4px' }}>
                    #key
                  </code>{' '}
                  fragment is never sent to any server.
                </p>
                <div style={{
                  background: '#111827', border: '1px solid #1f2937',
                  borderRadius: '10px', padding: '14px',
                }}>
                  <code style={{
                    display: 'block', color: '#a5b4fc', fontSize: '12px',
                    wordBreak: 'break-all', lineHeight: '1.7', marginBottom: '10px',
                  }}>
                    {shareLink}
                  </code>
                  <button onClick={copyLink} style={btnStyle(copied ? '#065f46' : '#4f46e5')}>
                    {copied ? '✓ Copied!' : 'Copy link'}
                  </button>
                </div>
                <div style={{
                  marginTop: '12px', color: '#6b7280', fontSize: '13px',
                  display: 'flex', alignItems: 'center', gap: '8px',
                }}>
                  <span style={{
                    display: 'inline-block', width: '8px', height: '8px',
                    borderRadius: '50%', background: '#3b82f6',
                    animation: 'ping 1.5s ease-in-out infinite',
                  }} />
                  Waiting for receiver to open the link…
                </div>
              </div>
            )}

            {/* Step 2: Peer joined — pick a file */}
            {senderStep === 2 && (
              <div style={{ marginTop: '20px' }}>
                <div style={{
                  background: '#052e16', border: '1px solid #166534',
                  borderRadius: '8px', padding: '12px 16px',
                  color: '#4ade80', fontSize: '14px', marginBottom: '16px',
                }}>
                  ⚡ Receiver is connected and ready. Pick the file to send.
                </div>
                <DropZone onFile={(file) => startTransfer(file)} />
              </div>
            )}

            {/* Steps 3 & 4: Transferring / Done */}
            {(senderStep === 3 || senderStep === 4) && (
              <div style={{ marginTop: '8px' }}>
                {fileName && (
                  <p style={{ color: '#6b7280', fontSize: '13px', marginBottom: '16px' }}>
                    File: <span style={{ color: '#e5e7eb' }}>{fileName}</span>
                  </p>
                )}
                <ProgressBar progress={progress} speedKBs={speedKBs} />
                {senderStep === 4 && (
                  <div style={{
                    marginTop: '12px', padding: '12px 16px',
                    background: '#052e16', border: '1px solid #166534',
                    borderRadius: '8px', color: '#4ade80', fontSize: '14px',
                  }}>
                    ✓ Transfer complete
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* ════════════════════════════════════════
            RECEIVER FLOW
        ════════════════════════════════════════ */}
        {mode === 'receive' && (
          <div>
            {status === 'waiting' && (
              <p style={{ color: '#9ca3af', fontSize: '14px' }}>
                Connecting to room…
              </p>
            )}

            {status === 'peer-ready' && (
              <div style={{
                background: '#052e16', border: '1px solid #166534',
                borderRadius: '8px', padding: '12px 16px',
                color: '#4ade80', fontSize: '14px',
              }}>
                ⚡ Connected to sender. Waiting for them to pick a file…
              </div>
            )}

            {(status === 'transferring' || status === 'done') && fileName && (
              <div style={{ marginTop: '8px' }}>
                <p style={{ color: '#6b7280', fontSize: '13px', marginBottom: '16px' }}>
                  Receiving: <span style={{ color: '#e5e7eb' }}>{fileName}</span>
                </p>
                <ProgressBar progress={progress} speedKBs={speedKBs} />
                {status === 'done' && (
                  <div style={{
                    marginTop: '12px', padding: '12px 16px',
                    background: '#052e16', border: '1px solid #166534',
                    borderRadius: '8px', color: '#4ade80', fontSize: '14px',
                  }}>
                    ✓ File downloaded successfully
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* ════════════════════════════════════════
            ENCRYPTION PANEL
            Shown to both sides once connected
        ════════════════════════════════════════ */}
        {mode && !['idle', 'error', 'disconnected'].includes(status) && (
          <EncryptionPanel
            chunksSent={chunksSent}
            chunksTotal={chunksTotal}
            status={status}
          />
        )}

        {/* Disconnected */}
        {status === 'disconnected' && (
          <div style={{
            marginTop: '16px', padding: '14px 16px',
            background: '#1c0a0a', border: '1px solid #7f1d1d',
            borderRadius: '8px', color: '#f87171', fontSize: '14px',
          }}>
            Connection lost.
            <button
              onClick={() => { window.location.hash = ''; window.location.href = '/'; }}
              style={{ ...btnStyle('#4f46e5'), marginLeft: '12px', padding: '6px 14px' }}
            >
              Start over
            </button>
          </div>
        )}

      </div>

      <style>{`
        @keyframes ping {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.4; transform: scale(1.4); }
        }
      `}</style>
    </div>
  );
}

/* ── Helper components ──────────────────────────────────── */

function StepTracker({ steps, current }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', marginBottom: '4px' }}>
      {steps.map((label, i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center', flex: i < steps.length - 1 ? 1 : 'none' }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div style={{
              width: '24px', height: '24px', borderRadius: '50%',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '11px', fontWeight: 700, flexShrink: 0,
              background: i < current ? '#4f46e5' : i === current ? '#6366f1' : '#1f2937',
              color: i <= current ? '#fff' : '#6b7280',
              border: i === current ? '2px solid #818cf8' : '2px solid transparent',
              transition: 'all 0.3s',
            }}>
              {i < current ? '✓' : i + 1}
            </div>
            <span style={{
              fontSize: '10px', marginTop: '4px', whiteSpace: 'nowrap',
              color: i === current ? '#a5b4fc' : i < current ? '#6366f1' : '#4b5563',
            }}>
              {label}
            </span>
          </div>
          {i < steps.length - 1 && (
            <div style={{
              flex: 1, height: '2px', margin: '0 4px', marginBottom: '16px',
              background: i < current ? '#4f46e5' : '#1f2937',
              transition: 'background 0.3s',
            }} />
          )}
        </div>
      ))}
    </div>
  );
}

const inputStyle = {
  flex: 1, background: '#1f2937',
  border: '1px solid #374151', borderRadius: '8px',
  padding: '10px 14px', color: '#f9fafb',
  fontSize: '14px', outline: 'none',
};

function btnStyle(bg) {
  return {
    background: bg, color: '#fff', border: 'none',
    borderRadius: '8px', padding: '10px 18px',
    cursor: 'pointer', fontSize: '14px', fontWeight: 500,
    whiteSpace: 'nowrap',
  };
}