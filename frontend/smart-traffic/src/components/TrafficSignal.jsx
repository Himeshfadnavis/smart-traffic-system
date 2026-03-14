import React, { useEffect, useRef } from 'react';

const styles = {
  wrapper: {
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-lg)',
    padding: '20px 24px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 20,
    boxShadow: 'var(--shadow-card)',
    animation: 'fade-in-up .5s .1s ease both',
    position: 'relative',
    overflow: 'hidden',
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
  nodeTag: {
    fontFamily: 'var(--font-mono)',
    fontSize: 10,
    letterSpacing: '1.5px',
    padding: '3px 9px',
    borderRadius: 3,
    border: '1px solid var(--border-bright)',
    color: 'var(--text-muted)',
    background: 'var(--bg-void)',
  },
  housingOuter: {
    width: 80,
    background: 'linear-gradient(160deg, #1a2534, #0d1520)',
    border: '2px solid #1e3040',
    borderRadius: 40,
    padding: '14px 10px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 10,
    boxShadow: '0 8px 32px rgba(0,0,0,.6), inset 0 1px 0 rgba(255,255,255,.04)',
    position: 'relative',
  },
  lens: {
    width: 44,
    height: 44,
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    transition: 'box-shadow 0.5s ease, background 0.5s ease',
    flexShrink: 0,
  },
  lensInner: {
    width: 34,
    height: 34,
    borderRadius: '50%',
    transition: 'background 0.5s ease',
  },
  stateLabel: {
    fontFamily: 'var(--font-display)',
    fontWeight: 900,
    fontSize: 28,
    letterSpacing: '3px',
    textTransform: 'uppercase',
    lineHeight: 1,
    transition: 'color .5s ease',
  },
  stateSubtitle: {
    fontFamily: 'var(--font-mono)',
    fontSize: 10,
    letterSpacing: '2px',
    color: 'var(--text-muted)',
    textTransform: 'uppercase',
    marginTop: 2,
    textAlign: 'center',
  },
  divider: {
    width: '100%',
    height: 1,
    background: 'var(--border)',
  },
  metaRow: {
    width: '100%',
    display: 'flex',
    justifyContent: 'space-between',
    gap: 10,
  },
  metaCell: {
    flex: 1,
    background: 'var(--bg-raised)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-md)',
    padding: '8px 10px',
    display: 'flex',
    flexDirection: 'column',
    gap: 4,
  },
  metaKey: {
    fontFamily: 'var(--font-mono)',
    fontSize: 9,
    letterSpacing: '1.5px',
    color: 'var(--text-muted)',
    textTransform: 'uppercase',
  },
  metaVal: {
    fontFamily: 'var(--font-mono)',
    fontSize: 16,
    letterSpacing: '1px',
    color: 'var(--text-code)',
    lineHeight: 1.1,
  },
  bgGlow: {
    position: 'absolute',
    top: '30%',
    left: '50%',
    transform: 'translateX(-50%)',
    width: 200,
    height: 200,
    borderRadius: '50%',
    pointerEvents: 'none',
    transition: 'background .6s ease',
    filter: 'blur(60px)',
    opacity: .25,
    zIndex: 0,
  },
};

export default function TrafficSignal({ signalState, lockedGreenTime, redWaitTimer, calculatedTime }) {
  const isGreen = signalState === 'GREEN';

  const redLens   = isGreen ? '#1a0508' : '#ff2e4c';
  const greenLens = isGreen ? '#00ff88' : '#021a0c';

  const redGlow   = isGreen ? 'none' : '0 0 18px var(--red), 0 0 40px rgba(255,46,76,.4)';
  const greenGlow = isGreen ? '0 0 18px var(--green), 0 0 40px rgba(0,255,136,.4)' : 'none';

  const activeColor = isGreen ? 'var(--green)' : 'var(--red)';
  const bgGlowColor = isGreen ? 'var(--green)' : 'var(--red)';

  return (
    <div style={styles.wrapper}>
      {/* Background ambient glow */}
      <div style={{ ...styles.bgGlow, background: bgGlowColor }} />

      <div style={{ ...styles.header, position: 'relative', zIndex: 1 }}>
        <span style={styles.title}>Signal State</span>
        <span style={styles.nodeTag}>NODE A</span>
      </div>

      {/* Housing */}
      <div style={{ ...styles.housingOuter, position: 'relative', zIndex: 1 }}>
        {/* Red lens */}
        <div style={{
          ...styles.lens,
          background: isGreen ? '#0e1620' : 'rgba(255,46,76,.12)',
          boxShadow: redGlow,
          animation: !isGreen ? 'pulse-red 1.6s infinite' : 'none',
        }}>
          <div style={{ ...styles.lensInner, background: redLens }} />
        </div>

        {/* Amber lens (always dimmed) */}
        <div style={{
          ...styles.lens,
          background: '#0e1620',
          boxShadow: 'none',
        }}>
          <div style={{ ...styles.lensInner, background: '#1a1200' }} />
        </div>

        {/* Green lens */}
        <div style={{
          ...styles.lens,
          background: isGreen ? 'rgba(0,255,136,.10)' : '#0e1620',
          boxShadow: greenGlow,
          animation: isGreen ? 'pulse-green 1.6s infinite' : 'none',
        }}>
          <div style={{ ...styles.lensInner, background: greenLens }} />
        </div>
      </div>

      {/* State label */}
      <div style={{ textAlign: 'center', position: 'relative', zIndex: 1 }}>
        <div style={{ ...styles.stateLabel, color: activeColor, animation: 'tick-in .3s ease' }}>
          {signalState}
        </div>
        <div style={styles.stateSubtitle}>
          {isGreen ? 'VEHICLES MAY PROCEED' : 'HOLD — COUNTING DOWN'}
        </div>
      </div>

      <div style={{ ...styles.divider, position: 'relative', zIndex: 1 }} />

      {/* Meta cells */}
      <div style={{ ...styles.metaRow, position: 'relative', zIndex: 1 }}>
        <div style={styles.metaCell}>
          <span style={styles.metaKey}>
            {isGreen ? 'Time Left' : 'Wait Timer'}
          </span>
          <span style={{
            ...styles.metaVal,
            color: isGreen ? 'var(--green)' : 'var(--red)',
            fontSize: 20,
          }}>
            {isGreen
              ? `${Math.max(0, Math.floor(lockedGreenTime))}s`
              : `${Math.max(0, Math.floor(redWaitTimer))}s`}
          </span>
        </div>
        <div style={styles.metaCell}>
          <span style={styles.metaKey}>Calc. Time</span>
          <span style={styles.metaVal}>{Math.floor(calculatedTime)}s</span>
        </div>
      </div>
    </div>
  );
}