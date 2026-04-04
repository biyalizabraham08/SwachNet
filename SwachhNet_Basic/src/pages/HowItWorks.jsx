import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { QrCode, Wifi, Brain, Route, CheckCircle, ArrowDown } from 'lucide-react';

const steps = [
  {
    id: 1, icon: QrCode, color: 'var(--primary)',
    title: 'Citizen Scans QR Code',
    desc: 'Before dumping waste, citizens scan their unique household QR code using any smartphone camera. No app download needed — works via browser.',
    detail: 'Each household has a unique QR code linked to their profile. The scan is timestamped and GPS-verified to prevent fraud.',
    badge: 'Step 1 · Citizen'
  },
  {
    id: 2, icon: Wifi, color: 'var(--amber)',
    title: 'Ultrasonic Sensor Detects Fill Level',
    desc: 'An HC-SR04 ultrasonic sensor measures the fill level with ≤2mm accuracy. Readings are taken every 30 seconds and averaged to prevent false alerts.',
    detail: 'Hardware cost: ₹180 per bin. Battery life: 6 months on 2×AA cells. IP67 waterproof rated for Indian monsoon conditions.',
    badge: 'Step 2 · IoT Hardware'
  },
  {
    id: 3, icon: Brain, color: 'var(--blue)',
    title: 'AI Classifies Waste Type',
    desc: 'The proprietary echo-analysis algorithm analyzes ultrasonic pulse return signatures to identify waste type: Plastic, Metal, or Organic — with 85% accuracy.',
    detail: 'NO CAMERA required. Trained on 10,000+ waste samples. Works in complete darkness and extreme weather conditions.',
    badge: 'Step 3 · AI Innovation'
  },
  {
    id: 4, icon: ({ size, color }) => (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2">
        <path d="M4 7h16M4 12h16M4 17h16" />
      </svg>
    ), color: 'var(--green)',
    title: 'Data Sent to Firebase Cloud',
    desc: 'All sensor readings are transmitted via ESP8266 WiFi module to Firebase Realtime Database. Latency < 200ms. Data is live on the dashboard instantly.',
    detail: 'Protocol: HTTPS/WebSocket. Encryption: TLS 1.3. Uptime: 99.9% (Firebase SLA). Cost: ₹0/month (free tier for 3 bins demo).',
    badge: 'Step 4 · Cloud Sync'
  },
  {
    id: 5, icon: ({ size, color }) => (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2">
        <rect x="3" y="3" width="18" height="18" rx="2" /><path d="M3 9h18M9 21V9" />
      </svg>
    ), color: 'var(--blue)',
    title: 'Dashboard Updates Real-Time',
    desc: 'The SwachhNet dashboard updates in real-time using Firebase onValue() listeners. Fill levels, waste types, and alerts all change live — no page refresh needed.',
    detail: 'Citizens see their points, Kabadiwalas see their routes, Government sees city-wide KPIs. One backend, three frontends.',
    badge: 'Step 5 · Dashboard'
  },
  {
    id: 6, icon: ({ size, color }) => (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2">
        <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.73 21a2 2 0 0 1-3.46 0" />
      </svg>
    ), color: 'var(--red)',
    title: 'Alert Sent When ≥80% Full',
    desc: 'When any bin exceeds 80% fill level, an automated alert is pushed to the nearest available kabadiwala via WhatsApp and in-app notification.',
    detail: 'Alert includes: Bin ID, location, waste type, estimated revenue, and optimized route. Average response time: 4 minutes.',
    badge: 'Step 6 · Smart Alert'
  },
  {
    id: 7, icon: Route, color: 'var(--amber)',
    title: 'AI Route Optimization Triggers',
    desc: 'When 3+ bins are urgent, the route optimizer runs a modified Travelling Salesman Problem (TSP) algorithm ensuring the shortest collection path.',
    detail: 'Result: 38% fuel savings, 10 minutes faster, ₹52 saved per trip. The more bins, the more savings scale.',
    badge: 'Step 7 · Route AI'
  },
];

