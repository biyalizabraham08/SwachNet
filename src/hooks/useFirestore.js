import { useState, useEffect } from 'react';
import {
  collection, query, orderBy, onSnapshot,
  addDoc, updateDoc, doc, where, getDocs,
  serverTimestamp, limit, Timestamp
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../firebase';

// ─── Hook 1: useCollection ────────────────────────────────────────────────────
/**
 * Real-time listener for a Firestore collection.
 * Falls back gracefully if Firebase isn't configured.
 */
export function useCollection(collectionName, orderByField = 'created_at', fallbackData = []) {
  const [data, setData] = useState(fallbackData);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!isFirebaseConfigured()) {
      setData(fallbackData);
      setLoading(false);
      setError('not_configured');
      return;
    }

    const colRef = collection(db, collectionName);
    const q = query(colRef, orderBy(orderByField, 'desc'));

    const unsub = onSnapshot(
      q,
      (snap) => {
        setData(snap.docs.map(d => ({ _id: d.id, ...d.data() })));
        setLoading(false);
        setError(null);
      },
      (err) => {
        console.error(`[useCollection] ${collectionName}:`, err);
        setData(fallbackData);
        setLoading(false);
        setError(err.code || 'firestore_error');
      }
    );

    return () => unsub();
  }, [collectionName, orderByField]);

  return { data, loading, error };
}

// ─── Hook 2: useAddDocument ────────────────────────────────────────────────────
export function useAddDocument(collectionName) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const addDocument = async (data) => {
    setLoading(true);
    setError(null);
    try {
      const docRef = await addDoc(collection(db, collectionName), {
        ...data,
        created_at: serverTimestamp(),
      });
      setLoading(false);
      return { success: true, id: docRef.id };
    } catch (err) {
      console.error(`[useAddDocument] ${collectionName}:`, err);
      setError(err);
      setLoading(false);
      return { success: false, error: err };
    }
  };

  return { addDocument, loading, error };
}

// ─── Hook 3: useUpdateDocument ────────────────────────────────────────────────
export function useUpdateDocument(collectionName) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const updateDocument = async (docId, newData) => {
    setLoading(true);
    setError(null);
    try {
      await updateDoc(doc(db, collectionName, docId), {
        ...newData,
        updated_at: serverTimestamp(),
      });
      setLoading(false);
      return { success: true };
    } catch (err) {
      console.error(`[useUpdateDocument] ${collectionName}:`, err);
      setError(err);
      setLoading(false);
      return { success: false, error: err };
    }
  };

  return { updateDocument, loading, error };
}

// ─── Hook 4: useBinEvents ─────────────────────────────────────────────────────
/**
 * Real-time listener for bin_events for a specific bin,
 * optionally filtered to the last `hours` hours.
 */
export function useBinEvents(binId, hours = 24, fallbackData = []) {
  const [events, setEvents] = useState(fallbackData);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isFirebaseConfigured()) {
      setEvents(fallbackData);
      setLoading(false);
      return;
    }

    const since = new Date();
    since.setHours(since.getHours() - hours);
    const sinceTs = Timestamp.fromDate(since);

    const q = query(
      collection(db, 'bin_events'),
      where('bin_id', '==', binId),
      where('timestamp', '>=', sinceTs),
      orderBy('timestamp', 'asc')
    );

    const unsub = onSnapshot(q, (snap) => {
      setEvents(snap.docs.map(d => ({ _id: d.id, ...d.data() })));
      setLoading(false);
    }, (err) => {
      console.error('[useBinEvents]', err);
      setEvents(fallbackData);
      setLoading(false);
    });

    return () => unsub();
  }, [binId, hours]);

  return { events, loading };
}

// ─── Hook 5: useUsers ─────────────────────────────────────────────────────────
/**
 * Real-time listener for users collection, optionally filtered by role.
 */
export function useUsers(role = null, fallbackData = []) {
  const [users, setUsers] = useState(fallbackData);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isFirebaseConfigured()) {
      const filtered = role ? fallbackData.filter(u => u.role === role) : fallbackData;
      setUsers(filtered);
      setLoading(false);
      return;
    }

    let q;
    if (role) {
      q = query(collection(db, 'users'), where('role', '==', role));
    } else {
      q = query(collection(db, 'users'), orderBy('created_at', 'desc'));
    }

    const unsub = onSnapshot(q, (snap) => {
      setUsers(snap.docs.map(d => ({ _id: d.id, ...d.data() })));
      setLoading(false);
    }, (err) => {
      console.error('[useUsers]', err);
      setUsers(fallbackData);
      setLoading(false);
    });

    return () => unsub();
  }, [role]);

  return { users, loading };
}

// ─── Helper: addDocumentDirect (not a hook, for imperative use) ─────────────
export async function addDocumentDirect(collectionName, data) {
  if (!isFirebaseConfigured()) {
    console.warn('[addDocumentDirect] Firebase not configured, skipping write.');
    return { success: false, error: 'not_configured' };
  }
  try {
    const docRef = await addDoc(collection(db, collectionName), {
      ...data,
      created_at: serverTimestamp(),
    });
    return { success: true, id: docRef.id };
  } catch (err) {
    console.error(`[addDocumentDirect] ${collectionName}:`, err);
    return { success: false, error: err };
  }
}

export async function updateDocumentDirect(collectionName, docId, newData) {
  if (!isFirebaseConfigured()) return { success: false, error: 'not_configured' };
  try {
    await updateDoc(doc(db, collectionName, docId), { ...newData, updated_at: serverTimestamp() });
    return { success: true };
  } catch (err) {
    return { success: false, error: err };
  }
}
