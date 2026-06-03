import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, Receipt, Trash2, X, Edit, DollarSign } from 'lucide-react';
import { expensesAPI, employeesAPI } from '../../services/api';
import toast from 'react-hot-toast';

const inputCls = "w-full bg-[var(--bg-card)]/5 border border-[var(--border-color)] rounded-xl px-4 py-2.5 text-[var(--text-primary)] placeholder-slate-500 focus:outline-none focus:border-blue-500/60 transition text-sm [color-scheme:dark]";
const selectCls = "w-full bg-[#1a2235] border border-[var(--border-color)] rounded-xl px-4 py-2.5 text-[var(--text-primary)] focus:outline-none focus:border-blue-500/60 transition text-sm";
const labelCls = "block text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider mb-1.5";

const EMPTY = { category: 'other', amount: '', description: '', expenseDate: '', paymentMethod: 'cash', recordedBy: '', status: 'pending' };

const CATEGORIES = ["salary", "rent", "utilities", "maintenance", "marketing", "supplies", "other"];

const ManageExpenses = () => {
  const [expenses, setExpenses] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);

  useEffect(() => { 
    let isMounted = true;
    const initFetch = async () => {
      try {
        const [expRes, empRes] = await Promise.all([
          expensesAPI.getAll().catch(() => ({ data: [] })),
          employeesAPI.getAll().catch(() => ({ data: [] }))
        ]);
        if (isMounted) {
          setExpenses(expRes.data || []);
          setEmployees(empRes.data || []);
        }
      } catch {
        if (isMounted) toast.error('Failed to load data');
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    initFetch();
    return () => { isMounted = false; };
  }, []);

  const fetchExpenses = async () => {
    try {
      const res = await expensesAPI.getAll();
      setExpenses(res.data || []);
    } catch { toast.error('Failed to load expenses'); }
  };

  const fetchEmployees = async () => {
    try {
      const res = await employeesAPI.getAll();
      setEmployees(res.data || []);
    } catch { console.error('Failed to load employees for expense binding'); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await expensesAPI.update(editing._id, form);
        toast.success('Updated successfully!');
      } else {
        await expensesAPI.create(form);
        toast.success('Recorded successfully!');
      }
      fetchExpenses(); 
      closeModal();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this expense record?')) return;
    try {
      await expensesAPI.delete(id);
      toast.success('Deleted!');
      fetchExpenses();
    } catch { toast.error('Failed to delete'); }
  };

  const openEdit = (exp) => {
    setEditing(exp);
    setForm({
      category: exp.category || 'other',
      amount: exp.amount || '',
      description: exp.description || '',
      expenseDate: exp.expenseDate ? exp.expenseDate.slice(0, 10) : '',
      paymentMethod: exp.paymentMethod || 'cash',
      recordedBy: exp.recordedBy?._id || exp.recordedBy || '',
      status: exp.status || 'pending'
    });
    setShowModal(true);
  };

  const closeModal = () => { setShowModal(false); setEditing(null); setForm(EMPTY); };
  const set = (f) => (e) => setForm({ ...form, [f]: e.target.value });

  const filtered = expenses.filter(e => {
    const q = searchTerm.toLowerCase();
    return (e.description || '').toLowerCase().includes(q) || (e.category || '').toLowerCase().includes(q);
  });

  const statusColors = {
    pending: 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20',
    approved: 'bg-green-500/10 text-green-400 border-green-500/20',
    rejected: 'bg-red-500/10 text-red-500 border-red-500/20'
  };

  return (
    <div className="p-6 min-h-screen bg-[var(--bg-primary)]">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-black text-[var(--text-primary)]">Manage Expenses</h1>
            <p className="text-[var(--text-secondary)] text-sm mt-0.5">Track company outflows and operational costs</p>
          </div>
          <button onClick={() => { closeModal(); setShowModal(true); }}
            className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-red-600 to-orange-500 text-[var(--text-primary)] rounded-xl text-sm font-semibold shadow-[0_0_20px_rgba(239,68,68,0.3)] hover:shadow-[0_0_30px_rgba(239,68,68,0.4)] transition">
            <Plus className="w-4 h-4" /> Record Expense
          </button>
        </div>

        <div className="relative mb-6">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-secondary)]" />
          <input type="text" placeholder="Search by description or category..." value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-[#111827] border border-[var(--border-color)] rounded-xl pl-11 pr-4 py-3 text-sm text-[var(--text-primary)] placeholder-slate-500 focus:outline-none focus:border-red-500/50 transition" />
        </div>

        {loading ? (
          <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-red-500" /></div>
        ) : (
          <div className="bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <div className="table-responsive-wrapper">
<table className="w-full">
                <thead>
                  <tr className="border-b border-[var(--border-color)] bg-[var(--bg-card)]/2">
                    <th className="text-left px-5 py-4 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">Date & Category</th>
                    <th className="text-left px-5 py-4 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">Description</th>
                    <th className="text-left px-5 py-4 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">Amount</th>
                    <th className="text-left px-5 py-4 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">Status</th>
                    <th className="text-left px-5 py-4 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/3">
                  {filtered.map((exp) => (
                    <tr key={exp._id} className="hover:bg-[var(--bg-card)]/2 transition">
                      <td className="px-5 py-4">
                        <p className="text-sm font-semibold text-[var(--text-primary)] capitalize">{exp.category}</p>
                        <p className="text-xs text-[var(--text-secondary)]">{exp.expenseDate ? new Date(exp.expenseDate).toLocaleDateString() : '—'}</p>
                      </td>
                      <td className="px-5 py-4">
                        <p className="text-sm text-slate-300 max-w-md truncate">{exp.description}</p>
                        <p className="text-[10px] text-[var(--text-secondary)] mt-1 uppercase">Method: {exp.paymentMethod}</p>
                      </td>
                      <td className="px-5 py-4">
                        <span className="text-sm font-bold text-red-400">PKR {Number(exp.amount).toLocaleString()}</span>
                      </td>
                      <td className="px-5 py-4">
                        <span className={`text-xs px-2.5 py-1 rounded-full font-semibold border capitalize ${statusColors[exp.status] || statusColors.pending}`}>
                          {exp.status}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <button onClick={() => openEdit(exp)} className="p-1.5 rounded-lg bg-blue-600/10 text-blue-400 hover:bg-blue-600/20 transition">
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                          <button onClick={() => handleDelete(exp._id)} className="p-1.5 rounded-lg bg-red-600/10 text-red-400 hover:bg-red-600/20 transition">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
</div>
            </div>
            {filtered.length === 0 && (
              <div className="flex flex-col items-center justify-center py-16 text-slate-600">
                <Receipt className="w-10 h-10 mb-3 text-slate-700" />
                <p className="text-sm">No expenses logged yet.</p>
              </div>
            )}
          </div>
        )}
      </div>

      <AnimatePresence>
        {showModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <motion.div initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95 }}
              className="bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-2xl w-full max-w-lg overflow-hidden">
              <div className="flex justify-between items-center p-6 border-b border-[var(--border-color)]">
                <h2 className="text-lg font-black text-[var(--text-primary)]">{editing ? 'Edit Expense' : 'Record Expense'}</h2>
                <button onClick={closeModal} className="p-1.5 rounded-xl hover:bg-[var(--bg-card)]/5 text-[var(--text-secondary)] transition">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className={labelCls}>Category</label>
                    <select value={form.category} onChange={set('category')} className={selectCls}>
                      {CATEGORIES.map(c => <option key={c} value={c} className="capitalize">{c}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className={labelCls}>Amount (PKR) *</label>
                    <input type="number" value={form.amount} onChange={set('amount')} placeholder="5000" className={inputCls} required />
                  </div>
                  <div className="col-span-2">
                    <label className={labelCls}>Description *</label>
                    <input type="text" value={form.description} onChange={set('description')} placeholder="Paid electricity bill" className={inputCls} required />
                  </div>
                  <div>
                    <label className={labelCls}>Date *</label>
                    <input type="date" value={form.expenseDate} onChange={set('expenseDate')} className={inputCls} required />
                  </div>
                  <div>
                    <label className={labelCls}>Payment Method</label>
                    <select value={form.paymentMethod} onChange={set('paymentMethod')} className={selectCls}>
                      <option value="cash">Cash</option>
                      <option value="bank_transfer">Bank Transfer</option>
                      <option value="cheque">Cheque</option>
                      <option value="card">Card</option>
                    </select>
                  </div>
                  <div>
                    <label className={labelCls}>Recorded By *</label>
                    <select value={form.recordedBy} onChange={set('recordedBy')} className={selectCls} required>
                      <option value="" disabled>Select Employee</option>
                      {employees.map(e => (
                        <option key={e._id} value={e._id}>{e.userId?.name || 'Employee'} - {e.designation}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className={labelCls}>Status</label>
                    <select value={form.status} onChange={set('status')} className={selectCls}>
                      <option value="pending">Pending</option>
                      <option value="approved">Approved</option>
                      <option value="rejected">Rejected</option>
                    </select>
                  </div>
                </div>
                <div className="flex gap-3 pt-4 border-t border-[var(--border-color)]">
                  <button type="button" onClick={closeModal} className="flex-1 py-2.5 bg-[var(--bg-card)]/5 border border-[var(--border-color)] rounded-xl text-slate-300 font-semibold text-sm hover:bg-[var(--bg-card)]/10">Cancel</button>
                  <button type="submit" disabled={saving} className="flex-1 py-2.5 bg-red-600 rounded-xl text-[var(--text-primary)] font-bold text-sm transition disabled:opacity-50">
                    {saving ? 'Saving...' : 'Save Record'}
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

export default ManageExpenses;
