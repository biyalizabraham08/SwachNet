import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { RefreshCw, Wifi, Menu, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'How It Works', path: '#how-it-works' },
    { name: 'Impact', path: '#impact' },
    { name: 'About', path: '#about' },
  ];

  const handleNavClick = (e, path) => {
    if (path.startsWith('#')) {
      e.preventDefault();
      const element = document.querySelector(path);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
      setIsMobileMenuOpen(false);
    }
  };

  return (
    <nav 
      className={`fixed top-0 w-full z-50 transition-all duration-300 ${
        isScrolled ? 'bg-white/90 backdrop-blur-md shadow-sm py-3' : 'bg-transparent py-5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center">
          <Link to="/" className="flex items-center space-x-2 group">
            <div className="relative">
              <RefreshCw className="w-8 h-8 text-primary group-hover:rotate-180 transition-transform duration-500" />
              <Wifi className="w-4 h-4 text-accent absolute -top-1 -right-1" />
            </div>
            <span className="text-2xl font-bold text-navy tracking-tight">SwachhNet</span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center space-x-8">
            <div className="flex space-x-6">
              {navLinks.map((link) => (
                <a
                  key={link.name}
                  href={link.path}
                  onClick={(e) => handleNavClick(e, link.path)}
                  className="relative text-navy/80 hover:text-primary font-medium transition-colors py-1 group"
                >
                  {link.name}
                  <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-primary transition-all duration-300 group-hover:w-full"></span>
                </a>
              ))}
            </div>
            <div className="flex items-center space-x-4">
              <Link to="/login" className="px-5 py-2 rounded-lg border-2 border-primary text-primary font-semibold hover:bg-primary/5 transition-colors">
                Login
              </Link>
              <a 
                href="#demo"
                onClick={(e) => handleNavClick(e, '#demo')}
                className="px-5 py-2.5 rounded-lg bg-primary text-white font-semibold hover:bg-primary-dark shadow-lg shadow-primary/20 transition-all active:scale-95"
              >
                Request Demo
              </a>
            </div>
          </div>

          {/* Mobile Menu Toggle */}
          <div className="md:hidden">
            <button 
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2 text-navy"
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-white border-b overflow-hidden"
          >
            <div className="px-4 pt-2 pb-6 space-y-2">
              {navLinks.map((link) => (
                <a
                  key={link.name}
                  href={link.path}
                  onClick={(e) => handleNavClick(e, link.path)}
                  className="block px-3 py-3 text-base font-medium text-navy hover:bg-primary/5 rounded-md"
                >
                  {link.name}
                </a>
              ))}
              <div className="pt-4 grid grid-cols-2 gap-4">
                <Link 
                  to="/login" 
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="w-full text-center py-3 border-2 border-primary text-primary font-semibold rounded-lg"
                >
                  Login
                </Link>
                <a 
                  href="#demo"
                  onClick={(e) => handleNavClick(e, '#demo')}
                  className="w-full text-center py-3 bg-primary text-white font-semibold rounded-lg"
                >
                  Demo
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
