import React from 'react';
import { motion } from 'framer-motion';
import { useFirebaseData } from '../hooks/useFirebase';

export default function Leaderboard() {
  const { households } = useFirebaseData('/households') || { households: [] };
  
  // Clean array and sort
  const safeHouseholds = Array.isArray(households) ? households : [];
  const rankedHouseholds = [...safeHouseholds]
    .sort((a, b) => (b.contributionKg || 0) - (a.contributionKg || 0))
    .slice(0, 10);
  
  const getBadge = (kg) => {
    if (kg >= 50) return { emoji: '🏆', name: 'Platinum', color: '#a855f7' }; // purple
    if (kg >= 20) return { emoji: '🥇', name: 'Gold', color: '#eab308' }; // yellow
    if (kg >= 10) return { emoji: '🥈', name: 'Silver', color: '#9ca3af' }; // gray
    return { emoji: '🥉', name: 'Bronze', color: '#f97316' }; // orange
  };
  
  return (
    <div style={{ background: '#FFFFFF', border: '1px solid var(--border)', borderRadius: '12px', padding: '24px', boxShadow: 'var(--shadow-sm)' }}>
      <h2 style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: '1.6rem', fontWeight: 800, color: 'var(--ink)', marginBottom: '16px' }}>
        🏅 Top Contributors
      </h2>
      <div style={{ overflowX: 'auto', border: '1px solid var(--border)', borderRadius: '8px' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontFamily: "'Crimson Pro', Georgia, serif" }}>
          <thead style={{ background: 'var(--base-alt)', borderBottom: '1px solid var(--border)' }}>
            <tr>
              <th style={{ padding: '12px 16px', color: 'var(--ink-light)', fontWeight: 700 }}>Rank</th>
              <th style={{ padding: '12px 16px', color: 'var(--ink-light)', fontWeight: 700 }}>Household ID</th>
              <th style={{ padding: '12px 16px', color: 'var(--ink-light)', fontWeight: 700, textAlign: 'right' }}>Contribution</th>
              <th style={{ padding: '12px 16px', color: 'var(--ink-light)', fontWeight: 700, textAlign: 'right' }}>Points</th>
              <th style={{ padding: '12px 16px', color: 'var(--ink-light)', fontWeight: 700, textAlign: 'center' }}>Badge</th>
            </tr>
          </thead>
          <tbody>
            {rankedHouseholds.map((hh, idx) => {
              const badge = getBadge(hh.contributionKg || 0);
              return (
                <motion.tr
                  key={hh.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  style={{ borderBottom: '1px solid var(--base-subtle)', background: idx % 2 === 0 ? '#FFFFFF' : 'var(--base-alt)' }}
                  whileHover={{ backgroundColor: 'var(--base-subtle)' }}
                >
                  <td style={{ padding: '12px 16px', fontWeight: 800, color: 'var(--primary)' }}>#{idx + 1}</td>
                  <td style={{ padding: '12px 16px', fontWeight: 600, color: 'var(--ink)' }}>{hh.id}</td>
                  <td style={{ padding: '12px 16px', textAlign: 'right', fontWeight: 600 }}>{(hh.contributionKg || 0).toFixed(1)} kg</td>
                  <td style={{ padding: '12px 16px', textAlign: 'right', color: 'var(--green)', fontWeight: 800 }}>{hh.points || 0} pts</td>
                  <td style={{ padding: '12px 16px', textAlign: 'center' }}>
                    <span style={{ color: badge.color, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'var(--base-alt)', padding: '4px 10px', borderRadius: '12px', border: '1px solid var(--border)' }}>
                      <span style={{ fontSize: '1.2rem' }}>{badge.emoji}</span> {badge.name}
                    </span>
                  </td>
                </motion.tr>
              );
            })}
          </tbody>
        </table>
        {rankedHouseholds.length === 0 && (
          <div style={{ padding: '24px', textAlign: 'center', color: 'var(--ink-light)' }}>
            Loading citizen data...
          </div>
        )}
      </div>
    </div>
  );
}
