import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { AlertTriangle, Clock } from 'lucide-react';

const LowStockAlert = ({ lowStockCars }) => {
  if (!lowStockCars || lowStockCars.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="bg-orange-500/10 border border-orange-500/20 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 relative overflow-hidden group"
    >
      <div className="absolute inset-0 bg-gradient-to-r from-orange-500/0 via-orange-500/5 to-orange-500/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
      
      <div className="flex items-center gap-4 relative z-10">
        <div className="w-10 h-10 rounded-lg bg-orange-500/20 flex items-center justify-center shrink-0 border border-orange-500/30">
          <AlertTriangle className="w-5 h-5 text-orange-400" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-orange-400 flex items-center gap-2">
            Low Stock Alert <span className="flex items-center gap-1 text-[10px] bg-orange-500/20 px-1.5 py-0.5 rounded text-orange-300"><Clock className="w-2.5 h-2.5" /> 90+ days</span>
          </h3>
          <p className="text-xs text-orange-400/80 mt-0.5 font-medium">
            {lowStockCars.length} car{lowStockCars.length > 1 ? 's have' : ' has'} been sitting in inventory for over 90 days. Consider a promotion.
          </p>
        </div>
      </div>
      
      <Link 
        to="/admin/cars" 
        className="shrink-0 w-full sm:w-auto px-4 py-2 bg-orange-500 text-[var(--text-primary)] text-xs font-bold rounded-lg hover:bg-orange-600 transition-colors text-center relative z-10 shadow-lg shadow-orange-500/20"
      >
        Take Action
      </Link>
    </motion.div>
  );
};

export default LowStockAlert;
