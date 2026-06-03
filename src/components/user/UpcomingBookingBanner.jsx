import { motion } from 'framer-motion';
import { Calendar as CalendarIcon, Clock, XCircle, FileText } from 'lucide-react';
import { appointmentsAPI } from '../../services/api';
import toast from 'react-hot-toast';

const UpcomingBookingBanner = ({ bookings, setBookings }) => {
  // Find the next upcoming booking (scheduled/pending in the future)
  const now = new Date();
  const upcomingBookings = bookings
    .filter(b => (b.status === 'scheduled' || b.status === 'pending') && new Date(b.scheduledDate) >= now)
    .sort((a, b) => new Date(a.scheduledDate) - new Date(b.scheduledDate));

  if (upcomingBookings.length === 0) return null;

  const nextBooking = upcomingBookings[0];

  const handleCancel = async () => {
    if (!window.confirm('Cancel this upcoming booking?')) return;
    try {
      await appointmentsAPI.cancel(nextBooking._id);
      setBookings(prev => prev.map(b => b._id === nextBooking._id ? { ...b, status: 'cancelled' } : b));
      toast.success('Booking cancelled');
    } catch (err) {
      toast.error('Failed to cancel booking');
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: -10 }} 
      animate={{ opacity: 1, y: 0 }}
      className="mb-8 border-l-4 border-emerald-500 bg-emerald-500/10 rounded-r-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-[0_0_15px_rgba(16,185,129,0.15)]"
    >
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-emerald-500/20 flex items-center justify-center shrink-0">
          <CalendarIcon className="w-5 h-5 text-emerald-400" />
        </div>
        <div>
          <h3 className="font-bold text-emerald-400 text-sm">Your next booking</h3>
          <p className="text-[var(--text-primary)] font-medium">
            {nextBooking.appointmentType?.replace(/_/g, ' ') || 'Service'} — {' '}
            {new Date(nextBooking.scheduledDate).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })} at {nextBooking.scheduledTime}
          </p>
        </div>
      </div>
      
      <div className="flex items-center gap-3 shrink-0 w-full sm:w-auto">
        <button 
          onClick={handleCancel}
          className="flex-1 sm:flex-none px-4 py-2 rounded-lg bg-[var(--bg-primary)] border border-red-500/30 text-red-400 text-sm font-semibold hover:bg-red-500/10 transition"
        >
          Cancel
        </button>
        <button 
          className="flex-1 sm:flex-none px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold transition shadow-lg shadow-emerald-500/20"
        >
          View Details
        </button>
      </div>
    </motion.div>
  );
};

export default UpcomingBookingBanner;
