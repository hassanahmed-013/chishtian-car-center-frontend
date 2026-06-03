import { useEffect, useRef, useState } from 'react';

// Count-up animation hook
export const useCountUp = (target, duration = 1000) => {
  const [value, setValue] = useState(0);
  const prev = useRef(0);
  useEffect(() => {
    const start = prev.current;
    const diff  = target - start;
    if (diff === 0) return;
    const t0 = performance.now();
    const tick = (now) => {
      const p = Math.min((now - t0) / duration, 1);
      const e = 1 - Math.pow(1 - p, 3); // ease-out cubic
      setValue(Math.round(start + diff * e));
      if (p < 1) requestAnimationFrame(tick);
      else { setValue(target); prev.current = target; }
    };
    requestAnimationFrame(tick);
  }, [target, duration]);
  return value;
};

// Skeleton block
export const Skeleton = ({ className = '' }) => (
  <div className={`animate-pulse bg-[var(--bg-card)]/5 rounded-lg ${className}`} />
);

// Card skeleton
export const CardSkeleton = () => (
  <div className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-2xl p-5 animate-pulse">
    <div className="flex items-start justify-between mb-4">
      <Skeleton className="w-10 h-10 rounded-xl" />
      <Skeleton className="w-14 h-5 rounded-full" />
    </div>
    <Skeleton className="w-28 h-7 mb-2" />
    <Skeleton className="w-20 h-3" />
  </div>
);

// Chart skeleton
export const ChartSkeleton = ({ h = 'h-64' }) => (
  <div className={`${h} flex items-center justify-center`}>
    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500" />
  </div>
);

// Glow styles per color
export const GLOW = {
  green:  { border: 'border-emerald-500/40', shadow: 'shadow-[0_0_20px_rgba(16,185,129,0.12)]',  icon: 'bg-emerald-500/15 text-emerald-400'  },
  yellow: { border: 'border-yellow-500/40',  shadow: 'shadow-[0_0_20px_rgba(234,179,8,0.12)]',   icon: 'bg-yellow-500/15 text-yellow-400'    },
  blue:   { border: 'border-blue-500/40',    shadow: 'shadow-[0_0_20px_rgba(59,130,246,0.12)]',  icon: 'bg-blue-500/15 text-blue-400'        },
  purple: { border: 'border-purple-500/40',  shadow: 'shadow-[0_0_20px_rgba(168,85,247,0.12)]',  icon: 'bg-purple-500/15 text-purple-400'    },
  teal:   { border: 'border-teal-500/40',    shadow: 'shadow-[0_0_20px_rgba(20,184,166,0.12)]',  icon: 'bg-teal-500/15 text-teal-400'        },
  orange: { border: 'border-orange-500/40',  shadow: 'shadow-[0_0_20px_rgba(249,115,22,0.12)]',  icon: 'bg-orange-500/15 text-orange-400'    },
  red:    { border: 'border-red-500/40',     shadow: 'shadow-[0_0_20px_rgba(239,68,68,0.12)]',   icon: 'bg-red-500/15 text-red-400'          },
  pink:   { border: 'border-pink-500/40',    shadow: 'shadow-[0_0_20px_rgba(236,72,153,0.12)]',  icon: 'bg-pink-500/15 text-pink-400'        },
  indigo: { border: 'border-indigo-500/40',  shadow: 'shadow-[0_0_20px_rgba(99,102,241,0.12)]',  icon: 'bg-indigo-500/15 text-indigo-400'    },
};

// Dark tooltip for recharts
export const DarkTooltip = ({ active, payload, label, formatter }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-xl p-3 shadow-2xl text-xs min-w-[140px]">
      {label && <p className="font-bold text-[var(--text-primary)] mb-2">{label}</p>}
      {payload.map((p, i) => (
        <div key={i} className="flex items-center gap-2 mb-1">
          <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: p.color || p.fill }} />
          <span className="text-[var(--text-secondary)]">{p.name}:</span>
          <span className="font-bold text-[var(--text-primary)] ml-auto pl-2">
            {formatter ? formatter(p.value, p.name) : p.value}
          </span>
        </div>
      ))}
    </div>
  );
};
