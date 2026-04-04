/**
 * SmartBinCard — aesthetic animated bin card
 * Shows fill level as a liquid inside a bin body with cm scale markers.
 * Floating animation, status color, dispatch button.
 */
import { motion } from 'framer-motion';
import { Wifi, WifiOff, Zap, MapPin, Clock } from 'lucide-react';

// cm ruler ticks — shown in subtle grey
const CM_TICKS = [0, 5, 10, 15, 20, 25, 30];

const STATUS_THEME = {
  CRITICAL: {
    liquid:  'from-red-500 to-red-400',
    wave:    'bg-red-300/40',
    glow:    'shadow-red-400/30',
    badge:   'bg-red-100 text-red-600 border-red-200',
    label:   'CRITICAL',
    dot:     'bg-red-500',
  },
  WARNING: {
    liquid:  'from-amber-500 to-amber-400',
    wave:    'bg-amber-300/40',
    glow:    'shadow-amber-400/30',
    badge:   'bg-amber-100 text-amber-700 border-amber-200',
    label:   'WARNING',
    dot:     'bg-amber-500',
  },
  NORMAL: {
    liquid:  'from-emerald-500 to-emerald-400',
    wave:    'bg-emerald-300/40',
    glow:    'shadow-emerald-400/30',
    badge:   'bg-emerald-100 text-emerald-700 border-emerald-200',
    label:   'HEALTHY',
    dot:     'bg-emerald-500',
  },
  UNKNOWN: {
    liquid:  'from-slate-400 to-slate-300',
    wave:    'bg-slate-300/40',
    glow:    'shadow-slate-400/30',
    badge:   'bg-slate-100 text-slate-500 border-slate-200',
    label:   'OFFLINE',
    dot:     'bg-slate-400',
  },
};

