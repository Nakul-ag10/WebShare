import { useState } from 'react';
import { useWebRTC } from './hooks/useWebRTC';
import DropZone from './components/DropZone';
import ProgressBar from './components/ProgressBar';
import StatusBadge from './components/StatusBadge';

const BASE_URL = window.location.origin;

export default function App() {
  const { status, progress, speedKBs, roomId, fileName, errorMsg, createRoom, joinRoom } = useWebRTC();
  const [mode, setMode] = useState(null); // 'send' | 'receive'
  const [joinInput, setJoinInput] = useState('');

  // Auto-detect if URL has a room ID
  // e.g. http://localhost:5173/room/a3f9b1c2
  useState(() => {
    const match = window.location.pathname.match(/\/room\/([a-f0-9]{8})/);
    if (match) {
      setMode('receive');
      joinRoom(match[1]);
    }
  }, []);

  const shareLink = roomId ? `${BASE_URL}/room/${roomId}` : null;

  function handleFile(file) {
    setMode('send');
    createRoom(file);
  }

  function handleJoin() {
    const id = joinInput.trim().replace(/.*\/room\//, ''); // accept full link or just ID
    if (id) { setMode('receive'); joinRoom(id); }
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: '#111827',
      color: '#f9fafb',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: 'system-ui, sans-serif',
      padding: '24px',
    }}>
      <div style={{ width: '100%', maxWidth: '480px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: 600, marginBottom: '8px' }}>
          P2P Web Share
        </h1>
        <p style={{ color: '#9ca3af', marginBottom: '32px', fontSize: '14px' }}>
          Direct browser-to-browser file transfer. No server ever sees your file.
        </p>

        <div style={{ marginBottom: '16px' }}>
          <StatusBadge status={status} />
        </div>

        {errorMsg && (
          <div style={{
            background: '#450a0a', color: '#f87171',
            padding: '12px 16px', borderRadius: '8px', marginBottom: '16px', fontSize: '14px'
          }}>
            {errorMsg}
          </div>
        )}

        {/* SEND SIDE */}
        {(!mode || mode === 'send') && status === 'idle' && (
          <DropZone onFile={handleFile} />
        )}

        {mode === 'send' && status === 'waiting' && shareLink && (
          <div>
            <p style={{ color: '#9ca3af', fontSize: '14px', marginBottom: '8px' }}>
              Share this link with the receiver:
            </p>
            <div style={{
              background: '#1f2937', borderRadius: '8px',
              padding: '12px', display: 'flex', gap: '8px', alignItems: 'center'
            }}>
              <code style={{ flex: 1, color: '#a5b4fc', fontSize: '13px', wordBreak: 'break-all' }}>
                {shareLink}
              </code>
              <button
                onClick={() => navigator.clipboard.writeText(shareLink)}
                style={{
                  background: '#4f46e5', color: '#fff', border: 'none',
                  borderRadius: '6px', padding: '6px 12px', cursor: 'pointer', fontSize: '13px'
                }}
              >
                Copy
              </button>
            </div>
            <p style={{ color: '#6b7280', fontSize: '13px', marginTop: '8px' }}>
              File: <span style={{ color: '#e5e7eb' }}>{fileName}</span>
            </p>
          </div>
        )}

        {/* RECEIVE SIDE — manual join */}
        {!mode && (
          <div style={{ marginTop: '24px' }}>
            <p style={{ color: '#9ca3af', fontSize: '14px', marginBottom: '8px' }}>
              Or join a room to receive a file:
            </p>
            <div style={{ display: 'flex', gap: '8px' }}>
              <input
                value={joinInput}
                onChange={(e) => setJoinInput(e.target.value)}
                placeholder="Paste room link or ID"
                style={{
                  flex: 1, background: '#1f2937', border: '1px solid #374151',
                  borderRadius: '8px', padding: '10px 14px', color: '#f9fafb',
                  fontSize: '14px', outline: 'none',
                }}
              />
              <button
                onClick={handleJoin}
                style={{
                  background: '#4f46e5', color: '#fff', border: 'none',
                  borderRadius: '8px', padding: '10px 20px', cursor: 'pointer',
                }}
              >
                Join
              </button>
            </div>
          </div>
        )}

        {/* PROGRESS — shown on both sides during transfer */}
        {(status === 'transferring' || status === 'done') && (
          <div style={{ marginTop: '24px' }}>
            {fileName && (
              <p style={{ color: '#9ca3af', fontSize: '14px', marginBottom: '12px' }}>
                {status === 'done' ? '✓' : '⟳'} {fileName}
              </p>
            )}
            <ProgressBar progress={progress} speedKBs={speedKBs} />
            {status === 'done' && (
              <p style={{ color: '#4ade80', marginTop: '12px', fontSize: '14px' }}>
                {mode === 'receive' ? 'File downloaded!' : 'Transfer complete!'}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}