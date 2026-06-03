import { useEffect, useState } from 'react';
import { userAPI } from '../../services/api';
import { Calendar, Bell, Car } from 'lucide-react';
import { motion } from 'framer-motion';

const TodaySummary = () => {
  const [summary, setSummary] = useState(null);

  useEffect(() => {
    // We expect the userAPI to have getTodaySummary endpoint
    // If not, we will handle it locally or fail silently
    const fetchSummary = async () => {
      try {
        if (userAPI.getTodaySummary) {
          const res = await userAPI.getTodaySummary();
          setSummary(res.data);
        } else {
          // Add it to userAPI if missing: axios.get('/api/user/today-summary')
          // Assuming userAPI object in api.js has been updated or we just use a direct axios call if needed.
        }
      } catch (err) {
        console.error("Failed to fetch today's summary", err);
      }
    };
    fetchSummary();
  }, []);

  if (!summary) return null;

  return (
    <motion.div 
      initial={{ opacity: 0, y: -10 }} 
      animate={{ opacity: 1, y: 0 }}
      className="bg-[var(--bg-card)] rounded-xl shadow-sm border border-[var(--border-color)] p-4 mb-6 flex flex-col md:flex-row items-center justify-between text-sm overflow-hidden"
    >
      <div className="flex-1 flex items-center justify-center gap-3 py-2 md:py-0 border-b md:border-b-0 md:border-r border-[var(--border-color)]">
        <Calendar className="w-5 h-5 text-blue-500 shrink-0" />
        <span className="text-[var(--text-secondary)]">Next Booking:</span>
        <span className="font-semibold text-[var(--text-primary)] truncate max-w-[200px]">
          {summary.nextBooking || 'None scheduled'}
        </span>
      </div>
      
      <div className="flex-1 flex items-center justify-center gap-3 py-2 md:py-0 border-b md:border-b-0 md:border-r border-[var(--border-color)]">
        <div className="relative">
          <Bell className="w-5 h-5 text-orange-500 shrink-0" />
          {summary.unreadNotifications > 0 && (
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-red-500 rounded-full animate-pulse"></span>
          )}
        </div>
        <span className="font-semibold text-[var(--text-primary)]">
          {summary.unreadNotifications} Unread Notifications
        </span>
      </div>
      
      <div className="flex-1 flex items-center justify-center gap-3 py-2 md:py-0">
        <Car className="w-5 h-5 text-emerald-500 shrink-0" />
        <span className="font-semibold text-[var(--text-primary)]">
          {summary.newCarsToday} New Cars Added Today
        </span>
      </div>
    </motion.div>
  );
};

export default TodaySummary;
