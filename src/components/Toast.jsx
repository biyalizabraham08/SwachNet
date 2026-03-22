import { motion, AnimatePresence } from 'framer-motion';
import { X, CheckCircle, AlertCircle, Info } from 'lucide-react';

const Toast = ({ toasts, removeToast }) => {
  return (
    <div className="fixed top-24 right-6 z-[100] flex flex-col space-y-3 pointer-events-none">
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, x: 100, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.5, transition: { duration: 0.2 } }}
            className={`pointer-events-auto min-w-[320px] max-w-md p-4 rounded-2xl shadow-2xl border-l-4 flex items-start space-x-3 bg-white ${
              toast.type === 'success' ? 'border-success' : 
              toast.type === 'error' ? 'border-danger' : 
              'border-warning'
            }`}
          >
            <div className={`mt-0.5 ${
              toast.type === 'success' ? 'text-success' : 
              toast.type === 'error' ? 'text-danger' : 
              'text-warning'
            }`}>
              {toast.type === 'success' ? <CheckCircle className="w-5 h-5" /> : 
               toast.type === 'error' ? <AlertCircle className="w-5 h-5" /> : 
               <Info className="w-5 h-5" />}
            </div>
            <div className="flex-grow">
              <h4 className="text-sm font-bold text-navy">{toast.title}</h4>
              <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">{toast.message}</p>
            </div>
            <button 
              onClick={() => removeToast(toast.id)}
              className="text-slate-300 hover:text-slate-500 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};

export default Toast;
