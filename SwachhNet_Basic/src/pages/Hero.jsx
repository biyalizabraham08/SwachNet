import React, { useEffect, useMemo, useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence, useInView } from 'framer-motion';
import {
  Brain, Route, QrCode, Leaf, Users,
  ArrowRight, Play, CheckCircle, Wifi, Hexagon
} from 'lucide-react';
import { db, ref, onValue } from '../firebase';

/* ─────────────────────────────────────────────
   Animated Number
───────────────────────────────────────────── */
function AnimatedNumber({ value, prefix = '', suffix = '', decimals = 0, duration = 2000 }) {
  const [display, setDisplay] = useState(0);
  const start = useRef(null);

  useEffect(() => {
    if (!value && value !== 0) return;
    start.current = null;
    const step = ts => {
      if (!start.current) start.current = ts;
      const progress = Math.min((ts - start.current) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(eased * value);
      if (progress < 1) requestAnimationFrame(step);
      else setDisplay(value);
    };
    requestAnimationFrame(step);
  }, [value, duration]);

  const formatted = decimals > 0
    ? display.toFixed(decimals)
    : Math.round(display).toLocaleString('en-IN');

  return <>{prefix}{formatted}{suffix}</>;
}

/* ─────────────────────────────────────────────
   Animated Bin SVG (Light Theme)
───────────────────────────────────────────── */
function AnimatedBin({ fillLevel = 72, wasteType = 'PLASTIC', status = 'NORMAL' }) {
  const binH = 110;
  const fillH = (binH * fillLevel) / 100;
  const fillY = binH - fillH;
  const fillColor =
    status === 'URGENT_PICKUP' ? 'var(--red)'
      : fillLevel > 65 ? 'var(--amber)'
        : 'var(--green)';

  return (
    <svg width="72" height="150" viewBox="0 0 72 150" fill="none">
      <defs>
        <linearGradient id={`fg_${wasteType}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={fillColor} stopOpacity="0.85" />
          <stop offset="100%" stopColor={fillColor} stopOpacity="0.4" />
        </linearGradient>
        <clipPath id={`clip_${wasteType}`}>
          <rect x="7" y="20" width="58" height={binH} rx="4" />
        </clipPath>
      </defs>
      <rect x="28" y="3" width="16" height="7" rx="3.5" fill="var(--ink-lighter)" />
      <rect x="3" y="9" width="66" height="12" rx="3" fill="var(--ink-light)" />
      
      {/* Bin Body */}
      <rect x="7" y="20" width="58" height={binH} rx="4"
        fill="var(--base-subtle)" stroke="var(--border)" strokeWidth="1" />
        
      {/* Fill Level */}
      <motion.rect
        x="7" width="58"
        clipPath={`url(#clip_${wasteType})`}
        fill={`url(#fg_${wasteType})`}
        initial={{ height: 0, y: 20 + binH }}
        animate={{ height: fillH, y: 20 + fillY }}
        transition={{ duration: 1.4, ease: 'easeOut', delay: 0.4 }}
      />
      <rect x="10" y="22" width="5" height={binH - 4} rx="2.5" fill="rgba(255,255,255,0.4)" />
      
      {/* Text Labels */}
      <text x="36" y="66" textAnchor="middle" fill="var(--ink)"
        fontSize="14" fontWeight="800" fontFamily="Playfair Display, serif">
        {fillLevel}%
      </text>
      <text x="36" y="82" textAnchor="middle" fill="var(--ink-lighter)"
        fontSize="8" fontFamily="Crimson Pro, serif" fontWeight="600" letterSpacing="0.05em">
        {wasteType}
      </text>
    </svg>
  );
}

/* ─────────────────────────────────────────────
   Live Stats Strip
───────────────────────────────────────────── */
function LiveStatsBar() {
  const [stats, setStats] = useState({ waste: 0, co2: 0, revenue: 0, bins: 0 });
  const barRef = useRef(null);
  const inView = useInView(barRef, { once: true });

  useEffect(() => {
    const colRef = ref(db, 'collections');
    const binRef = ref(db, 'bins');
    onValue(colRef, snap => {
      let w = 0, r = 0;
      if (snap.exists()) {
        Object.values(snap.val()).forEach(c => { w += c.weightKg || 0; r += c.revenue || 0; });
      }
      setStats(s => ({ ...s, waste: Math.round(w * 10) / 10, co2: Math.round(w * 2.89), revenue: Math.round(r) }));
    });
    onValue(binRef, snap => {
      if (snap.exists()) setStats(s => ({ ...s, bins: Object.keys(snap.val()).length }));
    });
  }, []);

  const items = [
    { label: 'Waste Collected', value: stats.waste, suffix: ' kg', color: 'var(--primary)' },
    { label: 'CO₂ Prevented', value: stats.co2, suffix: ' kg', color: 'var(--green)' },
    { label: 'Revenue Generated', value: stats.revenue, prefix: '₹', color: 'var(--amber)' },
    { label: 'Active Smart Bins', value: stats.bins, color: 'var(--blue)' },
  ];

  return (
    <div ref={barRef} className="stats-bar" style={{ padding: '28px 0', background: 'var(--base)' }}>
      <div style={{
        maxWidth: 1200, margin: '0 auto', padding: '0 32px',
        display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 24
      }}>
        {items.map((item, i) => (
          <div key={i} style={{ textAlign: 'center' }}>
            <div style={{
              fontFamily: "'Playfair Display', Georgia, serif",
              fontWeight: 800, fontSize: '2.4rem', color: item.color,
              letterSpacing: '-0.02em', lineHeight: 1.1
            }}>
              {inView
                ? <AnimatedNumber value={item.value} prefix={item.prefix || ''} suffix={item.suffix || ''} decimals={i === 0 ? 1 : 0} />
                : `${item.prefix || ''}0${item.suffix || ''}`}
            </div>
            <div style={{
              fontFamily: "'Crimson Pro', Georgia, serif",
              fontSize: '0.9rem', color: 'var(--ink-light)', marginTop: 6,
              letterSpacing: '0.08em', textTransform: 'uppercase', fontWeight: 600
            }}>{item.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────
   Innovation Cards
───────────────────────────────────────────── */
const innovations = [
  { icon: Brain, color: 'var(--primary)', title: 'AI Waste Classification', highlight: 'No Camera — 85% accuracy', desc: 'Echo-analysis identifies plastic, metal, and organic waste through ultrasonic pulse shapes alone. No cameras, completely offline.', tag: 'EchoTech' },
  { icon: Route, color: 'var(--blue)', title: 'Dynamic Route Optimisation', highlight: '38% fuel savings per run', desc: 'Modified TSP algorithm considers live fill levels, traffic, and driver location — turning erratic paths into precise, efficient routes.', tag: 'AI Routing' },
  { icon: QrCode, color: 'var(--amber)', title: 'QR Citizen Gamification', highlight: '10,000+ households active', desc: 'Each household carries a unique QR code. One scan before disposal — instant points, public ranking, real civic rewards.', tag: 'Gamified' },
  { icon: Leaf, color: 'var(--green)', title: 'Live ESG Dashboard', highlight: 'Live CO₂, trees, water', desc: 'Every collection event instantly updates CO₂ prevented, tree-equivalents, water saved for immediate municipal reporting.', tag: 'Real-time' },
  { icon: Users, color: 'var(--ink)', title: 'Multi-Stakeholder Portal', highlight: 'Three portals, one core', desc: 'Citizens see rewards. Kabadiwalas get routes. Government monitors KPIs. One unified Firebase architecture powers it all.', tag: 'Unified' },
];

/* ─────────────────────────────────────────────
   Designer Grid Background
───────────────────────────────────────────── */
function GridBackground() {
  return (
    <div style={{
      position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 0,
      backgroundImage: `linear-gradient(var(--border-sub) 1px, transparent 1px), linear-gradient(90deg, var(--border-sub) 1px, transparent 1px)`,
      backgroundSize: '40px 40px',
      opacity: 0.6,
      maskImage: 'radial-gradient(ellipse at center, black 40%, transparent 80%)',
      WebkitMaskImage: 'radial-gradient(ellipse at center, black 40%, transparent 80%)'
    }} />
  );
}

function FadeSection({ children, style }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -50px 0px' }}
      transition={{ duration: 0.55 }}
      style={style}
    >
      {children}
    </motion.div>
  );
}

/* ─────────────────────────────────────────────
   Main Hero Component
───────────────────────────────────────────── */
export default function Hero() {
  const [beforeAfter, setBeforeAfter] = useState(false);
  const [roiBins, setRoiBins] = useState(50);
  const impactRef = useRef(null);
  const impactInView = useInView(impactRef, { once: true, margin: '0px 0px -80px 0px' });

  const roiRevenue = (roiBins * 8.5 * 365 * 5).toLocaleString('en-IN');
  const roiMonths = ((roiBins * 3200) / ((roiBins * 8.5 * 365 * 5) / 12)).toFixed(1);
  const co2Annual = Math.round(roiBins * 8.5 * 365 * 2.89);

  return (
    <div style={{ overflowX: 'hidden', background: 'var(--base)' }}>
      {/* ══════ HERO ══════ */}
      <section
        style={{
          paddingTop: 120, paddingBottom: 64,
          minHeight: '100vh', display: 'flex', flexDirection: 'column',
          justifyContent: 'center', alignItems: 'center', textAlign: 'center',
          padding: '120px 32px 64px', position: 'relative',
          background: 'radial-gradient(circle at 50% -20%, var(--primary-bg) 0%, var(--base) 60%)'
        }}
      >
        <GridBackground />

        <div style={{ position: 'relative', zIndex: 1 }}>
          {/* Badge */}
          <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: '#FFFFFF', border: '1px solid var(--primary)', borderRadius: 20, padding: '6px 16px', marginBottom: 28, boxShadow: 'var(--shadow-sm)' }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--primary)' }} className="blink" />
            <span style={{ fontFamily: "'Crimson Pro', Georgia, serif", fontSize: '0.85rem', color: 'var(--primary)', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase' }}>
              TNWISE 2026 Hackathon Submission
            </span>
          </motion.div>

          {/* Headline */}
          <motion.h1 initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.75, delay: 0.1 }}
            style={{ fontFamily: "'Playfair Display', Georgia, serif", fontWeight: 900, fontSize: 'clamp(3rem, 6vw, 5.2rem)', lineHeight: 1.1, marginBottom: 24, maxWidth: 960 }}>
            AI-Powered Smart Waste <br />
            <span className="gradient-text italic-serif">Management Ecosystem</span>
          </motion.h1>

          <motion.p initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.2 }}
            style={{ fontFamily: "'Crimson Pro', Georgia, serif", fontSize: 'clamp(1.1rem, 2vw, 1.4rem)', color: 'var(--ink-light)', maxWidth: 680, margin: '0 auto 16px', lineHeight: 1.7 }}>
            Transforming Chennai's {' '}
            <span style={{ color: 'var(--primary)', fontWeight: 700 }}>₹45 Crore Waste Crisis</span>
            {' '}into a profitable, sustainable reality.
          </motion.p>

          {/* CTAs */}
          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.3 }}
            style={{ display: 'flex', gap: 16, flexWrap: 'wrap', justifyContent: 'center', marginTop: 40, marginBottom: 64 }}>
            <Link to="/dashboard" style={{ textDecoration: 'none' }}>
              <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                style={{ padding: '16px 36px', background: 'var(--primary)', border: 'none', borderRadius: 8, color: '#FFF', fontWeight: 700, fontFamily: "'Crimson Pro', Georgia, serif", fontSize: '1.1rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8, boxShadow: 'var(--shadow-md)' }}>
                View Live Dashboard <ArrowRight size={18} />
              </motion.button>
            </Link>
            <Link to="/how-it-works" style={{ textDecoration: 'none' }}>
              <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                style={{ padding: '16px 36px', background: '#FFFFFF', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--ink)', fontWeight: 600, fontFamily: "'Crimson Pro', Georgia, serif", fontSize: '1.1rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8, transition: 'all 0.3s', boxShadow: 'var(--shadow-sm)' }}>
                <Play size={16} fill="currentColor" /> See How It Works
              </motion.button>
            </Link>
          </motion.div>

          {/* Bins Preview — White aesthetic */}
          <motion.div initial={{ opacity: 0, y: 36 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.85, delay: 0.5 }}
            style={{ display: 'flex', gap: 24, justifyContent: 'center', flexWrap: 'wrap' }}>
            {[
              { level: 85, type: 'PLASTIC', status: 'URGENT_PICKUP', label: 'REC001 · Anna Nagar' },
              { level: 42, type: 'METAL',   status: 'NORMAL',        label: 'REC002 · T. Nagar' },
              { level: 67, type: 'ORGANIC', status: 'NORMAL',        label: 'REC003 · Velachery' },
            ].map((bin, i) => (
              <motion.div key={i} whileHover={{ scale: 1.03, y: -4 }}
                style={{ background: '#FFFFFF', border: `1px solid ${bin.status === 'URGENT_PICKUP' ? 'rgba(220, 38, 38, 0.3)' : 'var(--border)'}`, borderRadius: 12, padding: '24px', textAlign: 'center', cursor: 'pointer', boxShadow: 'var(--shadow-md)' }}>
                <AnimatedBin fillLevel={bin.level} wasteType={bin.type} status={bin.status} />
                <div style={{ marginTop: 14, fontFamily: "'Crimson Pro', Georgia, serif", fontSize: '0.9rem', color: 'var(--ink)', fontWeight: 600 }}>{bin.label}</div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ══════ STATS BAR ══════ */}
      <LiveStatsBar />

      {/* ══════ INNOVATIONS ══════ */}
      <section style={{ padding: '112px 32px', background: 'var(--base-alt)' }}>
        <div style={{ maxWidth: 1160, margin: '0 auto' }}>
          <FadeSection style={{ textAlign: 'center', marginBottom: 64 }}>
            <div className="ornamental-divider" style={{ marginBottom: 20 }}>Five Breakthrough Innovations</div>
            <h2 style={{ fontFamily: "'Playfair Display', Georgia, serif", fontWeight: 800, fontSize: 'clamp(2.2rem, 4vw, 3.4rem)', lineHeight: 1.15, marginBottom: 16 }}>
              Solutions that <span className="gradient-text">Don't Exist Anywhere Else</span>
            </h2>
            <p style={{ fontFamily: "'Crimson Pro', Georgia, serif", color: 'var(--ink-light)', fontSize: '1.2rem', maxWidth: 640, margin: '0 auto' }}>
              Excellence in design meets hardcore technical implementation.
            </p>
          </FadeSection>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 28 }}>
            {innovations.map((inn, i) => {
              const Icon = inn.icon;
              return (
                <motion.div key={i} className="innovation-card"
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '0px 0px -40px 0px' }}
                  transition={{ duration: 0.45, delay: i * 0.08 }}
                  style={{ padding: 36, background: '#FFFFFF' }}>
                  <div style={{ width: 56, height: 56, borderRadius: 12, background: 'var(--base-subtle)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 24 }}>
                    <Icon size={26} color={inn.color} />
                  </div>
                  <div style={{ display: 'inline-flex', padding: '4px 12px', borderRadius: 4, background: 'var(--base-alt)', border: '1px solid var(--border)', fontFamily: "'Crimson Pro', Georgia, serif", fontSize: '0.8rem', fontWeight: 700, color: inn.color, marginBottom: 16, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                    {inn.tag}
                  </div>
                  <h3 style={{ fontFamily: "'Playfair Display', Georgia, serif", fontWeight: 800, fontSize: '1.4rem', marginBottom: 12, color: 'var(--ink)' }}>{inn.title}</h3>
                  <p style={{ fontFamily: "'Crimson Pro', Georgia, serif", color: 'var(--ink-light)', fontSize: '1.05rem', lineHeight: 1.7, marginBottom: 20 }}>{inn.desc}</p>
                  <div style={{ fontFamily: "'Crimson Pro', Georgia, serif", color: inn.color, fontSize: '0.95rem', fontWeight: 700, fontStyle: 'italic' }}>— {inn.highlight}</div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ══════ BEFORE / AFTER ══════ */}
      <section style={{ padding: '112px 32px', background: '#FFFFFF' }}>
        <div style={{ maxWidth: 1080, margin: '0 auto' }}>
          <FadeSection style={{ textAlign: 'center', marginBottom: 56 }}>
            <h2 style={{ fontFamily: "'Playfair Display', Georgia, serif", fontWeight: 800, fontSize: 'clamp(2.2rem, 4vw, 3.4rem)', lineHeight: 1.15, marginBottom: 24 }}>
              Chennai Waste — <span className="gradient-text">Before &amp; After</span>
            </h2>
            <div style={{ display: 'inline-flex', background: 'var(--base-subtle)', borderRadius: 8, padding: 6, border: '1px solid var(--border)' }}>
              {['Before SwachhNet', 'After SwachhNet'].map((label, i) => (
                <button key={i} onClick={() => setBeforeAfter(i === 1)}
                  style={{
                    padding: '12px 32px', borderRadius: 6, border: 'none',
                    background: (i === 1) === beforeAfter ? '#FFFFFF' : 'transparent',
                    boxShadow: (i === 1) === beforeAfter ? 'var(--shadow-sm)' : 'none',
                    color: (i === 1) === beforeAfter ? 'var(--primary)' : 'var(--ink-lighter)',
                    fontFamily: "'Crimson Pro', Georgia, serif", fontWeight: 700, fontSize: '1.05rem',
                    cursor: 'pointer', transition: 'all 0.3s'
                  }}>
                  {label}
                </button>
              ))}
            </div>
          </FadeSection>

          <AnimatePresence mode="wait">
            <motion.div key={beforeAfter ? 'after' : 'before'}
              initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }} transition={{ duration: 0.3 }}
              style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 20 }}>
              {(beforeAfter ? [
                { icon: '✓', label: 'Collection Efficiency', value: '94%',      color: 'var(--green)' },
                { icon: '✓', label: 'Citizen Engagement',   value: '10,000+',   color: 'var(--primary)' },
                { icon: '✓', label: 'Revenue Generated',    value: '₹45 Cr/yr', color: 'var(--amber)' },
                { icon: '✓', label: 'CO₂ Tracked',          value: '30K tons',  color: 'var(--green)' },
                { icon: '✓', label: 'Collection Route',     value: '4.2 km',    color: 'var(--primary)' },
                { icon: '✓', label: 'AI Classification',    value: '85% Acc.',  color: 'var(--blue)' },
              ] : [
                { icon: '✗', label: 'Collection Efficiency', value: '30%',       color: 'var(--red)' },
                { icon: '✗', label: 'Citizen Engagement',    value: 'None',      color: 'var(--red)' },
                { icon: '✗', label: 'Revenue Generated',     value: '₹0',        color: 'var(--red)' },
                { icon: '✗', label: 'CO₂ Tracked',           value: 'Untracked', color: 'var(--red)' },
                { icon: '✗', label: 'Collection Route',      value: '6.8 km',    color: 'var(--ink-lighter)' },
                { icon: '✗', label: 'Waste Classification',  value: 'Manual',    color: 'var(--ink-lighter)' },
              ]).map((item, i) => (
                <motion.div key={i} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                  style={{ background: 'var(--base-alt)', border: '1px solid var(--border)', borderRadius: 12, padding: '32px 24px', textAlign: 'center', boxShadow: 'var(--shadow-sm)' }}>
                  <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontWeight: 900, fontSize: '2.4rem', color: item.color, marginBottom: 8 }}>{item.icon}</div>
                  <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontWeight: 800, fontSize: '1.4rem', color: 'var(--ink)' }}>{item.value}</div>
                  <div style={{ fontFamily: "'Crimson Pro', Georgia, serif", fontSize: '0.95rem', color: 'var(--ink-light)', marginTop: 8 }}>{item.label}</div>
                </motion.div>
              ))}
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* ══════ IMPACT NUMBERS ══════ */}
      <section ref={impactRef} style={{ padding: '112px 32px', background: 'var(--primary-bg)' }}>
        <div style={{ maxWidth: 1160, margin: '0 auto' }}>
          <FadeSection style={{ textAlign: 'center', marginBottom: 64 }}>
            <div className="ornamental-divider" style={{ marginBottom: 20 }}>Verified Projections</div>
            <h2 style={{ fontFamily: "'Playfair Display', Georgia, serif", fontWeight: 800, fontSize: 'clamp(2.2rem, 4vw, 3.4rem)', lineHeight: 1.15, marginBottom: 16 }}>
              Numbers that <span className="gradient-text-green">Speak for Themselves</span>
            </h2>
            <p style={{ fontFamily: "'Crimson Pro', Georgia, serif", color: 'var(--ink-light)', fontSize: '1.15rem' }}>Based on Chennai municipal data &amp; academic studies</p>
          </FadeSection>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 24 }}>
            {[
              { value: 45, prefix: '₹', suffix: ' Cr', label: 'Annual Revenue Potential', sub: 'For Chennai' },
              { value: 30000, suffix: '', label: 'Tons CO₂ Prevented', sub: 'Per year' },
              { value: 95, suffix: '%', label: 'Cost Reduction', sub: 'vs. existing systems' },
              { value: 3.4, suffix: ' mo.', label: 'ROI Breakeven', sub: 'Industry fastest', decimals: 1 },
            ].map((item, i) => (
              <motion.div key={i}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true, margin: '0px 0px -40px 0px' }}
                transition={{ delay: i * 0.1 }}
                style={{ background: '#FFFFFF', border: '1px solid var(--border)', borderRadius: 12, padding: '48px 32px', textAlign: 'center', boxShadow: 'var(--shadow-md)' }}>
                <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontWeight: 900, fontSize: 'clamp(3rem, 4vw, 4rem)', color: 'var(--primary)' }}>
                  {impactInView
                    ? <AnimatedNumber value={item.value} prefix={item.prefix || ''} suffix={item.suffix || ''} decimals={item.decimals || 0} />
                    : `${item.prefix || ''}—`}
                </div>
                <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontWeight: 700, fontSize: '1.2rem', marginTop: 16, color: 'var(--ink)' }}>{item.label}</div>
                <div style={{ fontFamily: "'Crimson Pro', Georgia, serif", color: 'var(--ink-light)', fontSize: '1rem', marginTop: 8 }}>{item.sub}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════ FOOTER ══════ */}
      <footer style={{ padding: '80px 32px 40px', background: '#FFFFFF', borderTop: '1px solid var(--border)' }}>
        <div style={{ maxWidth: 1160, margin: '0 auto', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 48 }}>
          <div style={{ maxWidth: 320 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
              <div style={{ width: 40, height: 40, borderRadius: 10, background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Wifi size={20} color="#FFFFFF" strokeWidth={2.5} />
              </div>
              <span style={{ fontFamily: "'Playfair Display', Georgia, serif", fontWeight: 800, fontSize: '1.4rem', color: 'var(--ink)' }}>SwachhNet</span>
            </div>
            <p style={{ fontFamily: "'Crimson Pro', Georgia, serif", color: 'var(--ink-light)', fontSize: '1.05rem', lineHeight: 1.8 }}>
              AI-Powered Smart Waste Management Ecosystem. From Waste Crisis to Verified Revenue Opportunity.
            </p>
          </div>

          <div>
            <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontWeight: 800, color: 'var(--ink)', marginBottom: 16, fontSize: '1.1rem' }}>Team Tech Titans</div>
            <p style={{ fontFamily: "'Crimson Pro', Georgia, serif", color: 'var(--ink-light)', fontSize: '1.05rem', lineHeight: 2 }}>
              UCEK · TNWISE 2026 Hackathon<br />
              swachhnet@techtieans.in<br />
              Smart City Track · Chennai, TN
            </p>
          </div>

          <div>
            <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontWeight: 800, color: 'var(--ink)', marginBottom: 16, fontSize: '1.1rem' }}>Navigate</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {[
                { path: '/', label: 'Home' },
                { path: '/dashboard', label: 'Live Dashboard' },
                { path: '/how-it-works', label: 'How It Works' },
                { path: '/innovations', label: 'Innovations' },
                { path: '/about', label: 'About' },
              ].map(l => (
                <Link key={l.path} to={l.path} style={{ fontFamily: "'Crimson Pro', Georgia, serif", color: 'var(--ink-light)', textDecoration: 'none', fontSize: '1.05rem', fontWeight: 600, transition: 'color 0.2s' }}
                  onMouseEnter={e => e.target.style.color = 'var(--primary)'}
                  onMouseLeave={e => e.target.style.color = 'var(--ink-light)'}>
                  {l.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
        <div style={{ maxWidth: 1160, margin: '64px auto 0', paddingTop: 32, borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
          <span style={{ fontFamily: "'Crimson Pro', Georgia, serif", color: 'var(--ink-lighter)', fontSize: '0.95rem' }}>© 2026 SwachhNet · Team Tech Titans · UCEK</span>
          <span style={{ fontFamily: "'Crimson Pro', Georgia, serif", color: 'var(--ink-lighter)', fontSize: '0.95rem' }}>Built for TNWISE 2026 · Tamil Nadu</span>
        </div>
      </footer>
    </div>
  );
}
