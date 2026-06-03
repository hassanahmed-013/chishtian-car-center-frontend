import { motion } from 'framer-motion';
import { ShoppingCart, DollarSign, Calendar, MessageSquare } from 'lucide-react';

const TodaySummary = ({ summary }) => {
  if (!summary) return null;

  const items = [
    { label: "Today's Orders", value: summary.todayOrders, icon: ShoppingCart, color: 'text-purple-400', bg: 'bg-purple-500/10' },
    { label: "Today's Revenue", value: `PKR ${(summary.todayRevenue / 1000).toFixed(0)}K`, icon: DollarSign, color: 'text-cyan-400', bg: 'bg-cyan-500/10' },
    { label: "Appointments", value: summary.todayAppointments, icon: Calendar, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
    { label: "Pending Inquiries", value: summary.pendingInquiries, icon: MessageSquare, color: 'text-yellow-400', bg: 'bg-yellow-500/10' }
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.2 }}
      className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-xl p-3 flex flex-wrap items-center justify-between gap-4"
    >
      {items.map((item, i) => {
        const Icon = item.icon;
        return (
          <div key={item.label} className={`flex-1 flex items-center gap-3 p-2 rounded-lg ${i !== items.length - 1 ? 'border-r border-[var(--border-color)] pr-6' : ''}`}>
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${item.bg}`}>
              <Icon className={`w-4 h-4 ${item.color}`} />
            </div>
            <div>
              <p className="text-[10px] text-[var(--text-secondary)] font-bold uppercase tracking-wider">{item.label}</p>
              <p className="text-sm font-black text-[var(--text-primary)]">{item.value}</p>
            </div>
          </div>
        );
      })}
    </motion.div>
  );
};

export default TodaySummary;
