import React from 'react';

const styles = {
  wrapper: {
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-lg)',
    padding: '20px 24px',
    display: 'flex',
    flexDirection: 'column',
    gap: 16,
    boxShadow: 'var(--shadow-card)',
    animation: 'fade-in-up .5s .3s ease both',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontFamily: 'var(--font-display)',
    fontWeight: 700,
    fontSize: 13,
    letterSpacing: '2px',
    textTransform: 'uppercase',
    color: 'var(--text-secondary)',
  },
  tag: {
    fontFamily: 'var(--font-mono)',
    fontSize: 10,
    letterSpacing: '1.5px',
    padding: '3px 9px',
    borderRadius: 3,
    border: '1px solid var(--border-bright)',
    color: 'var(--text-muted)',
    background: 'var(--bg-void)',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: 10,
  },
  statCard: {
    background: 'var(--bg-raised)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-md)',
    padding: '12px 14px',
    display: 'flex',
    flexDirection: 'column',
    gap: 6,
    position: 'relative',
    overflow: 'hidden',
    transition: 'border-color var(--transition)',
  },
  statAccentLine: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 2,
    borderRadius: '4px 4px 0 0',
  },
  statLabel: {
    fontFamily: 'var(--font-mono)',
    fontSize: 9,
    letterSpacing: '1.8px',
    color: 'var(--text-muted)',
    textTransform: 'uppercase',
  },
  statValue: {
    fontFamily: 'var(--font-mono)',
    fontSize: 26,
    lineHeight: 1,
    letterSpacing: '1px',
  },
  statSub: {
    fontFamily: 'var(--font-body)',
    fontSize: 11,
    color: 'var(--text-secondary)',
  },
  sparklineWrapper: {
    marginTop: 2,
    height: 24,
    display: 'flex',
    alignItems: 'flex-end',
    gap: 2,
  },
  sparkBar: {
    flex: 1,
    borderRadius: '2px 2px 0 0',
    minHeight: 2,
    transition: 'height .3s ease, background .3s ease',
  },
  divider: {
    width: '100%',
    height: 1,
    background: 'var(--border)',
  },
  statusRow: {
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
  },
  statusItem: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '8px 12px',
    background: 'var(--bg-raised)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-md)',
    transition: 'border-color .3s ease',
  },
  statusLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: 9,
    fontFamily: 'var(--font-mono)',
    fontSize: 11,
    color: 'var(--text-secondary)',
    letterSpacing: '.6px',
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: '50%',
    flexShrink: 0,
  },
  statusBadge: {
    fontFamily: 'var(--font-mono)',
    fontSize: 10,
    letterSpacing: '1.2px',
    padding: '3px 8px',
    borderRadius: 3,
    fontWeight: 700,
  },
};

function SparkBar({ value, max, color }) {
  const pct = Math.max(5, (value / Math.max(max, 1)) * 100);
  return (
    <div style={{
      ...styles.sparkBar,
      height: `${pct}%`,
      background: color,
      opacity: .7,
    }} />
  );
}

