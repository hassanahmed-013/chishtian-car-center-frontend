import { motion } from 'framer-motion';
import { Calendar, XCircle, RotateCw, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useState } from 'react';
import BookingModal from './BookingModal';

const BookingCards = ({ bookings, onCancelBooking, onBookingAdded }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [initialService, setInitialService] = useState('');

  const handleBookAgain = (serviceType) => {
    setInitialService(serviceType);
    setIsModalOpen(true);
  };

  const handleNewBooking = () => {
    setInitialService('');
    setIsModalOpen(true);
  };

  return (
    <>
    <motion.div 
      initial={{ opacity: 0, y: 20 }} 
      animate={{ opacity: 1, y: 0 }} 
      transition={{ delay: 0.45 }}
      className="bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-2xl p-6 h-full"
    >
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-sm font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
          <Calendar className="w-4 h-4 text-yellow-400" /> My Bookings
        </h2>
        <button onClick={handleNewBooking} className="text-xs text-blue-400 hover:text-blue-300 transition font-normal bg-blue-500/10 px-3 py-1.5 rounded-lg border border-blue-500/20 flex items-center gap-1">
          <Plus className="w-3.5 h-3.5" /> New Booking
        </button>
      </div>

      {bookings && bookings.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {bookings.map((booking) => {
            const statusColor = 
              booking.status === 'pending' || booking.status === 'scheduled' ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20' :
              booking.status === 'confirmed' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' :
              booking.status === 'completed' ? 'bg-green-500/10 text-green-400 border-green-500/20' :
              booking.status === 'cancelled' ? 'bg-red-500/10 text-red-400 border-red-500/20' :
              'bg-slate-500/10 text-[var(--text-secondary)] border-slate-500/20';

            const canCancel = booking.status === 'pending' || booking.status === 'scheduled';
            const canRebook = booking.status === 'completed' || booking.status === 'cancelled';

            return (
              <div key={booking._id} className="bg-[var(--bg-card)]/5 border border-[var(--border-color)] rounded-xl p-5 hover:border-blue-500/30 transition-colors">
                <div className="flex justify-between items-start mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center border border-blue-500/20">
                      <Calendar className="w-5 h-5 text-blue-400" />
                    </div>
                    <div>
                      <h3 className="text-[var(--text-primary)] font-semibold capitalize">
                        {booking.appointmentType?.replace(/_/g, ' ') || 'Service'}
                      </h3>
                      <p className="text-[var(--text-secondary)] text-xs">
                        Booked: {new Date(booking.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <span className={`text-[10px] px-2.5 py-1 rounded-full font-bold border uppercase tracking-wider ${statusColor}`}>
                    {booking.status}
                  </span>
                </div>
                
                <div className="bg-[var(--bg-primary)] rounded-lg p-3 border border-[var(--border-color)] mb-4">
                  <p className="text-sm text-slate-300 font-medium">
                    {new Date(booking.scheduledDate).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
                  </p>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Time: {booking.scheduledTime}
                  </p>
                  {booking.car && (
                    <p className="text-xs text-blue-400 mt-1">Vehicle: {booking.car.title}</p>
                  )}
                </div>

                <div className="flex gap-2">
                  {canCancel && (
                    <button 
                      onClick={() => onCancelBooking(booking._id)}
                      className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg text-xs font-semibold transition border border-red-500/20"
                    >
                      <XCircle className="w-3.5 h-3.5" /> Cancel Booking
                    </button>
                  )}
                  {canRebook && (
                    <button 
                      onClick={() => handleBookAgain(booking.appointmentType)}
                      className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 rounded-lg text-xs font-semibold transition border border-blue-500/20"
                    >
                      <RotateCw className="w-3.5 h-3.5" /> Book Again
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-12 bg-[var(--bg-card)]/5 rounded-xl border border-[var(--border-color)] border-dashed">
          <Calendar className="w-12 h-12 text-slate-600 mx-auto mb-3 opacity-50" />
          <p className="text-[var(--text-primary)] font-medium mb-1">No bookings yet</p>
          <p className="text-[var(--text-secondary)] text-sm mb-4">Schedule your first service or inspection</p>
          <Link to="/services" className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition shadow-lg shadow-blue-500/25">
            <Calendar className="w-4 h-4" /> Book a Service
          </Link>
        </div>
      )}
    </motion.div>
    <BookingModal 
      isOpen={isModalOpen} 
      onClose={() => setIsModalOpen(false)} 
      initialService={initialService}
      onBookingSuccess={onBookingAdded}
    />
    </>
  );
};

export default BookingCards;
