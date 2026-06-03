import { useState } from 'react';
import { MapPin, Phone, Mail, Clock, Send, Navigation } from 'lucide-react';
import toast from 'react-hot-toast';
import { inquiriesAPI } from '../services/api';

// Direct embed from Google Maps share link — no API key needed
const MAP_EMBED_SRC = "https://maps.google.com/maps?q=Chishtian+Car+Center,+Chishtian,+Punjab,+Pakistan&output=embed&z=15";

const Contact = () => {
  const [formData, setFormData] = useState({
    name: '', email: '', phone: '', subject: '', message: '', inquiryType: 'general'
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.subject || !formData.message) {
      toast.error('Please fill in all required fields');
      return;
    }
    setLoading(true);
    try {
      await inquiriesAPI.submit(formData);
      toast.success('Message sent! We will get back to you soon.');
      setFormData({ name: '', email: '', phone: '', subject: '', message: '', inquiryType: 'general' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send message');
    } finally {
      setLoading(false);
    }
  };

  const openInMaps = () => {
    window.open(`https://www.google.com/maps/search/Chishtian+Car+Center,+Chishtian,+Punjab,+Pakistan`, '_blank');
  };

  return (
    <div className="min-h-screen bg-[var(--bg-primary)]">
      {/* Hero */}
      <div className="bg-gradient-to-r from-blue-900 to-blue-700 text-[var(--text-primary)] py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-5xl font-bold mb-4">Contact Us</h1>
          <p className="text-xl text-blue-200">We're here to help you find your perfect car</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Info cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
          <div className="bg-[var(--bg-card)] rounded-xl shadow-lg p-8 text-center hover:shadow-xl transition">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <MapPin className="w-8 h-8 text-blue-600" />
            </div>
            <h3 className="text-xl font-bold text-[var(--text-primary)] mb-2">Visit Us</h3>
            <p className="text-[var(--text-secondary)]">Main Road, Chishtian</p>
            <p className="text-[var(--text-secondary)]">Punjab, Pakistan</p>
            <button onClick={openInMaps}
              className="mt-4 flex items-center gap-1.5 text-blue-600 hover:text-blue-700 text-sm font-semibold mx-auto transition">
              <Navigation className="w-4 h-4" /> Get Directions
            </button>
          </div>

          <div className="bg-[var(--bg-card)] rounded-xl shadow-lg p-8 text-center hover:shadow-xl transition">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Phone className="w-8 h-8 text-blue-600" />
            </div>
            <h3 className="text-xl font-bold text-[var(--text-primary)] mb-2">Call Us</h3>
            <a href="tel:+923001234567" className="block text-[var(--text-secondary)] hover:text-blue-600 transition">+92 300 1234567</a>
            <a href="tel:+923017654321" className="block text-[var(--text-secondary)] hover:text-blue-600 transition">+92 301 7654321</a>
          </div>

          <div className="bg-[var(--bg-card)] rounded-xl shadow-lg p-8 text-center hover:shadow-xl transition">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Mail className="w-8 h-8 text-blue-600" />
            </div>
            <h3 className="text-xl font-bold text-[var(--text-primary)] mb-2">Email Us</h3>
            <a href="mailto:info@chishtiancar.com" className="block text-[var(--text-secondary)] hover:text-blue-600 transition">info@chishtiancar.com</a>
            <a href="mailto:sales@chishtiancar.com" className="block text-[var(--text-secondary)] hover:text-blue-600 transition">sales@chishtiancar.com</a>
          </div>
        </div>

        {/* Google Map */}
        <div className="mb-12 rounded-2xl overflow-hidden shadow-xl border border-[var(--border-color)]">
          <div className="bg-[var(--bg-card)] px-6 py-4 flex items-center justify-between border-b border-[var(--border-color)]">
            <div className="flex items-center gap-2">
              <MapPin className="w-5 h-5 text-blue-600" />
              <span className="font-semibold text-[var(--text-primary)]">Chishtian Car Center — Chishtian, Punjab</span>
            </div>
            <button onClick={openInMaps}
              className="flex items-center gap-1.5 text-sm text-blue-600 hover:text-blue-700 font-semibold transition">
              <Navigation className="w-4 h-4" /> Open in Google Maps
            </button>
          </div>
          <iframe
            title="Chishtian Car Center Location"
            width="100%"
            height="420"
            style={{ border: 0, display: 'block' }}
            loading="lazy"
            allowFullScreen
            referrerPolicy="no-referrer-when-downgrade"
            src={MAP_EMBED_SRC}
          />
        </div>

        {/* Form + Hours */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Contact Form */}
          <div className="bg-[var(--bg-card)] rounded-xl shadow-lg p-8">
            <h2 className="text-3xl font-bold text-[var(--text-primary)] mb-6">Send us a Message</h2>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">Name *</label>
                  <input type="text" name="name" value={formData.name} onChange={handleChange}
                    className="w-full px-4 py-3 bg-[var(--bg-card)] text-[var(--text-primary)] border border-[var(--border-color)] rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                    placeholder="Your name" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">Email *</label>
                  <input type="email" name="email" value={formData.email} onChange={handleChange}
                    className="w-full px-4 py-3 bg-[var(--bg-card)] text-[var(--text-primary)] border border-[var(--border-color)] rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                    placeholder="your@email.com" required />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">Phone</label>
                  <input type="tel" name="phone" value={formData.phone} onChange={handleChange}
                    className="w-full px-4 py-3 bg-[var(--bg-card)] text-[var(--text-primary)] border border-[var(--border-color)] rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                    placeholder="+92 300 1234567" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">Inquiry Type</label>
                  <select name="inquiryType" value={formData.inquiryType} onChange={handleChange}
                    className="w-full px-4 py-3 bg-[var(--bg-card)] text-[var(--text-primary)] border border-[var(--border-color)] rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition">
                    <option value="general">General</option>
                    <option value="sales">Sales</option>
                    <option value="service">Service</option>
                    <option value="complaint">Complaint</option>
                    <option value="feedback">Feedback</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">Subject *</label>
                <input type="text" name="subject" value={formData.subject} onChange={handleChange}
                  className="w-full px-4 py-3 bg-[var(--bg-card)] text-[var(--text-primary)] border border-[var(--border-color)] rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                  placeholder="How can we help?" required />
              </div>

              <div>
                <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">Message *</label>
                <textarea name="message" value={formData.message} onChange={handleChange} rows={5}
                  className="w-full px-4 py-3 bg-[var(--bg-card)] text-[var(--text-primary)] border border-[var(--border-color)] rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition resize-none"
                  placeholder="Your message..." required />
              </div>

              <button type="submit" disabled={loading}
                className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-blue-600 text-[var(--text-primary)] rounded-lg hover:bg-blue-700 transition text-lg font-semibold disabled:opacity-50">
                <Send className="w-5 h-5" />
                {loading ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          </div>

          {/* Hours + Showroom */}
          <div className="space-y-6">
            <div className="bg-[var(--bg-card)] rounded-xl shadow-lg p-8">
              <h2 className="text-2xl font-bold text-[var(--text-primary)] mb-6 flex items-center gap-2">
                <Clock className="w-6 h-6 text-blue-600" /> Business Hours
              </h2>
              <div className="space-y-4">
                {[
                  { day: 'Monday – Friday', hours: '9:00 AM – 8:00 PM', open: true },
                  { day: 'Saturday', hours: '10:00 AM – 6:00 PM', open: true },
                  { day: 'Sunday', hours: 'Closed', open: false },
                ].map(({ day, hours, open }) => (
                  <div key={day} className="flex items-center justify-between py-3 border-b border-[var(--border-color)] last:border-0">
                    <span className="font-medium text-[var(--text-primary)]">{day}</span>
                    <span className={`text-sm font-semibold ${open ? 'text-green-600' : 'text-red-500'}`}>{hours}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-gradient-to-br from-blue-900 to-blue-700 text-[var(--text-primary)] rounded-xl p-8">
              <h3 className="text-2xl font-bold mb-3">Visit Our Showroom</h3>
              <p className="text-blue-200 mb-5 leading-relaxed">
                Come see our extensive collection of vehicles in person. Our friendly staff is ready to assist you!
              </p>
              <div className="space-y-3">
                <div className="bg-[var(--bg-card)]/10 rounded-lg p-4">
                  <p className="font-semibold mb-1">🚗 Free Test Drives</p>
                  <p className="text-sm text-blue-200">Experience your dream car before deciding</p>
                </div>
                <div className="bg-[var(--bg-card)]/10 rounded-lg p-4">
                  <p className="font-semibold mb-1">💰 Easy Financing</p>
                  <p className="text-sm text-blue-200">Flexible installment plans available</p>
                </div>
                <div className="bg-[var(--bg-card)]/10 rounded-lg p-4">
                  <p className="font-semibold mb-1">🔧 After-Sale Service</p>
                  <p className="text-sm text-blue-200">Full maintenance and repair support</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;
