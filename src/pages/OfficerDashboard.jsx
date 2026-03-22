import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, Activity, Bell, ClipboardList, Package,
  BarChart3, Settings, LogOut, Download, CheckCircle2,
  AlertCircle, Users, UserPlus, X, Wifi, Database,
  Search, ChevronDown, Filter
} from 'lucide-react';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import { MOCK_DATA } from '../data/mockData';
import { useCollection, useBinEvents, useUsers, addDocumentDirect, updateDocumentDirect } from '../hooks/useFirestore';
import { isFirebaseConfigured } from '../firebase';
import { useAuth } from '../context/AuthContext';
import StatCard from '../components/StatCard';
import BinCard from '../components/BinCard';
import Toast from '../components/Toast';

const Skeleton = ({ className = '' }) => <div className={`skeleton rounded-xl ${className}`} />;

// ─── Firebase status banner ──────────────────────────────────────────────────
const FirebaseBanner = ({ configured }) => (
  <div className={`flex items-center space-x-2 px-3 py-1.5 rounded-xl text-[10px] font-black border ${
    configured
      ? 'text-success border-success/20 bg-success/5'
      : 'text-accent border-accent/20 bg-accent/5'
  }`}>
    <Database className="w-3 h-3" />
    <span>{configured ? 'Firestore Live' : 'Demo Mode'}</span>
  </div>
);

// ─── Add User Modal ───────────────────────────────────────────────────────────
const AddUserModal = ({ onClose, onAdd, allowedRoles = ['officer', 'worker', 'kabadiwala'], currentUser }) => {
  const [form, setForm] = useState({ name: '', role: allowedRoles[0], ward: 'Ward 42', phone: '' });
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="bg-white rounded-[32px] shadow-2xl max-w-lg w-full overflow-hidden"
      >
        {!created ? (
          <>
            <div className="p-8 border-b border-slate-100 flex justify-between items-center">
              <h3 className="text-2xl font-black text-navy">Add New User</h3>
              <button onClick={onClose} className="p-2 text-slate-400 hover:text-navy rounded-xl hover:bg-slate-100 transition-all"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-8 space-y-6">
              <div>
                <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Full Name</label>
                <input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Suresh Kumar"
                  className="w-full px-5 py-3.5 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:border-primary focus:bg-white outline-none font-bold text-navy transition-all"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Role</label>
                  <select value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}
                    className="w-full px-5 py-3.5 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:border-primary outline-none font-bold text-navy transition-all capitalize"
                  >
                    {allowedRoles.map(r => <option key={r} value={r}>{r.charAt(0).toUpperCase() + r.slice(1)}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Ward</label>
                  <select value={form.ward} onChange={e => setForm({ ...form, ward: e.target.value })}
                    className="w-full px-5 py-3.5 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:border-primary outline-none font-bold text-navy transition-all"
                  >
                    <option>Ward 42</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Phone</label>
                <input required value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })}
                  placeholder="9841XXXXXX"
                  className="w-full px-5 py-3.5 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:border-primary focus:bg-white outline-none font-bold text-navy transition-all"
                />
              </div>
              <p className="text-xs text-slate-400 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                Employee ID and temp password are <span className="font-bold text-primary">auto-generated</span> on submit.
                {isFirebaseConfigured() && ' User will be saved to Firestore.'}
              </p>
              <button type="submit" disabled={saving}
                className="w-full py-4 bg-primary text-white rounded-2xl font-black text-lg shadow-lg shadow-primary/20 hover:bg-primary-dark transition-all disabled:opacity-50"
              >
                {saving ? 'Creating…' : 'Create Account'}
              </button>
            </form>
          </>
        ) : (
          <div className="p-10 text-center">
            <div className="w-20 h-20 bg-success/10 rounded-full flex items-center justify-center mx-auto mb-8">
              <CheckCircle2 className="w-10 h-10 text-success" />
            </div>
            <h3 className="text-2xl font-black text-navy mb-2">Account Created!</h3>
            <p className="text-slate-500 mb-8">Share these credentials with <span className="font-bold text-navy">{created.name}</span>.</p>
            <div className="p-6 bg-navy rounded-2xl text-left space-y-3 mb-8">
              <div className="flex justify-between items-center">
                <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Employee ID</span>
                <span className="text-white font-black text-lg">{created.employee_code}</span>
              </div>
              <div className="h-px bg-white/10" />
              <div className="flex justify-between items-center">
                <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Temp Password</span>
                <span className="text-primary font-black text-lg">{created.password}</span>
              </div>
            </div>
            <p className="text-xs text-slate-400 italic mb-8">User must change password after first login.</p>
            <button onClick={onClose} className="w-full py-4 bg-navy text-white rounded-2xl font-black hover:bg-slate-800 transition-all">Done</button>
          </div>
        )}
      </motion.div>
    </div>
  );
};