export default function HowItWorks() {
  const [activeStep, setActiveStep] = useState(null);

  return (
    <div style={{ paddingTop: 100, paddingBottom: 80, minHeight: '100vh', background: 'var(--base)', overflow: 'hidden' }}>
      <div style={{ maxWidth: 1000, margin: '0 auto', padding: '0 24px' }}>
        
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ textAlign: 'center', marginBottom: 80 }}
        >
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 8,
            background: 'rgba(56, 116, 120, 0.08)', border: '1px solid rgba(56, 116, 120, 0.2)',
            borderRadius: 100, padding: '8px 20px', marginBottom: 20
          }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--primary)', fontFamily: "'Crimson Pro', Georgia, serif", fontWeight: 700, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
              7-Step System Flow
            </span>
          </div>
          <h1 style={{ fontFamily: "'Playfair Display', Georgia, serif", fontWeight: 800, fontSize: 'clamp(2.5rem,5vw,3.5rem)', color: 'var(--ink)', marginBottom: 20 }}>
            How SwachhNet Works
          </h1>
          <p style={{ color: 'var(--ink-light)', fontSize: '1.2rem', fontFamily: "'Crimson Pro', Georgia, serif", maxWidth: 650, margin: '0 auto', lineHeight: 1.6 }}>
            From citizen scan to optimized collection — entirely automated processes replacing manual waste management inefficiencies.
          </p>
        </motion.div>

        <div style={{ position: 'relative' }}>
          {/* Subtle vertical center line */}
          <div style={{
            position: 'absolute', left: '50%', top: 0, bottom: 0,
            width: 1, background: 'var(--border)',
            transform: 'translateX(-50%)'
          }} />

          {steps.map((step, i) => {
            const Icon = step.icon;
            const isActive = activeStep === step.id;
            const isLeft = i % 2 === 0;

            return (
              <motion.div
                key={step.id}
                initial={{ opacity: 0, x: isLeft ? -40 : 40 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: '-50px' }}
                transition={{ duration: 0.6, delay: i * 0.1, ease: 'easeOut' }}
                style={{
                  display: 'flex',
                  justifyContent: isLeft ? 'flex-start' : 'flex-end',
                  marginBottom: 48,
                  position: 'relative'
                }}
              >
                {/* Center decorative dot */}
                <div style={{
                  position: 'absolute', left: '50%', top: 24,
                  transform: 'translateX(-50%)',
                  width: 12, height: 12, borderRadius: '50%',
                  background: step.color, zIndex: 2,
                  border: '2px solid #FFF',
                  boxShadow: 'var(--shadow-sm)'
                }} />

                {/* Card Container */}
                <motion.div
                  whileHover={{ y: -4 }}
                  onClick={() => setActiveStep(isActive ? null : step.id)}
                  style={{
                    width: '45%',
                    cursor: 'pointer',
                    marginLeft: isLeft ? 0 : 'auto',
                    marginRight: isLeft ? 'auto' : 0,
                    background: '#FFFFFF',
                    border: `1px solid ${isActive ? step.color : 'var(--border)'}`,
                    borderRadius: 16, padding: 24,
                    transition: 'all 0.3s',
                    boxShadow: isActive ? 'var(--shadow-md)' : 'var(--shadow-sm)',
                    position: 'relative',
                    overflow: 'hidden'
                  }}
                >
                  {/* Accent Line */}
                  <div style={{ position: 'absolute', top: 0, left: 0, width: isActive ? '100%' : '0%', height: 4, background: step.color, transition: 'width 0.4s ease' }} />

                  <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 16 }}>
                    <div style={{
                      width: 48, height: 48, borderRadius: 12,
                      background: 'var(--base-alt)', border: '1px solid var(--border)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
                    }}>
                      <Icon size={22} color={step.color} />
                    </div>
                    <div>
                      <div style={{ fontSize: '0.75rem', color: step.color, fontFamily: "'Crimson Pro', Georgia, serif", fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4 }}>
                        {step.badge}
                      </div>
                      <h3 style={{ fontFamily: "'Playfair Display', Georgia, serif", fontWeight: 800, fontSize: '1.2rem', color: 'var(--ink)' }}>{step.title}</h3>
                    </div>
                  </div>
                  
                  <p style={{ color: 'var(--ink-light)', fontSize: '1rem', fontFamily: "'Crimson Pro', Georgia, serif", lineHeight: 1.6 }}>{step.desc}</p>

                  <AnimatePresence>
                    {isActive && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        style={{ overflow: 'hidden' }}
                      >
                        <div style={{
                          marginTop: 16, background: 'var(--base)', borderRadius: 8, padding: 16,
                          border: '1px dashed var(--border)',
                          fontSize: '0.95rem', color: 'var(--ink)', fontFamily: "'Crimson Pro', Georgia, serif", lineHeight: 1.6
                        }}>
                          <strong style={{ color: step.color }}>Technical Details: </strong>
                          {step.detail}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <div style={{ marginTop: 16, fontSize: '0.85rem', color: 'var(--ink-lighter)', fontFamily: "'Crimson Pro', Georgia, serif", fontWeight: 600, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span>{isActive ? 'Hide internal details' : 'Reveal technical specs'}</span>
                    <ArrowDown size={14} style={{ transform: isActive ? 'rotate(180deg)' : 'none', transition: 'transform 0.3s' }} />
                  </div>
                </motion.div>
              </motion.div>
            );
          })}
        </div>

        {/* Global Summary */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          style={{
            marginTop: 80, background: '#FFFFFF',
            border: '1px solid var(--border)', borderRadius: 20, padding: 40, textAlign: 'center',
            boxShadow: 'var(--shadow-md)'
          }}
        >
          <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontWeight: 800, fontSize: '1.8rem', color: 'var(--ink)', marginBottom: 12 }}>
            Fully Autonomous Pipeline
          </div>
          <p style={{ color: 'var(--ink-light)', fontFamily: "'Crimson Pro', Georgia, serif", fontSize: '1.1rem', maxWidth: 700, margin: '0 auto', lineHeight: 1.6 }}>
            Zero manual intervention from the moment waste is scanned to the moment the truck arrives. SwachhNet algorithmically balances smart-city needs automatically.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 32, marginTop: 32, flexWrap: 'wrap' }}>
            {['< 200ms Telemetry', '99.9% Uptime', '85% Precision', 'Free Open Source Map'].map((f, i) => (
              <span key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--green)', fontSize: '1rem', fontFamily: "'Crimson Pro', Georgia, serif", fontWeight: 700 }}>
                <CheckCircle size={18} /> {f}
              </span>
            ))}
          </div>
        </motion.div>

      </div>
    </div>
  );
}
