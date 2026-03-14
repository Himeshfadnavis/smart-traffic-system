import React from 'react';

const styles = {
  bar: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '0 28px',
    height: 60,
    background: 'var(--bg-panel)',
    borderBottom: '1px solid var(--border)',
    position: 'sticky',
    top: 0,
    zIndex: 200,
    flexShrink: 0,
  },
  left: {
    display: 'flex',
    alignItems: 'center',
    gap: 14,
  },
  logoBox: {
    width: 36,
    height: 36,
    border: '2px solid var(--cyan-dim)',
    borderRadius: 6,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  logoInner: {
    width: 16,
    height: 16,
    background: 'var(--cyan)',
    clipPath: 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)',
  },
  brandName: {
    fontFamily: 'var(--font-display)',
    fontWeight: 900,
    fontSize: 22,
    letterSpacing: '2.5px',
    textTransform: 'uppercase',
    color: 'var(--text-primary)',
    lineHeight: 1,
  },
  brandAccent: {
    color: 'var(--cyan)',
  },
  brandSub: {
    fontFamily: 'var(--font-mono)',
    fontSize: 10,
    color: 'var(--text-muted)',
    letterSpacing: '1.8px',
    marginTop: 2,
  },
  center: {
    display: 'flex',
    gap: 32,
    alignItems: 'center',
  },
  statusPill: {
    display: 'flex',
    alignItems: 'center',
    gap: 7,
    fontFamily: 'var(--font-mono)',
    fontSize: 11,
    color: 'var(--text-secondary)',
    letterSpacing: '.8px',
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: '50%',
    flexShrink: 0,
  },
  right: {
    display: 'flex',
    alignItems: 'center',
    gap: 20,
  },
  clock: {
    fontFamily: 'var(--font-mono)',
    fontSize: 13,
    color: 'var(--text-code)',
    letterSpacing: '1px',
  },
  nodeBadge: {
    fontFamily: 'var(--font-display)',
    fontWeight: 700,
    fontSize: 12,
    letterSpacing: '1.5px',
    padding: '4px 12px',
    border: '1px solid var(--border-bright)',
    borderRadius: 'var(--radius-sm)',
    color: 'var(--text-secondary)',
    background: 'var(--bg-raised)',
  },
};

function Clock() {
  const [time, setTime] = React.useState(new Date());
  React.useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  return (
    <span style={styles.clock}>
      {time.toLocaleTimeString('en-IN', { hour12: false })}
    </span>
  );
}

export default function TopBar({ connected }) {
  return (
    <header style={styles.bar}>
      <div style={styles.left}>
        <div style={styles.logoBox}>
          <div style={styles.logoInner} />
        </div>
        <div>
          <div style={styles.brandName}>
            Traffic<span style={styles.brandAccent}>OS</span>
          </div>
          <div style={styles.brandSub}>ADAPTIVE SIGNAL CONTROL</div>
        </div>
      </div>

      <div style={styles.center}>
        <div style={styles.statusPill}>
          <div style={{
            ...styles.dot,
            background: connected ? 'var(--green)' : 'var(--red)',
            boxShadow: connected
              ? '0 0 6px var(--green)'
              : '0 0 6px var(--red)',
            animation: connected ? 'pulse-green 2s infinite' : 'blink 1s infinite',
          }} />
          {connected ? 'BACKEND CONNECTED' : 'BACKEND OFFLINE'}
        </div>

        <div style={styles.statusPill}>
          <div style={{ ...styles.dot, background: 'var(--cyan)', boxShadow: '0 0 6px var(--cyan)' }} />
          INTERSECTION — NODE A / B
        </div>

        <div style={styles.statusPill}>
          <div style={{ ...styles.dot, background: 'var(--amber)', boxShadow: '0 0 6px var(--amber)' }} />
          YOLOV8 ACTIVE
        </div>
      </div>

      <div style={styles.right}>
        <Clock />
        <div style={styles.nodeBadge}>v2.0.0</div>
      </div>
    </header>
  );
}