export default function StatsPanel({ vehiclesInLane, greenWaveActive, calculatedTime, history }) {
  const maxVehicles = 12;
  const vehiclePercent = Math.round((vehiclesInLane / maxVehicles) * 100);
  const congestionLevel = vehiclesInLane >= 8 ? 'HIGH' : vehiclesInLane >= 4 ? 'MED' : 'LOW';
  const congestionColor = vehiclesInLane >= 8 ? 'var(--red)' : vehiclesInLane >= 4 ? 'var(--amber)' : 'var(--green)';

  // Sparkline data
  const sparkMax = Math.max(...history.map(h => h.v), 1);

  return (
    <div style={styles.wrapper}>
      <div style={styles.header}>
        <span style={styles.title}>Traffic Analytics</span>
        <span style={styles.tag}>LIVE</span>
      </div>

      <div style={styles.grid}>
        {/* Vehicle count */}
        <div style={{
          ...styles.statCard,
          borderColor: 'var(--border-bright)',
          gridColumn: 'span 2',
        }}>
          <div style={{ ...styles.statAccentLine, background: 'var(--cyan)' }} />
          <span style={styles.statLabel}>Vehicles in ROI</span>
          <span style={{ ...styles.statValue, color: 'var(--cyan)' }}>
            {vehiclesInLane}
          </span>
          <span style={styles.statSub}>of {maxVehicles} threshold · {vehiclePercent}% occupancy</span>

          {/* Sparkline */}
          {history.length > 1 && (
            <div style={styles.sparklineWrapper}>
              {history.map((h, i) => (
                <SparkBar
                  key={i}
                  value={h.v}
                  max={sparkMax}
                  color='var(--cyan-dim)'
                />
              ))}
            </div>
          )}
        </div>

        {/* Congestion */}
        <div style={{ ...styles.statCard }}>
          <div style={{ ...styles.statAccentLine, background: congestionColor }} />
          <span style={styles.statLabel}>Congestion</span>
          <span style={{ ...styles.statValue, color: congestionColor, fontSize: 20 }}>
            {congestionLevel}
          </span>
        </div>

        {/* Calc time */}
        <div style={{ ...styles.statCard }}>
          <div style={{ ...styles.statAccentLine, background: 'var(--amber)' }} />
          <span style={styles.statLabel}>AI Calc. Time</span>
          <span style={{ ...styles.statValue, color: 'var(--amber)', fontSize: 20 }}>
            {Math.floor(calculatedTime)}s
          </span>
        </div>
      </div>

      <div style={styles.divider} />

      {/* Status items */}
      <div style={styles.statusRow}>
        <div style={{
          ...styles.statusItem,
          borderColor: greenWaveActive ? 'rgba(0,255,136,.3)' : 'var(--border)',
          background: greenWaveActive ? 'rgba(0,255,136,.05)' : 'var(--bg-raised)',
          animation: greenWaveActive ? 'wave-badge 1.5s infinite' : 'none',
        }}>
          <div style={styles.statusLeft}>
            <div style={{
              ...styles.statusDot,
              background: greenWaveActive ? 'var(--green)' : 'var(--text-muted)',
              boxShadow: greenWaveActive ? '0 0 6px var(--green)' : 'none',
              animation: greenWaveActive ? 'pulse-green 1.5s infinite' : 'none',
            }} />
            GREEN WAVE — NODE B
          </div>
          <span style={{
            ...styles.statusBadge,
            background: greenWaveActive ? 'rgba(0,255,136,.12)' : 'var(--bg-void)',
            color: greenWaveActive ? 'var(--green)' : 'var(--text-muted)',
            border: `1px solid ${greenWaveActive ? 'var(--green-mid)' : 'var(--border)'}`,
          }}>
            {greenWaveActive ? 'ACTIVE' : 'STANDBY'}
          </span>
        </div>

        <div style={{
          ...styles.statusItem,
          borderColor: vehiclesInLane >= 8 ? 'rgba(255,170,0,.3)' : 'var(--border)',
          background: vehiclesInLane >= 8 ? 'rgba(255,170,0,.04)' : 'var(--bg-raised)',
        }}>
          <div style={styles.statusLeft}>
            <div style={{
              ...styles.statusDot,
              background: vehiclesInLane >= 8 ? 'var(--amber)' : 'var(--text-muted)',
              boxShadow: vehiclesInLane >= 8 ? '0 0 6px var(--amber)' : 'none',
            }} />
            OVERFLOW THRESHOLD
          </div>
          <span style={{
            ...styles.statusBadge,
            background: vehiclesInLane >= 8 ? 'rgba(255,170,0,.12)' : 'var(--bg-void)',
            color: vehiclesInLane >= 8 ? 'var(--amber)' : 'var(--text-muted)',
            border: `1px solid ${vehiclesInLane >= 8 ? 'var(--amber)' : 'var(--border)'}`,
          }}>
            {vehiclesInLane >= 8 ? 'EXCEEDED' : 'NORMAL'}
          </span>
        </div>
      </div>
    </div>
  );
}