import { useState, useEffect } from 'react';
import { db, ref, onValue } from '../firebase';

export function useFirebaseData(path) {
  const [data, setData] = useState([]);

  useEffect(() => {
    // path is e.g. '/bins' or 'bins'
    const cleanPath = path.startsWith('/') ? path.substring(1) : path;
    const dataRef = ref(db, cleanPath);
    
    const unsub = onValue(dataRef, (snap) => {
      if (snap.exists()) {
        const val = snap.val();
        // Check if value is object vs value
        if (typeof val === 'object' && val !== null) {
          const arr = Object.keys(val).map(k => ({ id: k, ...val[k] }));
          setData(arr);
        } else {
          setData(val);
        }
      } else {
        setData([]);
      }
    });

    return () => unsub();
  }, [path]);

  const key = path.split('/').filter(Boolean).pop(); // 'bins', 'collections', 'households'
  return { [key]: data };
}
