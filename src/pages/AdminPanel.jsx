import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Building2, Users, Activity, AlertCircle, Package, PlusCircle,
  Map as MapIcon, Database, Terminal, ShieldAlert, Search,
  UserPlus, X, CheckCircle2, LogOut, Wifi, RefreshCw, Loader2, ArrowRight
} from 'lucide-react';
import { useCollection, useUsers, addDocumentDirect, updateDocumentDirect } from '../hooks/useFirestore';
import { seedAllData, isSeeded } from '../seedFirestore';
import { isFirebaseConfigured } from '../firebase';
import { useAuth } from '../context/AuthContext';
import Papa from 'papaparse';
import Toast from '../components/Toast';
import { MapContainer, TileLayer, Marker, Popup, Circle, FeatureGroup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import * as L from 'leaflet';
import { useEffect } from 'react';
import SmartBinCard from '../components/SmartBinCard';
import { useLiveBin } from '../hooks/useLiveBin';


// Fix for Leaflet marker icons
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow,
});

const getStatusColor = (percent) => {
  if (percent >= 80) return '#EF4444'; // red
  if (percent >= 60) return '#F59E0B'; // amber
  return '#22C55E'; // green
};

const getMarkerIcon = (status, fill) => L.divIcon({
  className: '',
  html: `<div style="
    width: ${status==='alert'?28:status==='warning'?24:20}px;
    height: ${status==='alert'?28:status==='warning'?24:20}px;
    border-radius: 50%;
    background: ${status==='alert'?'#EF4444':status==='warning'?'#F59E0B':'#22C55E'};
    border: 3px solid white;
    box-shadow: 0 2px 8px rgba(0,0,0,0.4);
    display: flex; align-items: center; justify-content: center;
    font-size: 10px; font-weight: 700; color: white;
    position: relative;
    z-index: 2;
  ">${fill}%</div>
  ${status==='alert' ? `<div style="
    position:absolute; top:50%; left:50%;
    transform: translate(-50%, -50%);
    width:40px; height:40px; border-radius:50%;
    border: 2px solid #EF4444;
    animation: ping 1.5s cubic-bezier(0,0,0.2,1) infinite;
    opacity: 0.6;
    pointer-events: none;
    z-index: 1;
  "></div>` : ''}`,
  iconSize: [40, 40],
  iconAnchor: [20, 20],
  popupAnchor: [0, -20]
});

const allBins = [
  // BESANT NAGAR
  { id:"BIN_001", area:"Besant Nagar", location:"Beach Road Entrance", lat:12.9990, lng:80.2640, fill:78, status:"warning", ward:"Ward 42", worker_id:"WKR_007", worker_name: "Rajan Kumar" },
  { id:"BIN_002", area:"Besant Nagar", location:"4th Avenue Market", lat:13.0001, lng:80.2658, fill:55, status:"warning", ward:"Ward 42", worker_id:"WKR_007", worker_name: "Rajan Kumar" },
  { id:"BIN_003", area:"Besant Nagar", location:"ECR Signal Junction", lat:12.9978, lng:80.2701, fill:91, status:"alert", ward:"Ward 42", worker_id:"WKR_007", worker_name: "Rajan Kumar" },
  // ANNA NAGAR
  { id:"BIN_004", area:"Anna Nagar", location:"2nd Avenue Main Road", lat:13.0850, lng:80.2101, fill:32, status:"normal", ward:"Ward 28", worker_id:"WKR_003", worker_name: "Murugan Swamy" },
  { id:"BIN_005", area:"Anna Nagar", location:"Tower Park Entrance", lat:13.0872, lng:80.2089, fill:67, status:"warning", ward:"Ward 28", worker_id:"WKR_003", worker_name: "Murugan Swamy" },
  { id:"BIN_006", area:"Anna Nagar", location:"Shanthi Colony Bus Stop", lat:13.0831, lng:80.2134, fill:85, status:"alert", ward:"Ward 28", worker_id:"WKR_003", worker_name: "Murugan Swamy" },
  // T NAGAR
  { id:"BIN_007", area:"T Nagar", location:"Pondy Bazaar East", lat:13.0418, lng:80.2341, fill:72, status:"warning", ward:"Ward 55", worker_id:"WKR_007", worker_name: "Rajan Kumar" },
  { id:"BIN_008", area:"T Nagar", location:"Usman Road Central", lat:13.0401, lng:80.2298, fill:88, status:"alert", ward:"Ward 55", worker_id:"WKR_007", worker_name: "Rajan Kumar" },
  { id:"BIN_009", area:"T Nagar", location:"Panagal Park Gate", lat:13.0389, lng:80.2312, fill:41, status:"normal", ward:"Ward 55", worker_id:"WKR_007", worker_name: "Rajan Kumar" },
  // ADYAR
  { id:"BIN_010", area:"Adyar", location:"Signal Junction", lat:13.0067, lng:80.2573, fill:28, status:"normal", ward:"Ward 39", worker_id:"WKR_003", worker_name: "Murugan Swamy" },
  { id:"BIN_011", area:"Adyar", location:"Kasturba Nagar Stop", lat:13.0089, lng:80.2541, fill:63, status:"warning", ward:"Ward 39", worker_id:"WKR_003", worker_name: "Murugan Swamy" },
  { id:"BIN_012", area:"Adyar", location:"LB Road Opposite Titan", lat:13.0051, lng:80.2598, fill:44, status:"normal", ward:"Ward 39", worker_id:"WKR_003", worker_name: "Murugan Swamy" },
  // VELACHERY
  { id:"BIN_013", area:"Velachery", location:"Bus Terminus Platform 3", lat:12.9815, lng:80.2180, fill:84, status:"alert", ward:"Ward 48", worker_id:"WKR_007", worker_name: "Rajan Kumar" },
  { id:"BIN_014", area:"Velachery", location:"Phoenix Mall Road", lat:12.9798, lng:80.2201, fill:38, status:"normal", ward:"Ward 48", worker_id:"WKR_007", worker_name: "Rajan Kumar" },
  { id:"BIN_015", area:"Velachery", location:"Vijaya Nagar 1st Street", lat:12.9832, lng:80.2165, fill:59, status:"warning", ward:"Ward 48", worker_id:"WKR_007", worker_name: "Rajan Kumar" }
];

