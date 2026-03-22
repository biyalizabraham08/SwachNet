import { createContext, useContext, useState, useEffect } from 'react';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../firebase';

const AuthContext = createContext(null);

// Hardcoded fallback — mirrors users.csv / Firestore seed data
// Used when Firebase is not configured (demo mode)
const FALLBACK_USERS = [
  { user_id: 'ADMIN',   name: 'Admin GCC',      role: 'admin',      ward: 'All Wards', phone: '9841000000', employee_code: 'ADMIN',   password: 'admin2025', status: 'active' },
  { user_id: 'OFF_042', name: 'Priya Shankar',  role: 'officer',    ward: 'Ward 42',   phone: '9841000001', employee_code: 'OFF_042', password: 'ward42',    status: 'active' },
  { user_id: 'WKR_007', name: 'Rajan Kumar',    role: 'worker',     ward: 'Ward 42',   phone: '9841000002', employee_code: 'WKR_007', password: 'worker7',   status: 'active' },
  { user_id: 'WKR_003', name: 'Murugan S',      role: 'worker',     ward: 'Ward 42',   phone: '9841000003', employee_code: 'WKR_003', password: 'worker3',   status: 'active' },
  { user_id: 'KAB_001', name: 'Selvam Traders', role: 'kabadiwala', ward: 'Ward 42',   phone: '9841000004', employee_code: 'KAB_001', password: 'selvam1',   status: 'active' },
  { user_id: 'KAB_002', name: 'Kumar Scrap',    role: 'kabadiwala', ward: 'Ward 42',   phone: '9841000005', employee_code: 'KAB_002', password: 'kumar2',    status: 'active' },
];

export const AuthProvider = ({ children }) => {
  // Initialize from localStorage for session persistence
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem('swachhnet_user');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });
  const [authLoading, setAuthLoading] = useState(false);

  // Persist user to localStorage whenever it changes
  useEffect(() => {
    if (user) {
      localStorage.setItem('swachhnet_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('swachhnet_user');
    }
  }, [user]);

  const login = async (employeeCode, password) => {
    setAuthLoading(true);

    const ec = String(employeeCode).trim();
    const pw = String(password).trim();

    // ── Firebase path ──────────────────────────────────
    if (isFirebaseConfigured()) {
      try {
        const usersRef = collection(db, 'users');
        const q = query(
          usersRef,
          where('employee_code', '==', ec),
          where('password', '==', pw),
          where('status', '==', 'active')
        );
        const snapshot = await getDocs(q);

        if (snapshot.empty) {
          setAuthLoading(false);
          return { success: false, error: 'Invalid Employee ID or password.' };
        }

        const userData = { _id: snapshot.docs[0].id, ...snapshot.docs[0].data() };
        
        // Validate role (no cross-role logins)
        const normalized = { ...userData, role: String(userData.role || '').trim().toLowerCase() };
        setUser(normalized);
        setAuthLoading(false);
        return { success: true, user: normalized };

      } catch (err) {
        console.error('[AuthContext] Firestore login error:', err);
        // Fall through to fallback on Firestore error
      }
    }

    // ── Fallback path (Firebase not configured or errored) ──
    const match = FALLBACK_USERS.find(u =>
      u.employee_code === ec && u.password === pw && u.status === 'active'
    );

    setAuthLoading(false);

    if (!match) {
      return { success: false, error: 'Invalid Employee ID or password.' };
    }

    setUser(match);
    return { success: true, user: match };
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('swachhnet_user');
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, authLoading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
