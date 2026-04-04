import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MapPin, Bell, Battery, Wifi, Activity,
  Truck, Route, Check, Users
} from 'lucide-react';
import { db, ref, onValue, set } from '../firebase';

import AnimatedBin from '../components/AnimatedBin';
import BinMap from '../components/BinMap';
import EnvironmentalMetrics from '../components/EnvironmentalMetrics';
import Leaderboard from '../components/Leaderboard';

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState('monitor');
  const [bins, setBins] = useState([]);
  const [systemHealth, setSystemHealth] = useState({ cpu: 32, latency: 45, uptime: '99.98%' });

  useEffect(() => {
    // Firebase listeners
    const binsRef = ref(db, 'bins');
    
    const unsubBins = onValue(binsRef, snap => {
      if (snap.exists()) {
        const data = snap.val();
        setBins(Object.keys(data).map(k => ({ id: k, ...data[k] })));
      }
    });

    // Simulated telemetry changes for visual feedback
    const iv = setInterval(() => {
      setSystemHealth(s => ({
        ...s,
        cpu: Math.max(20, Math.min(80, s.cpu + (Math.random() > 0.5 ? 4 : -4))),
        latency: Math.max(20, Math.min(120, s.latency + (Math.random() > 0.5 ? 8 : -8)))
      }));
    }, 3000);

    return () => { unsubBins(); clearInterval(iv); };
  }, []);

  const urgentBins = bins.filter(b => b.fillLevel > 80);
  const totalWaste = bins.reduce((acc, b) => acc + (b.fillLevel * 1.5), 0);

  const TABS = [
    { id: 'monitor', label: 'Monitor', icon: Activity },
    { id: 'routes', label: 'Routes', icon: Route },
    { id: 'leaderboard', label: 'Citizen Board', icon: Users },
  ];

  const handleCollect = (binId) => {
    set(ref(db, `bins/${binId}/fillLevel`), 0);
    set(ref(db, `bins/${binId}/lastEmptied`), new Date().toISOString());
  };

  return (
    <div style={{ paddingTop: 80, paddingBottom: 60, background: 'var(--base-alt)', minHeight: '100vh' }}>
      <div style={{ maxWidth: 1400, margin: '0 auto', padding: '0 24px' }}>

        {/* Header Ribbon */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28, flexWrap: 'wrap', gap: 16 }}>
          <div>
            <h1 style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: '2.4rem', color: 'var(--ink)', marginBottom: 8 }}>Operations Center</h1>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontFamily: "'Crimson Pro', Georgia, serif", fontSize: '0.95rem', color: 'var(--ink-light)', fontWeight: 600 }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Activity size={16} color="var(--primary)" /> System Active
              </span>
              <span>·</span>
              <span>Latency: {systemHealth.latency}ms</span>
              <span>·</span>
              <span>Uptime: {systemHealth.uptime}</span>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 12 }}>
            <button style={{ padding: '8px 16px', background: '#FFFFFF', border: '1px solid var(--border)', borderRadius: 6, color: 'var(--ink)', fontFamily: "'Crimson Pro', Georgia, serif", fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8, boxShadow: 'var(--shadow-sm)' }}>
              <Bell size={16} /> Alerts {urgentBins.length > 0 && <span style={{ background: 'var(--red)', color: '#FFF', padding: '2px 8px', borderRadius: 12, fontSize: '0.75rem' }}>{urgentBins.length}</span>}
            </button>
            <button style={{ padding: '8px 24px', background: 'var(--primary)', border: 'none', borderRadius: 6, color: '#FFF', fontFamily: "'Crimson Pro', Georgia, serif", fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8, boxShadow: 'var(--shadow-sm)' }}>
              Export Report
            </button>
          </div>
        </div>

        {/* Realtime Environmental Metrics */}
        <EnvironmentalMetrics />

        {/* Global KPIs */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 20, marginBottom: 32 }}>
          {[
            { label: 'Active Sensors', value: bins.length, color: 'var(--primary)' },
            { label: 'Urgent Pickups', value: urgentBins.length, color: urgentBins.length > 0 ? 'var(--red)' : 'var(--green)' },
            { label: 'Est. Waste Volume', value: `${Math.round(totalWaste)} kg`, color: 'var(--blue)' },
            { label: 'Network Health', value: 'Excellent', color: 'var(--green)' },
          ].map((kpi, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              style={{ background: '#FFFFFF', border: '1px solid var(--border)', borderRadius: 12, padding: '24px', boxShadow: 'var(--shadow-sm)' }}>
              <div style={{ fontFamily: "'Crimson Pro', Georgia, serif", color: 'var(--ink-lighter)', fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 600, marginBottom: 8 }}>{kpi.label}</div>
              <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: '2.2rem', fontWeight: 800, color: kpi.color }}>{kpi.value}</div>
            </motion.div>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 3fr', gap: 24, alignItems: 'start' }}>
          {/* L.H.S Menu Navigation */}
          <div style={{ background: '#FFFFFF', border: '1px solid var(--border)', borderRadius: 12, padding: '16px', boxShadow: 'var(--shadow-sm)' }}>
            <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontWeight: 800, color: 'var(--ink)', fontSize: '1.2rem', marginBottom: 16, padding: '0 12px' }}>Control Panel</div>
            {TABS.map(t => {
              const active = activeTab === t.id;
              const Icon = t.icon;
              return (
                <button
                  key={t.id} onClick={() => setActiveTab(t.id)}
                  style={{
                    width: '100%', textAlign: 'left', padding: '14px 16px', borderRadius: 8, border: 'none',
                    background: active ? 'var(--base-alt)' : 'transparent',
                    color: active ? 'var(--primary)' : 'var(--ink-light)',
                    fontFamily: "'Crimson Pro', Georgia, serif", fontSize: '1.05rem', fontWeight: active ? 700 : 600,
                    cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 12, marginBottom: 4, transition: 'all 0.2s',
                    boxShadow: active ? 'inset 2px 0 0 0 var(--primary)' : 'none'
                  }}
                >
                  <Icon size={18} /> {t.label}
                </button>
              );
            })}
          </div>

          {/* Right Main Area */}
          <div style={{ background: '#FFFFFF', border: '1px solid var(--border)', borderRadius: 12, padding: '24px', boxShadow: 'var(--shadow-sm)', minHeight: 600 }}>
            <AnimatePresence mode="wait">
              
              {/* ------------ MONITOR TAB ------------ */}
              {activeTab === 'monitor' && (
                <motion.div key="monitor" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.2 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
                    <h2 style={{ fontFamily: "'Playfair Display', Georgia, serif", fontWeight: 800, fontSize: '1.6rem', color: 'var(--ink)' }}>Live Sensor Feed</h2>
                    <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.85rem', color: 'var(--ink-light)', fontFamily: "'Crimson Pro', Georgia, serif" }}>
                        <span style={{ width: 10, height: 10, borderRadius: '50%', background: 'var(--red)' }} /> Urgent
                      </span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.85rem', color: 'var(--ink-light)', fontFamily: "'Crimson Pro', Georgia, serif" }}>
                        <span style={{ width: 10, height: 10, borderRadius: '50%', background: 'var(--amber)' }} /> Moderate
                      </span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.85rem', color: 'var(--ink-light)', fontFamily: "'Crimson Pro', Georgia, serif" }}>
                        <span style={{ width: 10, height: 10, borderRadius: '50%', background: 'var(--green)' }} /> Healthy
                      </span>
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
                    {bins.map(bin => {
                      const isUrgent = bin.fillLevel > 80;
                      return (
                        <div key={bin.id} style={{ background: 'var(--base-alt)', border: `1px solid ${isUrgent ? 'rgba(220,38,38,0.4)' : 'var(--border)'}`, borderRadius: 10, padding: 20, display: 'flex', gap: 20, boxShadow: 'var(--shadow-sm)', position: 'relative', overflow: 'hidden' }}>
                          <AnimatedBin fillLevel={bin.fillLevel} wasteType={bin.wasteType || 'MIXED'} />
                          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                            <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontWeight: 800, fontSize: '1.2rem', color: 'var(--ink)' }}>{bin.id}</div>
                            <div style={{ fontFamily: "'Crimson Pro', Georgia, serif", fontSize: '0.9rem', color: 'var(--ink-light)', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                              <MapPin size={12} /> {bin.zone || 'Unknown Zone'}
                            </div>
                            <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
                              <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.75rem', color: 'var(--ink-lighter)', fontFamily: "'Crimson Pro', Georgia, serif" }}><Battery size={12} /> {bin.battery || 100}%</span>
                              <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.75rem', color: 'var(--ink-lighter)', fontFamily: "'Crimson Pro', Georgia, serif" }}><Wifi size={12} /> -64dBm</span>
                            </div>
                            
                            {isUrgent ? (
                              <button onClick={() => handleCollect(bin.id)} style={{ width: '100%', padding: '8px', background: 'var(--red)', color: '#FFF', border: 'none', borderRadius: 4, fontFamily: "'Crimson Pro', Georgia, serif", fontWeight: 700, fontSize: '0.9rem', cursor: 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 6 }}>
                                <Truck size={14} /> Dispatch Truck
                              </button>
                            ) : (
                              <div style={{ width: '100%', padding: '8px', background: 'var(--border)', color: 'var(--ink-light)', borderRadius: 4, fontFamily: "'Crimson Pro', Georgia, serif", fontWeight: 700, fontSize: '0.9rem', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 6 }}>
                                <Check size={14} /> Online
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </motion.div>
              )}

              {/* ------------ ROUTES TAB ------------ */}
              {activeTab === 'routes' && (
                <motion.div key="routes" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.2 }}>
                  <h2 style={{ fontFamily: "'Playfair Display', Georgia, serif", fontWeight: 800, fontSize: '1.6rem', color: 'var(--ink)', marginBottom: 24 }}>AI Fleet Routing Integration</h2>
                  
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}>
                    {/* Left Side: Random Route */}
                    <div style={{ background: 'var(--base-alt)', border: '1px solid var(--border)', borderRadius: '12px', padding: '16px' }}>
                      <h3 style={{ fontFamily: "'Playfair Display', Georgia, serif", color: 'var(--ink)', marginBottom: '12px' }}>Random Route</h3>
                      <BinMap bins={bins} routeType="random" />
                      <div style={{ marginTop: '16px', fontSize: '1.1rem', fontWeight: 600, color: 'var(--ink)' }}>6.8 km | ₹136 fuel cost</div>
                    </div>
                    {/* Right Side: Optimized Route */}
                    <div style={{ background: 'var(--base-alt)', border: '1px solid var(--border)', borderRadius: '12px', padding: '16px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                        <h3 style={{ fontFamily: "'Playfair Display', Georgia, serif", color: 'var(--ink)' }}>Optimized Route</h3>
                        <span style={{ background: 'var(--green)', color: '#FFF', padding: '4px 10px', borderRadius: '12px', fontSize: '0.8rem', fontWeight: 700 }}>38% SAVED | ₹52 | 10 mins</span>
                      </div>
                      <BinMap bins={bins} routeType="optimized" />
                      <div style={{ marginTop: '16px', fontSize: '1.1rem', fontWeight: 600, color: 'var(--ink)' }}>4.2 km | ₹84 fuel cost</div>
                    </div>
                  </div>
                  
                  <div style={{ marginTop: 24, display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
                    <div style={{ background: 'var(--base-alt)', border: '1px solid var(--border)', padding: '16px', borderRadius: 8 }}>
                      <div style={{ fontFamily: "'Crimson Pro', Georgia, serif", fontSize: '0.9rem', color: 'var(--ink-light)' }}>Active Vehicles</div>
                      <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: '1.8rem', fontWeight: 800, color: 'var(--blue)' }}>14</div>
                    </div>
                    <div style={{ background: 'var(--base-alt)', border: '1px solid var(--border)', padding: '16px', borderRadius: 8 }}>
                      <div style={{ fontFamily: "'Crimson Pro', Georgia, serif", fontSize: '0.9rem', color: 'var(--ink-light)' }}>Fuel Saved Today</div>
                      <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: '1.8rem', fontWeight: 800, color: 'var(--green)' }}>38%</div>
                    </div>
                    <div style={{ background: 'var(--base-alt)', border: '1px solid var(--border)', padding: '16px', borderRadius: 8 }}>
                      <div style={{ fontFamily: "'Crimson Pro', Georgia, serif", fontSize: '0.9rem', color: 'var(--ink-light)' }}>Total Distance Optimized</div>
                      <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: '1.8rem', fontWeight: 800, color: 'var(--primary)' }}>342 km</div>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* ------------ LEADERBOARD TAB ------------ */}
              {activeTab === 'leaderboard' && (
                <motion.div key="leaderboard" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.2 }}>
                  <Leaderboard />
                </motion.div>
              )}

            </AnimatePresence>
          </div>
        </div>

      </div>
    </div>
  );
}
