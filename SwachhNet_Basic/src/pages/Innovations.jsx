import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Brain, Route, QrCode, Leaf, Users, ChevronDown } from 'lucide-react';

const innovations = [
  {
    icon: Brain, color: 'var(--blue)',
    title: 'AI Waste Classification via Echo Analysis',
    subtitle: 'NO CAMERA NEEDED • 85% Accuracy',
    tag: 'Innovation #1 · Unique',
    problem: 'Existing smart bins use cameras for waste classification → ₹8,000+ per bin, privacy concerns, fails in low light. No practical solution existed for Indian conditions.',
    solution: 'We analyzed ultrasonic echo pulse shapes. Different materials reflect sound waves differently. Our ML model trained on 10,000 samples classifies waste from echo alone.',
    specs: [
      { label: 'Accuracy', value: '85%', note: 'vs 73% camera-based at 1/50th cost' },
      { label: 'Hardware Cost', value: '₹180', note: 'vs ₹8,000+ for camera systems' },
      { label: 'Works in Darkness', value: '✅ Yes', note: 'Camera systems fail at night' },
      { label: 'IP Rating', value: 'IP67', note: 'Monsoon proof' },
    ],
    beforeAfter: { before: 'Manual sorting by kabadiwala (error-prone)', after: 'Auto-classified before collection (automated)' },
    impact: 'Enables targeted recycling revenue. Maximizes kabadiwala earnings by 40%.',
  },
  {
    icon: Route, color: 'var(--primary)',
    title: 'Dynamic AI Route Optimization',
    subtitle: '38% Fuel Reduction • 10 Min Faster',
    tag: 'Innovation #2 · Proven Savings',
    problem: 'Kabadiwalas waste 40% of their time checking empty or partially filled bins. Fuel costs average ₹136/trip on random routes. No AI routing exists for informal recyclers.',
    solution: 'Modified TSP algorithm runs when ≥3 bins reach 80%+ fill. Factors in real-time fill levels, location, and traffic to generate the optimal path.',
    specs: [
      { label: 'Fuel Savings', value: '38%', note: '₹52 saved per trip' },
      { label: 'Time Reduction', value: '10 min', note: '28 min → 18 min per route' },
      { label: 'Distance Optimized', value: '6.8→4.2km', note: '38% shorter path' },
      { label: 'Algorithm', value: 'Modified TSP', note: 'O(n² log n) complexity' },
    ],
    beforeAfter: { before: 'Random routes checking empty bins = 6.8km, ₹136/trip', after: 'AI-optimized route skipping empty bins = 4.2km, ₹84/trip' },
    impact: '₹52 saved per trip × 4 trips/day × 300 days = ₹62,400 annual saving per kabadiwala.',
  },
  {
    icon: QrCode, color: 'var(--amber)',
    title: 'QR-Based Citizen Gamification',
    subtitle: '10,000+ Households • 3× More Participation',
    tag: 'Innovation #3 · Behavioral',
    problem: 'Citizens have zero incentive to segregate waste at source. <10% households separate recyclables. Traditional awareness campaigns show <5% behavior change.',
    solution: 'Each household gets a unique QR code. Scan before dumping → instant points → real rewards. Monthly leaderboard with public recognition.',
    specs: [
      { label: 'Participation', value: '3× higher', note: 'vs non-gamified programs' },
      { label: 'Setup Cost', value: '₹2/QR', note: 'Self-printed or WhatsApp shared' },
      { label: 'App Required', value: '❌ None', note: 'Works via browser scan' },
      { label: 'Rewards', value: 'Points', note: 'Redeemable for discounts' },
    ],
    beforeAfter: { before: '<10% household participation in recycling', after: '68%+ participation with gamification (pilot data)' },
    impact: '10× more recyclable material captured. Each engaged household contributes 25kg/month.',
  },
  {
    icon: Leaf, color: 'var(--green)',
    title: 'Real-Time Environmental Impact Dashboard',
    subtitle: 'Live CO₂ • SDG Reporting • Auto-Calculated',
    tag: 'Innovation #4 · Policy Enabler',
    problem: 'Government agencies manually calculate environmental impact quarterly. No real-time data for SDG reporting. Carbon credits remain unclaimed due to lack of verified data.',
    solution: 'Every collection automatically calculates: CO₂ prevented, water saved, energy recovered, tree equivalents. Live dashboard enables instant SDG reporting.',
    specs: [
      { label: 'CO₂ per kg Plastic', value: '6.67 kg', note: 'Verified IPCC coefficients' },
      { label: 'Water per kg Plastic', value: '53.33 L', note: 'Saved from virgin production' },
      { label: 'Energy per kg Plastic', value: '5.77 kWh', note: 'Recovered from recycling' },
      { label: 'Update Frequency', value: 'Real-time', note: 'On every collection event' },
    ],
    beforeAfter: { before: 'Manual quarterly reports, 3-month data lag, unclaimed carbon credits', after: 'Instant automated SDG reports, live verifiable data' },
    impact: 'Chennai can claim ₹2.1 crore annually in carbon credits by 2027 with SwachhNet.',
  },
  {
    icon: Users, color: 'var(--red)',
    title: 'Multi-Stakeholder Unified Platform',
    subtitle: '3 Portals • 1 Backend • Zero Duplication',
    tag: 'Innovation #5 · Ecosystem',
    problem: 'Existing solutions serve only one stakeholder — either government, or citizens, or collectors. No integrated platform exists. Data silos prevent systemic change.',
    solution: '3 purpose-built portals powered by one backend: Citizens see gamified rewards, Kabadiwalas get optimized routes, Government monitors city KPIs + exports reports.',
    specs: [
      { label: 'Portals', value: '3', note: 'Citizen, Kabadiwala, Government' },
      { label: 'Backend Cost', value: 'Free', note: 'Firebase free tier for demo' },
      { label: 'Scale Required', value: '₹2,500', note: 'For 1,000 bins city-wide' },
      { label: 'Data Ownership', value: 'Govt', note: 'Full absolute data sovereignty' },
    ],
    beforeAfter: { before: '3 separate disconnected systems, data silos, zero coordination', after: 'Single integrated platform, shared data, aligned incentives' },
    impact: 'Municipal Corporations can replace 3 separate vendors with SwachhNet at 95% lower cost.',
  },
];

