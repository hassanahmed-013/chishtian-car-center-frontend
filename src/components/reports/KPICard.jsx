import { useEffect, useRef, useState } from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';

// Count-up animation hook
const useCountUp = (target, duration = 1200) => {
  const [value, setValue] = useState(0);
  const prev = useRef(0);
  useEffect(() => {
    const start = prev.current;
    const diff  = target - start;
    if (diff === 0) return;
    const startTime = performance.now();
    const tick = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(start + diff * eased));
      if (progress < 1) requestAnimationFrame(tick);
      else { setValue(target); prev.current = target; }
    };
    requestAnimationFrame(tick);
  }, [target, duration]);
  return value;
};

const GLOW = {
  green:  { border: 'border-emerald-500/40', glow: 'shadow-[0_0_20px_rgba(16,185,129,0.15)]', icon: 'bg-emerald-500/15 text-emerald-400', badge: 'bg-emerald-500/15 text-emerald-400' },
  blue:   { border: 'border-blue-500/40',    glow: 'shadow-[0_0_20px_rgba(59,130,246,0.15)]',  icon: 'bg-blue-500/15 text-blue-400',    badge: 'bg-blue-500/15 text-blue-400'    },
  purple: { border: 'border-purple-500/40',  glow: 'shadow-[0_0_20px_rgba(168,85,247,0.15)]',  icon: 'bg-purple-500/15 text-purple-400',badge: 'bg-purple-500/15 text-purple-400'},
  red:    { border: 'border-red-500/40',     glow: 'shadow-[0_0_20px_rgba(239,68,68,0.15)]',   icon: 'bg-red-500/15 text-red-400',      badge: 'bg-red-500/15 text-red-400'      },
  orange: { border: 'border-orange-500/40',  glow: 'shadow-[0_0_20px_rgba(249,115,22,0.15)]',  icon: 'bg-orange-500/15 text-orange-400',badge: 'bg-orange-500/15 text-orange-400'},
  teal:   { border: 'border-teal-500/40',    glow: 'shadow-[0_0_20px_rgba(20,184,166,0.15)]',  icon: 'bg-teal-500/15 text-teal-400',    badge: 'bg-teal-500/15 text-teal-400'    },
};

const KPICard = ({ icon: Icon, label, value, sub, color = 'blue', growth, prefix = '', suffix = '', loading }) => {
  const numericValue = typeof value === 'number' ? value : 0;
  const animated = useCountUp(numericValue);
  const style = GLOW[color] || GLOW.blue;

  const displayValue = typeof value === 'string'
    ? value
    : `${prefix}${animated.toLocaleString('en-PK')}${suffix}`;

  if (loading) return (
    <div className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-2xl p-5 animate-pulse">
      <div className="flex items-start justify-between mb-4">
        <div className="w-10 h-10 rounded-xl bg-[var(--bg-card)]/5" />
        <div className="w-16 h-5 rounded-full bg-[var(--bg-card)]/5" />
      </div>
      <div className="w-24 h-7 rounded-lg bg-[var(--bg-card)]/5 mb-2" />
      <div className="w-32 h-4 rounded bg-[var(--bg-card)]/5" />
    </div>
  );

  return (
    <div className={`bg-[var(--bg-card)] border ${style.border} ${style.glow} rounded-2xl p-5 hover:scale-[1.02] transition-all duration-200`}>
      <div className="flex items-start justify-between mb-4">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${style.icon}`}>
          <Icon className="w-5 h-5" />
        </div>
        {growth !== undefined && growth !== null && (
          <span className={`flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-full ${
            growth >= 0 ? 'bg-emerald-500/15 text-emerald-400' : 'bg-red-500/15 text-red-400'
          }`}>
            {growth >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
            {Math.abs(growth)}%
          </span>
        )}
      </div>
      <p className="text-2xl font-black text-[var(--text-primary)] mb-1 tabular-nums">{displayValue}</p>
      <p className="text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">{label}</p>
      {sub && <p className="text-[11px] text-slate-600 mt-1">{sub}</p>}
    </div>
  );
};

export default KPICard;
