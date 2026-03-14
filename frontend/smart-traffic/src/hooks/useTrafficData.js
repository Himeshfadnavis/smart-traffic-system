import { useState, useEffect, useRef, useCallback } from 'react';

const API_BASE = 'http://localhost:8000';
const POLL_INTERVAL = 500; // ms

const DEFAULT_DATA = {
  vehicles_in_lane: 0,
  signal_state: 'RED',
  locked_green_time: 0.0,
  red_wait_timer: 5.0,
  emergency_detected: false,
  green_wave_active: false,
  calculated_time: 10.0,
};

export function useTrafficData() {
  const [data, setData]           = useState(DEFAULT_DATA);
  const [connected, setConnected] = useState(false);
  const [history, setHistory]     = useState([]);   // last N readings for sparkline
  const intervalRef               = useRef(null);
  const prevSignal                = useRef(null);

  const fetchData = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/api/traffic_data`);
      if (!res.ok) throw new Error('non-2xx');
      const json = await res.json();
      setConnected(true);
      setData(json);

      // Keep rolling history of vehicle counts (max 30 pts)
      setHistory(prev => {
        const next = [...prev, { t: Date.now(), v: json.vehicles_in_lane }];
        return next.slice(-30);
      });

      prevSignal.current = json.signal_state;
    } catch {
      setConnected(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
    intervalRef.current = setInterval(fetchData, POLL_INTERVAL);
    return () => clearInterval(intervalRef.current);
  }, [fetchData]);

  const videoFeedUrl = `${API_BASE}/video_feed`;

  return { data, connected, history, videoFeedUrl };
}