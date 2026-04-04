import React, { useEffect, useState } from 'react';
import { motion, useSpring, useTransform } from 'framer-motion';
import { useFirebaseData } from '../hooks/useFirebase';

export default function EnvironmentalMetrics() {
  const { collections } = useFirebaseData('/collections') || { collections: [] };
  
  // Calculate totals safely
  const safeCollections = Array.isArray(collections) ? collections : [];
  
  const totalPlasticKg = safeCollections
    .filter(c => c.type === 'PLASTIC')
    .reduce((sum, c) => sum + (c.weightKg || 0), 0);
    
  const totalMetalKg = safeCollections
    .filter(c => c.type === 'METAL')
    .reduce((sum, c) => sum + (c.weightKg || 0), 0);
  
  // Environmental formulas (EPA standards)
  const co2Prevented = (totalPlasticKg * 6.67) + (totalMetalKg * 1.89);
  const treesEquiv = co2Prevented / 21.77;
  const waterSaved = totalPlasticKg * 53.33;
  const energySaved = totalPlasticKg * 5.77;
  
  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
      gap: '20px',
      marginBottom: '32px'
    }}>
      <MetricCard
        icon="🌍"
        value={co2Prevented}
        label="kg CO₂ Prevented"
        color="linear-gradient(135deg, #10b981, #059669)"
      />
      <MetricCard
        icon="🌳"
        value={treesEquiv}
        label="Trees Planted Equivalent"
        color="linear-gradient(135deg, #3b82f6, #2563eb)"
      />
      <MetricCard
        icon="💧"
        value={waterSaved}
        label="Liters Water Saved"
        color="linear-gradient(135deg, #06b6d4, #0891b2)"
      />
      <MetricCard
        icon="⚡"
        value={energySaved}
        label="kWh Energy Saved"
        color="linear-gradient(135deg, #eab308, #ca8a04)"
      />
    </div>
  );
}

function MetricCard({ icon, value, label, color }) {
  // Use Framer Motion for a custom CountUp effect
  const springValue = useSpring(0, { bounce: 0, duration: 2000 });
  const displayValue = useTransform(springValue, current => current.toFixed(1));

  useEffect(() => {
    springValue.set(value);
  }, [value, springValue]);

  return (
    <motion.div
      whileHover={{ scale: 1.05 }}
      style={{
        background: color,
        color: 'white',
        padding: '24px',
        borderRadius: '12px',
        boxShadow: 'var(--shadow-md)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center'
      }}
    >
      <div style={{ fontSize: '2.5rem', marginBottom: '8px' }}>{icon}</div>
      <div style={{ fontSize: '2.2rem', fontWeight: 800, fontFamily: "'Playfair Display', Georgia, serif" }}>
        <motion.span>{displayValue}</motion.span>
      </div>
      <div style={{ fontSize: '0.9rem', opacity: 0.9, fontFamily: "'Crimson Pro', Georgia, serif", fontWeight: 600 }}>{label}</div>
    </motion.div>
  );
}
