import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { RefreshCw, Wifi, Home, ArrowLeft } from 'lucide-react';

const NotFound = () => {
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-8 text-center">
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="max-w-md w-full"
      >
        <div className="relative inline-block mb-12">
           <RefreshCw className="w-32 h-32 text-primary/20 animate-spin" />
           <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-6xl font-black text-navy">404</span>
           </div>
        </div>

        <h1 className="text-4xl font-black text-navy mb-4">Bin Not Found</h1>
        <p className="text-slate-500 font-bold mb-12 leading-relaxed">
          The page you're looking for was either collected, 
          recycled, or never existed in Ward 42.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-4">
           <Link 
             to="/" 
             className="w-full sm:w-auto px-8 py-4 bg-primary text-white rounded-2xl font-black text-lg shadow-xl shadow-primary/20 hover:bg-primary-dark transition-all flex items-center justify-center space-x-2"
           >
              <Home className="w-5 h-5" />
              <span>Back Home</span>
           </Link>
           <button 
             onClick={() => window.history.back()}
             className="w-full sm:w-auto px-8 py-4 bg-navy text-white rounded-2xl font-black text-lg hover:bg-slate-800 transition-all flex items-center justify-center space-x-2"
           >
              <ArrowLeft className="w-5 h-5" />
              <span>Go Back</span>
           </button>
        </div>
      </motion.div>
      
      {/* Decorative text */}
      <div className="mt-24 flex items-center space-x-2 text-slate-300">
         <div className="relative">
            <RefreshCw className="w-5 h-5" />
            <Wifi className="w-3 h-3 text-accent absolute -top-1 -right-1" />
         </div>
         <span className="text-xs font-black uppercase tracking-[0.4em]">SwachhNet Zero Waste</span>
      </div>
    </div>
  );
};

export default NotFound;
