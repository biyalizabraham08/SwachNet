import { motion } from 'framer-motion';

const StatCard = ({ title, value, unit, icon: Icon, trend, color = 'primary' }) => {
  const colorMap = {
    primary: 'border-primary/20 text-primary',
    accent: 'border-accent/20 text-accent',
    danger: 'border-danger/20 text-danger',
    success: 'border-success/20 text-success',
    navy: 'border-navy/20 text-navy',
  };

  const bgMap = {
    primary: 'bg-primary/5',
    accent: 'bg-accent/5',
    danger: 'bg-danger/5',
    success: 'bg-success/5',
    navy: 'bg-navy/5',
  };

  return (
    <motion.div
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      className={`p-6 bg-white rounded-2xl border ${colorMap[color]} shadow-sm`}
    >
      <div className="flex justify-between items-start mb-4">
        <div className={`p-3 rounded-xl ${bgMap[color]}`}>
          <Icon className={`w-6 h-6 ${colorMap[color].split(' ')[1]}`} />
        </div>
        {trend && (
          <span className={`text-xs font-bold px-2 py-1 rounded-full ${trend > 0 ? 'bg-success/10 text-success' : 'bg-danger/10 text-danger'}`}>
            {trend > 0 ? '+' : ''}{trend}%
          </span>
        )}
      </div>
      <div>
        <h3 className="text-slate-500 text-sm font-semibold mb-1">{title}</h3>
        <div className="flex items-baseline space-x-1">
          <span className="text-2xl font-bold text-navy font-tabular">{value}</span>
          <span className="text-slate-400 text-sm font-medium">{unit}</span>
        </div>
      </div>
    </motion.div>
  );
};

export default StatCard;
