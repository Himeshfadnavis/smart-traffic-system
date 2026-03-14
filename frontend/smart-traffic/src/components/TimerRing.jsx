import React, { useMemo } from 'react';

const styles = {
  wrapper: {
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-lg)',
    padding: '20px 24px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 16,
    boxShadow: 'var(--shadow-card)',
    animation: 'fade-in-up .5s .2s ease both',
  },
  header: {
    width: '100%',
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
  ringWrapper: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerContent: {
    position: 'absolute',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 2,
    pointerEvents: 'none',
  },
  timerValue: {
    fontFamily: 'var(--font-mono)',
    fontSize: 36,
    letterSpacing: '2px',
    lineHeight: 1,
    transition: 'color .4s ease',
  },
  timerSub: {
    fontFamily: 'var(--font-mono)',
    fontSize: 9,
    letterSpacing: '2px',
    color: 'var(--text-muted)',
    textTransform: 'uppercase',
  },
  phaseRow: {
    display: 'flex',
    gap: 8,
    width: '100%',
  },
  phaseBar: {
    flex: 1,
    height: 4,
    borderRadius: 2,
    transition: 'background .4s ease, box-shadow .4s ease',
  },
  legendRow: {
    display: 'flex',
    justifyContent: 'space-between',
    width: '100%',
    gap: 8,
  },
  legendItem: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: 3,
    alignItems: 'center',
    background: 'var(--bg-raised)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-md)',
    padding: '8px 6px',
  },
  legendLabel: {
    fontFamily: 'var(--font-mono)',
    fontSize: 9,
    letterSpacing: '1.2px',
    color: 'var(--text-muted)',
    textTransform: 'uppercase',
  },
  legendVal: {
    fontFamily: 'var(--font-mono)',
    fontSize: 14,
    letterSpacing: '1px',
    color: 'var(--text-code)',
  },
};

const RADIUS = 70;
const STROKE  = 8;
const CIRC    = 2 * Math.PI * RADIUS;

export default function TimerRing({ signalState, lockedGreenTime, redWaitTimer, calculatedTime }) {
  const isGreen = signalState === 'GREEN';

  // Determine max and current values for progress ring
  const maxTime  = isGreen ? Math.max(calculatedTime, 1) : 10;
  const currTime = isGreen ? lockedGreenTime : redWaitTimer;
  const progress = Math.max(0, Math.min(1, currTime / maxTime));

  const dashOffset = CIRC * (1 - progress);

  const ringColor   = isGreen ? 'var(--green)' : 'var(--red)';
  const timerColor  = isGreen ? 'var(--green)' : 'var(--red)';
  const glowFilter  = isGreen
    ? 'drop-shadow(0 0 8px rgba(0,255,136,.7))'
    : 'drop-shadow(0 0 8px rgba(255,46,76,.7))';

  const displaySeconds = Math.max(0, Math.ceil(currTime));

  return (
    <div style={styles.wrapper}>
      <div style={styles.header}>
        <span style={styles.title}>Countdown Timer</span>
        <span style={styles.tag}>PHASE CLOCK</span>
      </div>

      {/* SVG ring */}
      <div style={styles.ringWrapper}>
        <svg width={180} height={180} style={{ transform: 'rotate(-90deg)' }}>
          {/* Background track */}
          <circle
            cx={90} cy={90}
            r={RADIUS}
            fill="none"
            stroke="var(--bg-raised)"
            strokeWidth={STROKE}
          />
          {/* Ticks */}
          {Array.from({ length: 60 }, (_, i) => {
            const angle = (i / 60) * 360;
            const rad   = (angle * Math.PI) / 180;
            const isMain = i % 5 === 0;
            const r1 = RADIUS + STROKE + 4;
            const r2 = r1 + (isMain ? 6 : 3);
            return (
              <line
                key={i}
                x1={90 + r1 * Math.cos(rad)}
                y1={90 + r1 * Math.sin(rad)}
                x2={90 + r2 * Math.cos(rad)}
                y2={90 + r2 * Math.sin(rad)}
                stroke={isMain ? 'var(--border-bright)' : 'var(--border)'}
                strokeWidth={isMain ? 1.5 : 1}
              />
            );
          })}
          {/* Progress arc */}
          <circle
            cx={90} cy={90}
            r={RADIUS}
            fill="none"
            stroke={ringColor}
            strokeWidth={STROKE}
            strokeDasharray={CIRC}
            strokeDashoffset={dashOffset}
            strokeLinecap="round"
            style={{
              transition: 'stroke-dashoffset .5s ease, stroke .5s ease',
              filter: glowFilter,
            }}
          />
        </svg>

        {/* Center text */}
        <div style={styles.centerContent}>
          <span style={{ ...styles.timerValue, color: timerColor, animation: 'tick-in .3s ease' }}>
            {displaySeconds}
          </span>
          <span style={styles.timerSub}>seconds</span>
        </div>
      </div>

      {/* Phase indicator bars */}
      <div style={styles.phaseRow}>
        <div style={{
          ...styles.phaseBar,
          background: !isGreen ? 'var(--red)' : 'var(--red-dim)',
          boxShadow: !isGreen ? '0 0 8px var(--red)' : 'none',
        }} />
        <div style={{
          ...styles.phaseBar,
          background: '#1a1200',
          flex: '.3',
        }} />
        <div style={{
          ...styles.phaseBar,
          background: isGreen ? 'var(--green)' : 'var(--green-dim)',
          boxShadow: isGreen ? '0 0 8px var(--green)' : 'none',
        }} />
      </div>

      {/* Legend */}
      <div style={styles.legendRow}>
        <div style={styles.legendItem}>
          <span style={styles.legendLabel}>Max Green</span>
          <span style={{ ...styles.legendVal, color: 'var(--green-mid)' }}>60s</span>
        </div>
        <div style={styles.legendItem}>
          <span style={styles.legendLabel}>Base Green</span>
          <span style={styles.legendVal}>10s</span>
        </div>
        <div style={styles.legendItem}>
          <span style={styles.legendLabel}>Red Wait</span>
          <span style={{ ...styles.legendVal, color: 'var(--red-mid)' }}>10s</span>
        </div>
      </div>
    </div>
  );
}