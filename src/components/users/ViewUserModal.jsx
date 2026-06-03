import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Mail, Phone, MapPin, Calendar, ShoppingCart, DollarSign, MessageSquare, ShieldCheck, ShieldAlert } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';

const API_URL = '/api/users';
const authConfig = () => ({ headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } });

export default function ViewUserModal({ user, isOpen, onClose, onToggleStatus }) {
  const [activity, setActivity] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isOpen && user) {
      setLoading(true);
      axios.get(`${API_URL}/${user._id}/activity`, authConfig())
        .then(res => setActivity(res.data))
        .catch(() => toast.error('Failed to load activity'))
        .finally(() => setLoading(false));
    }
  }, [isOpen, user]);

  if (!isOpen || !user) return null;

  const isActive = user.status !== 'suspended';

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
        <motion.div 
          initial={{ opacity: 0 }} 
          animate={{ opacity: 1 }} 
          exit={{ opacity: 0 }} 
          onClick={onClose}
          className="absolute inset-0 bg-[var(--bg-primary)]/80 backdrop-blur-sm"
        />
        <motion.div 
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
          className="relative w-full max-w-2xl bg-[var(--bg-card)] border border-[var(--border-color)] rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        >
          {/* Header Cover */}
          <div className="h-32 bg-gradient-to-r from-blue-600/40 to-purple-600/40 relative">
            <button 
              onClick={onClose}
              className="absolute top-4 right-4 p-2 bg-[var(--bg-primary)]/50 hover:bg-[var(--bg-primary)] text-[var(--text-primary)] rounded-full transition backdrop-blur-md"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-6 sm:p-8 pt-0 flex-1 overflow-y-auto custom-scrollbar">
            {/* Avatar & Basic Info */}
            <div className="flex flex-col sm:flex-row gap-6 -mt-12 items-start mb-8 relative z-10">
              <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-[#161b22] to-[#30363d] border-4 border-[#161b22] flex items-center justify-center text-3xl font-black text-[var(--text-primary)] shadow-xl shrink-0 overflow-hidden">
                {user.avatar ? (
                  <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                ) : (
                  (user.name || '?').charAt(0).toUpperCase()
                )}
              </div>
              <div className="flex-1 pt-14 sm:pt-12">
                <div className="flex items-center gap-3 mb-1">
                  <h2 className="text-2xl font-bold text-[var(--text-primary)]">{user.name}</h2>
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider border ${isActive ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' : 'bg-red-500/10 text-red-400 border-red-500/30'}`}>
                    {user.status || 'active'}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-4 text-sm text-[var(--text-secondary)]">
                  <span className="capitalize text-blue-400 font-semibold">{user.role}</span>
                  <span className="flex items-center gap-1"><Calendar className="w-4 h-4" /> Joined {new Date(user.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            </div>

            {/* Contact Details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
              <div className="bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-xl p-4 flex items-center gap-3">
                <Mail className="w-5 h-5 text-[var(--text-secondary)]" />
                <div>
                  <p className="text-xs text-[var(--text-secondary)] font-semibold">Email</p>
                  <p className="text-sm text-[var(--text-primary)]">{user.email}</p>
                </div>
              </div>
              <div className="bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-xl p-4 flex items-center gap-3">
                <Phone className="w-5 h-5 text-[var(--text-secondary)]" />
                <div>
                  <p className="text-xs text-[var(--text-secondary)] font-semibold">Phone</p>
                  <p className="text-sm text-[var(--text-primary)]">{user.phone || '—'}</p>
                </div>
              </div>
              <div className="bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-xl p-4 flex items-center gap-3 sm:col-span-2">
                <MapPin className="w-5 h-5 text-[var(--text-secondary)]" />
                <div>
                  <p className="text-xs text-[var(--text-secondary)] font-semibold">Location</p>
                  <p className="text-sm text-[var(--text-primary)]">{user.address || '—'}, {user.city || '—'}</p>
                </div>
              </div>
            </div>

            {/* Activity Summary */}
            <h3 className="text-sm font-bold text-[var(--text-primary)] mb-4 uppercase tracking-wider">Activity Summary</h3>
            {loading ? (
              <div className="grid grid-cols-3 gap-4">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="h-24 bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-xl relative overflow-hidden">
                     <div className="absolute inset-0 -translate-x-full animate-[shimmer_2s_infinite] bg-gradient-to-r from-transparent via-[#30363d]/30 to-transparent" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
                <div className="bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-xl p-5 flex flex-col items-center text-center">
                  <ShoppingCart className="w-6 h-6 text-blue-400 mb-2" />
                  <p className="text-2xl font-black text-[var(--text-primary)]">{activity?.orders || 0}</p>
                  <p className="text-xs text-[var(--text-secondary)] font-semibold">Orders</p>
                </div>
                <div className="bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-xl p-5 flex flex-col items-center text-center">
                  <DollarSign className="w-6 h-6 text-green-400 mb-2" />
                  <p className="text-2xl font-black text-[var(--text-primary)]">{activity?.payments || 0}</p>
                  <p className="text-xs text-[var(--text-secondary)] font-semibold">Payments</p>
                </div>
                <div className="bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-xl p-5 flex flex-col items-center text-center">
                  <MessageSquare className="w-6 h-6 text-purple-400 mb-2" />
                  <p className="text-2xl font-black text-[var(--text-primary)]">{activity?.inquiries || 0}</p>
                  <p className="text-xs text-[var(--text-secondary)] font-semibold">Inquiries</p>
                </div>
              </div>
            )}

            {/* Account Actions */}
            <div className="bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-xl p-5 flex items-center justify-between">
              <div>
                <p className="text-sm font-bold text-[var(--text-primary)] mb-1">Account Status</p>
                <p className="text-xs text-[var(--text-secondary)]">Suspend this user to prevent them from logging in.</p>
              </div>
              <button
                onClick={() => onToggleStatus(user._id, isActive ? 'suspended' : 'active')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-colors border ${
                  isActive 
                    ? 'bg-red-500/10 text-red-400 border-red-500/30 hover:bg-red-500/20 hover:border-red-500/50' 
                    : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/20 hover:border-emerald-500/50'
                }`}
              >
                {isActive ? <><ShieldAlert className="w-4 h-4" /> Suspend Account</> : <><ShieldCheck className="w-4 h-4" /> Activate Account</>}
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
