import React from 'react';
import './index.css';

import { useTrafficData } from './hooks/useTrafficData';
import TopBar            from './components/TopBar';
import VideoFeed         from './components/VideoFeed';
import TrafficSignal     from './components/TrafficSignal';
import TimerRing         from './components/TimerRing';
import StatsPanel        from './components/StatsPanel';
import EmergencyBanner   from './components/EmergencyBanner';
import NodeStatusBar     from './components/NodeStatusBar';
import ActivityLog       from './components/ActivityLog';

/* ── Layout styles (no Tailwind) ─────────────────────── */
const S = {
  root: {
    display: 'flex',
    flexDirection: 'column',
    minHeight: '100vh',
    background: 'var(--bg-void)',
  },
  main: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: 14,
    padding: '16px 20px 20px',
    minHeight: 0,
    overflow: 'auto',
  },

  /* Top content row */
  contentRow: {
    display: 'grid',
    gridTemplateColumns: '1fr 320px',
    gap: 14,
    flex: 1,
    minHeight: 0,
  },

  /* Left column: video */
  leftCol: {
    display: 'flex',
    flexDirection: 'column',
    gap: 14,
    minHeight: 0,
    minWidth: 0,
  },

  /* Video feed fills available space */
  videoWrap: {
    flex: 1,
    display: 'flex',
    minHeight: 380,
  },

  /* Right panel: signal + timer + stats */
  rightCol: {
    display: 'flex',
    flexDirection: 'column',
    gap: 14,
    overflowY: 'auto',
  },

  /* Bottom row: nodes + log */
  bottomRow: {
    display: 'grid',
    gridTemplateColumns: '1fr 320px',
    gap: 14,
  },
};

export default function App() {
  const { data, connected, history, videoFeedUrl } = useTrafficData();

  return (
    <div style={S.root}>
      <TopBar connected={connected} />

      <main style={S.main}>
        {/* Emergency banner (only when active) */}
        <EmergencyBanner visible={data.emergency_detected} />

        {/* Main content row */}
        <div style={S.contentRow}>
          {/* Left: video */}
          <div style={S.leftCol}>
            <div style={S.videoWrap}>
              <VideoFeed videoFeedUrl={videoFeedUrl} connected={connected} />
            </div>
          </div>

          {/* Right: signal + timer + stats */}
          <div style={S.rightCol}>
            <TrafficSignal
              signalState={data.signal_state}
              lockedGreenTime={data.locked_green_time}
              redWaitTimer={data.red_wait_timer}
              calculatedTime={data.calculated_time}
            />
            <TimerRing
              signalState={data.signal_state}
              lockedGreenTime={data.locked_green_time}
              redWaitTimer={data.red_wait_timer}
              calculatedTime={data.calculated_time}
            />
            <StatsPanel
              vehiclesInLane={data.vehicles_in_lane}
              greenWaveActive={data.green_wave_active}
              calculatedTime={data.calculated_time}
              history={history}
            />
          </div>
        </div>

        {/* Bottom row */}
        <div style={S.bottomRow}>
          <NodeStatusBar data={data} />
          <ActivityLog data={data} />
        </div>
      </main>
    </div>
  );
}