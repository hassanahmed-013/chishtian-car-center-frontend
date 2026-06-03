import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Activity, ShoppingCart, DollarSign, UserPlus, Car, Package, RefreshCw } from 'lucide-react';

const formatTimeAgo = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  const now = new Date();
  const seconds = Math.floor((now - date) / 1000);

  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
};

const getIcon = (type) => {
  switch (type) {
    case 'order': return ShoppingCart;
    case 'payment': return DollarSign;
    case 'lead': return UserPlus;
    case 'test_drive': return Car;
    case 'car': return Package;
    default: return Activity;
  }
};

const getColorClass = (color) => {
  switch (color) {
    case 'blue': return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
    case 'green': return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
    case 'purple': return 'bg-purple-500/10 text-purple-400 border-purple-500/20';
    case 'yellow': return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
    case 'teal': return 'bg-teal-500/10 text-teal-400 border-teal-500/20';
    default: return 'bg-slate-500/10 text-[var(--text-secondary)] border-slate-500/20';
  }
};

export default function RecentActivity({ data, loading, onRefresh, refreshing }) {
  // Update timeAgo every minute so it stays live
  const [, setTick] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setTick(t => t + 1), 60000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-2xl p-6 hover:border-[#8b949e]/30 transition-colors duration-300 h-full flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-lg bg-pink-500/10 text-pink-400">
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-[var(--text-primary)] leading-tight">Recent Activity</h2>
            <p className="text-[var(--text-secondary)] text-xs">Live stream</p>
          </div>
        </div>
        
        <button 
          onClick={onRefresh}
          disabled={refreshing || loading}
          className="p-2 bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[#30363d]/50 transition-colors disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin text-blue-400' : ''}`} />
        </button>
      </div>

      <div className="flex-1 relative overflow-hidden">
        {loading && !refreshing ? (
          <div className="absolute inset-0 z-10 flex flex-col gap-4 py-2">
            <div className="absolute inset-0 -translate-x-full animate-[shimmer_2s_infinite] bg-gradient-to-r from-transparent via-[#30363d]/10 to-transparent z-10 pointer-events-none" />
            {[...Array(6)].map((_, i) => (
              <div key={i} className="flex gap-4 items-start w-full">
                <div className="w-9 h-9 rounded-full bg-[#30363d]/50 animate-pulse shrink-0" />
                <div className="flex-1 space-y-2 py-1">
                  <div className="h-4 bg-[#30363d]/50 rounded w-3/4 animate-pulse" />
                  <div className="h-3 bg-[#30363d]/30 rounded w-1/4 animate-pulse" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="absolute inset-0 overflow-y-auto pr-2 custom-scrollbar">
            <div className="space-y-4 pb-2 relative">
              {/* Continuous vertical line for timeline */}
              <div className="absolute left-[17px] top-4 bottom-4 w-px bg-[#30363d]/50 -z-0" />
              
              <AnimatePresence initial={false}>
                {(data || []).map((item, idx) => {
                  const Icon = getIcon(item.type);
                  return (
                    <motion.div
                      key={`${item.time}-${idx}`}
                      initial={{ opacity: 0, x: 20, height: 0 }}
                      animate={{ opacity: 1, x: 0, height: 'auto' }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      transition={{ duration: 0.4, ease: "easeOut" }}
                      className="flex gap-4 items-start relative z-10 group"
                    >
                      <div className={`p-2 rounded-full border bg-[var(--bg-primary)] shrink-0 transition-transform group-hover:scale-110 duration-300 ${getColorClass(item.color)} shadow-lg`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="flex-1 py-0.5 min-w-0">
                        <p className="text-sm font-medium text-[#e6edf3] leading-snug">
                          {item.text}
                        </p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-xs font-semibold text-[var(--text-secondary)]">
                            {formatTimeAgo(item.time)}
                          </span>
                          {item.amount && (
                            <>
                              <span className="text-[#30363d] text-xs">•</span>
                              <span className="text-xs font-bold text-[var(--text-primary)] font-mono bg-[#30363d]/30 px-1.5 py-0.5 rounded">
                                PKR {item.amount.toLocaleString('en-PK')}
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>

              {data?.length === 0 && (
                <div className="text-center py-10 text-[var(--text-secondary)] text-sm">
                  No recent activity found.
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
