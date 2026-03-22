import { RefreshCw, Wifi, Github, Twitter, Linkedin } from 'lucide-react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="bg-navy text-white pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          {/* Brand Info */}
          <div className="col-span-1 md:col-span-1">
            <div className="flex items-center space-x-2 mb-6">
              <div className="relative">
                <RefreshCw className="w-8 h-8 text-primary" />
                <Wifi className="w-4 h-4 text-accent absolute -top-1 -right-1" />
              </div>
              <span className="text-2xl font-bold text-white tracking-tight">SwachhNet</span>
            </div>
            <p className="text-slate-400 mb-6 leading-relaxed">
              India's smartest waste network. Built in Chennai. 
              Powered by Arduino + AI + React.
            </p>
            <div className="flex space-x-4">
              <a href="#" className="p-2 bg-slate-800 rounded-full hover:bg-primary transition-colors">
                <Twitter className="w-5 h-5" />
              </a>
              <a href="#" className="p-2 bg-slate-800 rounded-full hover:bg-primary transition-colors">
                <Linkedin className="w-5 h-5" />
              </a>
              <a href="#" className="p-2 bg-slate-800 rounded-full hover:bg-primary transition-colors">
                <Github className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-lg font-bold mb-6">Product</h4>
            <ul className="space-y-4 text-slate-400">
              <li><Link to="/#how-it-works" className="hover:text-primary transition-colors">How it Works</Link></li>
              <li><Link to="/#impact" className="hover:text-primary transition-colors">Impact Data</Link></li>
              <li><Link to="/dashboard/officer" className="hover:text-primary transition-colors">Officer Dashboard</Link></li>
              <li><button className="hover:text-primary transition-colors">Live Map</button></li>
            </ul>
          </div>

          {/* Company */}
          <div>
            <h4 className="text-lg font-bold mb-6">Company</h4>
            <ul className="space-y-4 text-slate-400">
              <li><button className="hover:text-primary transition-colors">About Us</button></li>
              <li><button className="hover:text-primary transition-colors">Ward 42 Pilot</button></li>
              <li><button className="hover:text-primary transition-colors">Contact</button></li>
              <li><button className="hover:text-primary transition-colors">Careers</button></li>
            </ul>
          </div>

          {/* Hackathon Info */}
          <div>
            <h4 className="text-lg font-bold mb-6">Hackathon 2025</h4>
            <div className="p-4 bg-slate-800/50 rounded-xl border border-slate-700">
              <p className="text-sm text-slate-300 mb-2 font-medium">Smart Cities Track</p>
              <p className="text-xs text-slate-500 italic mb-4">"Building intelligence into every urban corner"</p>
              <button className="w-full py-2 bg-slate-700 hover:bg-primary text-white rounded-lg transition-colors text-sm font-semibold">
                Project Specs
              </button>
            </div>
          </div>
        </div>

        <div className="pt-8 border-t border-slate-800 flex flex-col md:flex-row justify-between items-center text-slate-500 text-sm">
          <p>© 2025 SwachhNet · Ward 42 Pilot Program · Chennai, India</p>
          <div className="flex space-x-6 mt-4 md:mt-0">
            <button className="hover:text-white">Privacy Policy</button>
            <button className="hover:text-white">Terms of Service</button>
            <button className="hover:text-white">Cookie Policy</button>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
