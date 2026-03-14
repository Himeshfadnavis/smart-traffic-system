import React, { useEffect, useRef, useState } from 'react';

const styles = {
  wrapper: {
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-lg)',
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
    boxShadow: 'var(--shadow-card)',
    animation: 'fade-in-up .5s .5s ease both',
    maxHeight: 220,
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '10px 16px',
    borderBottom: '1px solid var(--border)',
    background: 'var(--bg-raised)',
    flexShrink: 0,
  },
  title: {
    fontFamily: 'var(--font-display)',
    fontWeight: 700,
    fontSize: 12,
    letterSpacing: '2px',
    textTransform: 'uppercase',
    color: 'var(--text-secondary)',
  },
  tag: {
    fontFamily: 'var(--font-mono)',
    fontSize: 10,
    color: 'var(--text-muted)',
    letterSpacing: '1px',
  },
  list: {
    overflowY: 'auto',
    flex: 1,
    padding: '8px 0',
  },
  entry: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: 10,
    padding: '5px 16px',
    animation: 'slide-in .25s ease both',
    borderBottom: '1px solid var(--border)',
    transition: 'background .2s',
  },
  time: {
    fontFamily: 'var(--font-mono)',
    fontSize: 10,
    color: 'var(--text-muted)',
    letterSpacing: '.5px',
    flexShrink: 0,
    marginTop: 1,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: '50%',
    flexShrink: 0,
    marginTop: 4,
  },
  text: {
    fontFamily: 'var(--font-mono)',
    fontSize: 11,
    letterSpacing: '.5px',
    lineHeight: 1.5,
    flex: 1,
  },
};

const LOG_COLORS = {
  green:     'var(--green)',
  red:       'var(--red)',
  emergency: 'var(--red)',
  wave:      'var(--green)',
  info:      'var(--cyan)',
  warn:      'var(--amber)',
};

let logIdCounter = 0;

export default function ActivityLog({ data }) {
  const [entries, setEntries] = useState([
    { id: logIdCounter++, time: new Date(), text: 'System initialised — awaiting backend', type: 'info' },
  ]);
  const prevRef = useRef({});
  const listRef = useRef(null);

  const push = (text, type = 'info') => {
    setEntries(prev => {
      const next = [{ id: logIdCounter++, time: new Date(), text, type }, ...prev];
      return next.slice(0, 60);
    });
  };

  useEffect(() => {
    const prev = prevRef.current;

    if (prev.signal_state !== undefined && prev.signal_state !== data.signal_state) {
      if (data.signal_state === 'GREEN') {
        push(`Signal changed → GREEN  (locked ${Math.floor(data.locked_green_time)}s)`, 'green');
      } else {
        push(`Signal changed → RED  (wait ${Math.floor(data.red_wait_timer)}s)`, 'red');
      }
    }

    if (!prev.emergency_detected && data.emergency_detected) {
      push('⚠ Emergency vehicle detected — all nodes clearing!', 'emergency');
    }
    if (prev.emergency_detected && !data.emergency_detected) {
      push('Emergency cleared — resuming standard cycle', 'info');
    }

    if (!prev.green_wave_active && data.green_wave_active) {
      push(`Green wave activated — Node B preparing early green`, 'wave');
    }
    if (prev.green_wave_active && !data.green_wave_active) {
      push('Green wave deactivated — standard cycle resumed', 'info');
    }

    // Vehicle threshold crossing
    if (prev.vehicles_in_lane !== undefined) {
      if (prev.vehicles_in_lane < 8 && data.vehicles_in_lane >= 8) {
        push(`Vehicle count reached overflow threshold (${data.vehicles_in_lane})`, 'warn');
      }
    }

    prevRef.current = { ...data };
  }, [data]);

  const fmt = (d) =>
    d.toLocaleTimeString('en-IN', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });

  return (
    <div style={styles.wrapper}>
      <div style={styles.header}>
        <span style={styles.title}>Event Log</span>
        <span style={styles.tag}>{entries.length} entries</span>
      </div>
      <div style={styles.list} ref={listRef}>
        {entries.map(e => (
          <div key={e.id} style={styles.entry}>
            <span style={styles.time}>{fmt(e.time)}</span>
            <div style={{ ...styles.dot, background: LOG_COLORS[e.type] || 'var(--text-muted)' }} />
            <span style={{ ...styles.text, color: LOG_COLORS[e.type] || 'var(--text-code)' }}>
              {e.text}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}