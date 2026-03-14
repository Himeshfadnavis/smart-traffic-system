import React from 'react';

const styles = {
  wrapper: {
    display: 'flex',
    gap: 12,
    animation: 'fade-in-up .5s .4s ease both',
  },
  card: {
    flex: 1,
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-lg)',
    padding: '14px 20px',
    display: 'flex',
    alignItems: 'center',
    gap: 16,
    boxShadow: 'var(--shadow-card)',
    transition: 'border-color .4s ease',
    position: 'relative',
    overflow: 'hidden',
  },
  cardGlow: {
    position: 'absolute',
    inset: 0,
    pointerEvents: 'none',
    transition: 'opacity .5s ease',
  },
  nodeLabel: {
    fontFamily: 'var(--font-display)',
    fontWeight: 900,
    fontSize: 11,
    letterSpacing: '2.5px',
    color: 'var(--text-muted)',
    textTransform: 'uppercase',
    flexShrink: 0,
    minWidth: 64,
  },
  divider: {
    width: 1,
    height: 36,
    background: 'var(--border)',
    flexShrink: 0,
  },
  signalMini: {
    display: 'flex',
    gap: 5,
    flexShrink: 0,
  },
  lensSmall: {
    width: 12,
    height: 12,
    borderRadius: '50%',
    transition: 'background .4s ease, box-shadow .4s ease',
  },
  stateText: {
    fontFamily: 'var(--font-display)',
    fontWeight: 900,
    fontSize: 18,
    letterSpacing: '2px',
    textTransform: 'uppercase',
    transition: 'color .4s ease',
    lineHeight: 1,
    flexShrink: 0,
  },
  metaGroup: {
    display: 'flex',
    gap: 18,
    flex: 1,
    flexWrap: 'wrap',
  },
  metaItem: {
    display: 'flex',
    flexDirection: 'column',
    gap: 2,
  },
  metaKey: {
    fontFamily: 'var(--font-mono)',
    fontSize: 9,
    letterSpacing: '1.4px',
    color: 'var(--text-muted)',
    textTransform: 'uppercase',
  },
  metaVal: {
    fontFamily: 'var(--font-mono)',
    fontSize: 14,
    color: 'var(--text-code)',
    letterSpacing: '.8px',
  },
  statusPill: {
    fontFamily: 'var(--font-mono)',
    fontSize: 10,
    letterSpacing: '1.2px',
    padding: '4px 10px',
    borderRadius: 'var(--radius-sm)',
    fontWeight: 700,
    flexShrink: 0,
    marginLeft: 'auto',
  },
};

function NodeCard({ nodeId, signalState, timer, vehicles, downstream, greenWave }) {
  const isGreen = signalState === 'GREEN';
  const color   = isGreen ? 'var(--green)' : 'var(--red)';
  const dimColor= isGreen ? 'var(--green-dim)' : 'var(--red-dim)';

  return (
    <div style={{
      ...styles.card,
      borderColor: isGreen ? 'rgba(0,255,136,.25)' : 'rgba(255,46,76,.20)',
    }}>
      {/* Ambient card glow */}
      <div style={{
        ...styles.cardGlow,
        background: isGreen
          ? 'radial-gradient(ellipse at 50% 120%, rgba(0,255,136,.06) 0%, transparent 70%)'
          : 'radial-gradient(ellipse at 50% 120%, rgba(255,46,76,.06) 0%, transparent 70%)',
      }} />

      <span style={styles.nodeLabel}>{nodeId}</span>
      <div style={styles.divider} />

      {/* Mini signal */}
      <div style={styles.signalMini}>
        <div style={{
          ...styles.lensSmall,
          background: isGreen ? '#1a0508' : 'var(--red)',
          boxShadow: isGreen ? 'none' : '0 0 6px var(--red)',
        }} />
        <div style={{ ...styles.lensSmall, background: '#1a1200' }} />
        <div style={{
          ...styles.lensSmall,
          background: isGreen ? 'var(--green)' : '#021a0c',
          boxShadow: isGreen ? '0 0 6px var(--green)' : 'none',
        }} />
      </div>

      <span style={{ ...styles.stateText, color }}>{signalState}</span>
      <div style={styles.divider} />

      {/* Meta */}
      <div style={styles.metaGroup}>
        <div style={styles.metaItem}>
          <span style={styles.metaKey}>Timer</span>
          <span style={{ ...styles.metaVal, color }}>{Math.max(0, Math.floor(timer))}s</span>
        </div>
        {vehicles !== undefined && (
          <div style={styles.metaItem}>
            <span style={styles.metaKey}>Vehicles</span>
            <span style={styles.metaVal}>{vehicles}</span>
          </div>
        )}
        <div style={styles.metaItem}>
          <span style={styles.metaKey}>Mode</span>
          <span style={styles.metaVal}>{downstream ? 'DOWNSTREAM' : 'PRIMARY'}</span>
        </div>
        {greenWave !== undefined && (
          <div style={styles.metaItem}>
            <span style={styles.metaKey}>Green Wave</span>
            <span style={{ ...styles.metaVal, color: greenWave ? 'var(--green)' : 'var(--text-muted)' }}>
              {greenWave ? 'ACTIVE' : 'STANDBY'}
            </span>
          </div>
        )}
      </div>

      <div style={{
        ...styles.statusPill,
        background: isGreen ? 'rgba(0,255,136,.10)' : 'rgba(255,46,76,.10)',
        color: isGreen ? 'var(--green)' : 'var(--red)',
        border: `1px solid ${isGreen ? 'var(--green-mid)' : 'var(--red-mid)'}`,
      }}>
        {isGreen ? '● OPEN' : '● HOLD'}
      </div>
    </div>
  );
}

export default function NodeStatusBar({ data }) {
  // Node B: downstream — mirrors green wave logic
  const nodeBState  = data.green_wave_active ? 'GREEN' : 'RED';
  const nodeBTimer  = data.green_wave_active ? data.locked_green_time : data.red_wait_timer;

  return (
    <div style={styles.wrapper}>
      <NodeCard
        nodeId="NODE A"
        signalState={data.signal_state}
        timer={data.signal_state === 'GREEN' ? data.locked_green_time : data.red_wait_timer}
        vehicles={data.vehicles_in_lane}
        downstream={false}
        greenWave={data.green_wave_active}
      />
      <NodeCard
        nodeId="NODE B"
        signalState={nodeBState}
        timer={nodeBTimer}
        downstream={true}
        greenWave={data.green_wave_active}
      />
    </div>
  );
}