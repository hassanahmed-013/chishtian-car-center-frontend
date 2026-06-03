import { motion } from 'framer-motion';
import { ShoppingCart, DollarSign, UserPlus, MessageSquare, Car, Activity } from 'lucide-react';

const getRelativeTime = (dateStr) => {
  const diff = new Date() - new Date(dateStr);
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
};

const getIconForType = (type) => {
  switch (type) {
    case 'order': return <ShoppingCart className="w-4 h-4 text-purple-400" />;
    case 'payment': return <DollarSign className="w-4 h-4 text-cyan-400" />;
    case 'user': return <UserPlus className="w-4 h-4 text-orange-400" />;
    case 'inquiry': return <MessageSquare className="w-4 h-4 text-yellow-400" />;
    case 'car': return <Car className="w-4 h-4 text-blue-400" />;
    default: return <Activity className="w-4 h-4 text-[var(--text-secondary)]" />;
  }
};

const getBgForType = (type) => {
  switch (type) {
    case 'order': return 'bg-purple-500/10 border-purple-500/20';
    case 'payment': return 'bg-cyan-500/10 border-cyan-500/20';
    case 'user': return 'bg-orange-500/10 border-orange-500/20';
    case 'inquiry': return 'bg-yellow-500/10 border-yellow-500/20';
    case 'car': return 'bg-blue-500/10 border-blue-500/20';
    default: return 'bg-slate-500/10 border-slate-500/20';
  }
};

const RecentActivity = ({ activities }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.55 }}
      className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-2xl p-5"
    >
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-sm font-bold text-[var(--text-primary)]">Recent Activity Feed</h2>
        <span className="text-[10px] bg-[var(--bg-primary)] border border-[var(--border-color)] px-2 py-1 rounded text-[var(--text-secondary)]">Live</span>
      </div>

      {activities && activities.length > 0 ? (
        <div className="space-y-4 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-[#30363d] before:via-[#30363d] before:to-transparent">
          {activities.map((activity, i) => (
            <motion.div 
              key={activity.id}
              initial={{ opacity: 0, x: 20 }} 
              animate={{ opacity: 1, x: 0 }} 
              transition={{ delay: 0.6 + i * 0.05 }}
              className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active"
            >
              {/* Icon */}
              <div className={`flex items-center justify-center w-10 h-10 rounded-full border bg-[var(--bg-card)] z-10 ${getBgForType(activity.type)} shadow-[0_0_0_4px_#161b22]`}>
                {getIconForType(activity.type)}
              </div>
              
              {/* Content Card */}
              <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] hover:border-[var(--border-color)] transition-colors shadow-sm ml-4 md:ml-0">
                <div className="flex items-center justify-between mb-1">
                  <h4 className="text-xs font-bold text-[var(--text-primary)]">{activity.title}</h4>
                  <span className="text-[9px] font-semibold text-[var(--text-secondary)] whitespace-nowrap">{getRelativeTime(activity.date)}</span>
                </div>
                <p className="text-[10px] text-[var(--text-secondary)] line-clamp-2">{activity.description}</p>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-10">
          <Activity className="w-8 h-8 text-slate-600 mb-2" />
          <p className="text-xs text-[var(--text-secondary)] font-semibold">No recent activity</p>
        </div>
      )}
    </motion.div>
  );
};

export default RecentActivity;
