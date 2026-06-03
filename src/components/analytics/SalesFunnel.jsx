import { motion } from 'framer-motion';
import { Filter } from 'lucide-react';

export default function SalesFunnel({ data, loading }) {
  // Mock data fallback just in case data is empty
  const funnelData = (data && data.length > 0) ? data : [
    { stage: 'Leads', count: 0, pct: 100, color: '#3b82f6' },
    { stage: 'Test Drives', count: 0, pct: 0, color: '#8b5cf6' },
    { stage: 'Orders', count: 0, pct: 0, color: '#f59e0b' },
    { stage: 'Completed Sales', count: 0, pct: 0, color: '#10b981' },
  ];

  return (
    <div className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-2xl p-6 relative group hover:border-[#8b949e]/30 transition-colors duration-300 h-full flex flex-col">
      <div className="flex items-center gap-2 mb-8">
        <div className="p-2 rounded-lg bg-blue-500/10 text-blue-400">
          <Filter className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-[var(--text-primary)] leading-tight">Sales Funnel</h2>
          <p className="text-[var(--text-secondary)] text-xs">Customer journey conversion</p>
        </div>
      </div>

      {loading ? (
        <div className="flex-1 flex flex-col items-center justify-center gap-3 relative py-4">
          <div className="absolute inset-0 -translate-x-full animate-[shimmer_2s_infinite] bg-gradient-to-r from-transparent via-[#30363d]/10 to-transparent z-10" />
          {[100, 80, 60, 40].map((w, i) => (
            <div key={i} className="h-14 bg-[#30363d]/50 rounded-xl animate-pulse" style={{ width: `${w}%` }} />
          ))}
        </div>
      ) : (
        <div className="flex-1 flex flex-col justify-center gap-4 overflow-hidden w-full">
          {funnelData.map((step, idx) => {
            // Base width on the maximum count across all stages, capped at 100%
            const maxCount = Math.max(...funnelData.map(s => s.count), 1);
            const widthPct = Math.min(100, Math.max(20, (step.count / maxCount) * 100));
            
            return (
              <motion.div 
                key={idx}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1, duration: 0.5, ease: "easeOut" }}
                className="flex flex-col items-center w-full"
              >
                <div 
                  className="relative h-16 flex items-center justify-between px-6 rounded-xl transition-all duration-300 group/item hover:scale-[1.02] shadow-lg"
                  style={{ 
                    width: `${widthPct}%`,
                    backgroundColor: `${step.color}20`,
                    border: `1px solid ${step.color}40`
                  }}
                >
                  {/* Internal Glow on hover */}
                  <div 
                    className="absolute inset-0 rounded-xl opacity-0 group-hover/item:opacity-100 transition-opacity duration-300 pointer-events-none"
                    style={{ boxShadow: `inset 0 0 20px ${step.color}30, 0 0 15px ${step.color}20` }}
                  />

                  <div className="flex items-center gap-3 relative z-10">
                    <div className="w-2.5 h-2.5 rounded-full shadow-[0_0_8px_rgba(0,0,0,0.5)]" style={{ backgroundColor: step.color }} />
                    <span className="font-bold text-[var(--text-primary)] text-sm md:text-base">{step.stage}</span>
                  </div>
                  
                  <div className="flex items-center gap-4 relative z-10">
                    <div className="text-right">
                      <div className="font-black text-[var(--text-primary)] text-lg font-mono tracking-tight">{step.count.toLocaleString()}</div>
                    </div>
                    {idx > 0 && (
                      <div className="bg-[var(--bg-primary)]/80 px-2.5 py-1 rounded-md border border-[var(--border-color)] text-xs font-bold w-16 text-center backdrop-blur-sm" style={{ color: step.color }}>
                        {step.pct}%
                      </div>
                    )}
                    {idx === 0 && (
                      <div className="bg-[var(--bg-primary)]/80 px-2.5 py-1 rounded-md border border-[var(--border-color)] text-xs font-bold w-16 text-center text-[var(--text-secondary)] backdrop-blur-sm">
                        100%
                      </div>
                    )}
                  </div>
                </div>

                {/* Connecting arrow down */}
                {idx < funnelData.length - 1 && (
                  <div className="h-4 w-px bg-gradient-to-b from-[#30363d] to-transparent my-1" />
                )}
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
