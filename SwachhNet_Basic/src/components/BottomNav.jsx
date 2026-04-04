import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, LayoutDashboard, Zap, BookOpen, Users } from 'lucide-react';

const links = [
  { path: '/', icon: Home, label: 'Home' },
  { path: '/dashboard', icon: LayoutDashboard, label: 'Dash' },
  { path: '/how-it-works', icon: BookOpen, label: 'Process' },
  { path: '/innovations', icon: Zap, label: 'Tech' },
  { path: '/about', icon: Users, label: 'About' },
];

export default function BottomNav() {
  const location = useLocation();
  return (
    <nav className="bottom-nav" style={{ justifyContent: 'space-between', padding: '12px 24px' }}>
      {links.map(({ path, icon: Icon, label }) => {
        const active = location.pathname === path;
        return (
          <Link
            key={path} to={path}
            style={{
              display: 'flex', flexDirection: 'column', alignItems: 'center',
              gap: 4, textDecoration: 'none',
              color: active ? '#0F766E' : '#64748B',
              fontFamily: "'Crimson Pro', Georgia, serif",
              fontSize: '0.65rem', fontWeight: active ? 700 : 500,
              letterSpacing: '0.05em', transition: 'color 0.2s ease'
            }}
          >
            <div style={{
              padding: '6px 12px', borderRadius: 20,
              background: active ? '#F0FDFA' : 'transparent',
              transition: 'background 0.2s ease'
            }}>
              <Icon size={20} strokeWidth={active ? 2.5 : 2} />
            </div>
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