const areaClusters = [
  { name: "Besant Nagar", center: [12.9990, 80.2668], ward: "Ward 42" },
  { name: "Anna Nagar",   center: [13.0851, 80.2108], ward: "Ward 28" },
  { name: "T Nagar",      center: [13.0403, 80.2317], ward: "Ward 55" },
  { name: "Adyar",        center: [13.0069, 80.2571], ward: "Ward 39" },
  { name: "Velachery",    center: [12.9815, 80.2182], ward: "Ward 48" }
];

const Skeleton = ({ className = '' }) => <div className={`skeleton rounded-xl ${className}`} />;

// --- Map Fit Bounds Component ---
const FitBounds = ({ bins }) => {
  const map = useMap();
  useEffect(() => {
    if (bins && bins.length > 0) {
      const bounds = bins.map(b => [b.lat, b.lng]);
      map.fitBounds(bounds, { padding: [40, 40] });
    }
  }, [bins, map]);
  return null;
};

// ─── Add User Modal ────────────────────────────────────────────────────────────
const AddUserModal = ({ onClose, onAdd }) => {
  const [form, setForm] = useState({ name: '', role: 'officer', ward: 'Ward 42', phone: '' });
  const [created, setCreated] = useState(null);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const result = await onAdd(form);
    setCreated(result);
    setSaving(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }}
        className="bg-slate-900 border border-white/10 rounded-[32px] shadow-2xl max-w-lg w-full overflow-hidden text-white"
      >
        {!created ? (
          <>
            <div className="p-8 border-b border-white/10 flex justify-between items-center">
              <h3 className="text-2xl font-black">Add New User</h3>
              <button onClick={onClose} className="p-2 text-slate-400 hover:text-white rounded-xl transition-all"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-8 space-y-6">
              <div>
                <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Full Name</label>
                <input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Suresh Kumar"
                  className="w-full px-5 py-3.5 bg-slate-800 border border-white/10 rounded-2xl focus:border-primary outline-none font-bold text-white transition-all"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Role</label>
                  <select value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}
                    className="w-full px-5 py-3.5 bg-slate-800 border border-white/10 rounded-2xl focus:border-primary outline-none font-bold text-white transition-all capitalize"
                  >
                    {['officer', 'worker', 'kabadiwala'].map(r => <option key={r} value={r}>{r.charAt(0).toUpperCase() + r.slice(1)}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Ward</label>
                  <select value={form.ward} onChange={e => setForm({ ...form, ward: e.target.value })}
                    className="w-full px-5 py-3.5 bg-slate-800 border border-white/10 rounded-2xl outline-none font-bold text-white"
                  >
                    <option>Ward 42</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Phone</label>
                <input required value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })}
                  placeholder="9841XXXXXX"
                  className="w-full px-5 py-3.5 bg-slate-800 border border-white/10 rounded-2xl focus:border-primary outline-none font-bold text-white transition-all"
                />
              </div>
              <p className="text-xs text-slate-500 bg-slate-800/50 p-4 rounded-2xl border border-white/5">
                Employee ID and password are <span className="text-primary font-bold">auto-generated</span>.
                {isFirebaseConfigured() ? ' User saved to Firestore.' : ' (Demo mode — not persisted.)'}
              </p>
              <button type="submit" disabled={saving}
                className="w-full py-4 bg-primary text-white rounded-2xl font-black text-lg shadow-lg shadow-primary/20 hover:bg-primary-dark transition-all disabled:opacity-50"
              >
                {saving ? <><Loader2 className="w-5 h-5 animate-spin inline mr-2" />Creating…</> : 'Create Account'}
              </button>
            </form>
          </>
        ) : (
          <div className="p-10 text-center">
            <div className="w-20 h-20 bg-success/10 rounded-full flex items-center justify-center mx-auto mb-8">
              <CheckCircle2 className="w-10 h-10 text-success" />
            </div>
            <h3 className="text-2xl font-black mb-2">Account Created!</h3>
            <p className="text-slate-400 mb-8">Share with <span className="text-white font-bold">{created.name}</span> directly.</p>
            <div className="p-6 bg-slate-800 rounded-2xl text-left space-y-3 mb-6 border border-white/10">
              <div className="flex justify-between items-center">
                <span className="text-xs font-black text-slate-500 uppercase tracking-widest">Employee ID</span>
                <span className="text-white font-black text-xl">{created.employee_code}</span>
              </div>
              <div className="h-px bg-white/10" />
              <div className="flex justify-between items-center">
                <span className="text-xs font-black text-slate-500 uppercase tracking-widest">Temp Password</span>
                <span className="text-primary font-black text-xl">{created.password}</span>
              </div>
            </div>
            <p className="text-xs text-slate-500 italic mb-8">Ask user to change password after first login.</p>
            <button onClick={onClose} className="w-full py-4 bg-slate-700 hover:bg-slate-600 text-white rounded-2xl font-black transition-all">Done</button>
          </div>
        )}
      </motion.div>
    </div>
  );
};

