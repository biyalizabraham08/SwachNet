import React, { useState, useEffect, createContext, useContext } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, AlertCircle, Info, X } from 'lucide-react';

const ToastCtx = createContext(null);
let externalAddToast = null;

export function addToast(message, type = 'info') {
  if (externalAddToast) externalAddToast(message, type);
}

export default function ToastContainer() {
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    externalAddToast = (message, type) => {
      const id = Date.now();
      setToasts(prev => [...prev.slice(-3), { id, message, type }]);
      setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 4000);
    };
    return () => { externalAddToast = null; };
  }, []);

  const icons = { success: CheckCircle, error: AlertCircle, info: Info };
  const colors = { success: '#10b981', error: '#ef4444', info: '#00D4D4' };

  return (
    <div style={{ position: 'fixed', bottom: 80, right: 24, zIndex: 9999, display: 'flex', flexDirection: 'column', gap: 8 }}>
      <AnimatePresence>
        {toasts.map(toast => {
          const Icon = icons[toast.type] || Info;
          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, x: 60 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 60 }}
              style={{
                background: 'rgba(30,41,59,0.98)',
                border: `1px solid ${colors[toast.type] || colors.info}40`,
                borderLeft: `3px solid ${colors[toast.type] || colors.info}`,
                borderRadius: 10,
                padding: '12px 16px',
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                minWidth: 260,
                maxWidth: 340,
                backdropFilter: 'blur(16px)'
              }}
            >
              <Icon size={16} color={colors[toast.type] || colors.info} />
              <span style={{ color: '#e2e8f0', fontSize: '0.825rem', fontWeight: 500, flex: 1 }}>{toast.message}</span>
              <button
                onClick={() => setToasts(prev => prev.filter(t => t.id !== toast.id))}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b', padding: 0 }}
              >
                <X size={14} />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
