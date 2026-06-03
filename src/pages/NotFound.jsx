import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Home, LayoutDashboard, AlertTriangle } from 'lucide-react';

const NotFound = () => {
  const location = useLocation();
  const isAdmin = location.pathname.startsWith('/admin');

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] flex items-center justify-center p-4 overflow-hidden relative">
      {/* Background glow effects */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-blue-600/20 rounded-full blur-[100px]" />
      </div>

      <div className="relative z-10 text-center max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="text-[12rem] font-black text-transparent bg-clip-text bg-gradient-to-b from-blue-400 to-blue-900 leading-none drop-shadow-[0_0_25px_rgba(59,130,246,0.5)] select-none">
            404
          </h1>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="relative h-32 mb-8 flex justify-center items-center"
        >
          {/* Floating car animation */}
          <motion.div
            animate={{ 
              y: [0, -15, 0],
              rotate: [-2, 2, -2]
            }}
            transition={{ 
              duration: 4,
              repeat: Infinity,
              ease: "easeInOut"
            }}
            className="text-8xl select-none filter drop-shadow-2xl"
          >
            🚗
          </motion.div>
          
          {/* Road shadow */}
          <motion.div 
            animate={{ scale: [1, 0.8, 1], opacity: [0.3, 0.1, 0.3] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            className="absolute bottom-0 w-32 h-4 bg-black/50 blur-md rounded-[100%]"
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <div className="flex items-center justify-center gap-3 mb-4">
            <AlertTriangle className="w-8 h-8 text-yellow-500" />
            <h2 className="text-3xl font-bold text-[var(--text-primary)]">Oops! Page Not Found</h2>
          </div>
          
          <p className="text-[var(--text-secondary)] text-lg mb-10">
            The page you're looking for doesn't exist, has been moved, or you don't have permission to view it.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            {isAdmin ? (
              <Link 
                to="/admin/dashboard"
                className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white font-bold rounded-xl transition shadow-[0_0_20px_rgba(59,130,246,0.3)] flex items-center justify-center gap-2"
              >
                <LayoutDashboard className="w-5 h-5" /> Back to Dashboard
              </Link>
            ) : (
              <Link 
                to="/"
                className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white font-bold rounded-xl transition shadow-[0_0_20px_rgba(59,130,246,0.3)] flex items-center justify-center gap-2"
              >
                <Home className="w-5 h-5" /> Back to Home
              </Link>
            )}
            <button 
              onClick={() => window.history.back()}
              className="w-full sm:w-auto px-8 py-4 bg-[var(--bg-card)] border border-[var(--border-color)] hover:border-slate-500 text-[var(--text-primary)] font-bold rounded-xl transition flex items-center justify-center"
            >
              Go Back
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default NotFound;
