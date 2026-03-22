import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { RefreshCw, Wifi, Eye, EyeOff, ArrowLeft, ArrowRight, Loader2, AlertCircle, Info, Database } from 'lucide-react';
import RoleSelector from '../components/RoleSelector';
import { useAuth } from '../context/AuthContext';
import { isFirebaseConfigured } from '../firebase';

const Login = () => {
  const [selectedRole, setSelectedRole] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [shake, setShake] = useState(false);
  const [credentials, setCredentials] = useState({ id: '', password: '' });

  const { login } = useAuth();
  const navigate = useNavigate();
  const firebaseReady = isFirebaseConfigured();

  const getRoleLabel = () => ({ officer: 'Officer ID', worker: 'Worker ID', kabadiwala: 'Trader ID', admin: 'Admin ID' }[selectedRole] || 'Employee ID');

  const triggerShake = () => {
    setShake(true);
    setTimeout(() => setShake(false), 600);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    const result = await login(credentials.id.trim(), credentials.password.trim());

    if (!result.success) {
      setIsLoading(false);
      setError(result.error);
      triggerShake();
      return;
    }

    setIsLoading(false);
    navigate(`/dashboard/${result.user.role}`, { replace: true });
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-white">
      {/* Left Panel */}
      <motion.div
        initial={{ opacity: 0, x: -100 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.8 }}
        className="lg:w-1/2 bg-navy p-12 lg:p-24 flex flex-col justify-between text-white relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary/20 rounded-full blur-[120px] -mr-48 -mt-48 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-accent/10 rounded-full blur-[100px] -ml-32 -mb-32 pointer-events-none" />

        <div className="relative z-10">
          <Link to="/" className="flex items-center space-x-2 group mb-24 inline-flex">
            <div className="relative">
              <RefreshCw className="w-10 h-10 text-primary group-hover:rotate-180 transition-transform duration-500" />
              <Wifi className="w-5 h-5 text-accent absolute -top-1 -right-1" />
            </div>
            <span className="text-3xl font-black tracking-tight">SwachhNet</span>
          </Link>

          <h1 className="text-5xl lg:text-6xl font-black leading-tight mb-12">
            Every bin <br />tells a story.<br />
            <span className="text-primary italic">We help you listen.</span>
          </h1>

          <div className="flex flex-wrap gap-4">
            {[
              { label: '5 Smart Bins', sub: 'Active Pilot' },
              { label: '1 Ward Active', sub: 'Ward 42 Chennai' },
              { label: 'Live Since 2025', sub: 'Real-time IoT' }
            ].map((s, i) => (
              <div key={i} className="px-6 py-3 bg-white/10 rounded-2xl border border-white/10 backdrop-blur-md">
                <span className="text-lg font-black block">{s.label}</span>
                <span className="text-xs text-slate-400 font-bold uppercase tracking-widest">{s.sub}</span>
              </div>
            ))}
          </div>

          {/* Firebase status badge */}
          <div className={`mt-8 inline-flex items-center space-x-2 px-4 py-2 rounded-full border text-xs font-bold ${
            firebaseReady ? 'border-success/30 bg-success/10 text-success' : 'border-accent/30 bg-accent/10 text-accent'
          }`}>
            <Database className="w-3 h-3" />
            <span>{firebaseReady ? 'Firestore Connected' : 'Demo Mode — Firebase not configured'}</span>
          </div>
        </div>

        <div className="relative z-10 mt-16">
          <svg className="w-full h-20 text-primary/30" viewBox="0 0 400 100" preserveAspectRatio="none">
            <path d="M0,50 C50,20 100,80 150,50 C200,20 250,80 300,50 C350,20 400,80 400,50 L400,100 L0,100 Z" fill="currentColor" />
          </svg>
        </div>
      </motion.div>

      {/* Right Panel */}
      <div className="lg:w-1/2 flex items-center justify-center p-8 lg:p-24 bg-white">
        <div className="w-full max-w-lg">
          <Link to="/" className="inline-flex items-center text-slate-400 hover:text-navy font-bold text-sm mb-12 group transition-colors">
            <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
            Back to Home
          </Link>

          <div className="mb-10">
            <h2 className="text-4xl font-black text-navy mb-2">Welcome back</h2>
            <p className="text-slate-500 font-medium italic">Sign in to India's smartest waste network</p>
          </div>

          {!selectedRole ? (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <p className="text-slate-400 font-black text-xs uppercase tracking-[0.2em] mb-6">Select your role to continue</p>
              <RoleSelector selectedRole={selectedRole} onSelect={setSelectedRole} />
            </motion.div>
          ) : (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
              <button
                onClick={() => { setSelectedRole(null); setError(''); }}
                className="mb-8 text-primary font-bold text-sm flex items-center hover:underline"
              >
                <ArrowLeft className="w-4 h-4 mr-1" /> Change Role ({selectedRole})
              </button>

              <motion.form
                onSubmit={handleLogin}
                animate={shake ? { x: [0, -12, 12, -8, 8, -4, 4, 0] } : {}}
                transition={{ duration: 0.5 }}
                className="space-y-6"
              >
                <div>
                  <label className="block text-sm font-black text-navy uppercase tracking-widest mb-2">{getRoleLabel()}</label>
                  <input
                    type="text"
                    required
                    value={credentials.id}
                    onChange={e => setCredentials({ ...credentials, id: e.target.value })}
                    placeholder="e.g. OFF_042"
                    className={`w-full px-6 py-4 bg-slate-50 border-2 rounded-2xl outline-none font-bold text-navy transition-all ${
                      error ? 'border-danger/50 bg-danger/5' : 'border-slate-100 focus:border-primary focus:bg-white'
                    }`}
                  />
                </div>

                <div>
                  <label className="block text-sm font-black text-navy uppercase tracking-widest mb-2">Password</label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={credentials.password}
                      onChange={e => setCredentials({ ...credentials, password: e.target.value })}
                      placeholder="••••••••"
                      className={`w-full px-6 py-4 bg-slate-50 border-2 rounded-2xl outline-none font-bold text-navy transition-all ${
                        error ? 'border-danger/50 bg-danger/5' : 'border-slate-100 focus:border-primary focus:bg-white'
                      }`}
                    />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 p-2 text-slate-400 hover:text-navy">
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                <AnimatePresence>
                  {error && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                      className="flex items-center space-x-3 p-4 bg-danger/5 border border-danger/20 rounded-2xl"
                    >
                      <AlertCircle className="w-5 h-5 text-danger flex-shrink-0" />
                      <p className="text-sm font-bold text-danger">{error}</p>
                    </motion.div>
                  )}
                </AnimatePresence>

                <button
                  disabled={isLoading}
                  className="w-full py-5 bg-primary text-white rounded-2xl font-black text-xl shadow-xl shadow-primary/20 hover:bg-primary-dark transition-all active:scale-[0.98] flex items-center justify-center space-x-3 disabled:opacity-50"
                >
                  {isLoading ? <Loader2 className="w-6 h-6 animate-spin" /> : <><span>Sign In</span><ArrowRight className="w-6 h-6" /></>}
                </button>

                {/* No self-registration notice */}
                <div className="flex items-start space-x-3 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <Info className="w-5 h-5 text-slate-400 flex-shrink-0 mt-0.5" />
                  <p className="text-xs font-medium text-slate-500 leading-relaxed">
                    Don't have an account? Contact your ward supervisor or officer to get your login credentials.
                    SwachhNet accounts are issued by your ward administrator.
                  </p>
                </div>
              </motion.form>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Login;
