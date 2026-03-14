import React from 'react';

const styles = {
  banner: {
    display: 'flex',
    alignItems: 'center',
    gap: 14,
    padding: '12px 22px',
    borderRadius: 'var(--radius-md)',
    border: '1px solid rgba(255,46,76,.5)',
    marginBottom: 16,
    animation: 'emergency-flash .8s infinite',
    position: 'relative',
    overflow: 'hidden',
  },
  icon: {
    fontSize: 22,
    flexShrink: 0,
    animation: 'blink 0.7s infinite',
  },
  textBlock: {
    flex: 1,
  },
  title: {
    fontFamily: 'var(--font-display)',
    fontWeight: 900,
    fontSize: 16,
    letterSpacing: '3px',
    color: 'var(--red)',
    textTransform: 'uppercase',
    lineHeight: 1.2,
  },
  sub: {
    fontFamily: 'var(--font-mono)',
    fontSize: 10,
    color: 'rgba(255,46,76,.7)',
    letterSpacing: '1.5px',
    marginTop: 3,
  },
  badge: {
    fontFamily: 'var(--font-mono)',
    fontSize: 11,
    letterSpacing: '1.5px',
    padding: '5px 12px',
    background: 'rgba(255,46,76,.15)',
    border: '1px solid var(--red)',
    borderRadius: 'var(--radius-sm)',
    color: 'var(--red)',
    flexShrink: 0,
  },
};

export default function EmergencyBanner({ visible }) {
  if (!visible) return null;
  return (
    <div style={styles.banner}>
      <span style={styles.icon}>🚨</span>
      <div style={styles.textBlock}>
        <div style={styles.title}>Emergency Vehicle Detected</div>
        <div style={styles.sub}>CLEARING ALL NODES — PRIORITY OVERRIDE IN EFFECT</div>
      </div>
      <div style={styles.badge}>PRIORITY</div>
    </div>
  );
}