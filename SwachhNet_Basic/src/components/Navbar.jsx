import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Wifi } from 'lucide-react';

const NAV_LINKS = [
  { path: '/', label: 'Home' },
  { path: '/dashboard', label: 'Live Dashboard' },
  { path: '/how-it-works', label: 'How It Works' },
  { path: '/innovations', label: 'Innovations' },
  { path: '/about', label: 'About' },
];

export default function Navbar() {
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [logoError, setLogoError] = useState(false);

  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', h, { passive: true });
    return () => window.removeEventListener('scroll', h);
  }, []);

  return (
    <nav
      className="desktop-nav"
      style={{
        transition: 'all 0.4s ease',
        background: scrolled ? 'rgba(255, 255, 255, 0.95)' : 'rgba(255, 255, 255, 0.8)',
        boxShadow: scrolled ? '0 4px 20px rgba(15, 23, 42, 0.05)' : 'none',
        borderBottom: scrolled ? '1px solid #E2E8F0' : '1px solid transparent'
      }}
    >
      <div style={{
        maxWidth: 1200, margin: '0 auto', padding: '0 28px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 72
      }}>
        {/* Logo Section */}
        <Link to="/" style={{ textDecoration: 'none' }} onClick={() => console.log('Navigated to Home')}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            {!logoError ? (
              <img 
                src="/logo.png" 
                alt="SwachhNet Logo" 
                style={{ height: '48px', width: 'auto', objectFit: 'contain' }}
                onError={() => setLogoError(true)}
              />
            ) : (
              <span style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: '1.4rem', fontWeight: 900, color: '#0F172A' }}>
                SwachhNet
              </span>
            )}
          </div>
        </Link>

        {/* Desktop links */}
        <div className="nav-links" style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          {NAV_LINKS.map(link => {
            const active = location.pathname === link.path;
            return (
              <Link key={link.path} to={link.path} style={{ textDecoration: 'none' }}>
                <motion.div
                  whileHover={{ y: -1 }}
                  style={{
                    padding: '8px 18px', borderRadius: 6,
                    fontFamily: "'Crimson Pro', Georgia, serif",
                    fontSize: '1rem', fontWeight: active ? 700 : 500,
                    color: active ? '#0F766E' : '#475569',
                    background: active ? '#F0FDFA' : 'transparent',
                    transition: 'all 0.2s ease', cursor: 'pointer',
                    letterSpacing: '0.01em'
                  }}
                >
                  {link.label}
                </motion.div>
              </Link>
            );
          })}

          <Link to="/dashboard" style={{ textDecoration: 'none', marginLeft: 16 }}>
            <motion.button
              whileHover={{ scale: 1.03, boxShadow: '0 8px 16px rgba(15,118,110,0.15)' }}
              whileTap={{ scale: 0.97 }}
              style={{
                padding: '10px 24px',
                background: 'linear-gradient(135deg, #0F766E, #0D9488)',
                border: 'none', borderRadius: 6,
                color: '#FFFFFF', fontWeight: 700,
                fontFamily: "'Crimson Pro', Georgia, serif",
                fontSize: '0.95rem', cursor: 'pointer',
                display: 'flex', alignItems: 'center', gap: 8,
                letterSpacing: '0.03em',
                boxShadow: '0 4px 10px rgba(15,118,110,0.1)'
              }}
            >
              <span className="blink" style={{ width: 6, height: 6, borderRadius: '50%', background: '#6EE7B7' }} />
              Live Data
            </motion.button>
          </Link>
        </div>

        {/* Mobile menu grid */}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          style={{ background: 'none', border: 'none', color: '#0F172A', cursor: 'pointer', padding: 4 }}
          className="mobile-menu-btn"
        >
          {menuOpen ? <X size={26} /> : <Menu size={26} />}
        </button>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            style={{
              background: '#FFFFFF',
              borderTop: '1px solid #E2E8F0',
              overflow: 'hidden'
            }}
          >
            <div style={{ padding: '16px 24px', display: 'flex', flexDirection: 'column', gap: 8 }}>
              {NAV_LINKS.map(link => (
                <Link
                  key={link.path} to={link.path}
                  onClick={() => setMenuOpen(false)}
                  style={{
                    padding: '12px 16px', borderRadius: 6,
                    fontFamily: "'Crimson Pro', Georgia, serif", fontSize: '1.05rem',
                    color: location.pathname === link.path ? '#0F766E' : '#475569',
                    background: location.pathname === link.path ? '#F0FDFA' : 'transparent',
                    textDecoration: 'none',
                    fontWeight: location.pathname === link.path ? 700 : 500
                  }}
                >{link.label}</Link>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