// ─── User table ───────────────────────────────────────────────────────────────
const UserTable = ({ users, loading, showAll = true, onDeactivate }) => {
  const rows = showAll ? users : users.filter(u => ['worker', 'kabadiwala'].includes(u.role));

  return (
    <div className="bg-white rounded-[32px] overflow-hidden border border-slate-100 shadow-xl shadow-slate-200/50">
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-100">
              {['Name', 'Role', 'Ward', 'Employee ID', 'Status', 'Actions'].map(h => (
                <th key={h} className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {loading
              ? [...Array(4)].map((_, i) => <tr key={i}>{[...Array(6)].map((_, j) => <td key={j} className="px-6 py-5"><Skeleton className="h-4 w-24" /></td>)}</tr>)
              : rows.map((u, i) => (
                  <motion.tr key={u._id || i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.04 }}
                    className="hover:bg-slate-50/50 transition-colors"
                  >
                    <td className="px-6 py-5 font-bold text-navy">{u.name}</td>
                    <td className="px-6 py-5">
                      <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
                        u.role === 'admin' ? 'bg-navy text-white' : u.role === 'officer' ? 'bg-primary/10 text-primary' :
                        u.role === 'worker' ? 'bg-accent/10 text-accent' : 'bg-success/10 text-success'
                      }`}>{u.role}</span>
                    </td>
                    <td className="px-6 py-5 text-slate-500 font-medium">{u.ward}</td>
                    <td className="px-6 py-5 font-bold text-navy font-mono text-sm">{u.employee_code}</td>
                    <td className="px-6 py-5">
                      <span className={`px-3 py-1 rounded-full text-[10px] font-black ${
                        u.status === 'active' ? 'bg-success/10 text-success' : 'bg-danger/10 text-danger'
                      }`}>{u.status}</span>
                    </td>
                    <td className="px-6 py-5">
                      {u.status === 'active' && u._id && (
                        <button onClick={() => onDeactivate?.(u._id)}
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
  );
};

// ─── Officer Dashboard Main ───────────────────────────────────────────────────
const OfficerDashboard = () => {
  const { user, logout: onLogout } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [toasts, setToasts] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortBy, setSortBy] = useState('Fill %');
  const [selectedBinId, setSelectedBinId] = useState('BIN_003');

  const firebaseOk = isFirebaseConfigured();

  // Real-time Firestore data
  const { data: binEventsFirestore } = useBinEvents(selectedBinId, 72, []);
  const { data: alerts } = useCollection('alerts', 'timestamp', []);
  const { data: collectionsData } = useCollection('collections_log', 'timestamp', []);
  
  const allBinsData = useMemo(() => {
    return MOCK_DATA.bins.map(bin => {
      // Small logic to simulate real-time variation if not on Firestore
      return { ...bin };
    });
  }, []);

  const filteredBins = useMemo(() => {
    let result = [...allBinsData];
    if (statusFilter !== 'All') {
      result = result.filter(b => b.status === statusFilter.toLowerCase());
    }
    
    result.sort((a, b) => {
      if (sortBy === 'Fill %') return b.fillLevel - a.fillLevel;
      if (sortBy === 'Area') return a.area.localeCompare(b.area);
      if (sortBy === 'Bin ID') return a.id.localeCompare(b.id);
      if (sortBy === 'Status') return a.status.localeCompare(b.status);
      return 0;
    });

    return result;
  }, [allBinsData, statusFilter, sortBy]);

  const activeAlerts = allBinsData.filter(b => b.status === 'alert');
  const warningBins = allBinsData.filter(b => b.status === 'warning');
  const normalBins = allBinsData.filter(b => b.status === 'normal');
  const avgFill = Math.round(allBinsData.reduce((acc, b) => acc + b.fillLevel, 0) / 15);

  const addToast = (t) => {
    const id = Date.now();
    setToasts(p => [...p, { ...t, id }]);
    setTimeout(() => setToasts(p => p.filter(x => x.id !== id)), 3000);
  };

  const handleAddUser = async (form) => {
    const prefix = { officer: 'OFF', worker: 'WKR', kabadiwala: 'KAB' }[form.role] || 'USR';
    const num = String(Math.floor(Math.random() * 900) + 100);
    const newId = `${prefix}_${num}`;
    const tempPass = `${form.name.split(' ')[0].toLowerCase()}${num}`;

    const newUser = {
      user_id: newId, name: form.name, role: form.role, ward: form.ward,
      phone: form.phone, employee_code: newId, password: tempPass,
      status: 'active', created_by: user?.user_id || 'OFF_042',
    };

    await addDocumentDirect('users', newUser);
    addToast({ title: 'User Created', message: `${form.name} (${newId}) is now active.`, type: 'success' });
    return newUser;
  };

  const handleDeactivate = async (docId) => {
    await updateDocumentDirect('users', docId, { status: 'inactive' });
    addToast({ title: 'User Deactivated', message: 'Account is now inactive.', type: 'info' });
  };

  const menuItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'alerts', label: 'Alerts', icon: Bell, badge: alerts.length > 0 ? alerts.length : null },
    { id: 'collection-log', label: 'Collection Log', icon: ClipboardList },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'my-team', label: 'My Team', icon: Users },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex overflow-hidden">
      <Toast toasts={toasts} removeToast={id => setToasts(p => p.filter(t => t.id !== id))} />
      {showAddModal && (
        <AddUserModal allowedRoles={['worker', 'kabadiwala']} onClose={() => setShowAddModal(false)}
          onAdd={handleAddUser} currentUser={user}
        />
      )}

      {/* Sidebar */}
      <aside className="bg-navy text-white w-72 flex-shrink-0 hidden lg:flex flex-col z-40">
        <div className="p-8 pb-12">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center"><Activity className="w-6 h-6 text-white" /></div>
              <span className="text-2xl font-black tracking-tight">SwachhNet</span>
            </div>
            <FirebaseBanner configured={firebaseOk} />
          </div>
          <div className="flex items-center space-x-3 p-4 bg-white/5 rounded-2xl mb-8">
            <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center text-primary font-black text-lg">{user?.name?.[0] || 'O'}</div>
            <div>
              <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Officer</p>
              <p className="text-sm font-bold">{user?.name || 'Officer'}</p>
            </div>
          </div>
          <nav className="space-y-1">
            {menuItems.map(item => (
              <button key={item.id} onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center rounded-xl p-4 transition-all group ${
                  activeTab === item.id ? 'bg-primary text-white' : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <item.icon className={`w-5 h-5 flex-shrink-0 ${activeTab === item.id ? 'text-white' : 'group-hover:text-primary'}`} />
                <span className="ml-4 font-bold text-sm flex-grow text-left">{item.label}</span>
                {item.badge && <span className="ml-auto w-5 h-5 bg-danger text-white text-[10px] font-bold rounded-full flex items-center justify-center">{item.badge}</span>}
              </button>
            ))}
          </nav>
        </div>
        <div className="mt-auto p-8">
          <button onClick={onLogout} className="w-full flex items-center space-x-4 p-4 text-slate-400 hover:text-white transition-colors">
            <LogOut className="w-5 h-5" /><span className="font-bold text-sm">Logout</span>
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-grow flex flex-col h-screen overflow-hidden">
        <header className="h-20 bg-white border-b border-slate-100 flex items-center justify-between px-8 z-30 flex-shrink-0">
          <div>
            <h1 className="text-xl font-black text-navy">Good morning, {user?.name?.split(' ')[0] || 'Officer'}</h1>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Ward 42 Dashboard</p>
          </div>
          <div className="flex items-center space-x-4">
            {firebaseOk && (
              <div className="flex items-center space-x-2 px-4 py-2 bg-success/10 rounded-full border border-success/20">
                <Wifi className="w-3 h-3 text-success animate-pulse" />
                <span className="text-xs font-black text-success uppercase tracking-widest">Real-time</span>
              </div>
            )}
            <div className="flex items-center space-x-2 px-4 py-2 bg-primary/5 rounded-full border border-primary/10">
              <div className="w-2 h-2 bg-primary rounded-full animate-ping" />
              <span className="text-xs font-black text-primary uppercase tracking-widest">{avgFill}% avg fill</span>
            </div>
            <button className="relative p-2 text-slate-400 hover:text-navy">
              <Bell className="w-6 h-6" />
              {activeAlerts.length > 0 && <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-danger rounded-full border-2 border-white" />}
            </button>
          </div>
        </header>

        <div className="flex-grow overflow-y-auto p-8 space-y-8">
          {/* ── OVERVIEW ───────────────────────────────── */}
          {activeTab === 'overview' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
              {!firebaseOk && (
                <div className="p-4 bg-accent/5 border border-accent/20 rounded-2xl flex items-center space-x-3">
                  <Database className="w-5 h-5 text-accent flex-shrink-0" />
                  <p className="text-sm font-bold text-accent">Firebase not connected — showing demo data. Add your Firebase config to .env to enable live Firestore.</p>
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard title="Total Bins" value="15" unit="" icon={Activity} trend={0} color="primary" />
                <StatCard title="Active Alerts" value={activeAlerts.length} unit="" icon={Bell} trend={+2} color="danger" />
                <StatCard title="Collections" value={collectionsData.length || 6} unit="" icon={CheckCircle2} trend={10} color="success" />
                <StatCard title="Avg Fill Level" value={avgFill} unit="%" icon={Package} trend={-3} color="accent" />
              </div>

              {/* Chart Section with Bin Select */}
              <div className="bg-white rounded-[32px] p-8 border border-slate-100 shadow-xl shadow-slate-200/50 flex flex-col">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
                  <div>
                    <h3 className="font-black text-navy uppercase tracking-widest text-sm">Fill Level Analytics</h3>
                    <p className="text-[10px] font-bold text-slate-400 uppercase">Viewing history for {selectedBinId}</p>
                  </div>
                  <div className="flex items-center space-x-3 w-full sm:w-auto">
                    <div className="bg-slate-50 border-2 border-slate-100 px-4 py-2 rounded-xl flex items-center space-x-3 w-full">
                      <LayoutDashboard className="w-4 h-4 text-slate-400" />
                      <select 
                        value={selectedBinId} 
                        onChange={(e) => setSelectedBinId(e.target.value)}
                        className="bg-transparent border-none outline-none text-xs font-black uppercase text-navy w-full cursor-pointer"
                      >
                        {allBinsData.map(b => (
                          <option key={b.id} value={b.id}>{b.id} - {b.area}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={MOCK_DATA.bins.find(b => b.id === selectedBinId)?.historicalData || MOCK_DATA.bins[0].historicalData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: '#94a3b8' }} />
                      <YAxis domain={[0, 100]} axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: '#94a3b8' }} />
                      <Tooltip contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                      <Line type="monotone" dataKey="level" stroke="#0D9488" strokeWidth={4} dot={{ r: 4, fill: '#0D9488', stroke: '#fff', strokeWidth: 2 }} activeDot={{ r: 6 }} />
                      <Line type="monotone" dataKey={() => 80} stroke="#EF4444" strokeWidth={2} strokeDasharray="5 5" dot={false} name="Threshold" />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Status Section with 15 Bins Grid */}
              <div className="space-y-6">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div className="flex flex-wrap items-center gap-2">
                    {[
                      { l: 'All', c: 15 },
                      { l: 'Alert', c: activeAlerts.length, color: 'text-danger bg-danger/10' },
                      { l: 'Warning', c: warningBins.length, color: 'text-warning bg-warning/10' },
                      { l: 'Normal', c: normalBins.length, color: 'text-success bg-success/10' }
                    ].map(f => (
                      <button 
                        key={f.l} 
                        onClick={() => setStatusFilter(f.l === 'Alert' ? 'alert' : f.l === 'Warning' ? 'warning' : f.l === 'Normal' ? 'normal' : 'All')}
                        className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest flex items-center space-x-2 transition-all ${
                          (statusFilter === f.l.toLowerCase() || (statusFilter === 'All' && f.l === 'All'))
                            ? 'bg-navy text-white ring-2 ring-primary' 
                            : 'bg-white text-slate-400 border border-slate-100 hover:bg-slate-50'
                        }`}
                      >
                        <span className={statusFilter === f.l.toLowerCase() ? '' : f.color?.split(' ')[0]}>{f.l}</span>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] ${statusFilter === f.l.toLowerCase() ? 'bg-white/20' : 'bg-slate-100'}`}>{f.c}</span>
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center space-x-4 w-full md:w-auto">
                    <div className="flex items-center space-x-2 text-slate-400">
                      <Filter className="w-4 h-4" />
                      <span className="text-[10px] font-black uppercase tracking-widest">Sort:</span>
                    </div>
                    <select 
                      value={sortBy} 
                      onChange={(e) => setSortBy(e.target.value)}
                      className="bg-white border-2 border-slate-100 px-4 py-2 rounded-xl text-xs font-black uppercase text-navy cursor-pointer outline-none focus:border-primary transition-all w-full md:w-48"
                    >
                      {['Fill %', 'Area', 'Bin ID', 'Status'].map(opt => (
                        <option key={opt} value={opt}>{opt}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pb-12">
                  <AnimatePresence>
                    {filteredBins.map(bin => (
                      <motion.div 
                        key={bin.id}
                        layout
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                      >
                        <BinCard 
                          bin={bin} 
                          compact={true} 
                          onAction={() => addToast({ title: 'Alert Sent', message: `Worker dispatched for ${bin.id}`, type: 'success' })} 
                        />
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              </div>
            </motion.div>
          )}

          {/* ── ALERTS ─────────────────────────────────── */}
          {activeTab === 'alerts' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-3xl font-black text-navy">Alert Timeline</h2>
                {firebaseOk && <div className="flex items-center space-x-2 text-success text-xs font-black"><Wifi className="w-4 h-4" /><span>Live</span></div>}
              </div>
              {(alerts.length > 0 ? alerts : MOCK_DATA.alerts).map((alert, i) => (
                <div key={i} className="p-6 bg-white rounded-2xl border-2 border-slate-50 flex items-center justify-between">
                  <div className="flex items-center space-x-6">
                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${
                      alert.event_type === 'alert' || alert.type === 'OVERFLOW' ? 'bg-danger text-white' : 'bg-warning text-white'
                    }`}>
                      <AlertCircle className="w-7 h-7" />
                    </div>
                    <div>
                      <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">
                        {alert.bin_id || alert.binId} · {alert.timestamp?.toDate ? alert.timestamp.toDate().toLocaleTimeString() : (alert.time || '')}
                      </p>
                      <h3 className="text-lg font-black text-navy">{alert.event_type === 'alert' ? 'Overflow Risk' : (alert.type || 'Alert')}</h3>
                      <p className="text-sm text-slate-500">{alert.location || 'Besant Nagar Beach Road'} · {alert.fill_percent ?? alert.fill}% full</p>
                    </div>
                  </div>
                  <span className="px-4 py-1.5 rounded-full text-[10px] font-black uppercase bg-danger/10 text-danger">{alert.notes || 'Unresolved'}</span>
                </div>
              ))}
            </motion.div>
          )}

          {/* ── COLLECTION LOG ──────────────────────────── */}
          {activeTab === 'collection-log' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
              <div className="flex justify-between items-center">
                <h2 className="text-3xl font-black text-navy">Collection Log</h2>
                <button onClick={() => addToast({ title: 'Exporting…', message: 'CSV being prepared.', type: 'info' })}
                  className="px-6 py-3 bg-primary text-white rounded-xl font-bold flex items-center space-x-2 shadow-lg shadow-primary/20"
                >
                  <Download className="w-4 h-4" /><span>Download CSV</span>
                </button>
              </div>
              <div className="bg-white rounded-[32px] overflow-hidden border border-slate-100 shadow-xl shadow-slate-200/50">
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-100">
                        {['Bin ID', 'Worker', 'Time', 'Before', 'After', 'Status'].map(h => (
                          <th key={h} className="px-8 py-6 text-xs font-black text-slate-400 uppercase tracking-widest">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {colLoading
                        ? [...Array(3)].map((_, i) => <tr key={i}>{[...Array(6)].map((_, j) => <td key={j} className="px-8 py-6"><Skeleton className="h-4 w-20" /></td>)}</tr>)
                        : collectionsData.map((log, i) => (
                            <tr key={i} className="hover:bg-slate-50/50 transition-colors">
                              <td className="px-8 py-6 font-bold text-navy">{log.bin_id || log.binId}</td>
                              <td className="px-8 py-6 text-slate-500">{log.worker_name || log.worker}</td>
                              <td className="px-8 py-6 text-slate-500">
                                {log.timestamp?.toDate ? log.timestamp.toDate().toLocaleTimeString() : (log.time || '—')}
                              </td>
                              <td className="px-8 py-6 font-bold text-danger">{log.fill_before ?? log.fillAtCollection}%</td>
                              <td className="px-8 py-6 font-bold text-success">{log.fill_after ?? 13}%</td>
                              <td className="px-8 py-6">
                                <span className="px-3 py-1 bg-success/10 text-success text-[10px] font-black rounded-full">Verified</span>
                              </td>
                            </tr>
                          ))
                      }
                    </tbody>
                  </table>
                </div>
              </div>
            </motion.div>
          )}

          {/* ── ANALYTICS ──────────────────────────────── */}
          {activeTab === 'analytics' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
              <h2 className="text-3xl font-black text-navy">Analytics</h2>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-xl shadow-slate-200/50">
                  <h3 className="font-black text-navy uppercase tracking-widest text-sm mb-8">3-Day Fill Level Trend</h3>
                  <div className="h-64">
                    {binLoading ? <Skeleton className="h-full" /> : (
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={binEvents.filter(e => e.event_type === 'sensor').map(e => ({
                          time: e.timestamp?.toDate ? e.timestamp.toDate().toLocaleDateString('en', { month: 'short', day: 'numeric', hour: '2-digit' }) : '—',
                          level: e.fill_percent
                        }))}>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                          <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{ fontSize: 8, fontWeight: 700, fill: '#94a3b8' }} />
                          <YAxis domain={[0, 100]} axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: '#94a3b8' }} />
                          <Tooltip contentStyle={{ borderRadius: '12px', border: 'none' }} />
                          <Line type="monotone" dataKey="level" stroke="#0D9488" strokeWidth={3} dot={false} />
                          <Line type="monotone" dataKey={() => 80} stroke="#EF4444" strokeWidth={1.5} strokeDasharray="4 4" dot={false} />
                        </LineChart>
                      </ResponsiveContainer>
                    )}
                  </div>
                </div>
                <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-xl shadow-slate-200/50">
                  <h3 className="font-black text-navy uppercase tracking-widest text-sm mb-8">Collections Per Day</h3>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={['2025-03-19', '2025-03-20', '2025-03-21'].map(d => ({
                        day: d.slice(5),
                        events: binEvents.filter(e => {
                          const date = e.timestamp?.toDate ? e.timestamp.toDate().toISOString().slice(0, 10) : '';
                          return date === d && e.event_type === 'collection';
                        }).length || 1
                      }))}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: '#94a3b8' }} />
                        <Tooltip contentStyle={{ borderRadius: '12px', border: 'none' }} />
                        <Bar dataKey="events" fill="#F59E0B" radius={[6, 6, 0, 0]} barSize={40} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* ── MY TEAM ────────────────────────────────── */}
          {activeTab === 'my-team' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="text-3xl font-black text-navy">My Team</h2>
                  <p className="text-slate-500 font-medium mt-1">Ward 42 workers and kabadiwalas.</p>
                </div>
                <button onClick={() => setShowAddModal(true)}
                  className="px-6 py-3 bg-primary text-white rounded-xl font-bold flex items-center space-x-2 shadow-lg shadow-primary/20 hover:bg-primary-dark transition-all"
                >
                  <UserPlus className="w-4 h-4" /><span>Add Member</span>
                </button>
              </div>
              <UserTable users={wardTeam} loading={usersLoading} showAll={false} onDeactivate={handleDeactivate} />
            </motion.div>
          )}
        </div>
      </main>
    </div>
  );
};

export default OfficerDashboard;
