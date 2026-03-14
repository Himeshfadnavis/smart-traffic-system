import React, { useState } from 'react';

const styles = {
  wrapper: {
    display: 'flex',
    flexDirection: 'column',
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-lg)',
    overflow: 'hidden',
    flex: 1,
    minWidth: 0,
    boxShadow: 'var(--shadow-card)',
    animation: 'fade-in-up .5s ease both',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '12px 18px',
    borderBottom: '1px solid var(--border)',
    background: 'var(--bg-raised)',
    flexShrink: 0,
  },
  headerLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
  },
  recDot: {
    width: 8,
    height: 8,
    borderRadius: '50%',
    background: 'var(--red)',
    boxShadow: '0 0 8px var(--red)',
    animation: 'blink 1.2s infinite',
    flexShrink: 0,
  },
  label: {
    fontFamily: 'var(--font-display)',
    fontWeight: 700,
    fontSize: 13,
    letterSpacing: '1.5px',
    color: 'var(--text-primary)',
    textTransform: 'uppercase',
  },
  badge: {
    fontFamily: 'var(--font-mono)',
    fontSize: 10,
    padding: '2px 8px',
    borderRadius: 3,
    border: '1px solid var(--border-bright)',
    color: 'var(--text-muted)',
    letterSpacing: '1px',
    background: 'var(--bg-card)',
  },
  headerRight: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
  },
  metaBit: {
    fontFamily: 'var(--font-mono)',
    fontSize: 10,
    color: 'var(--text-muted)',
    letterSpacing: '.8px',
    padding: '2px 8px',
    border: '1px solid var(--border)',
    borderRadius: 3,
    background: 'var(--bg-void)',
  },
  videoArea: {
    flex: 1,
    position: 'relative',
    background: '#000',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 0,
  },
  feed: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    display: 'block',
  },
  offline: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 12,
    color: 'var(--text-muted)',
  },
  offlineIcon: {
    fontSize: 40,
    opacity: .4,
  },
  offlineText: {
    fontFamily: 'var(--font-mono)',
    fontSize: 12,
    letterSpacing: '1.5px',
  },
  corner: {
    position: 'absolute',
    width: 16,
    height: 16,
    borderColor: 'var(--cyan)',
    borderStyle: 'solid',
    opacity: .6,
    pointerEvents: 'none',
  },
  overlay: {
    position: 'absolute',
    bottom: 12,
    left: 12,
    right: 12,
    display: 'flex',
    justifyContent: 'space-between',
    pointerEvents: 'none',
  },
  overlayTag: {
    fontFamily: 'var(--font-mono)',
    fontSize: 10,
    color: 'rgba(255,255,255,.5)',
    letterSpacing: '1px',
    padding: '3px 7px',
    background: 'rgba(0,0,0,.5)',
    borderRadius: 3,
    backdropFilter: 'blur(4px)',
  },
  footer: {
    display: 'flex',
    alignItems: 'center',
    gap: 16,
    padding: '8px 18px',
    borderTop: '1px solid var(--border)',
    background: 'var(--bg-raised)',
    flexShrink: 0,
  },
  footerItem: {
    fontFamily: 'var(--font-mono)',
    fontSize: 10,
    color: 'var(--text-muted)',
    letterSpacing: '.8px',
    display: 'flex',
    alignItems: 'center',
    gap: 5,
  },
  footerDot: {
    width: 5,
    height: 5,
    borderRadius: '50%',
    background: 'var(--cyan)',
    opacity: .6,
  },
};

export default function VideoFeed({ videoFeedUrl, connected }) {
  const [imgError, setImgError] = useState(false);

  return (
    <div style={styles.wrapper}>
      {/* Header */}
      <div style={styles.header}>
        <div style={styles.headerLeft}>
          <div style={styles.recDot} />
          <span style={styles.label}>Live Feed — Node A</span>
          <span style={styles.badge}>MJPEG</span>
        </div>
        <div style={styles.headerRight}>
          <span style={styles.metaBit}>ROI ACTIVE</span>
          <span style={styles.metaBit}>CONF: 0.50</span>
          <span style={styles.metaBit}>YOLOv8n</span>
        </div>
      </div>

      {/* Video */}
      <div style={styles.videoArea}>
        {connected && !imgError ? (
          <>
            <img
              src={videoFeedUrl}
              alt="Live traffic feed"
              style={styles.feed}
              onError={() => setImgError(true)}
            />
            {/* Corner brackets */}
            <div style={{ ...styles.corner, top: 10, left: 10, borderWidth: '2px 0 0 2px' }} />
            <div style={{ ...styles.corner, top: 10, right: 10, borderWidth: '2px 2px 0 0' }} />
            <div style={{ ...styles.corner, bottom: 28, left: 10, borderWidth: '0 0 2px 2px' }} />
            <div style={{ ...styles.corner, bottom: 28, right: 10, borderWidth: '0 2px 2px 0' }} />

            <div style={styles.overlay}>
              <span style={styles.overlayTag}>CH1 · INTERSECTION ALPHA</span>
              <span style={styles.overlayTag}>DETECTION ACTIVE</span>
            </div>
          </>
        ) : (
          <div style={styles.offline}>
            <div style={styles.offlineIcon}>⬛</div>
            <div style={styles.offlineText}>NO SIGNAL — WAITING FOR BACKEND</div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div style={styles.footer}>
        <div style={styles.footerItem}><div style={styles.footerDot} />video.mp4</div>
        <div style={styles.footerItem}><div style={styles.footerDot} />Classes: car · motorbike · bus · truck</div>
        <div style={styles.footerItem}><div style={styles.footerDot} />PORT: 8000</div>
      </div>
    </div>
  );
}