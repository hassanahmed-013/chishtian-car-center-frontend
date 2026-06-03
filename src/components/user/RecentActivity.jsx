import { motion } from 'framer-motion';
import { Calendar, Package, Heart, Clock, Activity, MessageSquare } from 'lucide-react';

const timeAgo = (dateInput) => {
  const date = new Date(dateInput);
  const seconds = Math.floor((new Date() - date) / 1000);
  let interval = seconds / 31536000;
  if (interval > 1) return Math.floor(interval) + " years ago";
  interval = seconds / 2592000;
  if (interval > 1) return Math.floor(interval) + " months ago";
  interval = seconds / 86400;
  if (interval > 1) return Math.floor(interval) + " days ago";
  interval = seconds / 3600;
  if (interval > 1) return Math.floor(interval) + " hours ago";
  interval = seconds / 60;
  if (interval > 1) return Math.floor(interval) + " minutes ago";
  return Math.floor(seconds) + " seconds ago";
};

const RecentActivity = ({ activities = [] }) => {
  const getIconAndColor = (type) => {
    switch (type) {
      case 'booking': return { icon: Calendar, color: 'text-blue-400', bg: 'bg-blue-500/10' };
      case 'order': return { icon: Package, color: 'text-purple-400', bg: 'bg-purple-500/10' };
      case 'favorite': return { icon: Heart, color: 'text-rose-400', bg: 'bg-rose-500/10' };
      case 'inquiry': return { icon: MessageSquare, color: 'text-amber-400', bg: 'bg-amber-500/10' };
      default: return { icon: Activity, color: 'text-slate-400', bg: 'bg-slate-500/10' };
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }} 
      animate={{ opacity: 1, y: 0 }} 
      transition={{ delay: 0.3 }}
      className="bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-2xl p-6 h-full"
    >
      <h2 className="text-sm font-bold text-slate-300 uppercase tracking-wider mb-6 flex items-center gap-2">
        <Activity className="w-4 h-4 text-emerald-400" /> Recent Activity
      </h2>
      
      {activities.length > 0 ? (
        <div className="space-y-6">
          {activities.map((activity, idx) => {
            const { icon: Icon, color, bg } = getIconAndColor(activity.type);
            return (
              <div key={activity.id || idx} className="relative pl-6">
                {/* Timeline line */}
                {idx !== activities.length - 1 && (
                  <div className="absolute left-2.5 top-6 bottom-[-24px] w-px bg-[var(--border-color)]"></div>
                )}
                
                {/* Timeline dot */}
                <div className={`absolute left-0 top-0.5 w-5 h-5 rounded-full flex items-center justify-center ${bg}`}>
                  <div className={`w-2 h-2 rounded-full ${color.replace('text-', 'bg-')}`}></div>
                </div>
                
                <div className="flex gap-3">
                  <div className={`mt-0.5 w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${bg}`}>
                    <Icon className={`w-4 h-4 ${color}`} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[var(--text-primary)]">{activity.text || activity.title}</p>
                    <p className="text-xs text-[var(--text-secondary)] flex items-center gap-1 mt-1">
                      <Clock className="w-3 h-3" />
                      {timeAgo(activity.date)}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-8">
          <Activity className="w-10 h-10 text-slate-700 mx-auto mb-2" />
          <p className="text-[var(--text-secondary)] text-sm">No recent activity</p>
        </div>
      )}
    </motion.div>
  );
};

export default RecentActivity;
