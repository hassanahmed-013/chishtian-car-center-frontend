import { useState, useEffect } from 'react';
import { appointmentsAPI } from '../../services/api';
import { Calendar, Clock, X, ChevronRight, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';

const MyBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('upcoming');

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const res = await appointmentsAPI.getMyBookings(activeTab);
      if (res.data.success) {
        setBookings(res.data.bookings || []);
      }
    } catch (error) {
      toast.error('Failed to load bookings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, [activeTab]);

  const handleCancel = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;
    try {
      await appointmentsAPI.cancel(id);
      toast.success('Booking cancelled');
      fetchBookings();
    } catch (error) {
      toast.error('Failed to cancel booking');
    }
  };

  const filteredBookings = bookings;

  const getStatusColor = (status) => {
    const s = (status || '').toLowerCase();
    if (s === 'cancelled') return 'bg-red-500/20 text-red-400';
    if (s === 'completed') return 'bg-green-500/20 text-green-400';
    if (s === 'confirmed') return 'bg-emerald-500/20 text-emerald-400';
    return 'bg-blue-500/20 text-blue-400'; // pending / scheduled
  };

  const getStatusText = (status) => {
    const s = (status || '').toLowerCase();
    if (s === 'cancelled') return 'Cancelled';
    if (s === 'completed') return 'Completed';
    if (s === 'confirmed') return 'Confirmed';
    return 'Scheduled';
  };

  const isCancellable = (status) => {
    const s = (status || '').toLowerCase();
    return s === 'scheduled' || s === 'pending' || s === 'confirmed';
  };

  if (loading) {
    return <div className="p-8 text-center text-[var(--text-secondary)]">Loading your bookings...</div>;
  }

  return (
    <div className="p-6 max-w-5xl mx-auto min-h-screen">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">My Bookings</h1>
          <p className="text-[var(--text-secondary)]">Manage your service and test drive appointments</p>
        </div>
        <Link to="/services" className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition flex items-center gap-2">
          <Plus className="w-4 h-4" /> New Booking
        </Link>
      </div>

      <div className="flex gap-4 border-b border-[var(--border-color)] mb-6">
        {['upcoming', 'completed', 'cancelled'].map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`pb-3 px-2 font-medium capitalize transition border-b-2 ${
              activeTab === tab 
                ? 'border-blue-500 text-blue-400' 
                : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {filteredBookings.length === 0 ? (
        <div className="text-center py-16 bg-[var(--bg-card)] rounded-xl border border-[var(--border-color)]">
          <Calendar className="w-16 h-16 text-[var(--text-secondary)] mx-auto mb-4 opacity-50" />
          <h3 className="text-xl font-bold text-[var(--text-primary)] mb-2">No {activeTab} bookings</h3>
          <p className="text-[var(--text-secondary)] mb-6">You don't have any {activeTab} appointments right now.</p>
          <Link to="/services" className="text-blue-400 hover:text-blue-300 font-medium">Browse our services</Link>
        </div>
      ) : (
        <div className="grid gap-4">
          {filteredBookings.map((booking) => (
            <div key={booking._id} className="bg-[var(--bg-card)] border border-[var(--border-color)] p-5 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-blue-500/50 transition">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full bg-blue-500/10 flex items-center justify-center shrink-0">
                  <Calendar className="w-6 h-6 text-blue-400" />
                </div>
                <div>
                  <h3 className="font-bold text-[var(--text-primary)] text-lg mb-1">
                    {booking.serviceName || booking.appointmentType || 'General Service'}
                  </h3>
                  <div className="flex items-center gap-4 text-sm text-[var(--text-secondary)]">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      {new Date(booking.scheduledDate).toLocaleDateString()}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      {booking.scheduledTime || new Date(booking.scheduledDate).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                    </span>
                  </div>
                </div>
              </div>
              
              <div className="flex flex-col sm:items-end gap-3 sm:gap-2">
                <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider w-max ${getStatusColor(booking.status)}`}>
                  {getStatusText(booking.status)}
                </span>
                
                <div className="flex items-center gap-3">
                  {isCancellable(booking.status) && (
                    <button 
                      onClick={() => handleCancel(booking._id)}
                      className="text-red-400 hover:text-red-300 text-sm font-medium flex items-center gap-1"
                    >
                      <X className="w-4 h-4" /> Cancel
                    </button>
                  )}
                  {getStatusText(booking.status) === 'Completed' && (
                    <Link to="/services" className="text-blue-400 hover:text-blue-300 text-sm font-medium flex items-center gap-1">
                      Book Again <ChevronRight className="w-4 h-4" />
                    </Link>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyBookings;
