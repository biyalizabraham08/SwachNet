import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LogOut, Package, CheckCircle2, TrendingUp,
  ClipboardList, Store, User, PlusCircle, AlertCircle, X, Wifi
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCollection, addDocumentDirect } from '../hooks/useFirestore';
import { MOCK_DATA } from '../data/mockData';
import Toast from '../components/Toast';
import { isFirebaseConfigured } from '../firebase';
import SmartBinCard from '../components/SmartBinCard';
import { useLiveBin } from '../hooks/useLiveBin';


const Skeleton = ({ className = '' }) => <div className={`skeleton rounded-xl ${className}`} />;

// ─── Log Pickup Modal ─────────────────────────────────────────────────────────
const LogPickupModal = ({ onClose, onSubmit }) => {
  const [form, setForm] = useState({ material: 'PET Plastic', weight_kg: '', rate_per_kg: '' });

  const materials = ['PET Plastic', 'HDPE Plastic', 'Cardboard', 'Mixed Paper', 'Aluminum', 'Mixed Metal'];
  const value = form.weight_kg && form.rate_per_kg
    ? Math.round(parseFloat(form.weight_kg) * parseFloat(form.rate_per_kg))
    : 0;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({ ...form, value_rs: value });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 backdrop-blur-sm">
      <motion.div
        initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
        className="bg-white rounded-t-[40px] p-8 w-full max-w-[420px] shadow-2xl"
      >
        <div className="flex justify-between items-center mb-8">
          <h3 className="text-2xl font-black text-navy">Log New Pickup</h3>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-navy rounded-xl hover:bg-slate-100">
            <X className="w-5 h-5" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Material Type</label>
            <select value={form.material} onChange={e => setForm({ ...form, material: e.target.value })}
              className="w-full px-5 py-3.5 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:border-primary outline-none font-bold text-navy"
            >
              {materials.map(m => <option key={m}>{m}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Weight (kg)</label>
              <input required type="number" step="0.1" min="0"
                value={form.weight_kg} onChange={e => setForm({ ...form, weight_kg: e.target.value })}
                placeholder="e.g. 4.2"
                className="w-full px-4 py-3.5 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:border-primary outline-none font-bold text-navy"
              />
            </div>
            <div>
              <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Rate (₹/kg)</label>
              <input required type="number" step="1" min="1"
                value={form.rate_per_kg} onChange={e => setForm({ ...form, rate_per_kg: e.target.value })}
                placeholder="e.g. 12"
                className="w-full px-4 py-3.5 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:border-primary outline-none font-bold text-navy"
              />
            </div>
          </div>
          {value > 0 && (
            <div className="p-4 bg-success/5 rounded-2xl border border-success/20 flex justify-between items-center">
              <span className="text-sm font-bold text-success">Estimated Value</span>
              <span className="text-2xl font-black text-success">₹{value}</span>
            </div>
          )}
          <button type="submit"
            className="w-full py-4 bg-primary text-white rounded-2xl font-black text-lg shadow-lg shadow-primary/20 hover:bg-primary-dark transition-all"
          >
            Submit Pickup
          </button>
        </form>
      </motion.div>
    </div>
  );
};

// ─── Kabadiwala Portal ────────────────────────────────────────────────────────
const KabadiwalaPortal = () => {
  const { user, logout: onLogout } = useAuth();
  const liveBin = useLiveBin(); // Real sensor — BIN_001
  const [showModal, setShowModal] = useState(false);
  const [isConfirmed, setIsConfirmed] = useState(false);
  const [toasts, setToasts] = useState([]);

  // Real-time pickups from Firestore
  const fallbackPickups = MOCK_DATA.kabadiwalas?.[0]?.pickupLog || [];
  const { data: allPickups, loading: pickupsLoading } = useCollection(
    'kabadiwala_pickups', 'date', fallbackPickups
  );
  const myPickups = isFirebaseConfigured()
    ? allPickups.filter(p => p.kabadiwala_id === user?.user_id)
    : allPickups;

  const totalWeight = myPickups.reduce((s, p) => s + (parseFloat(p.weight_kg) || 0), 0).toFixed(1);
  const totalValue  = myPickups.reduce((s, p) => s + (parseFloat(p.value_rs)  || 0), 0);

  const addToast = (toast) => {
    const id = Date.now();
    setToasts(p => [...p, { ...toast, id }]);
    setTimeout(() => setToasts(p => p.filter(t => t.id !== id)), 3000);
  };

  const handleConfirm = () => {
    setIsConfirmed(true);
    addToast({ title: 'Pickup Confirmed', message: 'Worker notified. Reach BIN_001 in 15 mins.', type: 'success' });
  };

  const handleLogPickup = async (formData) => {
    await addDocumentDirect('kabadiwala_pickups', {
      date: new Date(),
      kabadiwala_id: user?.user_id || 'KAB_001',
      kabadiwala_name: user?.name || 'Trader',
      bin_id: 'BIN_001',
      location: 'Besant Nagar Beach Road',
      material: formData.material,
      weight_kg: parseFloat(formData.weight_kg),
      rate_per_kg: parseFloat(formData.rate_per_kg),
      value_rs: formData.value_rs,
      status: 'completed',
    });
    addToast({ title: 'Pickup Logged', message: `${formData.material} — ₹${formData.value_rs} ${isFirebaseConfigured() ? '(saved to Firestore)' : ''}`, type: 'success' });
  };

  return (
    <div className="min-h-screen bg-slate-50 flex justify-center selection:bg-primary/20">
      <Toast toasts={toasts} removeToast={id => setToasts(p => p.filter(t => t.id !== id))} />
      <AnimatePresence>{showModal && <LogPickupModal onClose={() => setShowModal(false)} onSubmit={handleLogPickup} />}</AnimatePresence>

      <div className="w-full max-w-[420px] bg-white min-h-screen shadow-2xl flex flex-col relative overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-40 h-7 bg-navy rounded-b-3xl z-50" />

        {/* Header */}
        <header className="p-6 pt-10 bg-navy text-white">
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center bg-white p-1.5 rounded-[12px]">
              <img src="/favicon.png" alt="SwachhNet" className="h-[28px] w-auto drop-shadow-sm object-contain" />
            </div>
            <button onClick={onLogout} className="p-2 bg-white/10 rounded-xl hover:bg-white/20 transition-colors">
              <LogOut className="w-5 h-5" />
            </button>
          </div>
          <div className="flex items-center space-x-4">
            <div className="w-14 h-14 bg-accent/20 rounded-2xl border-2 border-accent/40 flex items-center justify-center">
              <Package className="w-8 h-8 text-accent" />
            </div>
            <div>
              <p className="text-xs font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Trader Access</p>
              <h2 className="text-xl font-black">{user?.name || 'Trader'}</h2>
            </div>
          </div>
        </header>

        {/* Content */}
        <div className="flex-grow p-6 space-y-8 overflow-y-auto pb-32 custom-scrollbar">
          {/* Pickup available card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
            className={`p-6 rounded-[32px] border-2 shadow-xl shadow-slate-200/50 ${
              isConfirmed ? 'border-success/30 bg-success/[0.02]' : 'border-accent/30 bg-accent/[0.05]'
            }`}
          >
            <div className="flex items-center space-x-3 mb-4">
              <AlertCircle className={`w-5 h-5 ${isConfirmed ? 'text-success' : 'text-accent animate-bounce'}`} />
              <h3 className="text-lg font-black text-navy uppercase tracking-tight">Pickup Available!</h3>
            </div>
            <div className="space-y-3 mb-6">
              <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Location</p>
                <p className="font-bold text-navy">Besant Nagar Beach Road — BIN_001</p>
              </div>
              <div className="flex justify-between">
                <div><p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Est. Weight</p><p className="font-bold text-navy">3.5–4.2 kg</p></div>
                <div><p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Material</p><p className="font-bold text-navy">Mixed Dry</p></div>
              </div>
            </div>
            <button onClick={handleConfirm} disabled={isConfirmed}
              className={`w-full py-4 rounded-xl font-black text-lg transition-all active:scale-95 shadow-lg flex items-center justify-center space-x-3 ${
                isConfirmed ? 'bg-success text-white' : 'bg-primary text-white shadow-primary/20'
              }`}
            >
              {isConfirmed ? <><CheckCircle2 className="w-6 h-6" /><span>Confirmed ✓</span></> : <span>Confirm Pickup</span>}
            </button>
          </motion.div>

          {/* Live Sensor Bin */}
          <SmartBinCard
            binId="BIN_001"
            location="Beach Road Entrance"
            area="Besant Nagar"
            fillPercent={liveBin.fillPercent ?? 0}
            fillCm={liveBin.fillCm ?? 0}
            status={liveBin.status}
            connected={liveBin.connected}
            loading={liveBin.loading}
            lastUpdated={liveBin.lastUpdated}
            binHeight={liveBin.BIN_HEIGHT_CM}
            compact={true}
            onDispatch={null}
          />

          {/* Live Earnings Summary */}
          <div className="grid grid-cols-3 gap-3">
            <div className="p-3 bg-white rounded-2xl border border-slate-100 text-center">
              <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">Pickups</p>
              <p className="text-xl font-black text-navy">{myPickups.length}</p>
            </div>
            <div className="p-3 bg-white rounded-2xl border border-slate-100 text-center text-primary">
              <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">Weight</p>
              <p className="text-xl font-black">{totalWeight} <span className="text-[10px]">kg</span></p>
            </div>
            <div className="p-3 bg-white rounded-2xl border border-slate-100 text-center text-accent">
              <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">Earned</p>
              <p className="text-xl font-black">₹{totalValue}</p>
            </div>
          </div>

          {/* Pickup Log Table */}
          <div>
            <div className="flex justify-between items-center mb-4">
              <div className="flex items-center space-x-2">
                <h3 className="font-black text-navy uppercase tracking-widest text-xs">Pickup Log</h3>
                {isFirebaseConfigured() && <Wifi className="w-3 h-3 text-success" />}
              </div>
              <button onClick={() => setShowModal(true)}
                className="p-1 px-3 bg-primary/10 hover:bg-primary text-primary hover:text-white rounded-lg text-[10px] font-bold flex items-center space-x-1 transition-all"
              >
                <PlusCircle className="w-3 h-3" />
                <span>Log New</span>
              </button>
            </div>
            <div className="space-y-3">
              {pickupsLoading
                ? [...Array(3)].map((_, i) => <Skeleton key={i} className="h-16 w-full" />)
                : myPickups.slice(0, 5).map((log, i) => (
                    <div key={i} className="p-4 bg-white rounded-2xl border border-slate-50 flex items-center justify-between hover:border-primary/20 transition-all">
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 rounded-xl bg-slate-50 flex flex-col items-center justify-center leading-none">
                          <span className="text-[8px] font-black text-slate-400 uppercase">
                            {log.date?.toDate ? log.date.toDate().toLocaleDateString('en', { month: 'short' }) : (log.date || 'Mar')}
                          </span>
                          <span className="text-lg font-black text-navy">
                            {log.date?.toDate ? log.date.toDate().getDate() : '—'}
                          </span>
                        </div>
                        <div>
                          <p className="text-sm font-black text-navy">{log.material}</p>
                          <p className="text-[10px] font-bold text-slate-400">{log.weight_kg}kg @ ₹{log.rate_per_kg}/kg</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-black text-primary">₹{log.value_rs}</p>
                        <span className="text-[9px] font-black text-success uppercase tracking-widest">Paid</span>
                      </div>
                    </div>
                  ))
              }
            </div>
          </div>
        </div>

        {/* Bottom Nav */}
        <div className="absolute bottom-0 w-full h-20 bg-white border-t flex items-center justify-around px-8">
          <button className="text-primary flex flex-col items-center"><ClipboardList className="w-6 h-6" /><span className="text-[8px] font-black uppercase mt-1">History</span></button>
          <button className="text-slate-300 flex flex-col items-center"><TrendingUp className="w-6 h-6" /><span className="text-[8px] font-black uppercase mt-1">Earnings</span></button>
          <button className="text-slate-300 flex flex-col items-center"><User className="w-6 h-6" /><span className="text-[8px] font-black uppercase mt-1">Profile</span></button>
        </div>
      </div>
    </div>
  );
};

export default KabadiwalaPortal;
