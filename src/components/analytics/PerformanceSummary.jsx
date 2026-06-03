import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Clock, DollarSign, AlertCircle, Car, ShieldCheck, UserPlus, Calendar } from 'lucide-react';

// CountUp Component
const CountUp = ({ end, duration = 1, prefix = '', suffix = '' }) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let startTime = null;
    let animationFrame;
    const startValue = count;

    const step = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / (duration * 1000), 1);
      const ease = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      setCount(startValue + (end - startValue) * ease);

      if (progress < 1) {
        animationFrame = requestAnimationFrame(step);
      } else {
        setCount(end);
      }
    };

    animationFrame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(animationFrame);
  }, [end, duration]);

  const formatNumber = (num) => {
    if (prefix === 'PKR ') return num.toLocaleString('en-PK', { maximumFractionDigits: 0 });
    return num.toLocaleString('en-US', { maximumFractionDigits: 0 });
  };

  return <span>{prefix}{formatNumber(count)}{suffix}</span>;
};

const SummaryCard = ({ title, value, subtext, icon: Icon, color, prefix, suffix, loading, delay }) => {
  const colorStyles = {
    green:  'from-emerald-500/20 border-emerald-500/30 text-emerald-400 group-hover:border-emerald-400 group-hover:shadow-[0_0_25px_rgba(16,185,129,0.25)]',
    yellow: 'from-amber-500/20 border-amber-500/30 text-amber-400 group-hover:border-amber-400 group-hover:shadow-[0_0_25px_rgba(245,158,11,0.25)]',
    blue:   'from-blue-500/20 border-blue-500/30 text-blue-400 group-hover:border-blue-400 group-hover:shadow-[0_0_25px_rgba(59,130,246,0.25)]',
    orange: 'from-orange-500/20 border-orange-500/30 text-orange-400 group-hover:border-orange-400 group-hover:shadow-[0_0_25px_rgba(249,115,22,0.25)]',
    teal:   'from-teal-500/20 border-teal-500/30 text-teal-400 group-hover:border-teal-400 group-hover:shadow-[0_0_25px_rgba(20,184,166,0.25)]',
    purple: 'from-purple-500/20 border-purple-500/30 text-purple-400 group-hover:border-purple-400 group-hover:shadow-[0_0_25px_rgba(168,85,247,0.25)]',
    pink:   'from-pink-500/20 border-pink-500/30 text-pink-400 group-hover:border-pink-400 group-hover:shadow-[0_0_25px_rgba(236,72,153,0.25)]',
    indigo: 'from-indigo-500/20 border-indigo-500/30 text-indigo-400 group-hover:border-indigo-400 group-hover:shadow-[0_0_25px_rgba(99,102,241,0.25)]',
  };

  const style = colorStyles[color];

  if (loading) {
    return (
      <div className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-2xl p-5 relative overflow-hidden h-[120px]">
        <div className="absolute inset-0 -translate-x-full animate-[shimmer_2s_infinite] bg-gradient-to-r from-transparent via-[#30363d]/30 to-transparent" />
        <div className="flex justify-between">
          <div>
            <div className="w-24 h-4 bg-[#30363d]/50 rounded mb-3 animate-pulse" />
            <div className="w-20 h-7 bg-[#30363d]/50 rounded mb-2 animate-pulse" />
            <div className="w-32 h-3 bg-[#30363d]/50 rounded animate-pulse" />
          </div>
          <div className="w-10 h-10 rounded-full bg-[#30363d]/50 animate-pulse" />
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay, ease: 'easeOut' }}
      className={`group bg-[var(--bg-card)] border border-[var(--border-color)] rounded-2xl p-5 relative overflow-hidden transition-all duration-300 hover:-translate-y-1 ${style}`}
    >
      <div className={`absolute -right-4 -top-4 w-24 h-24 bg-gradient-to-br ${style.split(' ')[0]} to-transparent rounded-full blur-2xl opacity-40 group-hover:opacity-60 transition-opacity`} />
      
      <div className="relative z-10 flex justify-between items-start">
        <div>
          <h3 className="text-sm font-semibold text-[var(--text-secondary)] mb-1">{title}</h3>
          <div className="text-2xl font-black text-[var(--text-primary)] mb-1.5 tracking-tight">
            <CountUp end={value || 0} prefix={prefix} suffix={suffix} />
          </div>
          <div className="text-xs font-medium text-[var(--text-secondary)]">{subtext}</div>
        </div>
        <div className={`p-2.5 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] ${style.split(' ')[2]}`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
    </motion.div>
  );
};

export default function PerformanceSummary({ data, loading }) {
  const metrics = [
    // Row 1
    {
      title: "Completed Orders",
      value: data?.completedOrders || 0,
      icon: CheckCircle2,
      color: "green",
      subtext: `${data?.conversionRate || 0}% conversion`,
    },
    {
      title: "Pending Orders",
      value: data?.pendingOrders || 0,
      icon: Clock,
      color: "yellow",
      subtext: "Awaiting action",
    },
    {
      title: "Completed Payments",
      value: data?.completedPayments?.amount || 0,
      prefix: "PKR ",
      icon: DollarSign,
      color: "blue",
      subtext: `${data?.completedPayments?.count || 0} payments processed`,
    },
    {
      title: "Pending Payments",
      value: data?.pendingPayments?.amount || 0,
      prefix: "PKR ",
      icon: AlertCircle,
      color: "orange",
      subtext: `${data?.pendingPayments?.count || 0} payments outstanding`,
    },
    // Row 2
    {
      title: "Total Test Drives",
      value: data?.testDrives || 0,
      icon: Car,
      color: "teal",
      subtext: "Scheduled this period",
    },
    {
      title: "Active Warranties",
      value: data?.activeWarranties || 0, // Fallback if backend doesn't provide
      icon: ShieldCheck,
      color: "purple",
      subtext: "Currently valid",
    },
    {
      title: "Leads This Month",
      value: data?.leadsThisMonth || 0,
      icon: UserPlus,
      color: "pink",
      subtext: "New potential clients",
    },
    {
      title: "Appointments Today",
      value: data?.appointmentsToday || 0,
      icon: Calendar,
      color: "indigo",
      subtext: "Meetings & visits",
    },
  ];

  return (
    <div className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-2xl p-6 hover:border-[#8b949e]/30 transition-colors duration-300">
      <div className="mb-6">
        <h2 className="text-lg font-bold text-[var(--text-primary)] leading-tight">Performance Summary</h2>
        <p className="text-[var(--text-secondary)] text-xs">Operational metrics overview</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((m, idx) => (
          <SummaryCard key={idx} {...m} loading={loading} delay={idx * 0.05} />
        ))}
      </div>
    </div>
  );
}
