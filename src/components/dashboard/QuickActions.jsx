import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Car, ShoppingCart, Users, Calendar, FileText, DollarSign } from 'lucide-react';

const QuickActions = () => {
  const actions = [
    { label: 'Add Car', icon: Car, path: '/admin/cars', color: 'text-blue-400', bg: 'bg-blue-600/10 hover:bg-blue-600/20', border: 'border-blue-500/20' },
    { label: 'Orders', icon: ShoppingCart, path: '/admin/orders', color: 'text-purple-400', bg: 'bg-purple-600/10 hover:bg-purple-600/20', border: 'border-purple-500/20' },
    { label: 'Add Employee', icon: Users, path: '/admin/employees', color: 'text-orange-400', bg: 'bg-orange-600/10 hover:bg-orange-600/20', border: 'border-orange-500/20' },
    { label: 'New Appointment', icon: Calendar, path: '/admin/appointments', color: 'text-emerald-400', bg: 'bg-emerald-600/10 hover:bg-emerald-600/20', border: 'border-emerald-500/20' },
    { label: 'View Reports', icon: FileText, path: '/admin/reports', color: 'text-cyan-400', bg: 'bg-cyan-600/10 hover:bg-cyan-600/20', border: 'border-cyan-500/20' },
    { label: 'Add Expense', icon: DollarSign, path: '/admin/expenses', color: 'text-rose-400', bg: 'bg-rose-600/10 hover:bg-rose-600/20', border: 'border-rose-500/20' }
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.4 }}
      className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-2xl p-5"
    >
      <h3 className="text-sm font-bold text-[var(--text-secondary)] uppercase tracking-wider mb-4">Quick Actions</h3>
      <div className="grid grid-cols-2 gap-3">
        {actions.map((action) => {
          const Icon = action.icon;
          return (
            <Link
              key={action.label}
              to={action.path}
              className={`flex flex-col items-center justify-center gap-2 p-3 rounded-xl border transition-all duration-300 group ${action.bg} ${action.border}`}
            >
              <Icon className={`w-5 h-5 ${action.color} group-hover:scale-110 transition-transform`} />
              <span className={`text-[10px] font-bold ${action.color} text-center`}>{action.label}</span>
            </Link>
          );
        })}
      </div>
    </motion.div>
  );
};

export default QuickActions;