export default function Innovations() {
  const [expanded, setExpanded] = useState(null);

  return (
    <div style={{ paddingTop: 100, paddingBottom: 80, minHeight: '100vh', background: 'var(--base)' }}>
      <div style={{ maxWidth: 1000, margin: '0 auto', padding: '0 24px' }}>
        
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ textAlign: 'center', marginBottom: 60 }}
        >
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 8,
            background: 'var(--base-alt)', border: '1px solid var(--border)',
            borderRadius: 100, padding: '8px 20px', marginBottom: 20, boxShadow: 'var(--shadow-sm)'
          }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--primary)', fontFamily: "'Crimson Pro', Georgia, serif", fontWeight: 700, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
              5 Breakthrough Innovations
            </span>
          </div>
          <h1 style={{ fontFamily: "'Playfair Display', Georgia, serif", fontWeight: 800, fontSize: 'clamp(2.5rem,5vw,3.5rem)', color: 'var(--ink)', marginBottom: 20 }}>
            Innovations That Don't Exist Elsewhere
          </h1>
          <p style={{ color: 'var(--ink-light)', fontSize: '1.2rem', fontFamily: "'Crimson Pro', Georgia, serif", maxWidth: 700, margin: '0 auto 32px', lineHeight: 1.6 }}>
            Each innovation solves a distinct problem that keeps modern waste management broken. Together, they form an unbeatable system.
          </p>

          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
            {['NO Camera Needed', '85% AI Accuracy', '38% Fuel Savings', '10K+ Citizens', 'Real-time CO₂', '1 Backend'].map((t, i) => (
              <span key={i} style={{ padding: '6px 16px', borderRadius: 100, background: '#FFFFFF', border: '1px solid var(--border)', fontSize: '0.85rem', color: 'var(--primary)', fontFamily: "'Crimson Pro', Georgia, serif", fontWeight: 700, boxShadow: 'var(--shadow-sm)' }}>
                {t}
              </span>
            ))}
          </div>
        </motion.div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 24, marginBottom: 80 }}>
          {innovations.map((inn, i) => {
            const Icon = inn.icon;
            const isOpen = expanded === i;

            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                style={{
                  background: '#FFFFFF',
                  border: `1px solid ${isOpen ? inn.color : 'var(--border)'}`,
                  borderRadius: 16, overflow: 'hidden',
                  transition: 'border-color 0.3s',
                  boxShadow: isOpen ? `0 0 0 1px ${inn.color}` : 'var(--shadow-sm)'
                }}
              >
                {/* Header Row */}
                <div
                  onClick={() => setExpanded(isOpen ? null : i)}
                  style={{ padding: '24px 32px', cursor: 'pointer', display: 'flex', alignItems: 'flex-start', gap: 24 }}
                >
                  <div style={{
                    width: 60, height: 60, borderRadius: 16, flexShrink: 0,
                    background: 'var(--base-alt)', border: '1px solid var(--border)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                  }}>
                    <Icon size={28} color={inn.color} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{
                      display: 'inline-flex', padding: '4px 12px', borderRadius: 100, marginBottom: 12,
                      background: 'var(--base)', border: '1px solid var(--border)',
                      fontSize: '0.75rem', fontFamily: "'Crimson Pro', Georgia, serif", fontWeight: 700, textTransform: 'uppercase', color: inn.color
                    }}>
                      {inn.tag}
                    </div>
                    <h3 style={{ fontFamily: "'Playfair Display', Georgia, serif", fontWeight: 800, fontSize: '1.4rem', color: 'var(--ink)', marginBottom: 6 }}>{inn.title}</h3>
                    <p style={{ color: inn.color, fontFamily: "'Crimson Pro', Georgia, serif", fontWeight: 700, fontSize: '1rem', letterSpacing: '0.02em' }}>{inn.subtitle}</p>
                  </div>
                  <motion.div animate={{ rotate: isOpen ? 180 : 0 }} transition={{ duration: 0.3 }}>
                    <ChevronDown size={24} color="var(--ink-lighter)" />
                  </motion.div>
                </div>

                {/* Expanded Details Content */}
                <AnimatePresence>
                  {isOpen && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.4 }}
                      style={{ overflow: 'hidden' }}
                    >
                      <div style={{ padding: '0 32px 32px' }}>
                        <div style={{ height: 1, background: 'var(--border)', marginBottom: 24 }} />
                        
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginBottom: 32 }}>
                          {/* Problem Block */}
                          <div style={{ background: '#FFF5F5', border: '1px solid #FED7D7', borderRadius: 12, padding: 24 }}>
                            <div style={{ color: '#E53E3E', fontFamily: "'Crimson Pro', Georgia, serif", fontWeight: 700, fontSize: '0.9rem', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                              ❌ The Problem
                            </div>
                            <p style={{ color: '#742A2A', fontFamily: "'Crimson Pro', Georgia, serif", fontSize: '1.05rem', lineHeight: 1.6 }}>{inn.problem}</p>
                          </div>
                          {/* Solution Block */}
                          <div style={{ background: '#F0FFF4', border: '1px solid #C6F6D5', borderRadius: 12, padding: 24 }}>
                            <div style={{ color: '#38A169', fontFamily: "'Crimson Pro', Georgia, serif", fontWeight: 700, fontSize: '0.9rem', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                              ✅ Our Solution
                            </div>
                            <p style={{ color: '#22543D', fontFamily: "'Crimson Pro', Georgia, serif", fontSize: '1.05rem', lineHeight: 1.6 }}>{inn.solution}</p>
                          </div>
                        </div>

                        {/* Quantitative Specs */}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16, marginBottom: 32 }}>
                          {inn.specs.map((spec, j) => (
                            <div key={j} style={{ background: 'var(--base-alt)', borderRadius: 12, padding: '20px', textAlign: 'center', border: '1px solid var(--border)' }}>
                              <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontWeight: 800, fontSize: '1.4rem', color: inn.color, marginBottom: 8 }}>{spec.value}</div>
                              <div style={{ fontFamily: "'Crimson Pro', Georgia, serif", fontWeight: 700, fontSize: '0.9rem', color: 'var(--ink)' }}>{spec.label}</div>
                              <div style={{ color: 'var(--ink-light)', fontFamily: "'Crimson Pro', Georgia, serif", fontSize: '0.85rem', marginTop: 4 }}>{spec.note}</div>
                            </div>
                          ))}
                        </div>

                        {/* Before / After Progress */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 28, background: 'var(--base)', borderRadius: 12, padding: '16px 20px', border: '1px solid var(--border)' }}>
                          <div style={{ flex: 1, color: 'var(--ink-light)', fontFamily: "'Crimson Pro', Georgia, serif", fontSize: '1rem', lineHeight: 1.5 }}>
                            <span style={{ color: '#E53E3E', fontWeight: 700 }}>BEFORE: </span>{inn.beforeAfter.before}
                          </div>
                          <div style={{ color: 'var(--primary)', fontWeight: 800, fontSize: '1.5rem' }}>→</div>
                          <div style={{ flex: 1, color: 'var(--ink-light)', fontFamily: "'Crimson Pro', Georgia, serif", fontSize: '1rem', lineHeight: 1.5 }}>
                            <span style={{ color: '#38A169', fontWeight: 700 }}>AFTER: </span>{inn.beforeAfter.after}
                          </div>
                        </div>

                        {/* Final Impact Bubble */}
                        <div style={{ background: 'var(--base-alt)', border: '1px solid var(--border)', borderRadius: 12, padding: '20px 24px', display: 'flex', alignItems: 'flex-start', gap: 16 }}>
                          <span style={{ fontSize: '1.4rem' }}>💡</span>
                          <div>
                            <span style={{ color: 'var(--ink)', fontFamily: "'Crimson Pro', Georgia, serif", fontWeight: 700, fontSize: '1rem' }}>SWACHHNET IMPACT: </span>
                            <span style={{ color: 'var(--ink-light)', fontFamily: "'Crimson Pro', Georgia, serif", fontSize: '1rem' }}>{inn.impact}</span>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>

        {/* Global Summary vs Competitors Table */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          style={{ background: '#FFFFFF', border: '1px solid var(--border)', borderRadius: 24, padding: 40, boxShadow: 'var(--shadow-md)' }}
        >
          <h2 style={{ fontFamily: "'Playfair Display', Georgia, serif", fontWeight: 800, fontSize: '2rem', marginBottom: 32, textAlign: 'center', color: 'var(--ink)' }}>
            SwachhNet vs The Competition
          </h2>
          <div style={{ overflowX: 'auto', borderRadius: 12, border: '1px solid var(--border)' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 600, background: '#FFF' }}>
              <thead>
                <tr style={{ background: 'var(--base-alt)' }}>
                  {['Core Feature Capabilities', 'Traditional Approaches', 'Camera Smart Bins', 'SwachhNet ✅'].map((h, i) => (
                    <th key={i} style={{
                      padding: '16px 24px', textAlign: i === 0 ? 'left' : 'center',
                      fontFamily: "'Crimson Pro', Georgia, serif", fontWeight: 700, fontSize: '1.05rem', color: i === 3 ? 'var(--primary)' : 'var(--ink)',
                      borderBottom: '2px solid var(--border)'
                    }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[
                  ['Camera System Requirement', '❌ No', '✅ Yes (₹8K+)', '❌ No (Echo AI)'],
                  ['Real-time Cloud Monitoring', '❌ None', '⚠️ Partial', '✅ Firebase Live'],
                  ['AI Waste Classification', '❌ None', '⚠️ 73% Acc', '✅ 85% Acc'],
                  ['Automated Route Optimization', '❌ None', '⚠️ Basic', '✅ AI TSP Algorithm'],
                  ['Citizen Gamification App', '❌ None', '❌ None', '✅ Instant QR Points'],
                  ['Multi-stakeholder Access', '❌ None', '❌ None', '✅ 3 Scaled Portals'],
                  ['Unit Cost to Scale per Bin', 'N/A', '₹15,000+', '₹180 Only'],
                ].map(([feat, trad, cam, sw], i) => (
                  <tr key={i} style={{ borderBottom: i === 6 ? 'none' : '1px solid var(--border)' }}>
                    <td style={{ padding: '16px 24px', fontFamily: "'Crimson Pro', Georgia, serif", fontWeight: 600, fontSize: '1rem', color: 'var(--ink)' }}>{feat}</td>
                    <td style={{ padding: '16px 24px', textAlign: 'center', color: '#E53E3E', fontSize: '0.95rem', fontFamily: "'Crimson Pro', Georgia, serif" }}>{trad}</td>
                    <td style={{ padding: '16px 24px', textAlign: 'center', color: '#DD6B20', fontSize: '0.95rem', fontFamily: "'Crimson Pro', Georgia, serif" }}>{cam}</td>
                    <td style={{ padding: '16px 24px', textAlign: 'center', color: 'var(--green)', fontSize: '0.95rem', fontFamily: "'Crimson Pro', Georgia, serif", fontWeight: 700, background: '#F0FFF4' }}>{sw}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
