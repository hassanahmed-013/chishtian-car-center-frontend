import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Calendar as CalendarIcon, Clock, AlignLeft } from 'lucide-react';
import { appointmentsAPI } from '../../services/api';
import toast from 'react-hot-toast';

const BookingModal = ({ isOpen, onClose, initialService, onBookingSuccess }) => {
  const [formData, setFormData] = useState({
    appointmentType: initialService || '',
    scheduledDate: '',
    scheduledTime: '',
    notes: '',
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      // Reset date/time/notes but keep the service type pre-filled from "Book Again"
      setFormData({
        appointmentType: initialService || '',
        scheduledDate: '',
        scheduledTime: '',
        notes: '',
      });
    }
  }, [isOpen, initialService]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await appointmentsAPI.create(formData);
      toast.success('Booking created successfully!');
      onBookingSuccess();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create booking');
    } finally {
      setLoading(false);
    }
  };

  // Get tomorrow's date for the min date attribute
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const minDate = tomorrow.toISOString().split('T')[0];

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-2xl shadow-2xl w-full max-w-md overflow-hidden relative"
        >
          <div className="flex justify-between items-center p-5 border-b border-[var(--border-color)] bg-[var(--bg-card)]/50">
            <h3 className="font-bold text-[var(--text-primary)] flex items-center gap-2">
              <CalendarIcon className="w-5 h-5 text-blue-400" /> Book an Appointment
            </h3>
            <button onClick={onClose} className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:text-red-400 hover:bg-red-400/10 transition">
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-5 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1 uppercase tracking-wide">Service Type</label>
              <select 
                required
                value={formData.appointmentType}
                onChange={e => setFormData({...formData, appointmentType: e.target.value})}
                className="w-full bg-[var(--bg-card)] border border-[var(--border-color)] rounded-xl px-4 py-2.5 text-[var(--text-primary)] focus:border-blue-500 focus:outline-none transition appearance-none"
              >
                <option value="">Select a service</option>
                <option value="test_drive">Test Drive</option>
                <option value="inspection">Car Inspection</option>
                <option value="service">General Service</option>
                <option value="car_wash">Car Wash</option>
                <option value="consultation">Consultation</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1 uppercase tracking-wide">Date</label>
                <div className="relative">
                  <CalendarIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-secondary)]" />
                  <input 
                    type="date" required min={minDate}
                    value={formData.scheduledDate}
                    onChange={e => setFormData({...formData, scheduledDate: e.target.value})}
                    className="w-full bg-[var(--bg-card)] border border-[var(--border-color)] rounded-xl pl-10 pr-3 py-2.5 text-[var(--text-primary)] focus:border-blue-500 focus:outline-none transition"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1 uppercase tracking-wide">Time</label>
                <div className="relative">
                  <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-secondary)]" />
                  <input 
                    type="time" required
                    value={formData.scheduledTime}
                    onChange={e => setFormData({...formData, scheduledTime: e.target.value})}
                    className="w-full bg-[var(--bg-card)] border border-[var(--border-color)] rounded-xl pl-10 pr-3 py-2.5 text-[var(--text-primary)] focus:border-blue-500 focus:outline-none transition"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1 uppercase tracking-wide">Notes (Optional)</label>
              <div className="relative">
                <AlignLeft className="absolute left-3 top-3 w-4 h-4 text-[var(--text-secondary)]" />
                <textarea 
                  rows="3"
                  value={formData.notes}
                  onChange={e => setFormData({...formData, notes: e.target.value})}
                  placeholder="Any special requests?"
                  className="w-full bg-[var(--bg-card)] border border-[var(--border-color)] rounded-xl pl-10 pr-3 py-2 text-[var(--text-primary)] focus:border-blue-500 focus:outline-none transition resize-none"
                />
              </div>
            </div>

            <button 
              type="submit" disabled={loading}
              className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold shadow-lg shadow-blue-500/25 transition disabled:opacity-50 mt-2"
            >
              {loading ? 'Submitting...' : 'Confirm Booking'}
            </button>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default BookingModal;
