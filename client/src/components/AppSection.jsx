import { useState, useEffect } from 'react';
import { useWebRTC } from '../hooks/useWebRTC';
import Button from './ui/Button';
import Card from './ui/Card';
import DropZone from './ui/DropZone';
import ProgressBar from './ui/ProgressBar';
import StatusBadge from './ui/StatusBadge';
import EncryptionPanel from './ui/EncryptionPanel';

export default function AppSection() {
  const {
    status, progress, speedKBs,
    roomId, fileName, errorMsg,
    chunksSent, chunksTotal,
    createRoom, joinRoom, startTransfer,
  } = useWebRTC();

  const [mode, setMode]           = useState(null);
  const [joinInput, setJoinInput] = useState('');
  const [copied, setCopied]       = useState(false);

  useEffect(() => {
    const match = window.location.pathname.match(/\/room\/([a-f0-9]{8})/);
    if (match && window.location.hash.includes('key=')) {
      setMode('receive');
      joinRoom(match[1]);
      // Scroll to app section
      setTimeout(() => document.getElementById('app-section')?.scrollIntoView({ behavior: 'smooth' }), 300);
    }
  }, []);

  const shareLink = roomId
    ? `${window.location.origin}/room/${roomId}${window.location.hash}`
    : null;

  function handleJoin() {
    const url      = joinInput.trim();
    const match    = url.match(/\/room\/([a-f0-9]{8})/);
    const id       = match ? match[1] : url.replace(/[^a-f0-9]/g, '').slice(0, 8);
    const keyMatch = url.match(/#key=([^&]+)/);
    if (keyMatch) window.location.hash = `key=${keyMatch[1]}`;
    if (id.length === 8) { setMode('receive'); joinRoom(id); }
  }

  function copyLink() {
    navigator.clipboard.writeText(shareLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  }

  const senderStep =
    status === 'waiting'      ? 1 :
    status === 'peer-ready'   ? 2 :
    status === 'transferring' ? 3 :
    status === 'done'         ? 4 : 0;

  return (
    <section id="app-section" style={{
      padding: '64px 24px 80px',
      maxWidth: '640px', margin: '0 auto',
    }}>
      <div style={{ textAlign: 'center', marginBottom: '36px' }}>
        <p style={{ color: 'var(--indigo-light)', fontSize: '13px', fontWeight: 600, letterSpacing: '0.08em', marginBottom: '10px' }}>
          TRANSFER
        </p>
        <h2 style={{ fontSize: 'clamp(22px, 3vw, 30px)', fontWeight: 700, letterSpacing: '-0.02em' }}>
          Send a file now
        </h2>
      </div>

      <Card glow>

        {/* Status row */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
          <StatusBadge status={status} />
          {mode && status !== 'done' && status !== 'error' && (
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--text-muted)' }}>
              {mode === 'send' ? 'Sender' : 'Receiver'}
            </span>
          )}
        </div>

        {/* Error */}
        {errorMsg && (
          <div style={{
            background: 'var(--red-dim)', border: '1px solid rgba(248,113,113,0.2)',
            borderRadius: 'var(--radius-md)', padding: '12px 14px',
            color: 'var(--red)', fontSize: '14px', marginBottom: '16px',
          }}>
            ⚠ {errorMsg}
          </div>
        )}

        {/* ── Landing ── */}
        {!mode && status === 'idle' && (
          <>
            <Button fullWidth size="lg" onClick={() => { setMode('send'); createRoom(); }}
              style={{ marginBottom: '12px' }}>
              📤 Create a share room
            </Button>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', margin: '16px 0' }}>
              <div style={{ flex: 1, height: '1px', background: 'var(--bg-border)' }} />
              <span style={{ color: 'var(--text-muted)', fontSize: '12px' }}>or join a room to receive</span>
              <div style={{ flex: 1, height: '1px', background: 'var(--bg-border)' }} />
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <input
                value={joinInput}
                onChange={(e) => setJoinInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleJoin()}
                placeholder="Paste room link or ID"
                style={{
                  flex: 1, background: 'var(--bg-elevated)',
                  border: '1px solid var(--bg-border-mid)',
                  borderRadius: 'var(--radius-md)', padding: '10px 14px',
                  color: 'var(--text-primary)', fontSize: '14px', outline: 'none',
                  fontFamily: 'var(--font-sans)',
                }}
              />
              <Button onClick={handleJoin}>Join</Button>
            </div>
          </>
        )}

        {/* ── Sender: Step tracker ── */}
        {mode === 'send' && senderStep > 0 && senderStep < 4 && (
          <StepTracker step={senderStep} />
        )}

        {/* ── Sender: Share link ── */}
        {mode === 'send' && senderStep === 1 && shareLink && (
          <div style={{ marginTop: '16px' }}>
            <p style={{ color: 'var(--text-secondary)', fontSize: '13px', marginBottom: '10px' }}>
              Share this link. The <code style={{ color: 'var(--cyan)', fontFamily: 'var(--font-mono)', fontSize: '12px' }}>#key</code> fragment never reaches the server.
            </p>
            <div style={{
              background: 'var(--bg-elevated)', border: '1px solid var(--bg-border-mid)',
              borderRadius: 'var(--radius-md)', padding: '12px 14px', marginBottom: '10px',
            }}>
              <code style={{
                display: 'block', color: 'var(--indigo-light)',
                fontSize: '12px', wordBreak: 'break-all',
                lineHeight: '1.7', fontFamily: 'var(--font-mono)',
              }}>
                {shareLink}
              </code>
            </div>
            <Button variant={copied ? 'success' : 'primary'} onClick={copyLink} size="sm">
              {copied ? '✓ Copied!' : 'Copy link'}
            </Button>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '14px' }}>
              <span style={{
                width: '7px', height: '7px', borderRadius: '50%',
                background: 'var(--indigo)', display: 'inline-block',
                animation: 'pulse-dot 1.4s ease-in-out infinite',
              }} />
              <span style={{ color: 'var(--text-muted)', fontSize: '13px' }}>
                Waiting for receiver to open the link…
              </span>
            </div>
          </div>
        )}

        {/* ── Sender: Peer ready, pick file ── */}
        {mode === 'send' && senderStep === 2 && (
          <div style={{ marginTop: '16px' }}>
            <div style={{
              background: 'rgba(34,211,238,0.08)', border: '1px solid rgba(34,211,238,0.2)',
              borderRadius: 'var(--radius-md)', padding: '10px 14px',
              color: 'var(--cyan)', fontSize: '13px', marginBottom: '16px',
            }}>
              ⚡ Receiver is connected — pick a file to send
            </div>
            <DropZone onFile={startTransfer} />
          </div>
        )}

        {/* ── Receiver: waiting ── */}
        {mode === 'receive' && status === 'waiting' && (
          <div style={{ color: 'var(--text-muted)', fontSize: '14px', textAlign: 'center', padding: '16px 0' }}>
            <span style={{ animation: 'spin 1s linear infinite', display: 'inline-block', marginRight: '8px' }}>⟳</span>
            Connecting to room…
          </div>
        )}

        {/* ── Receiver: peer ready ── */}
        {mode === 'receive' && status === 'peer-ready' && (
          <div style={{
            background: 'rgba(34,211,238,0.08)', border: '1px solid rgba(34,211,238,0.2)',
            borderRadius: 'var(--radius-md)', padding: '12px 14px',
            color: 'var(--cyan)', fontSize: '14px',
          }}>
            ⚡ Connected to sender — waiting for them to pick a file…
          </div>
        )}

        {/* ── Transfer progress (both sides) ── */}
        {(status === 'transferring' || (status === 'done' && progress > 0)) && (
          <div>
            {fileName && (
              <p style={{ color: 'var(--text-muted)', fontSize: '13px', marginBottom: '14px' }}>
                {mode === 'send' ? 'Sending' : 'Receiving'}:{' '}
                <span style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-mono)', fontSize: '12px' }}>
                  {fileName}
                </span>
              </p>
            )}
            <ProgressBar progress={progress} speedKBs={speedKBs} />
            {status === 'done' && (
              <div style={{
                marginTop: '14px', background: 'var(--green-dim)',
                border: '1px solid rgba(74,222,128,0.2)',
                borderRadius: 'var(--radius-md)', padding: '12px 14px',
                color: 'var(--green)', fontSize: '14px',
              }}>
                ✓ {mode === 'receive' ? 'File downloaded' : 'Transfer complete'}
                <div style={{ color: 'var(--text-muted)', fontSize: '12px', marginTop: '3px', fontFamily: 'var(--font-mono)' }}>
                  AES-GCM encrypted · SHA-256 verified
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── Disconnected ── */}
        {status === 'disconnected' && (
          <div style={{
            background: 'var(--red-dim)', border: '1px solid rgba(248,113,113,0.2)',
            borderRadius: 'var(--radius-md)', padding: '12px 14px',
            color: 'var(--red)', fontSize: '14px',
          }}>
            Connection lost.
            <Button
              variant="ghost" size="sm"
              onClick={() => { window.location.hash = ''; window.location.href = '/'; }}
              style={{ marginLeft: '12px' }}
            >
              Start over
            </Button>
          </div>
        )}

        {/* Encryption panel — shown once connected */}
        {mode && !['idle', 'error', 'disconnected'].includes(status) && (
          <EncryptionPanel chunksSent={chunksSent} chunksTotal={chunksTotal} status={status} />
        )}

      </Card>
    </section>
  );
}

function StepTracker({ step }) {
  const steps = ['Room created', 'Peer joins', 'Pick file', 'Transfer'];
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '0', marginBottom: '4px' }}>
      {steps.map((label, i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center', flex: i < steps.length - 1 ? '1' : 'none' }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div style={{
              width: '26px', height: '26px', borderRadius: '50%',
              background: i < step ? 'var(--indigo)' : i === step ? 'var(--bg-elevated)' : 'var(--bg-elevated)',
              border: `1.5px solid ${i < step ? 'var(--indigo)' : i === step ? 'var(--indigo-light)' : 'var(--bg-border-mid)'}`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '11px', fontWeight: 700,
              color: i < step ? '#fff' : i === step ? 'var(--indigo-light)' : 'var(--text-muted)',
              transition: 'all 0.3s', flexShrink: 0,
            }}>
              {i < step ? '✓' : i + 1}
            </div>
            <span style={{
              fontSize: '10px', marginTop: '4px', whiteSpace: 'nowrap',
              color: i === step ? 'var(--indigo-light)' : i < step ? 'var(--text-secondary)' : 'var(--text-muted)',
            }}>
              {label}
            </span>
          </div>
          {i < steps.length - 1 && (
            <div style={{
              flex: 1, height: '1.5px', margin: '0 4px', marginBottom: '18px',
              background: i < step ? 'var(--indigo)' : 'var(--bg-border)',
              transition: 'background 0.3s',
            }} />
          )}
        </div>
      ))}
    </div>
  );
}