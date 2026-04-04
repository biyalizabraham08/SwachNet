import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LogOut, CheckCircle2, Map, Bell, Clock, User,
  ChevronRight, ArrowLeft, AlertTriangle, Info,
  TrendingUp, MapPin, Loader2, BarChart3
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { addDocumentDirect, useCollection } from '../hooks/useFirestore';
import { MOCK_DATA } from '../data/mockData';
import { isFirebaseConfigured } from '../firebase';
import { MapContainer, TileLayer, Marker, Polyline, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import * as L from 'leaflet';
import Toast from '../components/Toast';
import SmartBinCard from '../components/SmartBinCard';
import { useLiveBin } from '../hooks/useLiveBin';


// --- Constants ---
const THEME = {
  bg: '#0F172A',
  card: '#1E293B',
  teal: '#14b8a6',
  amber: '#f59e0b',
  red: '#ef4444',
  green: '#22c55e',
  textMain: '#F8FAFC',
  textMuted: '#94A3B8'
};

const WORKER_BINS = {
  "WKR_007": [
    { id:"BIN_001", area:"Besant Nagar", location:"Beach Road Entrance", lat:12.9990, lng:80.2640, fill:78, status:"warning", lastUpdated:"3 mins ago" },
    { id:"BIN_003", area:"Besant Nagar", location:"ECR Signal Junction", lat:12.9978, lng:80.2701, fill:91, status:"alert", lastUpdated:"1 min ago" },
    { id:"BIN_007", area:"T Nagar", location:"Pondy Bazaar East", lat:13.0418, lng:80.2341, fill:72, status:"warning", lastUpdated:"5 mins ago" },
    { id:"BIN_008", area:"T Nagar", location:"Usman Road Central", lat:13.0401, lng:80.2298, fill:88, status:"alert", lastUpdated:"2 mins ago" },
    { id:"BIN_013", area:"Velachery", location:"Bus Terminus Platform 3", lat:12.9815, lng:80.2180, fill:84, status:"alert", lastUpdated:"4 mins ago" },
    { id:"BIN_002", area:"Besant Nagar", location:"4th Avenue Market", lat:13.0001, lng:80.2658, fill:55, status:"warning", lastUpdated:"8 mins ago" },
    { id:"BIN_009", area:"T Nagar", location:"Panagal Park Gate", lat:13.0389, lng:80.2312, fill:41, status:"normal", lastUpdated:"10 mins ago" },
    { id:"BIN_014", area:"Velachery", location:"Phoenix Mall Road", lat:12.9798, lng:80.2201, fill:38, status:"normal", lastUpdated:"12 mins ago" },
    { id:"BIN_015", area:"Velachery", location:"Vijaya Nagar 1st Street", lat:12.9832, lng:80.2165, fill:59, status:"warning", lastUpdated:"6 mins ago" }
  ],
  "WKR_003": [
    { id:"BIN_006", area:"Anna Nagar", location:"Shanthi Colony Bus Stop", lat:13.0831, lng:80.2134, fill:85, status:"alert", lastUpdated:"2 mins ago" },
    { id:"BIN_005", area:"Anna Nagar", location:"Tower Park Entrance", lat:13.0872, lng:80.2089, fill:67, status:"warning", lastUpdated:"4 mins ago" },
    { id:"BIN_004", area:"Anna Nagar", location:"2nd Avenue Main Road", lat:13.0850, lng:80.2101, fill:32, status:"normal", lastUpdated:"15 mins ago" },
    { id:"BIN_011", area:"Adyar", location:"Kasturba Nagar Stop", lat:13.0089, lng:80.2541, fill:63, status:"warning", lastUpdated:"7 mins ago" },
    { id:"BIN_010", area:"Adyar", location:"Signal Junction", lat:13.0067, lng:80.2573, fill:28, status:"normal", lastUpdated:"20 mins ago" },
    { id:"BIN_012", area:"Adyar", location:"LB Road Opposite Titan", lat:13.0051, lng:80.2598, fill:44, status:"normal", lastUpdated:"11 mins ago" }
  ]
};

const BinRouteCard = ({ bin, onClick }) => {
  const getStatusColor = (percent) => {
    if (percent >= 80) return THEME.red;
    if (percent >= 60) return THEME.amber;
    return THEME.green;
  };

  const getPriorityLabel = (percent) => {
    if (percent >= 90) return 'CRITICAL';
    if (percent >= 75) return 'HIGH';
    return 'MEDIUM';
  };

  return (
    <motion.div
      layoutId={bin.bin_id}
      onClick={onClick}
      className="bg-[#1E293B] p-4 rounded-2xl border border-slate-800 active:scale-[0.98] transition-all cursor-pointer"
    >
      <div className="flex justify-between items-start mb-3">
        <div>
          <h3 className="font-bold text-slate-400 text-[10px] uppercase tracking-wider">{bin.bin_id}</h3>
          <p className="font-bold text-slate-100">{bin.location}</p>
        </div>
        <span className="bg-[#14b8a6]/10 text-[#14b8a6] px-2 py-0.5 rounded text-[10px] font-black uppercase">
          {getPriorityLabel(bin.fill_percent)}
        </span>
      </div>

      <div className="h-2.5 w-full bg-slate-700/50 rounded-full mb-3 overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${bin.fill_percent}%` }}
          className="h-full rounded-full"
          style={{ backgroundColor: getStatusColor(bin.fill_percent) }}
        />
      </div>

      <div className="flex items-center justify-between text-[11px] font-bold">
        <div className="flex items-center space-x-3">
          <span className="flex items-center text-slate-300">
            <TrendingUp size={12} className="mr-1" /> {bin.fill_percent}% Full
          </span>
          <span className="flex items-center text-slate-300">
            <MapPin size={12} className="mr-1" /> 1.2 km
          </span>
        </div>
        <ChevronRight size={16} className="text-slate-500" />
      </div>
    </motion.div>
  );
};

// --- Mini Map Component for Worker Portal ---
const MiniMap = ({ bins, onMarkerClick }) => {
  const map = useMap();
  
  useEffect(() => {
    if (bins.length > 0) {
      const bounds = bins.map(b => [b.lat, b.lng]);
      map.fitBounds(bounds, { padding: [20, 20] });
    }
  }, [bins, map]);

  return (
    <>
      <TileLayer
        url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        attribution='&copy; CARTO'
      />
      {bins.map((bin, i) => (
        <Marker 
          key={bin.bin_id} 
          position={[bin.lat, bin.lng]} 
          icon={L.divIcon({
            className: '',
            html: `<div style="
              width: 20px; height: 20px; border-radius: 50%;
              background: ${bin.fill_percent >= 80 ? '#ef4444' : bin.fill_percent >= 60 ? '#f59e0b' : '#22c55e'};
              border: 2px solid white; box-shadow: 0 2px 4px rgba(0,0,0,0.3);
              display: flex; align-items: center; justify-content: center;
              font-size: 8px; font-weight: 900; color: white;
            ">${i + 1}</div>`,
            iconSize: [20, 20],
            iconAnchor: [10, 10]
          })}
          eventHandlers={{ click: () => onMarkerClick(bin.bin_id) }}
        />
      ))}
      <Polyline 
        positions={bins.map(b => [b.lat, b.lng])} 
        dashArray="5, 10" 
        color="#14b8a6" 
        weight={2} 
        opacity={0.6}
      />
    </>
  );
};

const WorkerPortal = () => {
  const { user, logout: onLogout } = useAuth();
  const liveBin = useLiveBin(); // Real sensor — BIN_001
  const [activeTab, setActiveTab] = useState('home'); // home | alert | history | me
  const [currentScreen, setCurrentScreen] = useState('home'); // home | bin_detail | collection_confirmed
  const [selectedBin, setSelectedBin] = useState(null);
  const [showMiniMap, setShowMiniMap] = useState(false);
  const [highlightedBin, setHighlightedBin] = useState(null);
  const [toasts, setToasts] = useState([]);
  const [isMarking, setIsMarking] = useState(false);
  const [showIssueModal, setShowIssueModal] = useState(false);
  const [collectionSummary, setCollectionSummary] = useState(null);
  const [historyFilter, setHistoryFilter] = useState('Today');

  // Firestore Data
  const { data: binEvents, loading: loadingEvents } = useCollection('bin_events', 'timestamp');
  const { data: alerts } = useCollection('alerts', 'timestamp');
  const { data: collections } = useCollection('collections_log', 'timestamp');


  // Process Bins: Get latest fill_percent per bin_id
  const bins = useMemo(() => {
    const latestEvents = {};
    // Start with mock bins to ensure we have locations
    MOCK_DATA.bins.forEach(b => {
      latestEvents[b.id] = {
        bin_id: b.id,
        location: b.location,
        fill_percent: b.fillLevel,
        ward: 'Ward 12' // Hardcoded for demo
      };
    });

    // Override with Firestore events
    binEvents.forEach(e => {
      if (!latestEvents[e.bin_id] || (e.timestamp?.toDate ? e.timestamp.toDate() : new Date(e.timestamp)) > (latestEvents[e.bin_id].timestamp || 0)) {
        latestEvents[e.bin_id] = { ...latestEvents[e.bin_id], ...e };
      }
    });

    return Object.values(latestEvents);
  }, [binEvents]);
  // Process Bins: Get latest fill_percent per bin_id
  const { groupedRoute, todayRoute, skippedBins, stats, travelOrder, workerId } = useMemo(() => {
    const wId = user?.employee_code || user?.user_id || "WKR_003"; // Default to Murugan for safety
    
    // 1. Get fallback data
    let allAssignedBins = WORKER_BINS[wId] || [];
    
    // 2. Map to format used in UI
    let formattedBins = allAssignedBins.map(b => ({
      bin_id: b.id,
      location: b.location,
      fill_percent: b.fill,
      area: b.area,
      status: b.status,
      lastUpdated: b.lastUpdated,
      lat: b.lat,
      lng: b.lng
    }));

    // 3. Override with Firestore "live" data if available
    const assignedIds = allAssignedBins.map(b => b.id);
    const liveAssigned = bins.filter(b => {
      const bId = b.bin_id || b.id;
      return assignedIds.includes(bId) || b.worker_id === wId;
    });

    if (liveAssigned.length > 0) {
      formattedBins = liveAssigned.map(b => {
        const bId = b.bin_id || b.id;
        const fallback = allAssignedBins.find(fb => fb.id === bId) || {};
        return {
          bin_id: bId,
          location: b.location || fallback.location || 'Unknown Location',
          fill_percent: b.fill_percent ?? b.fill ?? fallback.fill ?? 0,
          area: b.area || fallback.area || 'Unknown Area',
          status: b.status || (b.fill_percent >= 85 ? 'alert' : b.fill_percent >= 60 ? 'warning' : 'normal'),
          lastUpdated: 'Live',
          lat: b.lat || fallback.lat,
          lng: b.lng || fallback.lng
        };
      });
    }

    const tRoute = formattedBins.filter(bin => bin.fill_percent >= 60);
    const sBins = formattedBins.filter(bin => bin.fill_percent < 60);

    // Grouping by Area
    const gRoute = tRoute.reduce((acc, bin) => {
      if (!acc[bin.area]) acc[bin.area] = [];
      acc[bin.area].push(bin);
      return acc;
    }, {});

    const s = {
      urgent: tRoute.filter(b => b.fill_percent >= 85).length,
      watch: tRoute.filter(b => b.fill_percent >= 60 && b.fill_percent < 85).length,
      skipped: sBins.length
    };

    // Travel Order: Alerts first, then by fill descending
    const tOrder = [...tRoute].sort((a, b) => {
      const aAlert = a.fill_percent >= 80 ? 0 : 1;
      const bAlert = b.fill_percent >= 80 ? 0 : 1;
      if (aAlert !== bAlert) return aAlert - bAlert;
      return b.fill_percent - a.fill_percent;
    });

    return { 
      groupedRoute: gRoute, 
      todayRoute: tRoute, 
      skippedBins: sBins, 
      stats: s, 
      travelOrder: tOrder, 
      workerId: wId 
    };
  }, [bins, user]);

  const workerAssigned = WORKER_BINS[workerId];

  const addToast = (toast) => {
    const id = Date.now();
    setToasts(p => [...p, { ...toast, id }]);
    setTimeout(() => setToasts(p => p.filter(t => t.id !== id)), 3000);
  };

  const handleMarkAsCollected = async (bin) => {
    setIsMarking(true);
    const now = new Date();

    // Simulate loading
    await new Promise(resolve => setTimeout(resolve, 1000));

    const collectionData = {
      event_type: 'collection',
      worker_id: workerId,
      bin_id: bin.bin_id,
      fill_percent: bin.fill_percent,
      timestamp: now,
      location: bin.location
    };

    if (isFirebaseConfigured()) {
      await addDocumentDirect('bin_events', {
        ...collectionData,
        fill_percent: 12.0 // Reset fill on collection
      });

      await addDocumentDirect('collections_log', {
        timestamp: now,
        bin_id: bin.bin_id,
        worker_id: workerId,
        worker_name: user?.name,
        fill_before: bin.fill_percent,
        fill_after: 12,
        location: bin.location,
        status: 'completed',
        response_time: 15 // Mock response time
      });
    }

    setCollectionSummary({
      ...collectionData,
      response_time: 15,
      fill_before: bin.fill_percent
    });

    setIsMarking(false);
    setCurrentScreen('collection_confirmed');
  };

  const handleMarkerClick = (binId) => {
    const el = document.getElementById(`bin-card-${binId}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setHighlightedBin(binId);
      setTimeout(() => setHighlightedBin(null), 2000);
    }
  };

  const getStatusColor = (percent) => {
    if (percent >= 80) return THEME.red;
    if (percent >= 60) return THEME.amber;
    return THEME.green;
  };

  const getPriorityLabel = (percent) => {
    if (percent >= 90) return 'CRITICAL';
    if (percent >= 75) return 'HIGH';
    return 'MEDIUM';
  };

  // --- RENDERING SCREENS ---

  const renderHome = () => {
    if (loadingEvents) {
      return (
        <div className="h-full flex flex-col items-center justify-center space-y-4 bg-[#0F172A]">
          <Loader2 className="w-12 h-12 text-[#14b8a6] animate-spin" />
          <p className="text-slate-500 font-bold animate-pulse text-[10px] uppercase tracking-widest">Syncing Route...</p>
        </div>
      );
    }

    return (
      <div className="flex flex-col h-full bg-[#0F172A] text-white">
      {/* Header */}
      <header className="bg-[#14b8a6] p-4 flex justify-between items-center h-16 shrink-0">
        <div className="flex items-center space-x-2">
          <div className="bg-white p-1 rounded-lg">
            <img src="/favicon.png" alt="SwachhNet" className="h-[28px] w-auto drop-shadow-sm object-contain" />
          </div>
          <span className="text-white/80 opacity-60 text-sm">|</span>
          <span className="text-sm font-bold truncate max-w-[150px]">{user?.name}</span>
        </div>
        <button onClick={onLogout} className="text-white">
          <LogOut size={20} />
        </button>
      </header>

      <div className="flex-grow overflow-y-auto p-4 space-y-4 pt-4 custom-scrollbar">
        {!workerAssigned && !workerId?.startsWith('WKR') ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-8 space-y-6">
            <div className="w-20 h-20 bg-amber-500/10 rounded-full flex items-center justify-center">
              <AlertTriangle className="text-amber-500" size={40} />
            </div>
            <div>
              <h2 className="text-xl font-black text-white mb-2">No bins assigned to your ID yet.</h2>
              <p className="text-slate-400 text-sm leading-relaxed">
                Check with your supervisor to verify your route assignments in the system.
              </p>
            </div>
            <a href="tel:9841000001" className="flex items-center space-x-3 bg-teal-500/10 text-teal-400 px-6 py-4 rounded-2xl border border-teal-500/20 font-bold active:scale-95 transition-transform">
              <MapPin size={20} />
              <span>Contact Officer Priya — Ward 42</span>
            </a>
          </div>
        ) : (
          <>
            <div>
              <h2 className="text-lg font-bold text-slate-100 uppercase tracking-widest text-[10px]">Today's Route — {todayRoute.length} bins</h2>
              <div className="flex items-center space-x-4 mt-2">
                <div className="flex items-center space-x-1">
                  <span className="text-red-500">🔴</span>
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{stats.urgent} URGENT</span>
                </div>
                <div className="flex items-center space-x-1">
                  <span className="text-amber-500">🟡</span>
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{stats.watch} WATCH</span>
                </div>
                <div className="flex items-center space-x-1">
                  <span className="text-teal-400">⏭</span>
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{stats.skipped} SKIPPED</span>
                </div>
              </div>
            </div>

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

            {todayRoute.length > 0 ? (
              <div className="space-y-8 pb-32">
                {Object.entries(groupedRoute).map(([area, areaBins]) => (
                  <div key={area} className="space-y-4">
                    <div className="flex items-center space-x-3 text-teal-400 border-l-2 border-teal-500/50 pl-3">
                      <h3 className="text-[11px] font-black uppercase tracking-[0.2em]">{area} Area</h3>
                      <div className="h-[1px] flex-grow bg-white/5" />
                    </div>
                    <div className="space-y-4 pl-2">
                      {areaBins.map(bin => (
                        <div key={bin.bin_id} id={`bin-card-${bin.bin_id}`} className={`transition-all duration-500 rounded-2xl ${highlightedBin === bin.bin_id ? 'ring-2 ring-teal-500 ring-offset-4 ring-offset-[#0F172A]' : ''}`}>
                          <BinRouteCard
                            bin={bin}
                            onClick={() => { setSelectedBin(bin); setCurrentScreen('bin_detail'); }}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                ))}

                {/* Mini Map Toggle */}
                <div className="mt-8 space-y-4">
                  <button 
                    onClick={() => setShowMiniMap(!showMiniMap)}
                    className="w-full py-3 bg-slate-800/50 border border-white/5 rounded-2xl flex items-center justify-center space-x-2 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-white transition-colors"
                  >
                    <Map size={14} className="text-teal-400" />
                    <span>{showMiniMap ? 'Hide Route Map' : 'View Route Map'}</span>
                    <span className="text-[14px]">{showMiniMap ? '▲' : '▼'}</span>
                  </button>

                  <AnimatePresence>
                    {showMiniMap && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 220, opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="w-full rounded-[30px] overflow-hidden border border-white/10 shadow-2xl relative"
                      >
                        <MapContainer
                          center={[13.0243, 80.2210]}
                          zoom={12}
                          className="h-full w-full"
                          zoomControl={false}
                        >
                          <MiniMap bins={travelOrder} onMarkerClick={handleMarkerClick} />
                        </MapContainer>
                        <div className="absolute bottom-3 right-3 z-[400] bg-slate-900/80 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10 flex items-center shadow-lg">
                          <div className="w-1.5 h-1.5 rounded-full bg-teal-400 mr-2 animate-pulse" />
                          <span className="text-[8px] font-black uppercase tracking-widest text-white">Live Route</span>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            ) : (
              <div className="h-48 flex flex-col items-center justify-center text-slate-500 space-y-2 opacity-50">
                <Map size={48} />
                <p className="font-bold">No bins above 60% fill today.</p>
              </div>
            )}

            <div className="bg-[#14b8a6]/10 border border-[#14b8a6]/20 p-5 rounded-2xl">
              <div className="flex items-center space-x-3 mb-2">
                <Info className="text-teal-400" size={20} />
                <p className="text-xs font-black text-teal-400 uppercase tracking-widest">Route Summary</p>
              </div>
              <p className="text-sm text-slate-300 leading-relaxed">
                Skipping <span className="text-white font-bold">{stats.skipped} bins</span> today ({skippedBins.map(b => b.bin_id).join(', ')}) as they are currently below 60% fill level.
              </p>
            </div>
          </>
        )}
      </div>
    </div>
    );
  };

  const renderBinDetail = () => (
    <div className="flex flex-col h-full bg-[#0F172A] text-white">
      <header className="p-4 flex items-center space-x-4 h-16 shrink-0 border-b border-slate-800">
        <button onClick={() => setCurrentScreen('home')} className="p-2 -ml-2 hover:bg-slate-800 rounded-full transition-colors">
          <ArrowLeft size={24} />
        </button>
        <h2 className="font-bold text-lg truncate">{selectedBin?.location}</h2>
      </header>

      <div className="flex-grow overflow-y-auto p-6 flex flex-col items-center">
        <div className="text-center mb-8 mt-4">
          <motion.h1
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="text-8xl font-black mb-2"
            style={{ color: getStatusColor(selectedBin?.fill_percent) }}
          >
            {selectedBin?.fill_percent}%
          </motion.h1>
          <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">Current Fill Level</p>
        </div>

        <div className="h-3 w-full bg-slate-700/50 rounded-full mb-8 overflow-hidden max-w-sm">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${selectedBin?.fill_percent}%` }}
            className="h-full rounded-full"
            style={{ backgroundColor: getStatusColor(selectedBin?.fill_percent) }}
          />
        </div>

        <div className="grid grid-cols-2 gap-4 w-full mb-8">
          {[
            { label: 'Distance from top', value: '45 cm', icon: <TrendingUp size={16} /> },
            { label: 'Last updated', value: '2 mins ago', icon: <Clock size={16} /> },
            { label: 'Ward', value: 'Ward 12', icon: <MapPin size={16} /> },
            { label: 'Sensor status', value: 'Online', icon: <Info size={16} />, color: THEME.green },
          ].map((stat, i) => (
            <div key={i} className="bg-[#1E293B] p-4 rounded-2xl border border-slate-800">
              <div className="text-slate-500 mb-1">{stat.icon}</div>
              <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">{stat.label}</p>
              <p className="font-black text-sm" style={{ color: stat.color }}>{stat.value}</p>
            </div>
          ))}
        </div>

        <div className="w-full space-y-4">
          <div className="bg-[#1E293B] p-4 rounded-2xl border border-slate-800 focus-within:border-[#14b8a6] transition-colors">
            <p className="text-[10px] font-bold text-slate-400 uppercase mb-2">Add collection note</p>
            <input
              type="text"
              placeholder="e.g. Bin lid was stuck"
              className="bg-transparent w-full outline-none text-sm font-bold text-white placeholder:text-slate-600"
            />
          </div>

          <button
            onClick={() => handleMarkAsCollected(selectedBin)}
            disabled={isMarking}
            className="w-full bg-[#14b8a6] py-5 rounded-2xl font-black text-lg transition-all active:scale-[0.98] shadow-lg shadow-[#14b8a6]/20 flex items-center justify-center space-x-3 disabled:opacity-70"
          >
            {isMarking ? <Loader2 className="animate-spin" size={24} /> : <span>Mark as Collected</span>}
          </button>

          <button
            onClick={() => setShowIssueModal(true)}
            className="w-full border-2 border-dashed border-[#f59e0b]/30 text-[#f59e0b] py-3 rounded-2xl font-bold text-sm hover:bg-[#f59e0b]/5 transition-colors"
          >
            Report Issue
          </button>
        </div>
      </div>

      {/* Report Issue Modal */}
      <AnimatePresence>
        {showIssueModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 flex items-end justify-center bg-black/60 p-4"
          >
            <motion.div
              initial={{ y: 300 }}
              animate={{ y: 0 }}
              exit={{ y: 300 }}
              className="bg-[#1E293B] w-full rounded-t-[32px] p-6 pb-12 space-y-4"
            >
              <div className="flex justify-between items-center mb-2">
                <h3 className="text-xl font-bold">Report Issue</h3>
                <button onClick={() => setShowIssueModal(false)} className="text-slate-500">
                  <Info size={24} />
                </button>
              </div>
              <div className="grid grid-cols-1 gap-3">
                {['Bin damaged', 'Road blocked', 'Truck issue', 'Other'].map(type => (
                  <button
                    key={type}
                    onClick={() => {
                      addToast({ title: 'Issue Reported', message: `Registered: ${type}`, type: 'success' });
                      setShowIssueModal(false);
                    }}
                    className="w-full bg-slate-800 p-4 rounded-xl text-left font-bold border border-slate-700 hover:border-[#f59e0b] transition-colors"
                  >
                    {type}
                  </button>
                ))}
              </div>
              <button
                onClick={() => setShowIssueModal(false)}
                className="w-full py-4 text-slate-400 font-bold uppercase tracking-widest text-xs"
              >
                Cancel
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );

  const renderCollectionConfirmed = () => (
    <div className="flex flex-col h-full bg-[#0F172A] text-white overflow-y-auto custom-scrollbar">
      <div className="bg-[#22c55e] p-8 flex flex-col items-center justify-center space-y-2 shrink-0">
        <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
          <CheckCircle2 size={40} className="text-white" />
        </div>
        <h1 className="text-2xl font-black italic uppercase tracking-tighter">Collected!</h1>
        <p className="text-white/80 text-sm font-bold">
          {collectionSummary?.timestamp?.toLocaleTimeString()}
        </p>
      </div>

      <div className="p-6 space-y-6">
        <div className="bg-[#1E293B] p-5 rounded-3xl border border-slate-800 space-y-6">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none mb-1">Bin Identification</p>
              <h3 className="font-black text-lg leading-tight">{collectionSummary?.bin_id}</h3>
              <p className="text-sm font-bold text-slate-400">{collectionSummary?.location}</p>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="text-center px-4">
              <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Before</p>
              <span className="text-2xl font-black text-[#ef4444]">{collectionSummary?.fill_before}%</span>
            </div>
            <div className="w-12 h-px bg-slate-700 relative">
              <ChevronRight className="absolute -right-1 -top-[7px] text-slate-500" size={14} />
            </div>
            <div className="text-center px-4">
              <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">After</p>
              <span className="text-2xl font-black text-[#22c55e]">12%</span>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-700/50 flex justify-between items-center">
            <span className="text-[10px] font-bold text-slate-400 uppercase">Response Time</span>
            <span className="text-sm font-black text-[#14b8a6]">{collectionSummary?.response_time} mins</span>
          </div>
        </div>

        <div className="bg-[#14b8a6]/10 border border-[#14b8a6]/20 p-4 rounded-2xl flex items-center space-x-3">
          <Info className="text-[#14b8a6]" size={20} />
          <p className="text-xs font-bold text-slate-200">
            Officer dashboard updated in real time
          </p>
        </div>

        {todayRoute.length > 0 && (
          <div className="space-y-4">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest text-center">Next Bin in Route</p>
            <div className="bg-[#1E293B] p-4 rounded-2xl border border-slate-800 opacity-60">
              <div className="flex justify-between mb-2">
                <p className="font-bold text-sm">{todayRoute[0].location}</p>
                <span className="text-[#14b8a6] font-black text-sm">{todayRoute[0].fill_percent}%</span>
              </div>
              <div className="h-1.5 w-full bg-slate-700 rounded-full overflow-hidden">
                <div className="h-full bg-slate-500" style={{ width: `${todayRoute[0].fill_percent}%` }} />
              </div>
            </div>

            <button
              onClick={() => {
                setSelectedBin(todayRoute[0]);
                setCurrentScreen('bin_detail');
              }}
              className="w-full bg-[#14b8a6] py-5 rounded-2xl font-black text-lg transition-all active:scale-[0.98] flex items-center justify-center space-x-2"
            >
              <span>Go to next bin</span>
              <ChevronRight size={20} />
            </button>
          </div>
        )}
      </div>
    </div>
  );

  const renderAlerts = () => (
    <div className="flex flex-col h-full bg-[#0F172A] text-white">
      <header className="p-4 bg-[#0F172A] border-b border-slate-800 h-16 flex items-center shrink-0">
        <h1 className="text-xl font-bold">Alert Inbox</h1>
      </header>
      <div className="flex-grow overflow-y-auto p-4 space-y-3 custom-scrollbar">
        {alerts.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-slate-500 space-y-2 opacity-50">
            <Bell size={48} />
            <p className="font-bold">No new alerts</p>
          </div>
        ) : (
          alerts.map(alert => {
            const alertTime = alert.timestamp?.toDate ? alert.timestamp.toDate() : new Date(alert.timestamp);
            const response = collections.find(c =>
              c.bin_id === alert.bin_id &&
              (c.timestamp?.toDate ? c.timestamp.toDate() : new Date(c.timestamp)) > alertTime
            );

            let responseMinutes = null;
            if (response) {
              const respTime = response.timestamp?.toDate ? response.timestamp.toDate() : new Date(response.timestamp);
              responseMinutes = Math.round((respTime - alertTime) / (1000 * 60));
            }

            return (
              <div key={alert._id} className="bg-[#1E293B] p-4 rounded-2xl border border-slate-800">
                <div className="flex justify-between items-start mb-2">
                  <div className="flex items-center space-x-2">
                    <div className={`w-2 h-2 rounded-full ${response ? 'bg-slate-600' : 'bg-red-500 animate-pulse'}`} />
                    <h3 className="font-bold text-slate-100">{alert.location}</h3>
                  </div>
                  <span className="text-[10px] text-slate-500 font-bold">
                    {alertTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-[#ef4444] font-black">{alert.fill_percent}% Full Alert</span>
                  {response ? (
                    <span className="text-[#22c55e] font-bold">✓ You responded in {responseMinutes || 15} minutes</span>
                  ) : (
                    <button
                      onClick={() => {
                        const bin = bins.find(b => b.bin_id === alert.bin_id);
                        if (bin) { setSelectedBin(bin); setCurrentScreen('bin_detail'); setActiveTab('home'); }
                      }}
                      className="text-[#14b8a6] font-black uppercase text-[10px]"
                    >
                      View Route
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );

  const renderHistory = () => {
    const filteredCollections = collections.filter(c => {
      const d = c.timestamp?.toDate ? c.timestamp.toDate() : new Date(c.timestamp);
      if (historyFilter === 'Today') return d.toDateString() === new Date().toDateString();
      if (historyFilter === 'Week') {
        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);
        return d >= weekAgo;
      }
      return true;
    });

    return (
      <div className="flex flex-col h-full bg-[#0F172A] text-white">
        <header className="p-4 bg-[#0F172A] border-b border-slate-800 h-16 flex items-center justify-between shrink-0">
          <h1 className="text-xl font-bold">History</h1>
          <div className="flex space-x-2">
            {['Today', 'Week', 'Month'].map(f => (
              <button
                key={f}
                onClick={() => setHistoryFilter(f)}
                className={`text-[10px] font-black uppercase px-3 py-1 rounded-full border transition-colors ${historyFilter === f ? 'bg-[#14b8a6] border-[#14b8a6] text-white' : 'border-slate-700 text-slate-400'}`}
              >
                {f}
              </button>
            ))}
          </div>
        </header>
        <div className="flex-grow overflow-y-auto p-4 space-y-3 custom-scrollbar">
          {filteredCollections.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-500 opacity-50 font-bold text-sm">No collections found.</div>
          ) : (
            filteredCollections.map(item => (
              <div key={item._id} className="bg-[#1E293B] p-4 rounded-2xl border border-slate-800">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <p className="font-bold text-slate-100">{item.location}</p>
                    <p className="text-[10px] text-slate-500 font-bold">
                      {item.timestamp?.toDate ? item.timestamp.toDate().toLocaleString() : 'Recent'}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] font-black text-[#14b8a6] uppercase bg-[#14b8a6]/10 px-2 py-0.5 rounded">Completed</span>
                  </div>
                </div>
                <div className="flex items-center space-x-4 border-t border-slate-800/50 pt-3">
                  <div className="flex-1">
                    <p className="text-[9px] font-bold text-slate-500 uppercase">Fill Prior</p>
                    <p className="font-black text-sm text-[#ef4444]">{item.fill_before}%</p>
                  </div>
                  <ChevronRight className="text-slate-700" size={12} />
                  <div className="flex-1">
                    <p className="text-[9px] font-bold text-slate-500 uppercase">Fill After</p>
                    <p className="font-black text-sm text-[#22c55e]">{item.fill_after}%</p>
                  </div>
                  <div className="flex-1 text-right">
                    <p className="text-[9px] font-bold text-slate-500 uppercase">Duration</p>
                    <p className="font-black text-sm text-slate-300">4 min</p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    );
  };

  const renderMe = () => {
    const today = new Date().toDateString();

    // Filter collections for this week
    const now = new Date();
    const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const weeklyCollections = collections.filter(c => {
      const d = c.timestamp?.toDate ? c.timestamp.toDate() : new Date(c.timestamp);
      return d >= oneWeekAgo;
    });

    const todayCollections = collections.filter(c => {
      const d = c.timestamp?.toDate ? c.timestamp.toDate() : new Date(c.timestamp);
      return d.toDateString() === today;
    });

    const stats = [
      { label: 'Collections this week', value: weeklyCollections.length || (user?.user_id === 'WKR_003' ? 6 : 0), icon: <CheckCircle2 size={20} className="text-[#22c55e]" /> },
      { label: 'On-time Rate %', value: user?.user_id === 'WKR_003' ? '92%' : '85%', icon: <TrendingUp size={20} className="text-[#14b8a6]" /> },
      { label: 'Avg Resp Time (m)', value: user?.user_id === 'WKR_003' ? '14' : '18', icon: <Clock size={20} className="text-[#f59e0b]" /> },
      { label: 'Ward Rank', value: user?.user_id === 'WKR_003' ? '1st' : '2nd', icon: <BarChart3 size={20} className="text-[#a855f7]" /> },
    ];

    return (
      <div className="flex flex-col h-full bg-[#0F172A] text-white overflow-y-auto custom-scrollbar">
        <header className="p-8 pb-10 bg-[#1E293B] rounded-b-[40px] border-b border-slate-800 flex flex-col items-center">
          <div className="w-24 h-24 bg-[#14b8a6]/20 rounded-full border-4 border-[#14b8a6]/30 flex items-center justify-center mb-4">
            <User size={48} className="text-[#14b8a6]" />
          </div>
          <h2 className="text-2xl font-black">{user?.name}</h2>
          <p className="text-[#14b8a6] font-bold uppercase tracking-widest text-xs mt-1">Worker ID: {user?.user_id}</p>
          <div className="mt-4 bg-slate-800 px-4 py-1 rounded-full text-[10px] font-bold text-slate-400 uppercase">This Month</div>
        </header>

        <div className="p-6 -mt-6">
          <div className="grid grid-cols-2 gap-4">
            {stats.map((s, i) => (
              <div key={i} className="bg-[#1E293B] p-4 rounded-[24px] border border-slate-800 shadow-xl">
                <div className="mb-2">{s.icon}</div>
                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1 leading-tight">{s.label}</p>
                <p className="text-xl font-black">{s.value}</p>
              </div>
            ))}
          </div>

          <div className="mt-8">
            <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-4">WARD RANKING</h3>
            <div className="space-y-4 bg-[#1E293B] p-5 rounded-[24px] border border-slate-800">
              {[
                { id: 'WKR_007', name: 'Rajan Kumar (WKR_007)', collections: 22, color: '#94A3B8' },
                { id: 'WKR_003', name: 'Murugan S (WKR_003)', collections: 28, color: '#14b8a6' }
              ].sort((a,b) => b.collections - a.collections).map((w, i) => (
                <div key={i} className="space-y-1">
                  <div className="flex justify-between text-[11px] font-bold">
                    <span className={w.id === user?.user_id ? 'text-[#14b8a6]' : ''}>{w.name} {w.id === user?.user_id ? '(You)' : ''}</span>
                    <span>{w.collections} collections</span>
                  </div>
                  <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all duration-1000" style={{ width: `${(w.collections/40)*100}%`, backgroundColor: w.id === user?.user_id ? '#14b8a6' : '#94A3B8' }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-8">
            <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-4">TODAY'S LOG</h3>
            <div className="space-y-2">
              {todayCollections.length === 0 ? (
                <p className="text-slate-500 text-xs font-bold text-center py-4 bg-slate-800/10 rounded-xl">No collections logged today yet.</p>
              ) : (
                todayCollections.map((c, i) => (
                  <div key={i} className="flex justify-between items-center p-3 bg-slate-800/30 rounded-xl border border-slate-800">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 rounded-lg bg-[#22c55e]/10 flex items-center justify-center text-[#22c55e]">
                        <CheckCircle2 size={16} />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-xs font-bold leading-none">{c.location}</span>
                        <span className="text-[9px] font-bold text-slate-500 uppercase mt-1">Status: {c.status}</span>
                      </div>
                    </div>
                    <span className="text-[10px] font-bold text-slate-500">{c.timestamp?.toDate ? c.timestamp.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Recent'}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderContent = () => {
    if (activeTab === 'home') {
      if (currentScreen === 'home') return renderHome();
      if (currentScreen === 'bin_detail') return renderBinDetail();
      if (currentScreen === 'collection_confirmed') return renderCollectionConfirmed();
    }
    if (activeTab === 'alert') return renderAlerts();
    if (activeTab === 'history') return renderHistory();
    if (activeTab === 'me') return renderMe();
    return null;
  };

  const navItems = [
    { id: 'home', icon: <Map size={24} />, label: 'Route' },
    { id: 'alert', icon: <Bell size={24} />, label: 'Alert' },
    { id: 'history', icon: <Clock size={24} />, label: 'History' },
    { id: 'me', icon: <User size={24} />, label: 'Me' },
  ];

  const hasUnrespondedAlerts = useMemo(() => {
    return alerts.some(alert =>
      !collections.some(c =>
        c.bin_id === alert.bin_id &&
        (c.timestamp?.toDate ? c.timestamp.toDate() : new Date(c.timestamp)) >
        (alert.timestamp?.toDate ? alert.timestamp.toDate() : new Date(alert.timestamp))
      )
    );
  }, [alerts, collections]);

  return (
    <div className="min-h-screen bg-black flex justify-center selection:bg-[#14b8a6]/20">
      <Toast toasts={toasts} removeToast={id => setToasts(p => p.filter(t => t.id !== id))} />

      <div className="w-full max-w-[390px] h-screen bg-[#0F172A] shadow-2xl flex flex-col relative overflow-hidden font-sans">
        {/* Safe Area Notch Mock */}
        <div className="h-6 w-full bg-[#0F172A] shrink-0" />

        {/* Content Area */}
        <main className="flex-grow overflow-hidden relative">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab + currentScreen}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2 }}
              className="h-full"
            >
              {renderContent()}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Bottom Nav */}
        <nav className="shrink-0 h-20 bg-[#1E293B] border-t border-slate-800 flex items-center justify-around px-2 pb-2">
          {navItems.map(item => (
            <button
              key={item.id}
              onClick={() => { setActiveTab(item.id); setCurrentScreen('home'); }}
              className={`relative flex flex-col items-center justify-center w-full h-full transition-all ${activeTab === item.id ? 'text-[#14b8a6]' : 'text-slate-500'}`}
            >
              <div className="relative">
                {item.icon}
                {item.id === 'alert' && hasUnrespondedAlerts && (
                  <div className="absolute -top-0.5 -right-0.5 w-3 h-3 bg-red-500 rounded-full border-2 border-[#1E293B] animate-pulse" />
                )}
              </div>
              <span className="text-[10px] font-black uppercase mt-1 tracking-tighter">{item.label}</span>
              {activeTab === item.id && <motion.div layoutId="nav-pill" className="absolute -bottom-1 w-1 h-1 bg-[#14b8a6] rounded-full" />}
            </button>
          ))}
        </nav>
      </div>
    </div>
  );
};

export default WorkerPortal;
