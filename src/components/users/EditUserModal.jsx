import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Save } from 'lucide-react';
import toast from 'react-hot-toast';
import axios from 'axios';

const API_URL = '/api/users';
const authConfig = () => ({ headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } });

export default function EditUserModal({ user, isOpen, onClose, onUpdate }) {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    city: '',
    role: 'customer',
    status: 'active'
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user && isOpen) {
      setFormData({
        name: user.name || '',
        phone: user.phone || '',
        city: user.city || '',
        role: user.role || 'customer',
        status: user.status || 'active'
      });
    }
  }, [user, isOpen]);

  if (!isOpen || !user) return null;

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      // In a real scenario, you'd have a general PUT /api/users/:id endpoint for all fields.
      // Since the prompt requested specific PUT endpoints for role and status, we might need multiple calls 
      // or we can assume the user wants us to implement standard update logic. Let's do roles & status manually via requested routes, 
      // but ideally we'd just update everything. We'll execute the requested specific routes.
      
      if (formData.role !== user.role) {
        await axios.put(`${API_URL}/${user._id}/role`, { role: formData.role }, authConfig());
      }
      
      if (formData.status !== user.status) {
        await axios.put(`${API_URL}/${user._id}/status`, { status: formData.status }, authConfig());
      }
      
      toast.success('User updated successfully');
      onUpdate(); // Trigger refresh
      onClose();
    } catch {
      toast.error('Failed to update user');
    } finally {
      setSaving(false);
    }
  };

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
          className="relative w-full max-w-md bg-[var(--bg-card)] border border-[var(--border-color)] rounded-2xl shadow-2xl overflow-hidden flex flex-col"
        >
          <div className="p-6 border-b border-[var(--border-color)] flex items-center justify-between">
            <h2 className="text-xl font-bold text-[var(--text-primary)]">Edit User</h2>
            <button 
              onClick={onClose}
              className="p-1.5 bg-[var(--bg-primary)] hover:bg-[#30363d]/50 text-[var(--text-secondary)] hover:text-[var(--text-primary)] rounded-lg transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider mb-2">Full Name (Read Only)</label>
              <input 
                type="text" 
                name="name" 
                value={formData.name} 
                readOnly
                className="w-full bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-xl px-4 py-2.5 text-[var(--text-secondary)] opacity-70 focus:outline-none text-sm"
              />
              <p className="text-xs text-[var(--text-secondary)] mt-1">Basic fields are read-only here. Customers update their own profiles.</p>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider mb-2">Role</label>
                <select 
                  name="role" 
                  value={formData.role} 
                  onChange={handleChange}
                  className="w-full bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-xl px-4 py-2.5 text-[var(--text-primary)] focus:outline-none focus:border-blue-500/50 transition text-sm cursor-pointer"
                >
                  <option value="customer">Customer</option>
                  <option value="admin">Admin</option>
                  <option value="sales">Sales</option>
                  <option value="hr">HR</option>
                </select>
              </div>
              
              <div>
                <label className="block text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider mb-2">Status</label>
                <select 
                  name="status" 
                  value={formData.status} 
                  onChange={handleChange}
                  className="w-full bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-xl px-4 py-2.5 text-[var(--text-primary)] focus:outline-none focus:border-blue-500/50 transition text-sm cursor-pointer"
                >
                  <option value="active">Active</option>
                  <option value="suspended">Suspended</option>
                </select>
              </div>
            </div>

            <div className="pt-6 border-t border-[var(--border-color)] flex justify-end gap-3">
              <button 
                type="button" 
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-sm font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[#30363d]/50 transition"
              >
                Cancel
              </button>
              <button 
                type="submit" 
                disabled={saving}
                className="flex items-center gap-2 px-6 py-2 bg-blue-600 hover:bg-blue-500 text-[var(--text-primary)] rounded-xl text-sm font-semibold transition shadow-[0_0_15px_rgba(37,99,235,0.4)] disabled:opacity-50"
              >
                {saving ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <Save className="w-4 h-4" /> 
                )}
                Save Changes
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
