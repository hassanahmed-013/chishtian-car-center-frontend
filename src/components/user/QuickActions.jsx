import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Car, Wrench, ShoppingCart, Heart, Phone, Sparkles } from 'lucide-react';

const QuickActions = () => {
  const actions = [
    { to: '/cars', icon: Car, label: 'Browse Cars', color: 'text-blue-400', bg: 'bg-blue-500/10', hoverBorder: 'hover:border-blue-500/50', shadow: 'hover:shadow-[0_0_15px_rgba(59,130,246,0.3)]' },
    { to: '/services', icon: Wrench, label: 'Book Service', color: 'text-orange-400', bg: 'bg-orange-500/10', hoverBorder: 'hover:border-orange-500/50', shadow: 'hover:shadow-[0_0_15px_rgba(249,115,22,0.3)]' },
    { to: '/cart', icon: ShoppingCart, label: 'View Cart', color: 'text-purple-400', bg: 'bg-purple-500/10', hoverBorder: 'hover:border-purple-500/50', shadow: 'hover:shadow-[0_0_15px_rgba(168,85,247,0.3)]' },
    { to: '/favorites', icon: Heart, label: 'My Favorites', color: 'text-pink-400', bg: 'bg-pink-500/10', hoverBorder: 'hover:border-pink-500/50', shadow: 'hover:shadow-[0_0_15px_rgba(236,72,153,0.3)]' },
    { to: '/contact', icon: Phone, label: 'Contact Us', color: 'text-green-400', bg: 'bg-green-500/10', hoverBorder: 'hover:border-green-500/50', shadow: 'hover:shadow-[0_0_15px_rgba(34,197,94,0.3)]' },
    { to: '/smartmatch', icon: Sparkles, label: 'SmartMatch™', color: 'text-cyan-400', bg: 'bg-gradient-to-br from-cyan-500/20 to-blue-500/20', hoverBorder: 'hover:border-cyan-500/50', shadow: 'hover:shadow-[0_0_15px_rgba(6,182,212,0.4)]' },
  ];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }} 
      animate={{ opacity: 1, y: 0 }} 
      transition={{ delay: 0.4 }}
      className="bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-2xl p-6 h-full"
    >
      <h2 className="text-sm font-bold text-slate-300 uppercase tracking-wider mb-6 flex items-center gap-2">
        <Sparkles className="w-4 h-4 text-cyan-400" /> Quick Actions
      </h2>
      
      <div className="grid grid-cols-2 gap-4">
        {actions.map(({ to, icon: Icon, label, color, bg, hoverBorder, shadow }, idx) => (
          <Link key={idx} to={to}
            className={`flex flex-col items-center justify-center gap-3 p-4 bg-[var(--bg-card)]/5 ${hoverBorder} border border-[var(--border-color)] rounded-xl transition-all duration-300 hover:-translate-y-1 ${shadow} group`}
          >
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${bg} group-hover:scale-110 transition-transform duration-300`}>
              <Icon className={`w-6 h-6 ${color}`} />
            </div>
            <span className="text-[var(--text-primary)] text-xs sm:text-sm font-semibold text-center">{label}</span>
          </Link>
        ))}
      </div>
    </motion.div>
  );
};

export default QuickActions;
