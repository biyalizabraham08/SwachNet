// Sensor Firebase — connects to the swatchhnet-data RTDB project
// This is a SEPARATE firebase app instance from the main Firestore app
import { initializeApp, getApps } from 'firebase/app';
import { getDatabase, ref, onValue } from 'firebase/database';
import { useState, useEffect } from 'react';

const sensorConfig = {
  apiKey:      import.meta.env.VITE_SENSOR_RTDB_API_KEY,
  authDomain:  import.meta.env.VITE_SENSOR_RTDB_AUTH_DOMAIN,
  databaseURL: import.meta.env.VITE_SENSOR_RTDB_DATABASE_URL,
  projectId:   import.meta.env.VITE_SENSOR_RTDB_PROJECT_ID,
  appId:       import.meta.env.VITE_SENSOR_RTDB_APP_ID,
};

// Avoid duplicate initialization in hot-reload
const sensorApp = getApps().find(a => a.name === 'sensor') 
  || initializeApp(sensorConfig, 'sensor');

export const sensorDb = getDatabase(sensorApp);

/**
 * useRealtimeBin — real-time hook for a RTDB bin path
 * @param {string} binPath  e.g. "bins/REC001"
 */
export function useRealtimeBin(binPath) {
  const [data, setData]     = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]   = useState(null);

  useEffect(() => {
    const binRef = ref(sensorDb, binPath);
    const unsub = onValue(
      binRef,
      (snap) => {
        setData(snap.val());
        setLoading(false);
        setError(null);
      },
      (err) => {
        console.error('[useRealtimeBin]', err);
        setError(err.message);
        setLoading(false);
      }
    );
    return () => unsub();
  }, [binPath]);

  return { data, loading, error };
}
