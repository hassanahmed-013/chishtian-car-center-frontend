import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { DollarSign, Clock, TrendingUp, ShoppingBag, Users, Activity, ArrowUpRight, ArrowDownRight } from 'lucide-react';

// CountUp Component for numbers
const CountUp = ({ end, duration = 1, prefix = '', suffix = '', decimals = 0 }) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let startTime = null;
    let animationFrame;
    const startValue = count; // start from current value for smooth updates

    const step = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / (duration * 1000), 1);
      // easeOutExpo
      const ease = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      const current = startValue + (end - startValue) * ease;
      setCount(current);

      if (progress < 1) {
        animationFrame = requestAnimationFrame(step);
      } else {
        setCount(end);
      }
    };

    animationFrame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(animationFrame);
  }, [end, duration]); // Re-run when end changes for auto-refresh

  const formatNumber = (num) => {
    if (prefix === 'PKR ') {
      return num.toLocaleString('en-PK', { maximumFractionDigits: decimals });
    }
    return num.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  };

  return <span>{prefix}{formatNumber(count)}{suffix}</span>;
};

const KPICard = ({ title, value, prefix, suffix, subtext, icon: Icon, color, trend, loading, delay }) => {
  const isUp = trend >= 0;

  // Color mapping for glowing borders and icons
  const colorStyles = {
    green:  'from-emerald-500/20 to-transparent border-emerald-500/30 text-emerald-400 group-hover:border-emerald-400 group-hover:shadow-[0_0_20px_rgba(16,185,129,0.3)]',
    yellow: 'from-amber-500/20 to-transparent border-amber-500/30 text-amber-400 group-hover:border-amber-400 group-hover:shadow-[0_0_20px_rgba(245,158,11,0.3)]',
    blue:   'from-blue-500/20 to-transparent border-blue-500/30 text-blue-400 group-hover:border-blue-400 group-hover:shadow-[0_0_20px_rgba(59,130,246,0.3)]',
    purple: 'from-purple-500/20 to-transparent border-purple-500/30 text-purple-400 group-hover:border-purple-400 group-hover:shadow-[0_0_20px_rgba(168,85,247,0.3)]',
    teal:   'from-teal-500/20 to-transparent border-teal-500/30 text-teal-400 group-hover:border-teal-400 group-hover:shadow-[0_0_20px_rgba(20,184,166,0.3)]',
    orange: 'from-orange-500/20 to-transparent border-orange-500/30 text-orange-400 group-hover:border-orange-400 group-hover:shadow-[0_0_20px_rgba(249,115,22,0.3)]',
  };

  const selectedColor = colorStyles[color] || colorStyles.blue;

  if (loading) {
    return (
      <div className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-2xl p-6 relative overflow-hidden">
        <div className="absolute inset-0 -translate-x-full animate-[shimmer_2s_infinite] bg-gradient-to-r from-transparent via-[#30363d]/30 to-transparent" />
        <div className="flex justify-between items-start mb-4">
          <div className="w-8 h-8 rounded-lg bg-[#30363d]/50 animate-pulse" />
          <div className="w-16 h-6 rounded-full bg-[#30363d]/50 animate-pulse" />
        </div>
        <div className="w-24 h-4 bg-[#30363d]/50 rounded mb-3 animate-pulse" />
        <div className="w-32 h-8 bg-[#30363d]/50 rounded mb-2 animate-pulse" />
        <div className="w-40 h-3 bg-[#30363d]/50 rounded animate-pulse" />
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay, ease: 'easeOut' }}
      className={`group bg-[var(--bg-card)] border border-[var(--border-color)] rounded-2xl p-6 relative overflow-hidden transition-all duration-300 ${selectedColor}`}
    >
      {/* Background Gradient */}
      <div className={`absolute top-0 left-0 w-full h-full bg-gradient-to-br ${selectedColor} opacity-10 pointer-events-none`} />

      <div className="relative z-10">
        <div className="flex justify-between items-start mb-4">
          <div className={`p-2.5 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] ${selectedColor.split(' ')[2]}`}>
            <Icon className="w-5 h-5" />
          </div>
          {trend !== undefined && trend !== null && (
            <div className={`flex items-center gap-1 px-2 py-1 rounded-md text-xs font-bold ${
              isUp ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'
            }`}>
              {isUp ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
              {Math.abs(trend)}%
            </div>
          )}
        </div>

        <h3 className="text-sm font-medium text-[var(--text-secondary)] mb-1">{title}</h3>
        
        <div className="text-2xl font-black text-[var(--text-primary)] mb-2 tracking-tight">
          <CountUp end={value || 0} prefix={prefix} suffix={suffix} decimals={title.includes('Rate') ? 1 : 0} />
        </div>

        <div className="text-xs font-medium text-[var(--text-secondary)]">{subtext}</div>
      </div>
    </motion.div>
  );
};

export default function KPICards({ data, loading }) {
  const cards = [
    {
      title: "Total Revenue",
      value: data?.totalRevenue || 0,
      prefix: "PKR ",
      icon: DollarSign,
      color: "green",
      trend: data?.revenueGrowth,
      subtext: "Total earnings",
    },
    {
      title: "Pending Revenue",
      value: data?.pendingRevenue || 0,
      prefix: "PKR ",
      icon: Clock,
      color: "yellow",
      subtext: "Awaiting payments",
    },
    {
      title: "Conversion Rate",
      value: data?.conversionRate || 0,
      suffix: "%",
      icon: Activity,
      color: "blue",
      trend: data?.convTrend,
      subtext: "Orders completed",
    },
    {
      title: "Avg Order Value",
      value: data?.avgOrderValue || 0,
      prefix: "PKR ",
      icon: TrendingUp,
      color: "purple",
      subtext: "Per completed order",
    },
    {
      title: "Total Orders",
      value: data?.totalOrders || 0,
      icon: ShoppingBag,
      color: "teal",
      subtext: `${data?.completedOrders || 0} completed · ${data?.pendingOrders || 0} pending`,
    },
    {
      title: "Total Customers",
      value: data?.totalCustomers || 0,
      icon: Users,
      color: "orange",
      subtext: `${data?.newThisMonth || 0} new this month`,
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6">
      {cards.map((card, idx) => (
        <KPICard key={idx} {...card} loading={loading} delay={idx * 0.05} />
      ))}
    </div>
  );
}
