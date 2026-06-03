import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, Calendar, Trash2, X, Clock, Edit } from 'lucide-react';
import { appointmentsAPI } from '../../services/api';
import toast from 'react-hot-toast';

const inputCls = "w-full bg-[var(--bg-card)]/5 border border-[var(--border-color)] rounded-xl px-4 py-2.5 text-[var(--text-primary)] placeholder-slate-500 focus:outline-none focus:border-blue-500/60 transition text-sm [color-scheme:dark]";
const selectCls = "w-full bg-[#1a2235] border border-[var(--border-color)] rounded-xl px-4 py-2.5 text-[var(--text-primary)] focus:outline-none focus:border-blue-500/60 transition text-sm";
const labelCls = "block text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider mb-1.5";

const STATUS = {
  pending: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  scheduled: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  confirmed: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
  completed: 'bg-green-500/20 text-green-400 border-green-500/30',
  cancelled: 'bg-red-500/20 text-red-400 border-red-500/30',
};

const EMPTY = {
  guestName: '', guestEmail: '', guestPhone: '',
  scheduledDate: '', scheduledTime: '', appointmentType: 'test_drive', notes: '', status: 'pending'
};

const ManageAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);

  useEffect(() => { 
    let isMounted = true;
    const initFetch = async () => {
      try {
        const res = await appointmentsAPI.getAll();
        if (isMounted) setAppointments(res.data || []);
      } catch {
        if (isMounted) toast.error('Failed to load appointments');
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    initFetch();
    return () => { isMounted = false; };
  }, []);

  const fetchAppointments = async () => {
    try {
      const res = await appointmentsAPI.getAll();
      setAppointments(res.data);
    } catch { toast.error('Failed to load appointments'); }
    finally { setLoading(false); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await appointmentsAPI.update(editing._id, form);
        toast.success('Appointment updated!');
      } else {
        await appointmentsAPI.create(form);
        toast.success('Appointment created!');
      }
      fetchAppointments(); closeModal();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this appointment?')) return;
    try {
      await appointmentsAPI.delete(id);
      toast.success('Deleted!');
      fetchAppointments();
    } catch { toast.error('Failed to delete'); }
  };

  const handleStatusUpdate = async (id, status) => {
    try {
      await appointmentsAPI.update(id, { status });
      setAppointments(prev => prev.map(a => a._id === id ? { ...a, status } : a));
      toast.success('Status updated!');
    } catch { toast.error('Failed to update'); }
  };

  const openEdit = (apt) => {
    setEditing(apt);
    setForm({
      guestName: apt.guestName || '', guestEmail: apt.guestEmail || '',
      guestPhone: apt.guestPhone || '',
      scheduledDate: apt.scheduledDate ? apt.scheduledDate.slice(0, 10) : '',
      scheduledTime: apt.scheduledTime || '', appointmentType: apt.appointmentType || 'test_drive',
      notes: apt.notes || '', status: apt.status || 'pending'
    });
    setShowModal(true);
  };

  const closeModal = () => { setShowModal(false); setEditing(null); setForm(EMPTY); };
  const set = (f) => (e) => setForm({ ...form, [f]: e.target.value });

  const filtered = appointments.filter(a => {
    const q = searchTerm.toLowerCase();
    const nameStr = a.guestName || a.customer?.name || '';
    const emailStr = a.guestEmail || a.customer?.email || '';
    const matchSearch = !q || nameStr.toLowerCase().includes(q) || emailStr.toLowerCase().includes(q);
    const matchStatus = !statusFilter || a.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const counts = {
    total: appointments.length,
    pending: appointments.filter(a => a.status === 'pending').length,
    scheduled: appointments.filter(a => a.status === 'scheduled').length,
    completed: appointments.filter(a => a.status === 'completed').length,
    cancelled: appointments.filter(a => a.status === 'cancelled').length,
  };

  return (
    <div className="p-6 min-h-screen bg-[var(--bg-primary)]">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-black text-[var(--text-primary)]">Appointments</h1>
            <p className="text-[var(--text-secondary)] text-sm mt-0.5">{appointments.length} total appointments</p>
          </div>
          <button onClick={() => { closeModal(); setShowModal(true); }}
            className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-cyan-500 text-[var(--text-primary)] rounded-xl text-sm font-semibold shadow-[0_0_20px_rgba(59,130,246,0.3)] hover:shadow-[0_0_30px_rgba(59,130,246,0.5)] transition">
            <Plus className="w-4 h-4" /> New Appointment
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
          {[
            { label: 'Total', value: counts.total, color: 'text-[var(--text-primary)]' },
            { label: 'Pending', value: counts.pending, color: 'text-yellow-400' },
            { label: 'Scheduled', value: counts.scheduled, color: 'text-blue-400' },
            { label: 'Completed', value: counts.completed, color: 'text-green-400' },
          ].map(s => (
            <div key={s.label} className="bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-2xl p-4">
              <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
              <p className="text-[var(--text-secondary)] text-xs mt-1">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="flex gap-3 mb-5">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-secondary)]" />
            <input type="text" placeholder="Search by name or email..." value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-[var(--bg-card)]/5 border border-[var(--border-color)] rounded-xl pl-11 pr-4 py-2.5 text-[var(--text-primary)] placeholder-slate-500 focus:outline-none focus:border-blue-500/50 transition text-sm" />
          </div>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-[#1a2235] border border-[var(--border-color)] rounded-xl px-4 py-2.5 text-[var(--text-primary)] text-sm focus:outline-none focus:border-blue-500/50">
            <option value="">All Status</option>
            <option value="pending">Pending</option>
            <option value="scheduled">Scheduled</option>
            <option value="confirmed">Confirmed</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>

        {/* Table */}
        {loading ? (
          <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-500" /></div>
        ) : (
          <div className="bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <div className="table-responsive-wrapper">
<table className="w-full">
                <thead>
                  <tr className="border-b border-[var(--border-color)]">
                    {['Customer', 'Contact', 'Date & Time', 'Purpose', 'Status', 'Actions'].map(h => (
                      <th key={h} className="text-left px-5 py-4 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/3">
                  {filtered.map((apt, i) => (
                    <motion.tr key={apt._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}
                      className="hover:bg-[var(--bg-card)]/2 transition">
                      <td className="px-5 py-4">
                        <p className="text-sm font-semibold text-[var(--text-primary)]">{apt.guestName || apt.customer?.name}</p>
                      </td>
                      <td className="px-5 py-4">
                        <p className="text-xs text-slate-300">{apt.guestEmail || apt.customer?.email}</p>
                        <p className="text-xs text-[var(--text-secondary)] mt-0.5">{apt.guestPhone || apt.customer?.phone}</p>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-1.5 text-xs text-slate-300">
                          <Calendar className="w-3.5 h-3.5 text-[var(--text-secondary)]" />
                          {apt.scheduledDate ? new Date(apt.scheduledDate).toLocaleDateString() : '—'}
                        </div>
                        <div className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)] mt-1">
                          <Clock className="w-3.5 h-3.5" />
                          {apt.scheduledTime || '—'}
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <span className="text-xs text-slate-300 capitalize">{apt.appointmentType?.replace('_', ' ')}</span>
                      </td>
                      <td className="px-5 py-4">
                        <select value={apt.status}
                          onChange={(e) => handleStatusUpdate(apt._id, e.target.value)}
                          className={`text-xs px-3 py-1.5 rounded-lg border font-semibold cursor-pointer bg-transparent focus:outline-none ${STATUS[apt.status] || STATUS.scheduled}`}>
                          <option value="pending" className="bg-[#1a2235] text-[var(--text-primary)]">Pending</option>
                          <option value="scheduled" className="bg-[#1a2235] text-[var(--text-primary)]">Scheduled</option>
                          <option value="confirmed" className="bg-[#1a2235] text-[var(--text-primary)]">Confirmed</option>
                          <option value="completed" className="bg-[#1a2235] text-[var(--text-primary)]">Completed</option>
                          <option value="cancelled" className="bg-[#1a2235] text-[var(--text-primary)]">Cancelled</option>
                        </select>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <button onClick={() => openEdit(apt)}
                            className="p-1.5 rounded-lg bg-blue-600/10 text-blue-400 hover:bg-blue-600/20 transition">
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                          <button onClick={() => handleDelete(apt._id)}
                            className="p-1.5 rounded-lg bg-red-600/10 text-red-400 hover:bg-red-600/20 transition">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
</div>
            </div>
            {filtered.length === 0 && (
              <div className="flex flex-col items-center justify-center py-16 text-slate-600">
                <Calendar className="w-10 h-10 mb-3" />
                <p className="text-sm">No appointments found</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <motion.div initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95 }}
              className="bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center p-6 border-b border-[var(--border-color)]">
                <h2 className="text-lg font-black text-[var(--text-primary)]">{editing ? 'Edit Appointment' : 'New Appointment'}</h2>
                <button onClick={closeModal} className="p-2 rounded-xl hover:bg-[var(--bg-card)]/5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="col-span-2">
                    <label className={labelCls}>Customer Name *</label>
                    <input type="text" value={form.guestName} onChange={set('guestName')} placeholder="Muhammad Ali" className={inputCls} required />
                  </div>
                  <div>
                    <label className={labelCls}>Email *</label>
                    <input type="email" value={form.guestEmail} onChange={set('guestEmail')} placeholder="email@example.com" className={inputCls} required />
                  </div>
                  <div>
                    <label className={labelCls}>Phone *</label>
                    <input type="tel" value={form.guestPhone} onChange={set('guestPhone')} placeholder="+92 300 1234567" className={inputCls} required />
                  </div>
                  <div>
                    <label className={labelCls}>Date *</label>
                    <input type="date" value={form.scheduledDate} onChange={set('scheduledDate')} className={inputCls} required />
                  </div>
                  <div>
                    <label className={labelCls}>Time *</label>
                    <input type="time" value={form.scheduledTime} onChange={set('scheduledTime')} className={inputCls} required />
                  </div>
                  <div>
                    <label className={labelCls}>Purpose</label>
                    <select value={form.appointmentType} onChange={set('appointmentType')} className={selectCls}>
                      <option value="test_drive">Test Drive</option>
                      <option value="service">Service</option>
                      <option value="car_wash">Car Wash</option>
                      <option value="consultation">Consultation</option>
                      <option value="inspection">Inspection</option>
                    </select>
                  </div>
                  <div>
                    <label className={labelCls}>Status</label>
                    <select value={form.status} onChange={set('status')} className={selectCls}>
                      <option value="pending">Pending</option>
                      <option value="scheduled">Scheduled</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="completed">Completed</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className={labelCls}>Notes</label>
                  <textarea value={form.notes} onChange={set('notes')} rows={3}
                    placeholder="Additional notes..." className={`${inputCls} resize-none`} />
                </div>
                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={closeModal}
                    className="flex-1 py-3 bg-[var(--bg-card)]/5 border border-[var(--border-color)] rounded-xl text-slate-300 font-semibold text-sm hover:bg-[var(--bg-card)]/10 transition">
                    Cancel
                  </button>
                  <button type="submit" disabled={saving}
                    className="flex-1 py-3 bg-gradient-to-r from-blue-600 to-cyan-500 rounded-xl text-[var(--text-primary)] font-bold text-sm transition disabled:opacity-50">
                    {saving ? 'Saving...' : editing ? 'Update' : 'Create'}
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

export default ManageAppointments;
