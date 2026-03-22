import Papa from 'papaparse';
import { useState, useEffect } from 'react';

/**
 * useCsvData — loads and parses a CSV file from `public/data/`
 * dynamicTyping is OFF to prevent Papa Parse from coercing passwords to numbers
 */
export function useCsvData(filename) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    Papa.parse(`/data/${filename}`, {
      download: true,
      header: true,
      dynamicTyping: false,    // MUST be false — avoids type coercion on IDs/passwords
      skipEmptyLines: true,
      transformHeader: h => h.trim(),
      transform: val => (typeof val === 'string' ? val.trim() : val),
      complete: (result) => {
        const cleaned = result.data.filter(row =>
          Object.values(row).some(v => v !== null && v !== '')
        );
        setData(cleaned);
        setLoading(false);
      },
      error: (err) => {
        console.error(`[useCsvData] Failed to load ${filename}:`, err);
        setData([]);
        setLoading(false);
      }
    });
  };

  useEffect(() => {
    load();
  }, [filename]);

  return { data, loading, reload: load };
}
