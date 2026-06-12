import Badge from './ui/Badge';
import Button from './ui/Button';

export default function Navbar() {
  return (
    <nav style={{
      position: 'sticky', top: 0, zIndex: 50,
      background: 'rgba(8,12,20,0.85)',
      backdropFilter: 'blur(12px)',
      borderBottom: '1px solid var(--bg-border)',
      padding: '0 24px',
    }}>
      <div style={{
        maxWidth: '1100px', margin: '0 auto',
        height: '60px', display: 'flex',
        alignItems: 'center', justifyContent: 'space-between',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ fontSize: '20px' }}>⚡</span>
          <span style={{ fontWeight: 700, fontSize: '17px', letterSpacing: '-0.02em' }}>
            P2P<span style={{ color: 'var(--indigo-light)' }}>Share</span>
          </span>
          <Badge variant="indigo">Beta</Badge>
        </div>
        <Button
          variant="primary"
          size="sm"
          onClick={() => document.getElementById('app-section')?.scrollIntoView({ behavior: 'smooth' })}
        >
          Send a file →
        </Button>
      </div>
    </nav>
  );
}