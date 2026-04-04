/**
 * useLiveBin — shared hook for the single real-time ultrasonic sensor bin (REC001)
 * Connects to the swatchhnet-data Firebase Realtime Database.
 * All four portals (Admin, Officer, Worker, Kabadiwala) import this hook.
 */
import { useState, useEffect } from 'react';
import { initializeApp, getApps } from 'firebase/app';
import { getDatabase, ref, onValue } from 'firebase/database';

const SENSOR_CONFIG = {
  apiKey:      import.meta.env.VITE_SENSOR_RTDB_API_KEY,
  authDomain:  import.meta.env.VITE_SENSOR_RTDB_AUTH_DOMAIN,
  databaseURL: import.meta.env.VITE_SENSOR_RTDB_DATABASE_URL,
  projectId:   import.meta.env.VITE_SENSOR_RTDB_PROJECT_ID,
  appId:       import.meta.env.VITE_SENSOR_RTDB_APP_ID,
};

// Avoid duplicate app initialization on hot-reload
const sensorApp =
  getApps().find(a => a.name === 'sensor') ||
  initializeApp(SENSOR_CONFIG, 'sensor');

const sensorDb = getDatabase(sensorApp);

// Bin height in cm (physical bin size)
const BIN_HEIGHT_CM = 30;

// BIN_001 metadata (matches mock data)
export const LIVE_BIN_META = {
  id: 'BIN_001',
  rtdbId: 'REC001',
  location: 'Beach Road Entrance',
  area: 'Besant Nagar',
  ward: 'Ward 42',
  lat: 12.9990,
  lng: 80.2640,
};

export function useLiveBin(customPath = 'bins/REC001') {
  const [fillPercent, setFillPercent]   = useState(null);
  const [fillCm, setFillCm]             = useState(null);
  const [status, setStatus]             = useState('UNKNOWN');
  const [rawStatus, setRawStatus]       = useState('');
  const [loading, setLoading]           = useState(true);
  const [lastUpdated, setLastUpdated]   = useState(null);
  const [connected, setConnected]       = useState(false);
  const [errorMsg, setErrorMsg]         = useState(null);
  const [rawData, setRawData]           = useState(null);

  useEffect(() => {
    setLoading(true);
    setErrorMsg(null);
    const binRef = ref(sensorDb, customPath);
    const unsub = onValue(
      binRef,
      (snap) => {
        const val = snap.val();
        setRawData(val);
        
        if (val === null || val === undefined) { 
          // Path exists but is empty
          setLoading(false); 
          setConnected(true);
          return; 
        }

        // Try to deeply find a valid number if the user's DB structure is nested weirdly
        let pct = 0;
        if (typeof val === 'number') {
          pct = val;
        } else if (typeof val === 'object') {
          pct = Number(val.fillLevel ?? val.fill_level ?? val.level ?? val.distance ?? val.value ?? val.fill_percent ?? val.Fill ?? val.Level ?? 0);
        }

        const cm  = Math.round((pct / 100) * BIN_HEIGHT_CM);
        const st  = pct >= 80 ? 'CRITICAL' : pct >= 60 ? 'WARNING' : 'NORMAL';

        setFillPercent(pct);
        setFillCm(cm);
        setStatus(st);
        setRawStatus(val.status || '');
        setLastUpdated(new Date());
        setConnected(true);
        setLoading(false);
      },
      (err) => {
        console.error('[useLiveBin]', err);
        setErrorMsg(err.message);
        setConnected(false);
        setLoading(false);
      }
    );
    return () => unsub();
  }, [customPath]);

  return { fillPercent, fillCm, status, rawStatus, loading, lastUpdated, connected, errorMsg, rawData, BIN_HEIGHT_CM };
}
