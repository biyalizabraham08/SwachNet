import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import Navbar from './components/Navbar';
import BottomNav from './components/BottomNav';
import Hero from './pages/Hero';
import Dashboard from './pages/Dashboard';
import HowItWorks from './pages/HowItWorks';
import Innovations from './pages/Innovations';
import About from './pages/About';
import { seedDemoData } from './firebase';
import ToastContainer from './components/ToastContainer';
import ErrorBoundary from './components/ErrorBoundary';

function AnimatedRoutes() {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.22, ease: 'easeInOut' }}
        style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}
      >
        <Routes location={location}>
          <Route path="/" element={<Hero />} />
          <Route path="/dashboard" element={<ErrorBoundary><Dashboard /></ErrorBoundary>} />
          <Route path="/how-it-works" element={<HowItWorks />} />
          <Route path="/innovations" element={<Innovations />} />
          <Route path="/about" element={<About />} />
        </Routes>
      </motion.div>
    </AnimatePresence>
  );
}

export default function App() {
  useEffect(() => {
    seedDemoData();
  }, []);

  return (
    <ErrorBoundary>
      <Router>
        <div style={{ minHeight: '100vh', backgroundColor: '#FFFFFF', color: '#0F172A' }}>
          <Navbar />
          <ToastContainer />
          <AnimatedRoutes />
          <BottomNav />
        </div>
      </Router>
    </ErrorBoundary>
  );
}
