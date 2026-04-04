import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Activity, Bell, ArrowRight, Wifi, WifiOff,
  LayoutGrid, AlertCircle, CheckCircle2, Package,
  Play, Pause, Table2, Settings2, Database, AlertOctagon
} from 'lucide-react';
import { 
  LineChart, Line, XAxis, YAxis, 
  CartesianGrid, Tooltip, ResponsiveContainer 
} from 'recharts';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MOCK_DATA } from '../data/mockData';
import StatCard from '../components/StatCard';
import BinDataTable from '../components/BinDataTable';
import Toast from '../components/Toast';
import SmartBinCard from '../components/SmartBinCard';
import { useLiveBin, LIVE_BIN_META } from '../hooks/useLiveBin';


// Fix Leaflet icon issue
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const pulsingIcon = L.divIcon({
  className: 'custom-pulsing-marker',
  html: `<div class="w-4 h-4 bg-red-500 rounded-full animate-ping opacity-75"></div>
         <div class="w-3 h-3 bg-red-600 rounded-full absolute top-0.5 left-0.5 border-2 border-white"></div>`,
  iconSize: [16, 16], iconAnchor: [8, 8]
});

const normalIcon = L.divIcon({
  className: 'custom-normal-marker',
  html: `<div class="w-3 h-3 bg-teal-600 rounded-full border-2 border-white shadow-lg"></div>`,
  iconSize: [12, 12], iconAnchor: [6, 6]
});

// ─── CountUp Util ─────────────────────────────────────────────────────────────
const CountUp = ({ value, duration = 2 }) => {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let start = 0;
    const end = parseInt(value);
    if (start === end) return;
    const step = Math.abs(Math.floor((duration * 1000) / end));
    const timer = setInterval(() => {
      start += 1; setCount(start);
      if (start === end) clearInterval(timer);
    }, step);
    return () => clearInterval(timer);
  }, [value, duration]);
  return <span>{count}</span>;
};