// ─── Admin Panel ──────────────────────────────────────────────────────────────
const AdminPanel = () => {
  const { user, logout: onLogout } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [showAddModal, setShowAddModal] = useState(false);
  const [toasts, setToasts] = useState([]);
  const [selectedArea, setSelectedArea] = useState(null);
  const [zoom, setZoom] = useState(12);
  const [mapStyle, setMapStyle] = useState('dark'); // 'dark' | 'light'
  const [seeding, setSeeding] = useState(false);
  const [seedProgress, setSeedProgress] = useState('');

  const avgFill = Math.round(allBins.reduce((acc, b) => acc + b.fill, 0) / allBins.length);
  const activeAlertsCount = allBins.filter(b => b.status === "alert").length;
  const normalBinsCount = allBins.filter(b => b.status === "normal").length;

  const firebaseOk = isFirebaseConfigured();
  const liveBin = useLiveBin(); // Real sensor — BIN_001

  // Real-time user list from Firestore
  const { users: allUsers, loading: usersLoading } = useUsers(null, [
    { user_id: 'ADMIN', name: 'Admin GCC', role: 'admin', ward: 'All Wards', employee_code: 'ADMIN', status: 'active', joined_date: '2025-01-01' },
    { user_id: 'OFF_042', name: 'Priya Shankar', role: 'officer', ward: 'Ward 42', employee_code: 'OFF_042', status: 'active', joined_date: '2025-01-15' },
    { user_id: 'WKR_007', name: 'Rajan Kumar', role: 'worker', ward: 'Ward 42', employee_code: 'WKR_007', status: 'active', joined_date: '2025-01-20' },
    { user_id: 'KAB_001', name: 'Selvam Traders', role: 'kabadiwala', ward: 'Ward 42', employee_code: 'KAB_001', status: 'active', joined_date: '2025-02-01' },
  ]);

  const addToast = (t) => {
    const id = Date.now();
    setToasts(p => [...p, { ...t, id }]);
    setTimeout(() => setToasts(p => p.filter(x => x.id !== id)), 4000);
  };

  const handleAddUser = async (form) => {
    const prefix = { officer: 'OFF', worker: 'WKR', kabadiwala: 'KAB' }[form.role] || 'USR';
    const num = String(Math.floor(Math.random() * 900) + 100);
    const newId = `${prefix}_${num}`;
    const tempPass = `${form.name.split(' ')[0].toLowerCase()}${num}`;

    const newUser = {
      user_id: newId, name: form.name, role: form.role, ward: form.ward,
      phone: form.phone, employee_code: newId, password: tempPass,
      status: 'active', created_by: user?.user_id || 'ADMIN',
    };

    await addDocumentDirect('users', newUser);
    addToast({ title: 'User Created', message: `${form.name} (${newId}) created.`, type: 'success' });
    return newUser;
  };

  const handleDeactivate = async (docId) => {
    await updateDocumentDirect('users', docId, { status: 'inactive' });
    addToast({ title: 'Deactivated', message: 'User can no longer log in.', type: 'info' });
  };

  const handleSeed = async () => {
    if (!firebaseOk) {
      addToast({ title: 'Firebase not configured', message: 'Add your Firebase credentials to .env first.', type: 'error' });
      return;
    }
    setSeeding(true);
    try {
      const report = await seedAllData((msg) => setSeedProgress(msg));
      setSeedProgress('');
      addToast({
        title: 'Seed Complete!',
        message: `${report.users} users, ${report.binEvents} bin events, ${report.kabadiwalas} pickups, ${report.collections} collections seeded.`,
        type: 'success',
      });
    } catch (err) {
      addToast({ title: 'Seed Failed', message: err.message, type: 'error' });
    }
    setSeeding(false);
  };
  
  const handleExport = (data, filename = 'swachhnet-export.csv') => {
    try {
      const csv = Papa.unparse(data);
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', filename);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      addToast({ title: 'Export Success', message: `Downloaded ${filename}`, type: 'success' });
    } catch (err) {
      addToast({ title: 'Export Failed', message: err.message, type: 'error' });
    }
  };

  const logs = [
    { time: '2025-03-21 15:12', id: 'BIN_003', event: 'Sensor Overflow', fill: '92%', agent: 'Automated Alert' },
    { time: '2025-03-21 16:05', id: 'BIN_001', event: 'Collection End', fill: '12%', agent: 'WKR_007 (Rajan)' },
    { time: '2025-03-21 16:15', id: 'BIN_001', event: 'Dry Waste Sync', fill: '12%', agent: 'KAB_001 (Selvam)' },
    { time: '2025-03-20 09:45', id: 'BIN_002', event: 'Level Warning', fill: '75%', agent: 'Automated Alert' },
  ];

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'users', label: `Users (${allUsers.length})` },
  ];

  return (
    <div className="min-h-screen bg-slate-900 text-white flex flex-col">
      <Toast toasts={toasts} removeToast={id => setToasts(p => p.filter(t => t.id !== id))} />
      <AnimatePresence>{showAddModal && <AddUserModal onClose={() => setShowAddModal(false)} onAdd={handleAddUser} />}</AnimatePresence>

      {/* Header */}
      <header className="h-20 bg-slate-950 border-b border-white/5 flex items-center justify-between px-10">
        <div className="flex items-center space-x-6">
          <div className="flex items-center space-x-3">
            <div className="bg-white p-2 rounded-xl flex items-center justify-center shadow-lg shadow-black/20">
              <img src="/favicon.png" alt="SwachhNet Logo" className="h-[32px] w-auto drop-shadow-sm object-contain" />
            </div>
            <div>
              <h1 className="text-xl font-black tracking-tight uppercase text-white">Admin Control</h1>
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-0.5">Chennai Municipal Corporation</p>
            </div>
          </div>
          <div className="h-8 w-px bg-white/10" />
          <nav className="flex items-center space-x-2">
            {tabs.map(t => (
              <button key={t.id} onClick={() => setActiveTab(t.id)}
                className={`px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${
                  activeTab === t.id ? 'bg-primary text-white' : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >{t.label}</button>
            ))}
          </nav>
          {/* Firebase indicator */}
          <div className={`flex items-center space-x-2 px-3 py-1.5 rounded-xl text-[10px] font-black border ${
            firebaseOk ? 'text-success border-success/20 bg-success/10' : 'text-accent border-accent/20 bg-accent/10'
          }`}>
            <Database className="w-3 h-3" />
            <span>{firebaseOk ? 'Firestore Connected' : 'Demo Mode'}</span>
          </div>
        </div>
        <div className="flex items-center space-x-3">
          {activeTab === 'users' && (
            <button onClick={() => setShowAddModal(true)}
              className="px-5 py-2.5 bg-primary text-white rounded-xl text-xs font-black uppercase tracking-widest flex items-center space-x-2 shadow-lg shadow-primary/20 hover:bg-primary-dark transition-all"
            >
              <UserPlus className="w-4 h-4" /><span>Add User</span>
            </button>
          )}
          <button onClick={onLogout}
            className="px-5 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-xs font-black uppercase tracking-widest flex items-center space-x-2 transition-all"
          >
            <LogOut className="w-4 h-4" /><span>Logout</span>
          </button>
        </div>
      </header>

      {/* Content */}
      <main className="flex-grow p-10 max-w-[1600px] mx-auto w-full">
        {/* ── OVERVIEW ─────────────────────────────────── */}
        {activeTab === 'overview' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-10">
            {/* Live Sensor BIN_001 Widget */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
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
                compact={false}
                isAdmin={true}
                onDispatch={async () => {
                  addToast({ title: 'Dispatching...', message: 'Notifying Rajan Kumar for BIN_001...', type: 'info' });
                  try {
                    const res = await fetch('/api/send-dispatch-email', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ area: 'Besant Nagar', bins: [{ id: 'BIN_001', location: 'Beach Road Entrance', fill_percent: liveBin.fillPercent }] })
                    });
                    if (res.ok) addToast({ title: 'Dispatched ✓', message: 'Email sent to Rajan Kumar', type: 'success' });
                    else addToast({ title: 'Failed', message: 'Email server error', type: 'error' });
                  } catch(e) { addToast({ title: 'Error', message: 'Network error', type: 'error' }); }
                }}
              />
              <div className="md:col-span-2 p-6 bg-slate-800/50 rounded-3xl border border-white/5 flex flex-col justify-center space-y-3">
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Sensor Telemetry · REC001</p>
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-slate-900/60 rounded-2xl">
                    <p className="text-[9px] font-black text-slate-600 uppercase tracking-widest mb-1">Fill Level</p>
                    <p className={`text-3xl font-black ${liveBin.status === 'CRITICAL' ? 'text-red-400' : liveBin.status === 'WARNING' ? 'text-amber-400' : 'text-emerald-400'}`}>{liveBin.fillPercent ?? '—'}%</p>
                  </div>
                  <div className="p-4 bg-slate-900/60 rounded-2xl">
                    <p className="text-[9px] font-black text-slate-600 uppercase tracking-widest mb-1">Fill Height</p>
                    <p className="text-3xl font-black text-slate-200">{liveBin.fillCm ?? '—'} <span className="text-slate-500 text-sm font-normal">cm</span></p>
                  </div>
                  <div className="p-4 bg-slate-900/60 rounded-2xl">
                    <p className="text-[9px] font-black text-slate-600 uppercase tracking-widest mb-1">Status</p>
                    <p className={`text-lg font-black ${liveBin.status === 'CRITICAL' ? 'text-red-400' : liveBin.status === 'WARNING' ? 'text-amber-400' : 'text-emerald-400'}`}>{liveBin.status}</p>
                  </div>
                  <div className="p-4 bg-slate-900/60 rounded-2xl">
                    <p className="text-[9px] font-black text-slate-600 uppercase tracking-widest mb-1">Connection</p>
                    <div className={`flex items-center gap-2 ${liveBin.connected ? 'text-emerald-400' : 'text-slate-500'}`}>
                      <div className={`w-2 h-2 rounded-full ${liveBin.connected ? 'bg-emerald-400 animate-pulse' : 'bg-slate-600'}`} />
                      <span className="font-black text-sm">{liveBin.connected ? 'Online' : 'Offline'}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
              {[
                { label: 'Total Bins', val: allBins.length, sub: 'Chennai-wide', color: 'text-slate-300' },
                { label: 'Wards Active', val: '5', sub: 'Across Areas', color: 'text-slate-300' },
                { label: 'Avg Fill', val: `${avgFill}%`, sub: 'Current Status', color: 'text-primary' },
                { label: 'Active Alerts', val: activeAlertsCount, sub: 'Immediate Action', color: 'text-danger' },
                { label: 'Normal Bins', val: normalBinsCount, sub: 'Standard Status', color: 'text-success' },
                { label: 'Collections Today', val: '6', sub: 'Completed', color: 'text-accent' },
              ].map((s, i) => (
                <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
                  className="p-6 bg-slate-800/50 rounded-2xl border border-white/5 hover:border-primary/30 transition-all"
                >
                  <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">{s.label}</p>
                  <p className={`text-2xl font-black ${s.color}`}>{s.val}</p>
                  <p className="text-[10px] font-bold text-slate-600 italic mt-1">{s.sub}</p>
                </motion.div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
              <div className="lg:col-span-2 space-y-8">
                {/* Map Card */}
                <div className="bg-slate-800/50 rounded-[40px] border border-white/5 p-8 flex flex-col min-h-[560px] relative overflow-hidden">
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="text-lg font-black flex items-center"><MapIcon className="w-5 h-5 mr-3 text-primary" />Chennai Ward Map — Live Fleet</h3>
                    <div className="flex items-center space-x-4">
                      <div className="text-[10px] font-bold text-slate-500">Zoom: {zoom}</div>
                      {firebaseOk && <div className="flex items-center space-x-1 text-success text-[10px] font-black"><Wifi className="w-3 h-3" /><span>Live</span></div>}
                    </div>
                  </div>
                  <div className="rounded-[24px] overflow-hidden border border-white/5 shadow-2xl h-[420px] relative z-10 flex">
                    <div className="absolute top-6 right-6 z-10 flex bg-slate-900/80 backdrop-blur-md p-1.5 rounded-2xl border border-white/10 shadow-2xl">
                      {['dark', 'light'].map(s => (
                        <button
                          key={s}
                          onClick={() => setMapStyle(s)}
                          className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                            mapStyle === s ? 'bg-primary text-white shadow-lg' : 'text-slate-500 hover:text-white'
                          }`}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                    
                    <div className="absolute top-6 left-6 z-10 bg-slate-900/80 backdrop-blur-md px-4 py-2 rounded-2xl border border-white/10 flex items-center shadow-2xl">
                      <div className={`w-2 h-2 rounded-full mr-3 animate-pulse ${activeAlertsCount > 0 ? 'bg-red-500' : 'bg-success'}`} />
                      <span className="text-[10px] font-black uppercase tracking-widest text-white">Live Operations</span>
                    </div>
                    <div className="flex-grow relative overflow-hidden">
                      <MapContainer
                        center={[13.0243, 80.2210]} 
                        zoom={12} 
                        className="h-full w-full z-0"
                        zoomControl={false}
                      >
                        {mapStyle === 'dark' ? (
                          <TileLayer
                            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                            attribution='&copy; OpenStreetMap &copy; CARTO'
                            maxZoom={19}
                          />
                        ) : (
                          <TileLayer
                            url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
                            attribution='&copy; OpenStreetMap &copy; CARTO'
                            maxZoom={19}
                          />
                        )}

                        <FitBounds bins={allBins} />

                        {/* Area Clusters at low zoom */}
                        {zoom < 13 && areaClusters.map(area => {
                          const areaBins = allBins.filter(b => b.area === area.name);
                          const hasAlert = areaBins.some(b => b.status === "alert");
                          const hasWarning = areaBins.some(b => b.status === "warning");
                          const worstStatus = hasAlert ? "alert" : hasWarning ? "warning" : "normal";
                          
                          return (
                            <Marker 
                              key={area.name}
                              position={area.center}
                              icon={L.divIcon({
                                className: '',
                                html: `<div style="
                                  width: 40px; height: 40px; border-radius: 50%;
                                  background: ${getStatusColor(worstStatus === 'alert' ? 90 : worstStatus === 'warning' ? 70 : 30)};
                                  border: 4px solid rgba(255,255,255,0.2);
                                  display: flex; flex-direction: column; align-items: center; justify-content: center;
                                  box-shadow: 0 4px 12px rgba(0,0,0,0.5);
                                ">
                                  <div style="font-size: 10px; font-weight: 800; color: white;">3</div>
                                  <div style="font-size: 6px; font-weight: 800; color: rgba(255,255,255,0.8); line-height: 1;">BINS</div>
                                </div>`,
                                iconSize: [40, 40],
                                iconAnchor: [20, 20]
                              })}
                              eventHandlers={{ click: () => setSelectedArea(area.name) }}
                            />
                          );
                        })}

                        {/* Individual Markers at high zoom */}
                        {zoom >= 13 && allBins.map(bin => (
                          <Marker 
                            key={bin.id}
                            position={[bin.lat, bin.lng]} 
                            icon={getMarkerIcon(bin.status, bin.fill)}
                          >
                            <Popup className="custom-popup">
                              <div className="p-4 bg-slate-900 text-white rounded-xl min-w-[150px]">
                                <p className="text-[10px] font-black text-primary uppercase mb-1">{bin.id}</p>
                                <p className="text-sm font-bold mb-3">{bin.location}</p>
                                <div className="space-y-1">
                                  <div className="flex justify-between text-[10px] font-bold">
                                    <span>Fill Level</span>
                                    <span>{bin.fill}%</span>
                                  </div>
                                  <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                                    <div className={`h-full ${bin.status === 'alert' ? 'bg-[#EF4444]' : bin.status === 'warning' ? 'bg-[#F59E0B]' : 'bg-[#22C55E]'}`} style={{ width: `${bin.fill}%` }} />
                                  </div>
                                </div>
                              </div>
                            </Popup>
                          </Marker>
                        ))}
                      </MapContainer>
                    </div>

                    {/* Area Summary Panel */}
                    <AnimatePresence>
                      {selectedArea && (
                        <motion.div
                          initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
                          className="absolute right-0 top-0 bottom-0 w-80 bg-slate-900/95 backdrop-blur-md border-l border-white/10 z-[1000] p-6 shadow-2xl overflow-y-auto"
                        >
                          <div className="flex justify-between items-center mb-6">
                            <h3 className="text-2xl font-black">{selectedArea}</h3>
                            <button onClick={() => setSelectedArea(null)} className="p-2 hover:bg-white/5 rounded-xl"><X className="w-5 h-5" /></button>
                          </div>
                          
                          <div className="space-y-6">
                            <div>
                              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">{areaClusters.find(a => a.name === selectedArea)?.ward}</p>
                              <p className="text-sm font-bold text-primary">
                                {allBins.filter(b => b.area === selectedArea && b.status !== 'normal').length} of 3 bins need attention
                              </p>
                            </div>

                            <div className="space-y-4">
                              {allBins.filter(b => b.area === selectedArea).map(bin => (
                                <div key={bin.id} className="bg-white/5 p-4 rounded-2xl border border-white/5">
                                  <div className="flex justify-between items-start mb-2">
                                    <div>
                                      <p className="text-[9px] font-black text-slate-500">{bin.id}</p>
                                      <p className="text-xs font-bold leading-tight">{bin.location}</p>
                                    </div>
                                    <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase ${
                                      bin.status === 'alert' ? 'bg-danger/20 text-danger' : bin.status === 'warning' ? 'bg-warning/20 text-warning' : 'bg-success/20 text-success'
                                    }`}>{bin.status}</span>
                                  </div>
                                  <div className="flex items-center space-x-3">
                                    <div className="flex-grow h-1.5 bg-white/10 rounded-full overflow-hidden">
                                      <div className={`h-full ${bin.status === 'alert' ? 'bg-danger' : bin.status === 'warning' ? 'bg-warning' : 'bg-success'}`} style={{ width: `${bin.fill}%` }} />
                                    </div>
                                    <span className="text-[10px] font-black">{bin.fill}%</span>
                                  </div>
                                </div>
                              ))}
                            </div>

                            <div className="pt-6 border-t border-white/10">
                              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Assigned Worker</p>
                              <div className="flex items-center space-x-3 mb-6">
                                <div className="w-10 h-10 bg-primary/20 rounded-full flex items-center justify-center text-primary font-black">R</div>
                                <div>
                                  <p className="text-sm font-bold">WKR_007 · Rajan Kumar</p>
                                  <p className="text-[10px] text-slate-500 font-bold uppercase">Besant Nagar Lead</p>
                                </div>
                              </div>
                              <button 
                                onClick={async (e) => { 
                                  e.stopPropagation(); 
                                  const workerName = "Rajan Kumar";
                                  const areaBins = allBins.filter(b => b.area === selectedArea);
                                  addToast({ title: 'Dispatching...', message: `Notifying ${workerName} for ${selectedArea}...`, type: 'info' });
                                  try {
                                    const res = await fetch('/api/send-dispatch-email', {
                                      method: 'POST',
                                      headers: { 'Content-Type': 'application/json' },
                                      body: JSON.stringify({ 
                                        area: selectedArea, 
                                        bins: areaBins.map(b => ({ id: b.id, location: b.location, fill_percent: b.fill })) 
                                      })
                                    });
                                    if(res.ok) {
                                      addToast({ title: 'Dispatched Successfully', message: `Email routing instruction sent to ${workerName}.`, type: 'success' });
                                    } else {
                                      addToast({ title: 'Dispatch Failed', message: `Server error sending email.`, type: 'error' });
                                    }
                                  } catch(err) {
                                    addToast({ title: 'Dispatch Error', message: `Network error. Could not send email.`, type: 'error' });
                                  }
                                }}
                                className="w-full py-4 bg-primary text-white rounded-2xl font-black uppercase text-xs tracking-widest shadow-lg shadow-primary/20"
                              >
                                Dispatch Worker
                              </button>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                  <style dangerouslySetInnerHTML={{ __html: `
                    .custom-popup .leaflet-popup-content-wrapper { background: #0F172A !important; border-radius: 12px !important; border: 1px solid rgba(255,255,255,0.1) !important; color: white !important;}
                    .custom-popup .leaflet-popup-tip { background: #0F172A !important; }
                    .custom-popup .leaflet-popup-content { margin: 0 !important; width: auto !important; }
                  `}} />
                </div>

                {/* Area Summary Table */}
                <div className="bg-slate-800/50 rounded-[40px] border border-white/5 p-8">
                  <div className="flex justify-between items-center mb-8">
                    <h3 className="text-lg font-black flex items-center"><Activity className="w-5 h-5 mr-3 text-primary" />Area Summary Table</h3>
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Aggregated performance by region</p>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="border-b border-white/5">
                          {['Area', 'Ward', 'Bins', 'Avg Fill', 'Alerts', 'Assigned Worker', 'Status', 'Action'].map(h => (
                            <th key={h} className="px-6 py-4 text-[10px] font-black text-slate-500 uppercase tracking-widest">{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/[0.02]">
                        {areaClusters.map((area, i) => {
                          const areaBins = allBins.filter(b => b.area === area.name);
                          const avgAreaFill = Math.round(areaBins.reduce((acc, b) => acc + b.fill, 0) / 3);
                          const alerts = areaBins.filter(b => b.status === "alert").length;
                          const worker = areaBins[0].worker_name;
                          const status = alerts > 0 ? "WARNING" : avgAreaFill > 60 ? "CAUTION" : "NORMAL";
                          return (
                            <tr key={i} onClick={() => setSelectedArea(area.name)} className="hover:bg-white/[0.04] transition-all cursor-pointer group">
                              <td className="px-6 py-5">
                                <p className="text-sm font-black group-hover:text-primary transition-colors">{area.name}</p>
                              </td>
                              <td className="px-6 py-5 text-slate-400 font-bold text-xs">{area.ward}</td>
                              <td className="px-6 py-5 text-slate-300 font-black text-xs">3</td>
                              <td className="px-6 py-5">
                                <div className="flex items-center space-x-3">
                                  <div className="w-12 h-1.5 bg-white/5 rounded-full overflow-hidden">
                                    <div className={`h-full ${avgAreaFill > 70 ? 'bg-danger' : avgAreaFill > 50 ? 'bg-warning' : 'bg-success'}`} style={{ width: `${avgAreaFill}%` }} />
                                  </div>
                                  <span className="text-xs font-black">{avgAreaFill}%</span>
                                </div>
                              </td>
                              <td className="px-6 py-5">
                                <span className={`text-xs font-black ${alerts > 0 ? 'text-danger' : 'text-slate-600'}`}>
                                  {alerts} alert{alerts !== 1 ? 's' : ''}
                                </span>
                              </td>
                              <td className="px-6 py-5 text-slate-400 text-xs font-bold">{worker}</td>
                              <td className="px-6 py-5">
                                <span className={`px-3 py-1 rounded-full text-[10px] font-black tracking-widest ${
                                  status === 'WARNING' ? 'bg-danger/20 text-danger' : status === 'CAUTION' ? 'bg-warning/20 text-warning' : 'bg-success/20 text-success'
                                }`}>{status}</span>
                              </td>
                              <td className="px-6 py-5">
                                <button 
                                  onClick={async (e) => { 
                                    e.stopPropagation(); 
                                    addToast({ title: 'Dispatching...', message: `Notifying ${worker} for ${area.name}...`, type: 'info' });
                                    try {
                                      const res = await fetch('/api/send-dispatch-email', {
                                        method: 'POST',
                                        headers: { 'Content-Type': 'application/json' },
                                        body: JSON.stringify({ 
                                          area: area.name, 
                                          bins: areaBins.map(b => ({ id: b.id, location: b.location, fill_percent: b.fill })) 
                                        })
                                      });
                                      if(res.ok) {
                                        addToast({ title: 'Dispatched Successfully', message: `Email routing instruction sent to ${worker}.`, type: 'success' });
                                      } else {
                                        addToast({ title: 'Dispatch Failed', message: `Server error sending email.`, type: 'error' });
                                      }
                                    } catch(err) {
                                      addToast({ title: 'Dispatch Error', message: `Network error. Could not send email.`, type: 'error' });
                                    }
                                  }}
                                  className="flex items-center gap-1.5 px-3 py-1.5 bg-primary/10 border border-primary/20 rounded-md text-[10px] font-bold text-primary hover:bg-primary hover:text-white transition-all shadow-lg shadow-primary/5"
                                >
                                  <span className="hidden sm:inline">Dispatch</span>
                                  <ArrowRight className="w-3 h-3" />
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Event Log */}
                <div className="bg-slate-800/50 rounded-[40px] border border-white/5 p-8">
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="text-lg font-black flex items-center"><Terminal className="w-5 h-5 mr-3 text-primary" />Master System Log</h3>
                    <button 
                      onClick={() => handleExport(logs, 'master-system-log.csv')}
                      className="px-5 py-2 bg-primary text-white rounded-xl text-xs font-black uppercase tracking-widest shadow-lg shadow-primary/20 hover:bg-primary-dark transition-all"
                    >
                      Export CSV
                    </button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs font-bold">
                      <thead>
                        <tr className="border-b border-white/5 text-[10px] font-black text-slate-500 uppercase tracking-widest">
                          {['Timestamp', 'Bin ID', 'Event', 'Fill %', 'Agent'].map(h => <th key={h} className="px-4 py-4">{h}</th>)}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/[0.02]">
                        {logs.map((item, i) => (
                          <tr key={i} className="hover:bg-white/[0.02] transition-colors">
                            <td className="px-4 py-4 text-slate-500 font-mono">{item.time}</td>
                            <td className="px-4 py-4 text-primary">{item.id}</td>
                            <td className="px-4 py-4">{item.event}</td>
                            <td className="px-4 py-4">{item.fill}</td>
                            <td className="px-4 py-4 text-slate-400">{item.agent}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              {/* Sidebar */}
              <div className="space-y-8">
                {/* System Health */}
                <div className="bg-slate-800/50 rounded-[40px] border border-white/5 p-8">
                  <h3 className="text-lg font-black mb-8 uppercase tracking-tight">System Health</h3>
                  <div className="space-y-4">
                    {[
                      { label: 'Sensor BIN_001', status: 'Online', col: 'text-success' },
                      { label: 'Firestore DB', status: firebaseOk ? 'Connected' : 'Not configured', col: firebaseOk ? 'text-success' : 'text-accent' },
                      { label: 'CSV Fallback', status: 'Active', col: 'text-success' },
                      { label: 'Notification Svc', status: 'Degraded', col: 'text-warning' },
                      { label: 'Last Sync', status: '2 mins ago', col: 'text-slate-400' },
                    ].map((h, i) => (
                      <div key={i} className="flex justify-between items-center p-4 bg-slate-900/50 rounded-2xl border border-white/5">
                        <span className="text-xs font-black text-slate-500 uppercase tracking-widest">{h.label}</span>
                        <span className={`text-xs font-black ${h.col}`}>{h.status}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Actions */}
                <div className="bg-primary rounded-[40px] p-8">
                  <h3 className="text-xl font-black mb-6 text-navy leading-tight">Infrastructure</h3>
                  <div className="space-y-4">
                    <button onClick={() => { setActiveTab('users'); setShowAddModal(true); }}
                      className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black text-sm uppercase tracking-widest hover:scale-[1.02] transition-transform flex items-center justify-center"
                    >
                      <PlusCircle className="w-5 h-5 mr-3" />Register New User
                    </button>

                    {/* Seed Button — only shown if Firebase is configured */}
                    <button onClick={handleSeed} disabled={seeding}
                      className={`w-full py-4 border-2 border-slate-900/10 rounded-2xl font-black text-navy text-sm uppercase tracking-widest flex items-center justify-center transition-all ${
                        seeding ? 'bg-white/40 opacity-70' : 'bg-white/20 hover:bg-white/30'
                      }`}
                    >
                      {seeding ? (
                        <><Loader2 className="w-5 h-5 mr-3 animate-spin" /><span>{seedProgress || 'Seeding…'}</span></>
                      ) : (
                        <><Database className="w-5 h-5 mr-3" /><span>Seed Demo Data</span></>
                      )}
                    </button>
                    <p className="text-[9px] font-black text-slate-900/40 uppercase tracking-widest text-center">
                      {firebaseOk ? 'Uploads mock data to Firestore once' : 'Requires Firebase config'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* ── USERS ───────────────────────────────────── */}
        {activeTab === 'users' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
            <div className="flex justify-between items-end">
              <div>
                <h2 className="text-3xl font-black mb-1">User Directory</h2>
                <p className="text-slate-500 text-sm font-medium">All registered SwachhNet accounts.</p>
              </div>
              <div className="flex space-x-2 text-sm font-bold text-slate-400">
                <span className="px-3 py-1.5 bg-slate-800 rounded-xl">{allUsers.length} Total</span>
                <span className="px-3 py-1.5 bg-success/10 text-success rounded-xl">{allUsers.filter(u => u.status === 'active').length} Active</span>
              </div>
            </div>

            {!firebaseOk && (
              <div className="p-4 bg-accent/5 border border-accent/20 rounded-2xl flex items-center space-x-3">
                <Database className="w-5 h-5 text-accent flex-shrink-0" />
                <p className="text-sm font-bold text-accent">
                  Demo mode — users shown from fallback data. Configure Firebase to enable real-time user management.
                </p>
              </div>
            )}

            <div className="bg-slate-800/50 rounded-[40px] border border-white/5 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-white/5">
                      {['Name', 'Role', 'Ward', 'Employee ID', 'Status', 'Actions'].map(h => (
                        <th key={h} className="px-6 py-5 text-[10px] font-black text-slate-500 uppercase tracking-widest">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.03] text-sm font-bold">
                    {usersLoading
                      ? [...Array(5)].map((_, i) => <tr key={i}>{[...Array(6)].map((_, j) => <td key={j} className="px-6 py-5"><Skeleton className="h-4 w-20" /></td>)}</tr>)
                      : allUsers.map((u, i) => (
                          <motion.tr key={u._id || i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.04 }}
                            className="hover:bg-white/[0.03] transition-colors"
                          >
                            <td className="px-6 py-5 text-white">{u.name}</td>
                            <td className="px-6 py-5">
                              <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
                                u.role === 'admin' ? 'bg-white/10 text-white' : u.role === 'officer' ? 'bg-primary/20 text-primary' :
                                u.role === 'worker' ? 'bg-accent/20 text-accent' : 'bg-success/20 text-success'
                              }`}>{u.role}</span>
                            </td>
                            <td className="px-6 py-5 text-slate-400">{u.ward}</td>
                            <td className="px-6 py-5 text-primary font-mono">{u.employee_code}</td>
                            <td className="px-6 py-5">
                              <span className={`px-3 py-1 rounded-full text-[10px] font-black ${
                                u.status === 'active' ? 'bg-success/20 text-success' : 'bg-danger/20 text-danger'
                              }`}>{u.status}</span>
                            </td>
                            <td className="px-6 py-5">
                              {u.status === 'active' && u._id && (
                                <button onClick={() => handleDeactivate(u._id)}
                                  className="px-3 py-1.5 text-danger border border-danger/20 rounded-xl text-[10px] font-black hover:bg-danger hover:text-white transition-all"
                                >Deactivate</button>
                              )}
                            </td>
                          </motion.tr>
                        ))
                    }
                  </tbody>
                </table>
              </div>
            </div>
          </motion.div>
        )}
      </main>

      <footer className="p-6 text-center text-[10px] font-black text-slate-700 uppercase tracking-[0.5em] border-t border-white/5">
        SwachhNet CMC Master Control · Firebase + Firestore Edition
      </footer>
    </div>
  );
};

export default AdminPanel;