export default function SmartBinCard({
  binId       = 'BIN_001',
  location    = 'Beach Road Entrance',
  area        = 'Besant Nagar',
  fillPercent = 0,
  fillCm      = 0,
  status      = 'NORMAL',
  connected   = false,
  loading     = false,
  lastUpdated = null,
  binHeight   = 30,
  onDispatch  = null,    // callback for dispatch button; null = hide button
  isAdmin     = false,   // if false, dispatch button redirects to login
  compact     = false,   // compact mode for small sidebars
}) {
  const theme = STATUS_THEME[status] || STATUS_THEME.UNKNOWN;
  const pct   = Math.min(Math.max(fillPercent ?? 0, 0), 100);

  // Floating animation
  const floatVariants = {
    animate: {
      y: [0, -6, 0],
      transition: { duration: 3, repeat: Infinity, ease: 'easeInOut' },
    },
  };

  const handleDispatch = () => {
    if (!isAdmin) {
      window.location.href = '/login';
      return;
    }
    if (onDispatch) onDispatch();
  };

  const timeStr = lastUpdated
    ? lastUpdated.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
    : '—';

  // Compact mode for Worker/Kabadiwala sidebar
  if (compact) {
    return (
      <div
        className={`bg-gradient-to-br from-slate-800 to-slate-900 rounded-3xl p-5 border border-slate-700 
          shadow-2xl ${theme.glow}`}
      >
        <div className="flex items-center gap-3 mb-4">
          <div className={`w-2.5 h-2.5 rounded-full ${theme.dot} ${connected ? 'animate-pulse' : ''}`} />
          <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">
            {binId} · Live Sensor
          </span>
          {connected
            ? <Wifi className="w-3 h-3 text-emerald-400 ml-auto" />
            : <WifiOff className="w-3 h-3 text-slate-500 ml-auto" />}
        </div>

        {/* Mini bin + stats row */}
        <div className="flex items-end gap-5">
          {/* Mini bin */}
          <motion.div variants={floatVariants} animate="animate" className="relative">
            {/* Lid */}
            <div className="w-14 h-3 bg-slate-600 rounded-t-lg mx-auto relative">
              <div className="absolute left-1/2 -translate-x-1/2 -top-1.5 w-5 h-1.5 bg-slate-500 rounded-full" />
            </div>
            {/* Body */}
            <div
              className={`w-14 h-24 bg-slate-700/80 rounded-b-xl border border-slate-600 relative overflow-hidden shadow-xl ${theme.glow}`}
            >
              {/* cm ticks (compact) */}
              {[0, 33, 66, 100].map(p => (
                <div
                  key={p}
                  className="absolute left-0 right-0 border-t border-slate-500/30"
                  style={{ bottom: `${p}%` }}
                >
                  {p > 0 && (
                    <span className="absolute right-1 -top-2.5 text-[7px] font-bold text-slate-500">
                      {Math.round((p / 100) * binHeight)}
                    </span>
                  )}
                </div>
              ))}
              {/* Liquid fill */}
              <motion.div
                className={`absolute bottom-0 left-0 right-0 bg-gradient-to-t ${theme.liquid} opacity-80`}
                initial={{ height: 0 }}
                animate={{ height: `${pct}%` }}
                transition={{ duration: 1.5, ease: 'easeOut' }}
              />
              {/* Wave */}
              {pct > 0 && (
                <motion.div
                  className={`absolute left-0 right-0 h-2 ${theme.wave}`}
                  animate={{ x: [-6, 6, -6] }}
                  transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                  style={{ bottom: `${pct}%` }}
                />
              )}
              {/* % label */}
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-lg font-black text-white drop-shadow-lg">{Math.round(pct)}%</span>
              </div>
            </div>
          </motion.div>

          {/* Stats */}
          <div className="flex-1 space-y-2">
            <div>
              <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Fill Level</p>
              <p className={`text-2xl font-black ${pct >= 80 ? 'text-red-400' : pct >= 60 ? 'text-amber-400' : 'text-emerald-400'}`}>
                {pct}%
              </p>
            </div>
            <div>
              <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Height Filled</p>
              <p className="text-sm font-black text-slate-200">{fillCm} cm <span className="text-slate-500 font-normal">/ {binHeight} cm</span></p>
            </div>
            <div>
              <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Updated</p>
              <p className="text-[10px] font-bold text-slate-400">{timeStr}</p>
            </div>
          </div>
        </div>

        {/* Status badge */}
        <div className={`mt-4 flex items-center justify-between p-2.5 rounded-xl border ${theme.badge}`}>
          <span className="text-[10px] font-black uppercase tracking-widest">{theme.label}</span>
          <MapPin className="w-3 h-3 opacity-60" />
        </div>
      </div>
    );
  }

  // ── Full card (Demo Dashboard bin-grid) ──────────────────────────────────────
  return (
    <motion.div
      variants={floatVariants}
      animate="animate"
      className={`group relative bg-white rounded-3xl border border-slate-100 shadow-2xl ${theme.glow} p-5 flex flex-col items-center transition-all hover:shadow-xl`}
    >
      {/* Live indicator */}
      {connected && (
        <div className="absolute top-3 right-3 flex items-center gap-1 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
          <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
          <span className="text-[8px] font-black text-emerald-600 uppercase tracking-widest">Live</span>
        </div>
      )}

      {/* Bin ID + Location */}
      <div className="w-full mb-3">
        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{binId}</p>
        <p className="text-xs font-bold text-slate-600 leading-tight truncate">{location}</p>
        <p className="text-[9px] text-slate-400">{area}</p>
      </div>

      {/* Bin body */}
      <div className="relative w-20 select-none">
        {/* Handle / Lid */}
        <div className="flex flex-col items-center">
          <div className="w-8 h-2 bg-slate-400 rounded-t-md" />
          <div className="w-20 h-3 bg-slate-700 rounded-t-lg shadow-md" />
        </div>

        {/* Body wrapper with cm ruler on the right */}
        <div className="relative flex">
          {/* Bin body */}
          <div
            className={`relative w-20 h-36 bg-slate-100 rounded-b-xl border-2 border-slate-200 overflow-hidden shadow-inner`}
          >
            {/* cm ruler ticks — subtle grey */}
            {CM_TICKS.map(cm => {
              const bottomPct = (cm / binHeight) * 100;
              return (
                <div
                  key={cm}
                  className="absolute left-0 right-0 border-t border-slate-300/50"
                  style={{ bottom: `${bottomPct}%` }}
                >
                  <span
                    className="absolute left-1 text-[7px] font-bold leading-none"
                    style={{ color: '#cbd5e1', bottom: 1 }}
                  >
                    {cm > 0 ? `${cm}` : ''}
                  </span>
                </div>
              );
            })}

            {/* Liquid fill */}
            <motion.div
              className={`absolute bottom-0 left-0 right-0 bg-gradient-to-t ${theme.liquid}`}
              initial={{ height: 0 }}
              animate={{ height: `${pct}%` }}
              transition={{ duration: 1.8, ease: 'easeOut' }}
            />

            {/* Wave at surface */}
            {pct > 2 && (
              <motion.div
                className={`absolute left-0 right-0 h-3 ${theme.wave} rounded-full`}
                animate={{ scaleX: [1, 1.08, 1], x: [-4, 4, -4] }}
                transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
                style={{ bottom: `${pct}%` }}
              />
            )}

            {/* Percentage label */}
            <div className="absolute inset-0 flex flex-col items-center justify-center z-10 pointer-events-none">
              <span className="text-2xl font-black text-white drop-shadow-xl">{Math.round(pct)}%</span>
              <span className="text-[8px] font-black text-white/70 uppercase tracking-widest drop-shadow-md">
                {fillCm} cm
              </span>
            </div>
          </div>

          {/* Right cm ruler labels */}
          <div className="absolute -right-8 top-0 bottom-0 flex flex-col-reverse justify-between py-1">
            {CM_TICKS.map(cm => (
              <span key={cm} className="text-[7px] font-bold leading-none" style={{ color: '#94a3b8' }}>
                {cm}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Status badge */}
      <div className={`mt-4 px-3 py-1 rounded-full border text-[9px] font-black uppercase tracking-widest flex items-center gap-1.5 ${theme.badge}`}>
        <div className={`w-1.5 h-1.5 rounded-full ${theme.dot}`} />
        {theme.label}
      </div>

      {/* Last updated */}
      <div className="mt-2 flex items-center gap-1 text-slate-400">
        <Clock className="w-2.5 h-2.5" />
        <span className="text-[8px] font-bold">{timeStr}</span>
      </div>

      {/* Dispatch button */}
      {onDispatch !== null && (
        <button
          onClick={handleDispatch}
          className={`mt-3 w-full py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-1.5 ${
            isAdmin
              ? `bg-gradient-to-r ${theme.liquid} text-white shadow-lg hover:opacity-90 active:scale-95`
              : 'bg-slate-100 text-slate-500 hover:bg-slate-200 border border-slate-200'
          }`}
        >
          <Zap className="w-3 h-3" />
          {isAdmin ? 'Dispatch Worker' : 'Login to Dispatch'}
        </button>
      )}
    </motion.div>
  );
}
