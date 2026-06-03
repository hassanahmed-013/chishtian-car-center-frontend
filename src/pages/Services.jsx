import { useState } from 'react';
import { Car, DollarSign, Wrench, FileText, Shield, Clock, Droplets, Calendar, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { appointmentsAPI } from '../services/api';
import toast from 'react-hot-toast';

const Services = () => {
  const { user, isAuthenticated } = useAuth();
  const [showModal, setShowModal] = useState(false);
  const [selectedService, setSelectedService] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    scheduledDate: '',
    scheduledTime: '',
    notes: ''
  });

  const services = [
    {
      icon: <Droplets className="w-12 h-12" />,
      title: 'Car Wash & Detailing',
      type: 'car_wash',
      description: 'Premium exterior wash, interior cleaning, and detailing services.',
      features: ['Exterior Wash', 'Interior Vacuum', 'Wax & Polish', 'Odor Removal']
    },
    {
      icon: <Wrench className="w-12 h-12" />,
      title: 'Maintenance & Repair',
      type: 'service',
      description: 'Professional maintenance and repair services by certified technicians.',
      features: ['Expert Technicians', 'Genuine Parts', 'Quick Service', 'Warranty Support']
    },
    {
      icon: <Car className="w-12 h-12" />,
      title: 'Car Inspection',
      type: 'inspection',
      description: 'Comprehensive 150-point inspection for buying or selling.',
      features: ['Engine Check', 'Body & Frame', 'Electronics', 'Test Drive Included']
    },
    {
      icon: <DollarSign className="w-12 h-12" />,
      title: 'Financing Consultation',
      type: 'consultation',
      description: 'Flexible financing solutions tailored to your budget and needs.',
      features: ['Low Interest Rates', 'Easy Approval', 'Flexible Terms', 'Trade-In Options']
    },
    {
      icon: <FileText className="w-12 h-12" />,
      title: 'Documentation',
      type: 'consultation',
      description: 'Complete assistance with registration, insurance, and legal paperwork.',
      features: ['Registration Help', 'Insurance Guidance', 'Transfer Services', 'Legal Support']
    },
    {
      icon: <Shield className="w-12 h-12" />,
      title: 'Extended Warranty',
      type: 'consultation',
      description: 'Comprehensive warranty packages for peace of mind.',
      features: ['Full Coverage', 'Roadside Assistance', 'Parts & Labor', 'Nationwide Service']
    }
  ];

  const handleBookClick = (service) => {
    setSelectedService(service);
    setShowModal(true);
  };

  const handleClose = () => {
    setShowModal(false);
    setSelectedService(null);
    setForm({ scheduledDate: '', scheduledTime: '', notes: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated()) {
      toast.error('Please log in to book a service');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        appointmentType: selectedService.type,
        scheduledDate: form.scheduledDate,
        scheduledTime: form.scheduledTime,
        notes: `Service Requested: ${selectedService.title}\n\n${form.notes}`,
        customer: user._id,
        guestName: user.name,
        guestEmail: user.email,
        guestPhone: user.phone || 'N/A'
      };

      await appointmentsAPI.create(payload);
      toast.success('Booking requested successfully! We will confirm it shortly.');
      handleClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to request booking');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-primary)]">
      <div className="bg-gradient-to-r from-blue-900 to-blue-700 text-[var(--text-primary)] py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-5xl font-bold mb-4">Our Services</h1>
          <p className="text-xl text-blue-200">Comprehensive Solutions for All Your Automotive Needs</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {services.map((service, index) => (
            <div key={index} className="bg-[var(--bg-card)] rounded-xl shadow-lg p-8 hover:shadow-2xl transition-all duration-300 flex flex-col h-full service-card card">
              <div className="text-blue-600 mb-4">{service.icon}</div>
              <h3 className="text-2xl font-bold text-[var(--text-primary)] mb-3 title">{service.title}</h3>
              <p className="text-[var(--text-secondary)] mb-6 flex-grow">{service.description}</p>
              <ul className="space-y-2 mb-8">
                {service.features.map((feature, idx) => (
                  <li key={idx} className="flex items-center text-[var(--text-secondary)]">
                    <span className="w-2 h-2 bg-blue-600 rounded-full mr-3"></span>
                    {feature}
                  </li>
                ))}
              </ul>
              <button 
                onClick={() => handleBookClick(service)}
                className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-[var(--text-primary)] font-bold rounded-lg transition shadow-md hover:shadow-lg"
              >
                Book Now
              </button>
            </div>
          ))}
        </div>

        <div className="mt-16 bg-gradient-to-r from-blue-900 to-blue-700 text-[var(--text-primary)] rounded-xl p-12 text-center">
          <h2 className="text-3xl font-bold mb-4">Need a Custom Service?</h2>
          <p className="text-xl text-blue-200 mb-8">
            Contact us for personalized solutions tailored to your specific requirements
          </p>
          <a
            href="/contact"
            className="inline-block px-8 py-4 bg-[var(--bg-card)] text-blue-900 rounded-lg hover:bg-gray-100 transition text-lg font-semibold"
          >
            Get in Touch
          </a>
        </div>
      </div>

      {/* Booking Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <motion.div initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95 }}
              className="bg-[var(--bg-card)] rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl">
              
              <div className="bg-gradient-to-r from-blue-700 to-blue-600 p-6 flex justify-between items-center text-[var(--text-primary)]">
                <div>
                  <h2 className="text-xl font-bold">Book Appointment</h2>
                  <p className="text-blue-100 text-sm">{selectedService?.title}</p>
                </div>
                <button onClick={handleClose} className="p-2 bg-[var(--bg-card)]/10 hover:bg-[var(--bg-card)]/20 rounded-xl transition">
                  <X className="w-5 h-5" />
                </button>
              </div>

              {!isAuthenticated() ? (
                <div className="p-8 text-center">
                  <Shield className="w-16 h-16 text-blue-200 mx-auto mb-4" />
                  <h3 className="text-xl font-bold text-[var(--text-primary)] mb-2">Login Required</h3>
                  <p className="text-[var(--text-secondary)] mb-6">Please log in to your account to book a service.</p>
                  <div className="flex gap-4 justify-center">
                    <button onClick={handleClose} className="px-6 py-2.5 text-[var(--text-primary)] font-semibold hover:bg-[var(--bg-primary)] rounded-lg transition">Cancel</button>
                    <a href="/login" className="px-6 py-2.5 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 transition">Go to Login</a>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="p-6 space-y-5">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-[var(--text-secondary)] mb-1.5">Date *</label>
                      <div className="relative">
                        <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input type="date" required value={form.scheduledDate} onChange={e => setForm({...form, scheduledDate: e.target.value})}
                          className="w-full border border-[var(--border-color)] rounded-xl pl-10 pr-4 py-2.5 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition" />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-[var(--text-secondary)] mb-1.5">Time *</label>
                      <div className="relative">
                        <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input type="time" required value={form.scheduledTime} onChange={e => setForm({...form, scheduledTime: e.target.value})}
                          className="w-full border border-gray-300 rounded-xl pl-10 pr-4 py-2.5 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition" />
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-semibold text-[var(--text-secondary)] mb-1.5">Additional Details</label>
                    <textarea rows="3" value={form.notes} onChange={e => setForm({...form, notes: e.target.value})}
                      placeholder="Car model, specific issues, or special requests..."
                      className="w-full border border-[var(--border-color)] rounded-xl px-4 py-3 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition resize-none"></textarea>
                  </div>

                  <div className="bg-blue-50 text-blue-800 p-4 rounded-xl text-sm border border-blue-100 flex gap-3">
                    <Droplets className="w-5 h-5 flex-shrink-0 text-blue-500" />
                    <p>Your booking will be placed in a <b>Pending</b> state. Our team will review and confirm your slot shortly.</p>
                  </div>

                  <div className="flex gap-3 pt-2 border-t border-[var(--border-color)]">
                    <button type="button" onClick={handleClose}
                      className="flex-1 py-3 text-[var(--text-primary)] font-semibold hover:bg-[var(--bg-primary)] rounded-xl transition">
                      Cancel
                    </button>
                    <button type="submit" disabled={saving}
                      className="flex-[2] py-3 bg-blue-600 hover:bg-blue-700 text-[var(--text-primary)] font-bold rounded-xl transition shadow-md disabled:opacity-50 flex items-center justify-center gap-2">
                      {saving ? (
                        <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> Requesting...</>
                      ) : (
                        'Confirm Booking'
                      )}
                    </button>
                  </div>
                </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Services;
