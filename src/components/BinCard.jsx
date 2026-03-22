import { motion } from 'framer-motion';
import { MapPin, Clock, AlertTriangle, CheckCircle2, History, Bell } from 'lucide-react';
import FillBar from './FillBar';

const BinCard = ({ bin, onAction }) => {
  const isWarning = bin.status === 'WARNING';
  const isCritical = bin.status === 'CRITICAL';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`bg-white rounded-3xl p-8 border-2 transition-all duration-300 shadow-xl shadow-slate-200/50 ${
        isCritical ? 'border-danger/30 ring-4 ring-danger/5' : 
        isWarning ? 'border-warning/30 ring-4 ring-warning/5' : 
        'border-slate-100'
      }`}
    >
      <div className="flex flex-col md:flex-row gap-8 items-center lg:items-start">
        {/* Left: Big fill meter */}
        <div className="flex-shrink-0">
          <FillBar percentage={bin.fillLevel} height="h-72" />
        </div>

        {/* Right: Details */}
        <div className="flex-grow w-full">
          <div className="flex justify-between items-start mb-6">
            <div>
              <div className="flex items-center space-x-2 mb-1">
                <span className="px-3 py-1 bg-navy text-white text-[10px] font-bold rounded-full tracking-widest">
                  {bin.id}
                </span>
                <span className={`px-3 py-1 rounded-full text-[10px] font-bold tracking-widest uppercase ${
                  isCritical ? 'bg-danger/10 text-danger' : 
                  isWarning ? 'bg-warning/10 text-warning' : 
                  'bg-success/10 text-success'
                }`}>
                  {bin.status}
                </span>
              </div>
              <h2 className="text-2xl font-bold text-navy leading-tight">{bin.location}</h2>
            </div>
            <div className="flex space-x-2">
               <button className="p-2 text-slate-400 hover:text-navy hover:bg-slate-100 rounded-xl transition-all">
                  <History className="w-5 h-5" />
               </button>
               <button className="p-2 text-slate-400 hover:text-navy hover:bg-slate-100 rounded-xl transition-all relative">
                  <Bell className="w-5 h-5" />
                  {isWarning || isCritical && <div className="absolute top-2 right-2 w-2 h-2 bg-danger rounded-full animate-ping"></div>}
               </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-8">
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
               <div className="flex items-center space-x-2 text-slate-400 mb-1">
                  <Clock className="w-4 h-4" />
                  <span className="text-xs font-bold uppercase tracking-wider">Updated</span>
               </div>
               <p className="text-navy font-bold">{bin.lastUpdated}</p>
            </div>
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
               <div className="flex items-center space-x-2 text-slate-400 mb-1">
                  <MapPin className="w-4 h-4" />
                  <span className="text-xs font-bold uppercase tracking-wider">Predicting Full</span>
               </div>
               <p className={`font-bold ${isCritical ? 'text-danger animate-pulse' : 'text-navy'}`}>
                  {bin.predictedFull}
               </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <button 
              onClick={() => onAction && onAction('collect')}
              className="flex-grow flex items-center justify-center space-x-2 py-4 bg-primary text-white rounded-2xl font-bold shadow-lg shadow-primary/20 hover:bg-primary-dark transition-all active:scale-[0.98]"
            >
              <CheckCircle2 className="w-5 h-5" />
              <span>Alert Worker</span>
            </button>
            <button className="flex-grow flex items-center justify-center space-x-2 py-4 bg-navy text-white rounded-2xl font-bold hover:bg-slate-800 transition-all active:scale-[0.98]">
               <span>View History</span>
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default BinCard;
