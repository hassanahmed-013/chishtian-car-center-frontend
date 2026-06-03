import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, ArrowDownRight, Car, Package, ShoppingCart, Users, DollarSign, TrendingUp } from 'lucide-react';

const useCountUp = (end, duration = 1000) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let startTimestamp = null;
    const step = (timestamp) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      // easeOutQuart
      const ease = 1 - Math.pow(1 - progress, 4);
      setCount(Math.floor(ease * end));
      if (progress < 1) {
        window.requestAnimationFrame(step);
      }
    };
    window.requestAnimationFrame(step);
  }, [end, duration]);

  return count;
};

const formatPKR = (value) => {
  if (value >= 1000000) return `PKR ${(value / 1000000).toFixed(1).replace(/\.0$/, '')}M`;
  if (value >= 1000) return `PKR ${(value / 1000).toFixed(1).replace(/\.0$/, '')}K`;
  return `PKR ${value}`;
};

const StatCard = ({ icon: Icon, label, value, change, isCurrency, subtitle, color, delay }) => {
  const displayValue = useCountUp(value || 0, 1500);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className={`relative group bg-[var(--bg-card)] border border-[var(--border-color)] rounded-2xl p-5 hover:-translate-y-1 transition-all duration-300 overflow-hidden`}
    >
      {/* Animated Gradient Glow Border effect via pseudo element in CSS, simulated here with absolute div */}
      <div className={`absolute inset-0 opacity-0 group-hover:opacity-10 transition-opacity duration-300 ${color}`} />
      
      <div className="flex items-start justify-between mb-4 relative z-10">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color}`}>
          <Icon className="w-5 h-5 text-[var(--text-primary)]" />
        </div>
        {change !== undefined && (
          <span className={`flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-lg ${change >= 0 ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'}`}>
            {change >= 0 ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
            {Math.abs(change)}%
          </span>
        )}
      </div>
      
      <div className="relative z-10">
        <p className="text-3xl font-black text-[var(--text-primary)] mb-1 tracking-tight">
          {isCurrency ? formatPKR(displayValue) : displayValue.toLocaleString()}
        </p>
        <p className="text-sm text-[var(--text-secondary)] font-semibold mb-1">{label}</p>
        <p className="text-[10px] text-[var(--text-secondary)] uppercase tracking-wider font-bold">
          {subtitle}
        </p>
      </div>
    </motion.div>
  );
};

const KPICards = ({ stats }) => {
  if (!stats) return null; // Let AdminDashboard handle skeleton loading

  const cards = [
    { 
      icon: Car, 
      label: 'Total Inventory', 
      value: stats.totalCars, 
      change: stats.growth?.cars, 
      subtitle: `${stats.additions?.cars || 0} added this month`,
      color: 'bg-gradient-to-br from-blue-500 to-blue-600',
      delay: 0 
    },
    { 
      icon: Package, 
      label: 'Available Cars', 
      value: stats.availableCars, 
      change: undefined,
      subtitle: `${(stats.totalCars || 0) - (stats.availableCars || 0)} reserved or sold`,
      color: 'bg-gradient-to-br from-emerald-500 to-emerald-600',
      delay: 0.05 
    },
    { 
      icon: ShoppingCart, 
      label: 'Total Orders', 
      value: stats.totalOrders, 
      change: stats.growth?.orders, 
      subtitle: `${stats.additions?.orders || 0} placed this month`,
      color: 'bg-gradient-to-br from-purple-500 to-purple-600',
      delay: 0.1 
    },
    { 
      icon: Users, 
      label: 'Customers', 
      value: stats.totalCustomers, 
      change: stats.growth?.users, 
      subtitle: `${stats.additions?.users || 0} joined this month`,
      color: 'bg-gradient-to-br from-orange-500 to-orange-600',
      delay: 0.15 
    },
    { 
      icon: DollarSign, 
      label: 'Total Revenue', 
      value: stats.totalRevenue, 
      change: stats.growth?.revenue, 
      isCurrency: true,
      subtitle: `PKR ${(stats.additions?.revenue || 0).toLocaleString()} this month`,
      color: 'bg-gradient-to-br from-cyan-500 to-cyan-600',
      delay: 0.2 
    },
    { 
      icon: TrendingUp, 
      label: 'Cars Sold', 
      value: stats.soldCars, 
      change: undefined, 
      subtitle: 'Orders marked as completed',
      color: 'bg-gradient-to-br from-rose-500 to-rose-600',
      delay: 0.25 
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
      {cards.map((card) => <StatCard key={card.label} {...card} />)}
    </div>
  );
};

export default KPICards;
