import { useRef, useState } from 'react';
import Button from './Button';

export default function DropZone({ onFile }) {
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef(null);

  function handleDrop(e) {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) onFile(file);
  }

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      onClick={() => inputRef.current.click()}
      style={{
        border: `1.5px dashed ${dragging ? 'var(--indigo)' : 'var(--bg-border-mid)'}`,
        borderRadius: 'var(--radius-lg)',
        padding: '40px 24px',
        textAlign: 'center',
        cursor: 'pointer',
        background: dragging ? 'var(--indigo-dim)' : 'var(--bg-surface)',
        transition: 'all 0.2s',
      }}
    >
      <div style={{ fontSize: '32px', marginBottom: '12px' }}>📂</div>
      <p style={{ color: 'var(--text-primary)', fontWeight: 500, marginBottom: '4px' }}>
        {dragging ? 'Drop to send' : 'Drop a file here'}
      </p>
      <p style={{ color: 'var(--text-muted)', fontSize: '13px', marginBottom: '16px' }}>
        or click to browse · max 50MB
      </p>
      <Button variant="secondary" size="sm">Choose file</Button>
      <input ref={inputRef} type="file" style={{ display: 'none' }} onChange={(e) => { if (e.target.files[0]) onFile(e.target.files[0]); }} />
    </div>
  );
}