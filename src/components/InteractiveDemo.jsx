import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle, CheckCircle2, Truck, Bell, Info } from 'lucide-react';

const InteractiveDemo = () => {
  const [fillLevel, setFillLevel] = useState(35);
  const [isAutoFilling, setIsAutoFilling] = useState(false);
  const [isSimulatingOverflow, setIsSimulatingOverflow] = useState(false);
  const [showNotifications, setShowNotifications] = useState({
    alert: false,
    officer: false,
    kabadiwala: false
  });
  const [isFlashing, setIsFlashing] = useState(false);

  const autoFillIntervalRef = useRef(null);

  // Logic for stats
  const distance = (50 - fillLevel * 0.5).toFixed(1);
  
  const getStatus = (fill) => {
    if (fill >= 80) return "ALERT";
    if (fill >= 60) return "WARNING";
    return "NORMAL";
  };

  const status = getStatus(fillLevel);

  const getPredictedTime = (fill) => {
    if (fill >= 80) return "Overflowing now!";
    if (fill >= 60) return "~2 hours";
    if (fill >= 40) return "~4 hours";
    return "~8 hours";
  };

  const predictedTime = getPredictedTime(fillLevel);

  const getFillColor = (fill) => {
    if (fill >= 80) return "#EF4444"; // Red
    if (fill >= 60) return "#F59E0B"; // Amber
    return "#22C55E"; // Green
  };

  // Sync notifications with fill level
  useEffect(() => {
    if (fillLevel >= 80) {
      setShowNotifications(prev => ({ ...prev, alert: true }));
      
      const t1 = setTimeout(() => {
        setShowNotifications(prev => ({ ...prev, officer: true }));
      }, 500);
      
      const t2 = setTimeout(() => {
        setShowNotifications(prev => ({ ...prev, kabadiwala: true }));
      }, 1000);
      
      return () => {
        clearTimeout(t1);
        clearTimeout(t2);
      };
    } else {
      setShowNotifications({
        alert: false,
        officer: false,
        kabadiwala: false
      });
    }
  }, [fillLevel]);

  // Handlers
  const handleEmptyBin = () => {
    setFillLevel(5);
    setIsAutoFilling(false);
    setIsSimulatingOverflow(false);
    if (autoFillIntervalRef.current) clearInterval(autoFillIntervalRef.current);
  };

  const handleSimulateOverflow = () => {
    if (isAutoFilling || isSimulatingOverflow) return;
    setIsSimulatingOverflow(true);
    let start = fillLevel;
    const end = 85;
    const duration = 3000;
    const stepTime = 50;
    const steps = duration / stepTime;
    const increment = (end - start) / steps;

    const interval = setInterval(() => {
      start += increment;
      if (start >= end) {
        setFillLevel(end);
        setIsSimulatingOverflow(false);
        clearInterval(interval);
      } else {
        setFillLevel(start);
      }
    }, stepTime);
  };

  const handleAutoFill = async () => {
    if (isAutoFilling || isSimulatingOverflow) return;
    setIsAutoFilling(true);
    let current = 0;
    setFillLevel(0);

    const runStep = () => {
      return new Promise((resolve) => {
        const interval = setInterval(() => {
          current += 1;
          setFillLevel(current);

          if (current === 60 || current === 80) {
            clearInterval(interval);
            setIsFlashing(true);
            setTimeout(() => {
              setIsFlashing(false);
              resolve(false);
            }, 1000); // Pause
          } else if (current >= 85) {
            clearInterval(interval);
            resolve(true); // Done
          }
        }, 80); // Roughly 8 seconds total minus pauses
      });
    };

    let done = await runStep();
    while (!done) {
      done = await runStep();
    }
    setIsAutoFilling(false);
  };

  return (
    <section id="demo" className="bg-[#0F172A] py-20 px-4 w-full overflow-hidden">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-16">
          <motion.span 
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            className="inline-block px-4 py-1.5 bg-[#0D9488]/10 text-[#0D9488] border border-[#0D9488]/20 rounded-full text-sm font-bold mb-6"
          >
            No login required — try it now
          </motion.span>
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-4xl lg:text-6xl font-black text-white mb-6"
          >
            See SwachhNet in action
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-slate-400 text-lg max-w-2xl mx-auto leading-relaxed"
          >
            Drag the slider to fill the bin and watch the system respond in real time — exactly what ward officers see on their dashboard
          </motion.p>
        </div>

        {/* Main Demo Card */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          className="max-w-[900px] mx-auto bg-[#1E293B] rounded-2xl p-6 lg:p-10 shadow-2xl border border-white/5"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-12">
            {/* LEFT HALF — Bin Visualization */}
            <div className="flex flex-col items-center">
              <div 
                className={`relative w-20 h-[200px] bg-[#0F172A] rounded-2xl border-4 border-[#334155] p-1 mb-8 overflow-hidden ${fillLevel >= 80 ? 'animate-vibration' : ''}`}
              >
                {/* Fill Bar */}
                <div 
                  className="absolute bottom-0 left-0 right-0 ease-out rounded-t-lg"
                  style={{ 
                    height: `${fillLevel}%`,
                    backgroundColor: getFillColor(fillLevel),
                    boxShadow: `0 0 20px ${getFillColor(fillLevel)}44`,
                    transition: 'height 0.6s ease-out, background-color 0.4s ease-out'
                  }}
                />
              </div>
              
              <div className="text-center mb-6">
                <span className="text-5xl font-black text-white">{Math.round(fillLevel)}%</span>
                <p className="text-slate-500 font-bold text-sm mt-2 uppercase tracking-widest">
                  BIN_001 · Besant Nagar Beach Road
                </p>
              </div>

              <div className="flex flex-wrap justify-center gap-3">
                <span className="px-3 py-1 bg-[#0F172A] rounded-lg text-slate-400 text-xs font-bold border border-white/5">Bin height: 50cm</span>
                <span className="px-3 py-1 bg-[#0F172A] rounded-lg text-slate-400 text-xs font-bold border border-white/5">Sensor: HC-SR04</span>
                <span className="px-3 py-1 bg-[#0F172A] rounded-lg text-slate-400 text-xs font-bold border border-white/5">Ward 42</span>
              </div>
            </div>

            {/* RIGHT HALF — Live Status Panel */}
            <div className="flex flex-col space-y-4">
              <div className="bg-[#0F172A]/50 rounded-xl p-6 border border-white/5 space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-slate-400 font-bold uppercase text-xs tracking-wider">Fill level</span>
                  <span className="font-black text-lg" style={{ color: getFillColor(fillLevel) }}>{Math.round(fillLevel)}%</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-400 font-bold uppercase text-xs tracking-wider">Status</span>
                  <span className={`px-3 py-0.5 rounded-full text-[10px] font-black tracking-widest transition-all duration-300 ${
                    isFlashing ? 'scale-125 ring-4 ring-white/20 shadow-2xl' : ''
                  } ${
                    status === 'ALERT' ? 'bg-red-500 text-white animate-pulse' : 
                    status === 'WARNING' ? 'bg-amber-500 text-white' : 
                    'bg-green-500 text-white'
                  }`}>
                    {status}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-400 font-bold uppercase text-xs tracking-wider">Distance from top</span>
                  <span className="text-white font-bold">{distance} cm</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-400 font-bold uppercase text-xs tracking-wider">Predicted full in</span>
                  <span className="text-white font-bold">{predictedTime}</span>
                </div>
              </div>

              {/* Dynamic Notifications */}
              <AnimatePresence>
                {showNotifications.alert && (
                  <motion.div 
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-500 flex items-start space-x-3 shadow-lg shadow-red-500/5"
                  >
                    <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                    <p className="text-xs font-bold leading-relaxed italic">
                      OVERFLOW ALERT — BIN_001 Besant Nagar has crossed 80%. Worker WKR_007 notified.
                    </p>
                  </motion.div>
                )}

                {showNotifications.officer && (
                  <motion.div 
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-4 bg-white/5 rounded-xl border border-white/10 flex items-start space-x-3"
                  >
                    <div className="w-2 h-2 bg-green-500 rounded-full mt-1.5 shadow-[0_0_8px_#22C55E]" />
                    <div>
                      <p className="text-xs font-black text-white uppercase tracking-wider">Officer dashboard updated</p>
                      <p className="text-[10px] text-slate-400 font-bold">WKR_007 · Rajan Kumar dispatched</p>
                    </div>
                  </motion.div>
                )}

                {showNotifications.kabadiwala && (
                  <motion.div 
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-4 bg-white/5 rounded-xl border border-white/10 flex items-start space-x-3"
                  >
                    <div className="w-2 h-2 bg-[#0D9488] rounded-full mt-1.5 shadow-[0_0_8px_#0D9488]" />
                    <div>
                      <p className="text-xs font-black text-white uppercase tracking-wider">Dry waste pickup scheduled</p>
                      <p className="text-[10px] text-slate-400 font-bold">Selvam Traders notified for next collection</p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Controls */}
          <div className="pt-8 border-t border-white/5">
            <div className="mb-8">
              <div className="flex justify-between items-center mb-4">
                <label className="text-slate-400 font-bold uppercase text-xs tracking-widest">Simulate bin filling up</label>
                <span className="text-[#0D9488] font-black">{Math.round(fillLevel)}%</span>
              </div>
              <input 
                type="range" 
                min="0" 
                max="100" 
                step="1"
                value={fillLevel}
                onChange={(e) => {
                  setFillLevel(parseInt(e.target.value));
                  setIsAutoFilling(false);
                }}
                className="w-full h-2 bg-[#0F172A] rounded-lg appearance-none cursor-pointer accent-[#0D9488]"
              />
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <button 
                onClick={handleEmptyBin}
                className="flex-1 py-3 bg-[#0F172A] text-slate-300 font-bold rounded-xl border border-white/5 hover:bg-[#1E293B] transition-colors active:scale-95"
              >
                Empty bin
              </button>
              <button 
                onClick={handleSimulateOverflow}
                className="flex-1 py-3 border border-[#0D9488]/30 text-[#0D9488] font-bold rounded-xl hover:bg-[#0D9488]/5 transition-colors active:scale-95 flex items-center justify-center space-x-2"
              >
                <span>Simulate overflow</span>
                <AlertCircle className="w-4 h-4" />
              </button>
              <button 
                onClick={handleAutoFill}
                disabled={isAutoFilling}
                className={`flex-1 py-3 ${isAutoFilling ? 'bg-slate-700' : 'bg-[#0D9488]'} text-white font-bold rounded-xl shadow-lg shadow-[#0D9488]/20 transition-all active:scale-95 flex items-center justify-center space-x-2`}
              >
                <span>{isAutoFilling ? 'Filling...' : 'Auto fill'}</span>
                <CheckCircle2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        </motion.div>

        {/* Feature Callouts */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-24">
          {[
            {
              title: "What the worker sees",
              icon: Bell,
              desc: "Gets a push notification on their phone with bin location and priority level"
            },
            {
              title: "What the officer sees",
              icon: Info,
              desc: "Live dashboard updates instantly — fill chart, alert log, worker dispatch status"
            },
            {
              title: "What gets logged",
              icon: Truck,
              desc: "Every event timestamped — fill level, alert triggered, worker response time, collection confirmed"
            }
          ].map((item, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="p-8 bg-[#1E293B]/50 rounded-[32px] border border-white/5 hover:border-[#0D9488]/30 transition-all group"
            >
              <div className="w-12 h-12 rounded-2xl bg-[#0D9488]/10 text-[#0D9488] flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <item.icon className="w-6 h-6" />
              </div>
              <h4 className="text-xl font-black text-white mb-3">{item.title}</h4>
              <p className="text-slate-400 font-medium leading-relaxed italic">"{item.desc}"</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default InteractiveDemo;