// ─── Main Component ───────────────────────────────────────────────────────────
const DemoDashboard = () => {
  const [sensorPath, setSensorPath] = useState('bins/REC001');
  const [showFirebaseDebug, setShowFirebaseDebug] = useState(false);

  // Live RTDB sensor data
  const liveBin = useLiveBin(sensorPath);

  const [bins, setBins] = useState(MOCK_DATA.bins.map(b => ({
    ...b,
    status: b.fillLevel >= 80 ? 'CRITICAL' : b.fillLevel >= 60 ? 'WARNING' : 'NORMAL',
    fill: b.fillLevel,
  })));

  const [viewMode, setViewMode] = useState('bin');
  const [toasts, setToasts] = useState([]);
  const [isFast, setIsFast] = useState(false);
  const [selectedBinId, setSelectedBinId] = useState('BIN_001');

  // ── Overlay real RTDB data onto BIN_001 ──────────────────────────────────
  useEffect(() => {
    if (liveBin.loading || liveBin.fillPercent === null) return;
    setBins(prev => prev.map(b =>
      b.id === 'BIN_001'
        ? { ...b, fill: liveBin.fillPercent, fillLevel: Math.round(liveBin.fillPercent), status: liveBin.status, isLive: true }
        : b
    ));
  }, [liveBin.fillPercent, liveBin.status, liveBin.loading]);

  // ── Auto-simulation (non-live bins) ──────────────────────────────────────
  useEffect(() => {
    const interval = setInterval(() => {
      setBins(prev => prev.map(bin => {
        if (bin.isLive) return bin;
        if (bin.status === 'CRITICAL') return bin;
        const newFill = Math.min((bin.fill || bin.fillLevel) + Math.random() * 3, 99);
        const newStatus = newFill >= 80 ? 'CRITICAL' : newFill >= 60 ? 'WARNING' : 'NORMAL';
        if (newStatus === 'CRITICAL' && bin.status !== 'CRITICAL') {
          addToast('ALERT', `${bin.id} has crossed 80% fill!`, 'error');
        }
        return { ...bin, fill: newFill, fillLevel: Math.round(newFill), status: newStatus };
      }));
    }, isFast ? 3000 : 30000);
    return () => clearInterval(interval);
  }, [isFast]);

  const addToast = (title, message, type = 'info') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, title, message, type }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 4000);
  };

  const activeAlerts = bins.filter(b => b.status === 'CRITICAL');
  const avgFill = Math.round(bins.reduce((acc, b) => acc + (b.fill || b.fillLevel), 0) / bins.length);

  const chartData = useMemo(() => {
    const bin = bins.find(b => b.id === selectedBinId) || bins[0];
    const f = bin.fillLevel;
    return [
      { time: '08:00', level: Math.max(0, f - 25) },
      { time: '10:00', level: Math.max(0, f - 18) },
      { time: '12:00', level: Math.max(0, f - 10) },
      { time: '14:00', level: Math.max(0, f - 4) },
      { time: '16:00', level: f },
    ];
  }, [selectedBinId, bins]);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans selection:bg-primary/20">
      <Toast toasts={toasts} removeToast={id => setToasts(p => p.filter(t => t.id !== id))} />

      {/* ── TOP BANNER ─────────────────────────────────────────────────────── */}
      <div className="bg-teal-600 text-white px-6 py-4 flex flex-col sm:flex-row justify-between items-center gap-4 z-50 sticky top-0 shadow-lg">
        <div className="flex items-center space-x-3">
          <div className="bg-white p-1 rounded-sm flex items-center shadow-lg border border-slate-200 mr-2">
            <img src="/favicon.png" alt="SwachhNet" className="h-[22px] w-auto drop-shadow-sm object-contain" />
          </div>
          <span className="font-black tracking-tight text-sm sm:text-base text-white">Live Demo · Ward 42 Pilot · Chennai</span>
          <button 
            onClick={() => setShowFirebaseDebug(!showFirebaseDebug)}
            className={`ml-2 flex items-center gap-1.5 px-3 py-1 rounded-full transition-all border ${
              liveBin.errorMsg ? 'bg-red-500/20 border-red-400/50 hover:bg-red-500/40' :
              (liveBin.connected && liveBin.fillPercent !== null) ? 'bg-green-500/20 border-green-400/30 hover:bg-green-500/40' :
              'bg-white/10 border-white/20 hover:bg-white/20'
            }`}
          >
            {liveBin.errorMsg ? <AlertOctagon className="w-3.5 h-3.5 text-red-300 animate-pulse" /> : 
             liveBin.connected ? <Wifi className="w-3 h-3 text-green-300" /> : 
             <Settings2 className="w-3 h-3 text-white/80" />}
            <span className={`text-[9px] font-black uppercase tracking-widest ${liveBin.errorMsg ? 'text-red-200' : liveBin.connected ? 'text-green-200' : 'text-white'}`}>
              {liveBin.errorMsg ? 'Connection Error' : liveBin.connected ? 'Sensor Live' : 'Connect DB'}
            </span>
          </button>
        </div>

        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2 bg-black/10 px-4 py-1.5 rounded-full border border-white/10">
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
            <span className="text-[10px] font-black uppercase tracking-widest">{bins.length} bins online</span>
          </div>

          {/* View Toggle */}
          <div className="flex bg-black/20 rounded-full p-1 gap-1">
            <button
              onClick={() => setViewMode('bin')}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest transition-all ${viewMode === 'bin' ? 'bg-white text-teal-700' : 'text-white/70 hover:text-white'}`}
            >
              <LayoutGrid className="w-3 h-3" />
              Bin View
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest transition-all ${viewMode === 'table' ? 'bg-white text-teal-700' : 'text-white/70 hover:text-white'}`}
            >
              <Table2 className="w-3 h-3" />
              Table View
            </button>
          </div>

          <button
            onClick={() => setIsFast(!isFast)}
            className={`flex items-center space-x-2 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all ${isFast ? 'bg-amber-400 text-amber-900' : 'bg-white/10 text-white hover:bg-white/20'}`}
          >
            {isFast ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
            <span>{isFast ? 'Slow down' : '⚡ Speed up'}</span>
          </button>

          <a href="/login" className="px-4 py-1.5 border-2 border-white/30 rounded-full text-[10px] font-black uppercase tracking-widest hover:bg-white hover:text-teal-600 transition-all">
            Login →
          </a>
        </div>
      </div>

      <div className="p-8 space-y-12 max-w-[1600px] mx-auto w-full">

        {/* ── STAT CARDS ──────────────────────────────────────────────────── */}
        <section>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard title="Total Bins" value={<CountUp value={bins.length} />} unit="" icon={Activity} color="primary" />
            <StatCard title="Active Alerts" value={<CountUp value={activeAlerts.length} />} unit="" icon={Bell} color="danger" />
            <StatCard title="Collections Today" value={<CountUp value={24} />} unit="" icon={CheckCircle2} color="success" />
            <StatCard title="Avg Fill Level" value={<CountUp value={avgFill} />} unit="%" icon={Package} color="accent" />
          </div>
        </section>

        {/* ── FIREBASE DEBUGGER OVERLAY ────────────────────────────────────── */}
        <AnimatePresence>
          {showFirebaseDebug && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="bg-navy rounded-3xl p-6 text-white border border-teal-500/30 shadow-2xl relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-64 h-64 bg-teal-500/10 rounded-full blur-3xl" />
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <Database className="w-6 h-6 text-teal-400" />
                  <div>
                    <h3 className="text-sm font-black uppercase tracking-widest">Firebase Hardware Link</h3>
                    <p className="text-xs text-slate-400 leading-tight">Connect your physical Arduino node to the UI</p>
                  </div>
                </div>
                {liveBin.errorMsg && (
                  <div className="bg-red-500/20 border border-red-500/50 px-4 py-2 rounded-xl text-xs text-red-200 font-bold max-w-md break-words font-mono">
                    ERROR: {liveBin.errorMsg}
                    {liveBin.errorMsg.includes('permission_denied') && (
                      <div className="mt-1 text-[10px] text-red-300 font-sans opacity-80 uppercase tracking-wider">
                        Fix: Go to Firebase Console → Realtime Database → Rules → set ".read": true
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-4 relative z-10">
                  <label className="block text-[10px] font-black uppercase tracking-widest text-teal-300">
                    Database Path (Target Node)
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      className="bg-black/40 border-2 border-slate-700 rounded-xl px-4 py-3 text-sm font-black w-full text-white focus:outline-none focus:border-teal-400 font-mono transition-colors"
                      value={sensorPath}
                      onChange={(e) => setSensorPath(e.target.value)}
                      placeholder="/bins/REC001 or /sensor_data"
                    />
                  </div>
                  <p className="text-xs text-slate-400 font-medium">
                    Try <code className="text-teal-300 px-1 py-0.5 bg-black/30 rounded">/</code> to read the entire root if you aren't sure where data is saved.
                  </p>
                </div>

                <div className="bg-black/50 rounded-2xl p-4 font-mono text-xs overflow-auto max-h-40 border border-slate-800">
                  <div className="text-slate-500 mb-2 uppercase text-[9px] tracking-widest font-black sticky top-0 bg-black/50 backdrop-blur-sm pb-1">
                    Raw Firebase Data Stream
                  </div>
                  {liveBin.loading ? (
                    <span className="text-teal-500 animate-pulse">Waiting for Firebase Data...</span>
                  ) : liveBin.rawData ? (
                    <pre className="text-emerald-400">{JSON.stringify(liveBin.rawData, null, 2)}</pre>
                  ) : (
                    <span className="text-slate-600">No data found at this path</span>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
          {/* ── BIN GRID / TABLE (Left 8 cols) ──────────────────────────── */}
          <section className="xl:col-span-8 space-y-6">

            <AnimatePresence mode="wait">
              {viewMode === 'bin' ? (
                <motion.div key="bin-grid" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h2 className="text-lg font-black text-navy uppercase tracking-widest">Smart Bin Network</h2>
                      <p className="text-[10px] font-bold text-slate-400 uppercase">
                        {liveBin.connected ? '1 live sensor' : '0 live sensor'} · {bins.length - 1} simulated
                      </p>
                    </div>
                    <div className="flex gap-3 text-[9px] font-black uppercase tracking-widest">
                      <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-400 inline-block" />Critical</span>
                      <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber-400 inline-block" />Warning</span>
                      <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />Normal</span>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-3 2xl:grid-cols-4 gap-4">
                    {bins.map(bin => (
                      bin.id === 'BIN_001' ? (
                        // Real live bin uses the fancy SmartBinCard
                        <SmartBinCard
                          key={bin.id}
                          binId={bin.id}
                          location={bin.location}
                          area={bin.area}
                          fillPercent={liveBin.fillPercent ?? bin.fill}
                          fillCm={liveBin.fillCm ?? 0}
                          status={liveBin.status}
                          connected={liveBin.connected}
                          loading={liveBin.loading}
                          lastUpdated={liveBin.lastUpdated}
                          binHeight={liveBin.BIN_HEIGHT_CM}
                          onDispatch={null}
                        />
                      ) : (
                        // Mock bins — simple card
                        <motion.div
                          key={bin.id}
                          layout
                          initial={{ opacity: 0, scale: 0.92 }}
                          animate={{ opacity: 1, scale: 1 }}
                          whileHover={{ y: -3 }}
                          onClick={() => setSelectedBinId(bin.id)}
                          className={`cursor-pointer rounded-2xl border-2 p-4 transition-all ${
                            bin.status === 'CRITICAL' ? 'bg-red-50 border-red-200' :
                            bin.status === 'WARNING'  ? 'bg-amber-50 border-amber-200' : 'bg-emerald-50 border-emerald-100'
                          } ${selectedBinId === bin.id ? 'ring-2 ring-teal-400 ring-offset-2' : ''}`}
                        >
                          <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{bin.id}</p>
                          <p className="text-xs font-bold text-slate-600 truncate mb-3">{bin.location}</p>
                          {/* Mini bin anim */}
                          <div className="relative mx-auto w-12 h-16 bg-white border-2 border-slate-200 rounded-lg overflow-hidden">
                            <motion.div
                              className={`absolute bottom-0 left-0 right-0 ${
                                bin.status === 'CRITICAL' ? 'bg-red-400/70' :
                                bin.status === 'WARNING'  ? 'bg-amber-400/70' : 'bg-emerald-400/70'
                              }`}
                              animate={{ height: `${bin.fill}%` }}
                              transition={{ duration: 1 }}
                            />
                            <div className="absolute inset-0 flex items-center justify-center">
                              <span className="text-sm font-black text-white drop-shadow">{Math.round(bin.fill)}%</span>
                            </div>
                          </div>
                          <div className="text-center mt-2">
                            <span className={`text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full ${
                              bin.status === 'CRITICAL' ? 'bg-red-100 text-red-600' :
                              bin.status === 'WARNING'  ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'
                            }`}>{bin.status}</span>
                          </div>
                        </motion.div>
                      )
                    ))}
                  </div>
                </motion.div>
              ) : (
                <motion.div key="table-view" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                  <BinDataTable
                    bins={bins}
                    onAction={(type, bin) => addToast('Command Sent', `Action '${type}' initiated for ${bin.id}`, 'success')}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </section>

          {/* ── Right Column (4 cols) ───────────────────────────────────── */}
          <div className="xl:col-span-4 space-y-8">

            {/* Live sensor data card for selected / real bin */}
            {selectedBinId === 'BIN_001' && !liveBin.loading && liveBin.fillPercent !== null && (
              <motion.section
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-gradient-to-br from-teal-900 to-teal-700 rounded-[32px] p-6 text-white relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-10 -mt-10" />
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <p className="text-[9px] font-black text-teal-200 uppercase tracking-widest">BIN_001 · REC001</p>
                    <h3 className="text-lg font-black">Live Sensor Feed</h3>
                    <p className="text-teal-200 text-xs">Beach Road Entrance</p>
                  </div>
                  <div className="flex items-center gap-1 bg-green-400/20 border border-green-400/30 px-3 py-1.5 rounded-full">
                    <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                    <span className="text-[9px] font-black text-green-300 uppercase tracking-widest">LIVE</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 mt-4">
                  <div className="bg-white/10 rounded-2xl p-4 text-center">
                    <p className="text-[9px] font-black text-teal-200 uppercase tracking-widest mb-1">Fill Level</p>
                    <p className={`text-3xl font-black ${liveBin.status === 'CRITICAL' ? 'text-red-300' : liveBin.status === 'WARNING' ? 'text-amber-300' : 'text-green-300'}`}>
                      {liveBin.fillPercent ?? '—'}%
                    </p>
                  </div>
                  <div className="bg-white/10 rounded-2xl p-4 text-center">
                    <p className="text-[9px] font-black text-teal-200 uppercase tracking-widest mb-1">Status</p>
                    <p className={`text-xl font-black mt-1 ${
                      liveBin.status === 'CRITICAL' ? 'text-red-300' :
                      liveBin.status === 'WARNING' ? 'text-amber-300' : 'text-green-300'
                    }`}>
                      {liveBin.status ?? 'OK'}
                    </p>
                  </div>
                </div>
                <p className="text-center text-[8px] text-teal-300/60 mt-3 uppercase tracking-widest">
                  Updated in real-time from Arduino sensor
                </p>
              </motion.section>
            )}

            {/* Fill Level Trend Chart */}
            <section className="bg-white rounded-[40px] p-8 border border-slate-100 shadow-xl shadow-slate-200/50">
              <div className="flex justify-between items-center mb-8">
                <div>
                  <h3 className="font-black text-navy uppercase tracking-widest text-sm">Fill Level Trend</h3>
                  <p className="text-[10px] font-bold text-slate-400 uppercase">Sensor Stream</p>
                </div>
                <select
                  value={selectedBinId}
                  onChange={(e) => setSelectedBinId(e.target.value)}
                  className="bg-slate-50 border-2 border-slate-100 px-3 py-1.5 rounded-xl text-xs font-black uppercase text-navy outline-none"
                >
                  {bins.map(b => (
                    <option key={b.id} value={b.id}>{b.id}{b.isLive ? ' 🟢' : ''}</option>
                  ))}
                </select>
              </div>
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: '#94a3b8' }} />
                    <YAxis domain={[0, 100]} axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: '#94a3b8' }} />
                    <Tooltip contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                    <Line type="monotone" dataKey="level" stroke="#0D9488" strokeWidth={4}
                      dot={{ r: 4, fill: '#0D9488', stroke: '#fff', strokeWidth: 2 }} activeDot={{ r: 6 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </section>

            {/* Live Alerts Panel */}
            <section className="bg-white rounded-[40px] p-8 border border-slate-100 shadow-xl shadow-slate-200/50 flex flex-col max-h-[500px]">
              <div className="flex justify-between items-center mb-8">
                <h3 className="font-black text-navy uppercase tracking-widest text-sm">Live Alerts</h3>
                <span className="px-3 py-1 bg-danger/10 text-danger text-[10px] font-black rounded-full animate-pulse">Live</span>
              </div>
              <div className="flex-grow overflow-y-auto space-y-4 pr-2 custom-scrollbar">
                <AnimatePresence initial={false}>
                  {activeAlerts.length > 0 ? (
                    activeAlerts.map(alert => (
                      <motion.div
                        key={alert.id + alert.fill}
                        initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                        className="p-4 bg-red-50 rounded-2xl border border-red-100 flex items-center space-x-4"
                      >
                        <div className="w-10 h-10 bg-danger text-white rounded-xl flex items-center justify-center flex-shrink-0">
                          <AlertCircle className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-[10px] font-black text-red-400 uppercase tracking-widest mb-0.5">
                            {alert.id}{alert.isLive ? ' 🟢 LIVE' : ''} · Just Now
                          </p>
                          <p className="text-sm font-black text-navy leading-tight">Overflow Risk: {Math.round(alert.fill)}%</p>
                          <p className="text-xs text-slate-500">{alert.area}</p>
                        </div>
                      </motion.div>
                    ))
                  ) : (
                    <div className="flex flex-col items-center justify-center py-12 text-center">
                      <CheckCircle2 className="w-12 h-12 text-success/20 mb-4" />
                      <p className="text-sm font-bold text-slate-400">All bins normal. <br /> No active alerts.</p>
                    </div>
                  )}
                </AnimatePresence>
              </div>
            </section>
          </div>
        </div>

        {/* ── MAP ─────────────────────────────────────────────────────────── */}
        <section className="bg-white rounded-[40px] overflow-hidden border border-slate-100 shadow-2xl shadow-navy/10 h-[500px] relative">
          <div className="absolute top-6 left-6 z-[1000] bg-white/90 backdrop-blur-md p-4 rounded-2xl border border-slate-100 shadow-xl">
            <h3 className="font-black text-navy uppercase tracking-widest text-xs mb-1">Ward 42 Spatial Network</h3>
            <p className="text-[10px] font-bold text-slate-400 uppercase">Interactive Asset Map</p>
          </div>
          <MapContainer center={[12.9990, 80.2640]} zoom={13} className="w-full h-full z-0">
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            {bins.map(bin => (
              <Marker key={bin.id} position={[bin.lat, bin.lng]} icon={bin.status === 'CRITICAL' ? pulsingIcon : normalIcon}>
                <Popup className="custom-popup">
                  <div className="p-2 min-w-[160px]">
                    <p className="text-[10px] font-black text-primary mb-1 flex items-center gap-1">
                      {bin.id} {bin.isLive && <span className="text-green-500">🟢 LIVE</span>}
                    </p>
                    <p className="text-sm font-black text-navy mb-2">{bin.location}</p>
                    <div className="flex justify-between items-center bg-slate-50 p-2 rounded-lg">
                      <span className="text-[10px] font-bold text-slate-400 uppercase">Fill</span>
                      <span className={`text-xs font-black ${bin.status === 'CRITICAL' ? 'text-danger' : 'text-primary'}`}>
                        {Math.round(bin.fill ?? bin.fillLevel)}%
                      </span>
                    </div>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </section>

        {/* ── BOTTOM CTA ──────────────────────────────────────────────────── */}
        <section className="pb-20">
          <motion.div
            initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            className="bg-navy rounded-[60px] p-12 lg:p-20 text-center text-white relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-96 h-96 bg-primary/10 rounded-full blur-[100px] -mr-48 -mt-48" />
            <div className="absolute bottom-0 left-0 w-96 h-96 bg-accent/10 rounded-full blur-[100px] -ml-48 -mb-48" />
            <div className="relative z-10 max-w-3xl mx-auto">
              <h2 className="text-3xl lg:text-5xl font-black mb-8 leading-tight">
                Want full access with worker tracking,<br className="hidden lg:block" /> kabadiwala logs, and analytics?
              </h2>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-6 mt-12">
                <button className="px-10 py-5 bg-primary text-white rounded-2xl font-black text-xl shadow-xl shadow-primary/30 hover:bg-primary-dark transition-all flex items-center space-x-3 group">
                  <span>Request Demo Access</span>
                  <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
                </button>
                <a href="/login" className="px-10 py-5 border-2 border-white/20 text-white rounded-2xl font-black text-xl hover:bg-white/10 transition-all">
                  Login if you have credentials →
                </a>
              </div>
            </div>
          </motion.div>
        </section>
      </div>

      <style>{`
        .custom-popup .leaflet-popup-content-wrapper {
          border-radius: 20px; padding: 8px;
          box-shadow: 0 20px 25px -5px rgb(0 0 0 / 0.1);
          border: 1px solid #f1f5f9;
        }
        .custom-popup .leaflet-popup-tip { box-shadow: none; }
        .custom-scrollbar::-webkit-scrollbar { width: 5px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: #f8fafc; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #94a3b8; }
        @keyframes wave { 0% { transform: translateX(0); } 100% { transform: translateX(10px); } }
      `}</style>
    </div>
  );
};

export default DemoDashboard;
