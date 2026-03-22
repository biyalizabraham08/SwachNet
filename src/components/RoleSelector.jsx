import { motion } from 'framer-motion';
import { ShieldCheck, UserCog, Package, Building2 } from 'lucide-react';

const roles = [
  { 
    id: 'officer', 
    name: 'Ward Officer', 
    icon: ShieldCheck, 
    desc: 'Manage ward operations and worker accountability.',
    color: 'primary' 
  },
  { 
    id: 'worker', 
    name: 'Sanitary Worker', 
    icon: UserCog, 
    desc: 'Access pickup routes and log collections.',
    color: 'accent' 
  },
  { 
    id: 'kabadiwala', 
    name: 'Kabadiwala', 
    icon: Package, 
    desc: 'Track dry waste pickups and earnings.',
    color: 'success' 
  },
  { 
    id: 'admin', 
    name: 'Admin', 
    icon: Building2, 
    desc: 'City-wide analytics and system configuration.',
    color: 'navy' 
  },
];

const RoleSelector = ({ selectedRole, onSelect }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {roles.map((role) => {
        const Icon = role.icon;
        const isSelected = selectedRole === role.id;
        
        return (
          <motion.button
            key={role.id}
            whileHover={{ scale: 1.02, y: -2 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onSelect(role.id)}
            className={`p-6 rounded-2xl border-2 text-left transition-all duration-300 ${
              isSelected 
                ? 'border-primary bg-primary/5 ring-4 ring-primary/5 shadow-lg' 
                : 'border-slate-100 bg-white hover:border-primary/30'
            }`}
          >
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 transition-colors ${
              isSelected ? 'bg-primary text-white' : 'bg-slate-50 text-slate-400'
            }`}>
              <Icon className="w-6 h-6" />
            </div>
            <h3 className={`font-bold mb-1 transition-colors ${
              isSelected ? 'text-primary' : 'text-navy'
            }`}>
              {role.name}
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              {role.desc}
            </p>
          </motion.button>
        );
      })}
    </div>
  );
};

export default RoleSelector;
