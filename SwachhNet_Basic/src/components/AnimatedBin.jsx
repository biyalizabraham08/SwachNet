import React, { useState, useEffect } from 'react';
import { motion, useAnimation } from 'framer-motion';

export default function AnimatedBin({ fillLevel = 0, wasteType = 'PLASTIC' }) {
  const controls = useAnimation();
  const [prevValue, setPrevValue] = useState(fillLevel);
  const binHeight = 180;
  const binWidth = 100;

  useEffect(() => {
    if (fillLevel !== prevValue) {
      // Trigger pulse animation
      controls.start({ scale: [1, 1.1, 1], transition: { duration: 0.3 } });
      setPrevValue(fillLevel);
    }
  }, [fillLevel, prevValue, controls]);

  const getColor = (type) => {
    const t = type.toUpperCase();
    if (t === 'PLASTIC') return '#3b82f6'; // blue
    if (t === 'METAL') return '#9ca3af';   // gray
    return '#22c55e';                      // green for organic
  };

  const getUrgentColor = (level, defaultColor) => {
    if (level >= 80) return '#ef4444'; // turn red on high fill
    return defaultColor;
  };

  const currentColor = getUrgentColor(fillLevel, getColor(wasteType));
  const mappedHeight = (140 * fillLevel) / 100;
  const mappedY = 160 - mappedHeight;

  return (
    <motion.div animate={controls} style={{ position: 'relative', width: binWidth, height: binHeight, margin: '0 auto' }}>
      <svg width={binWidth} height={binHeight} viewBox={`0 0 ${binWidth} ${binHeight}`}>
        {/* Bin base outline */}
        <rect
          x="10" y="20"
          width="80" height="145"
          fill="var(--base-subtle)"
          stroke="var(--border)"
          strokeWidth="2"
          rx="6"
        />

        {/* Bin lid */}
        <rect
          x="4" y="10"
          width="92" height="12"
          fill="var(--ink-light)"
          rx="4"
        />
        <rect x="36" y="2" width="28" height="8" rx="4" fill="var(--ink-lighter)" />

        {/* Fill level (animated) */}
        <defs>
          <linearGradient id={`gradient-${wasteType}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={currentColor} stopOpacity="0.8" />
            <stop offset="100%" stopColor={currentColor} stopOpacity="1" />
          </linearGradient>
          <clipPath id={`clip-${wasteType}`}>
            <rect x="12" y="22" width="76" height="141" rx="4" />
          </clipPath>
        </defs>

        <g clipPath={`url(#clip-${wasteType})`}>
          <motion.rect
            x="12"
            width="76"
            fill={`url(#gradient-${wasteType})`}
            initial={{ y: 160, height: 0 }}
            animate={{ y: mappedY, height: mappedHeight }}
            transition={{ duration: 1.5, ease: 'easeInOut' }}
          />
        </g>

        {/* Labels Overlay */}
        <text
          x="50"
          y="90"
          textAnchor="middle"
          fill={fillLevel > 50 ? '#FFFFFF' : 'var(--ink)'}
          fontSize="24"
          fontWeight="800"
          fontFamily="'Playfair Display', Georgia, serif"
          style={{ transition: 'fill 0.5s', textShadow: fillLevel > 50 ? '0 2px 4px rgba(0,0,0,0.3)' : 'none' }}
        >
          {fillLevel}%
        </text>

        <text
          x="50"
          y="110"
          textAnchor="middle"
          fill={fillLevel > 50 ? '#FFFFFF' : 'var(--ink)'}
          fontSize="10"
          fontWeight="bold"
          fontFamily="'Crimson Pro', Georgia, serif"
          letterSpacing="0.1em"
          style={{ transition: 'fill 0.5s' }}
        >
          {wasteType}
        </text>
      </svg>
    </motion.div>
  );
}
