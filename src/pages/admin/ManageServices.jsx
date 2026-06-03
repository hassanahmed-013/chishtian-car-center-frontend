import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, Wrench, Edit, Trash2, X } from 'lucide-react';
import { servicesAPI } from '../../services/api';
import toast from 'react-hot-toast';

const inputCls = "w-full bg-[var(--bg-card)]/5 border border-[var(--border-color)] rounded-xl px-4 py-2.5 text-[var(--text-primary)] placeholder-slate-500 focus:outline-none focus:border-blue-500/60 transition text-sm";
const selectCls = "w-full bg-[#1a2235] border border-[var(--border-color)] rounded-xl px-4 py-2.5 text-[var(--text-primary)] focus:outline-none focus:border-blue-500/60 transition text-sm";

const ManageServices = () => {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const [formData, setFormData] = useState({
    name: '', description: '', price: '', duration: '', category: 'maintenance', isActive: true
  });

  useEffect(() => { 
    let isMounted = true;
    const initFetch = async () => {
      try {
        const res = await servicesAPI.getAll();
        if (isMounted) setServices(res.data || []);
      } catch {
        if (isMounted) toast.error('Failed to load services');
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    initFetch();
    return () => { isMounted = false; };
  }, []);

  const fetchServices = async () => {
    try {
      const res = await servicesAPI.getAll();
      setServices(res.data || []);
    } catch { toast.error('Failed to load services'); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingService) {
        await servicesAPI.update(editingService._id, formData);
        toast.success('Service updated!');
      } else {
        await servicesAPI.create(formData);
        toast.success('Service created!');
      }
      fetchServices(); closeModal();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save service');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this service?')) return;
    try {
      await servicesAPI.delete(id);
      toast.success('Service deleted!');
      fetchServices();
    } catch { toast.error('Failed to delete'); }
  };

  const handleEdit = (service) => {
    setEditingService(service);
    setFormData({
      name: service.name || '', description: service.description || '',
      price: service.price || '', duration: service.duration || '',
      category: service.category || 'maintenance', isActive: service.isActive !== false
    });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false); setEditingService(null);
    setFormData({ name: '', description: '', price: '', duration: '', category: 'maintenance', isActive: true });
  };

  const set = (field) => (e) => setFormData({ ...formData, [field]: e.target.value });

  const categoryColors = {
    maintenance: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    repair: 'bg-red-500/20 text-red-400 border-red-500/30',
    inspection: 'bg-green-500/20 text-green-400 border-green-500/30',
    detailing: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
    other: 'bg-slate-500/20 text-[var(--text-secondary)] border-slate-500/30',
  };

  const filtered = services.filter(s =>
    s.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-6 min-h-screen bg-[var(--bg-primary)]">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-black text-[var(--text-primary)]">Manage Services</h1>
            <p className="text-[var(--text-secondary)] text-sm mt-0.5">{services.length} services available</p>
          </div>
          <button onClick={() => { closeModal(); setShowModal(true); }}
            className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-cyan-500 text-[var(--text-primary)] rounded-xl text-sm font-semibold shadow-[0_0_20px_rgba(59,130,246,0.3)] hover:shadow-[0_0_30px_rgba(59,130,246,0.5)] transition">
            <Plus className="w-4 h-4" /> Add Service
          </button>
        </div>

        <div className="relative mb-6">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-secondary)]" />
          <input type="text" placeholder="Search services..." value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-[var(--bg-card)]/5 border border-[var(--border-color)] rounded-xl pl-11 pr-4 py-3 text-[var(--text-primary)] placeholder-slate-500 focus:outline-none focus:border-blue-500/50 transition text-sm" />
        </div>

        {loading ? (
          <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-500" /></div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map(service => (
              <motion.div key={service._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                className="bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-2xl overflow-hidden hover:border-[var(--border-color)] transition">
                <div className="h-32 bg-gradient-to-br from-blue-900/30 to-purple-900/30 flex items-center justify-center">
                  <Wrench className="w-12 h-12 text-blue-400/50" />
                </div>
                <div className="p-5">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-[var(--text-primary)] font-bold">{service.name}</h3>
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${categoryColors[service.category] || categoryColors.other}`}>
                      {service.category}
                    </span>
                  </div>
                  <p className="text-[var(--text-secondary)] text-xs mb-3 line-clamp-2">{service.description}</p>
                  <div className="flex justify-between items-center mb-4">
                    <span className="text-blue-400 font-bold text-lg">PKR {service.price?.toLocaleString()}</span>
                    <span className="text-[var(--text-secondary)] text-xs">{service.duration} mins</span>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => handleEdit(service)}
                      className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-blue-600/20 hover:bg-blue-600/30 border border-blue-500/20 text-blue-400 rounded-xl text-xs font-semibold transition">
                      <Edit className="w-3.5 h-3.5" /> Edit
                    </button>
                    <button onClick={() => handleDelete(service._id)}
                      className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-red-600/20 hover:bg-red-600/30 border border-red-500/20 text-red-400 rounded-xl text-xs font-semibold transition">
                      <Trash2 className="w-3.5 h-3.5" /> Delete
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {!loading && filtered.length === 0 && (
          <div className="text-center py-20">
            <Wrench className="w-16 h-16 text-slate-700 mx-auto mb-3" />
            <p className="text-[var(--text-secondary)]">{services.length === 0 ? 'No services yet. Add your first service!' : 'No services match your search.'}</p>
          </div>
        )}
      </div>

      <AnimatePresence>
        {showModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <motion.div initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95 }}
              className="bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center p-6 border-b border-[var(--border-color)]">
                <h2 className="text-lg font-black text-[var(--text-primary)]">{editingService ? 'Edit Service' : 'Add New Service'}</h2>
                <button onClick={closeModal} className="p-2 rounded-xl hover:bg-[var(--bg-card)]/5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider mb-1.5">Service Name *</label>
                  <input type="text" value={formData.name} onChange={set('name')} placeholder="e.g. Oil Change" className={inputCls} required />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider mb-1.5">Description *</label>
                  <textarea value={formData.description} onChange={set('description')} rows={3}
                    placeholder="Service description..." className={`${inputCls} resize-none`} required />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider mb-1.5">Price (PKR) *</label>
                    <input type="number" value={formData.price} onChange={set('price')} placeholder="5000" className={inputCls} required />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider mb-1.5">Duration (mins) *</label>
                    <input type="number" value={formData.duration} onChange={set('duration')} placeholder="60" className={inputCls} required />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider mb-1.5">Category</label>
                    <select value={formData.category} onChange={set('category')} className={selectCls}>
                      <option value="maintenance">Maintenance</option>
                      <option value="repair">Repair</option>
                      <option value="inspection">Inspection</option>
                      <option value="detailing">Detailing</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider mb-1.5">Status</label>
                    <label className="flex items-center gap-2 bg-[var(--bg-card)]/5 border border-[var(--border-color)] rounded-xl px-4 py-2.5 cursor-pointer hover:bg-[var(--bg-card)]/8 transition">
                      <input type="checkbox" checked={formData.isActive}
                        onChange={(e) => setFormData({...formData, isActive: e.target.checked})}
                        className="w-4 h-4 text-blue-600 rounded" />
                      <span className="text-sm text-[var(--text-primary)]">Active</span>
                    </label>
                  </div>
                </div>

                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={closeModal}
                    className="flex-1 py-3 bg-[var(--bg-card)]/5 border border-[var(--border-color)] rounded-xl text-slate-300 font-semibold text-sm hover:bg-[var(--bg-card)]/10 transition">
                    Cancel
                  </button>
                  <button type="submit" disabled={saving}
                    className="flex-1 py-3 bg-gradient-to-r from-blue-600 to-cyan-500 rounded-xl text-[var(--text-primary)] font-bold text-sm shadow-[0_0_20px_rgba(59,130,246,0.3)] transition disabled:opacity-50">
                    {saving ? 'Saving...' : editingService ? 'Update' : 'Add Service'}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ManageServices;
