import { motion } from 'framer-motion';

const FillBar = ({ percentage, height = 'h-64', label = true }) => {
  const getColor = (p) => {
    if (p > 85) return 'bg-danger';
    if (p > 70) return 'bg-warning';
    return 'bg-primary';
  };

  return (
    <div className="flex flex-col items-center space-y-4">
      <div className={`w-16 ${height} bg-slate-100 rounded-full relative overflow-hidden border-2 border-slate-200 shadow-inner`}>
        <motion.div
          initial={{ height: 0 }}
          animate={{ height: `${percentage}%` }}
          transition={{ duration: 1.5, ease: "easeOut" }}
          className={`absolute bottom-0 w-full ${getColor(percentage)} relative`}
        >
          {/* Wave effect overlay */}
          <div className="absolute top-0 left-0 w-full h-2 bg-white/20 blur-[1px]"></div>
          
          {/* Bubbles animation inside */}
          <div className="absolute inset-0 overflow-hidden">
             {[...Array(3)].map((_, i) => (
                <motion.div
                  key={i}
                  animate={{ 
                    y: [100, -100], 
                    opacity: [0, 1, 0],
                    x: [Math.random() * 20, Math.random() * -20]
                  }}
                  transition={{ 
                    duration: 2 + i, 
                    repeat: Infinity, 
                    delay: i * 0.5 
                  }}
                  className="absolute bottom-0 w-1.5 h-1.5 bg-white/40 rounded-full"
                  style={{ left: `${20 + i * 30}%` }}
                />
             ))}
          </div>
        </motion.div>
      </div>
      {label && (
        <div className="text-center">
          <span className={`text-2xl font-bold font-tabular ${percentage > 85 ? 'text-danger' : percentage > 70 ? 'text-warning' : 'text-primary'}`}>
            {percentage}%
          </span>
          <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Fill Level</p>
        </div>
      )}
    </div>
  );
};

export default FillBar;
