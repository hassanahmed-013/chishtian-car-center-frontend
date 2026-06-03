import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, Trash2, X, Edit, Banknote, Calendar } from 'lucide-react';
import { salariesAPI, employeesAPI } from '../../services/api';
import toast from 'react-hot-toast';

const inputCls = "w-full bg-[var(--bg-card)]/5 border border-[var(--border-color)] rounded-xl px-4 py-2 text-[var(--text-primary)] placeholder-slate-500 focus:outline-none focus:border-blue-500/60 transition text-sm [color-scheme:dark]";
const selectCls = "w-full bg-[#1a2235] border border-[var(--border-color)] rounded-xl px-4 py-2 text-[var(--text-primary)] focus:outline-none focus:border-blue-500/60 transition text-sm";
const labelCls = "block text-[10px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider mb-1";

const EMPTY = { 
  employee: '', month: new Date().getMonth() + 1, year: new Date().getFullYear(),
  basicSalary: '', bonus: 0, commission: 0, paymentDate: '', paymentStatus: 'pending', paymentMethod: 'bank_transfer',
  allowances: { transport: 0, housing: 0, medical: 0, other: 0 },
  deductions: { tax: 0, insurance: 0, advance: 0, other: 0 }
};

const ManageSalaries = () => {
  const [salaries, setSalaries] = useState([]);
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
        const [salRes, empRes] = await Promise.all([
          salariesAPI.getAll().catch(() => ({ data: [] })),
          employeesAPI.getAll().catch(() => ({ data: [] }))
        ]);
        if (isMounted) {
          setSalaries(salRes.data || []);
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

  const fetchSalaries = async () => {
    try {
      const res = await salariesAPI.getAll();
      setSalaries(res.data || []);
    } catch { toast.error('Failed to load salaries'); }
  };

  const fetchEmployees = async () => {
    try {
      const res = await employeesAPI.getAll();
      setEmployees(res.data || []);
    } catch { console.error('Failed to load employees for salaries'); }
  };

  const handleEmployeeSelect = (empId) => {
    const emp = employees.find(e => e._id === empId);
    if(emp) setForm({ ...form, employee: empId, basicSalary: emp.salary || 0 });
    else setForm({ ...form, employee: empId });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form };
      if (editing) await salariesAPI.update(editing._id, payload);
      else await salariesAPI.create(payload);
      toast.success(editing ? 'Updated successfully!' : 'Created successfully!');
      fetchSalaries(); 
      closeModal();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this payroll record?')) return;
    try {
      await salariesAPI.delete(id);
      toast.success('Deleted!');
      fetchSalaries();
    } catch { toast.error('Failed to delete'); }
  };

  const openEdit = (sal) => {
    setEditing(sal);
    setForm({
      employee: sal.employee?._id || sal.employee || '',
      month: sal.month || 1, year: sal.year || 2026,
      basicSalary: sal.basicSalary || '', bonus: sal.bonus || 0, commission: sal.commission || 0,
      paymentDate: sal.paymentDate ? sal.paymentDate.slice(0, 10) : '',
      paymentStatus: sal.paymentStatus || 'pending', paymentMethod: sal.paymentMethod || 'bank_transfer',
      allowances: sal.allowances || { transport: 0, housing: 0, medical: 0, other: 0 },
      deductions: sal.deductions || { tax: 0, insurance: 0, advance: 0, other: 0 }
    });
    setShowModal(true);
  };

  const closeModal = () => { setShowModal(false); setEditing(null); setForm(EMPTY); };

  const getNetSalary = () => {
    const b = Number(form.basicSalary) || 0;
    const a = Object.values(form.allowances).reduce((acc, curr) => acc + (Number(curr) || 0), 0);
    const d = Object.values(form.deductions).reduce((acc, curr) => acc + (Number(curr) || 0), 0);
    const extra = (Number(form.bonus) || 0) + (Number(form.commission) || 0);
    return b + a + extra - d;
  };

  const filtered = salaries.filter(s => {
    const name = s.employee?.fullName || '';
    return name.toLowerCase().includes(searchTerm.toLowerCase());
  });

  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  return (
    <div className="p-6 min-h-screen bg-[var(--bg-primary)]">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-black text-[var(--text-primary)]">Payroll & Salaries</h1>
            <p className="text-[var(--text-secondary)] text-sm mt-0.5">Manage employee compensations and disbursements</p>
          </div>
          <button onClick={() => { closeModal(); setShowModal(true); }}
            className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-green-600 to-emerald-500 text-[var(--text-primary)] rounded-xl text-sm font-semibold shadow-[0_0_20px_rgba(16,185,129,0.3)] hover:shadow-[0_0_30px_rgba(16,185,129,0.4)] transition">
            <Plus className="w-4 h-4" /> Add Payroll
          </button>
        </div>

        <div className="relative mb-6">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-secondary)]" />
          <input type="text" placeholder="Search by employee name..." value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-[#111827] border border-[var(--border-color)] rounded-xl pl-11 pr-4 py-3 text-sm text-[var(--text-primary)] placeholder-slate-500 focus:outline-none focus:border-green-500/50 transition" />
        </div>

        {loading ? (
          <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-green-500" /></div>
        ) : (
          <div className="bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <div className="table-responsive-wrapper">
<table className="w-full">
                <thead>
                  <tr className="border-b border-[var(--border-color)] bg-[var(--bg-card)]/2">
                    <th className="text-left px-5 py-4 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">Period & Employee</th>
                    <th className="text-left px-5 py-4 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">Base Salary</th>
                    <th className="text-left px-5 py-4 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">Net Amount</th>
                    <th className="text-left px-5 py-4 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">Status</th>
                    <th className="text-left px-5 py-4 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/3">
                  {filtered.map((sal) => (
                    <tr key={sal._id} className="hover:bg-[var(--bg-card)]/2 transition">
                      <td className="px-5 py-4">
                        <p className="text-sm font-semibold text-[var(--text-primary)]">{sal.employee?.fullName || 'Unknown'}</p>
                        <p className="text-xs text-[var(--text-secondary)]">{months[sal.month - 1]} {sal.year}</p>
                      </td>
                      <td className="px-5 py-4">
                        <span className="text-sm text-slate-300">PKR {Number(sal.basicSalary).toLocaleString()}</span>
                      </td>
                      <td className="px-5 py-4">
                        <span className="text-sm font-bold text-green-400">PKR {Number(sal.netSalary).toLocaleString()}</span>
                      </td>
                      <td className="px-5 py-4">
                        <span className={`text-xs px-2.5 py-1 rounded-full font-semibold border capitalize ${
                          sal.paymentStatus === 'paid' ? 'bg-green-500/10 text-green-400 border-green-500/20' :
                          sal.paymentStatus === 'pending' ? 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20' : 'bg-slate-500/10 text-[var(--text-secondary)] border-slate-500/20'
                        }`}>
                          {sal.paymentStatus}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <button onClick={() => openEdit(sal)} className="p-1.5 rounded-lg bg-blue-600/10 text-blue-400 hover:bg-blue-600/20 transition">
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                          <button onClick={() => handleDelete(sal._id)} className="p-1.5 rounded-lg bg-red-600/10 text-red-400 hover:bg-red-600/20 transition">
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
                <Banknote className="w-10 h-10 mb-3 text-slate-700" />
                <p className="text-sm">No payroll records found.</p>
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
              className="bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-2xl w-full max-w-2xl overflow-hidden max-h-[90vh] flex flex-col">
              <div className="flex justify-between items-center p-6 border-b border-[var(--border-color)] shrink-0">
                <h2 className="text-lg font-black text-[var(--text-primary)]">{editing ? 'Edit Payroll' : 'Create Payroll'}</h2>
                <button onClick={closeModal} className="p-1.5 rounded-xl hover:bg-[var(--bg-card)]/5 text-[var(--text-secondary)] transition"><X className="w-5 h-5" /></button>
              </div>
              <div className="overflow-y-auto p-6 flex-1">
                <form id="payroll-form" onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid grid-cols-3 gap-3">
                    <div className="col-span-3 lg:col-span-1">
                      <label className={labelCls}>Employee *</label>
                      <select value={form.employee} onChange={(e) => handleEmployeeSelect(e.target.value)} className={selectCls} required>
                        <option value="" disabled>Select</option>
                        {employees.map(e => (
                          <option key={e._id} value={e._id}>{e.fullName || 'Unknown'} - {e.designation}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className={labelCls}>Month</label>
                      <select value={form.month} onChange={e => setForm({...form, month: e.target.value})} className={selectCls}>
                        {months.map((m, i) => <option key={m} value={i+1}>{m}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className={labelCls}>Year</label>
                      <input type="number" value={form.year} onChange={e => setForm({...form, year: e.target.value})} className={inputCls} required />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-3 p-4 bg-[var(--bg-card)]/2 border border-[var(--border-color)] rounded-xl">
                    <div>
                      <label className={labelCls}>Base Salary (PKR) *</label>
                      <input type="number" value={form.basicSalary} onChange={e => setForm({...form, basicSalary: e.target.value})} className={inputCls} required />
                    </div>
                    <div>
                      <label className={labelCls}>Bonus</label>
                      <input type="number" value={form.bonus} onChange={e => setForm({...form, bonus: e.target.value})} className={inputCls} />
                    </div>
                    <div>
                      <label className={labelCls}>Commission</label>
                      <input type="number" value={form.commission} onChange={e => setForm({...form, commission: e.target.value})} className={inputCls} />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 bg-green-500/5 border border-green-500/10 rounded-xl space-y-3">
                      <h3 className="text-xs font-bold text-green-400 uppercase">Allowances (+)</h3>
                      {Object.keys(form.allowances).map(k => (
                        <div key={k} className="flex items-center justify-between">
                          <label className="text-xs text-[var(--text-secondary)] capitalize">{k}</label>
                          <input type="number" className="w-24 bg-black/20 border border-[var(--border-color)] rounded px-2 py-1 text-[var(--text-primary)] text-xs"
                            value={form.allowances[k]} onChange={e => setForm({...form, allowances: { ...form.allowances, [k]: e.target.value }})} />
                        </div>
                      ))}
                    </div>
                    <div className="p-4 bg-red-500/5 border border-red-500/10 rounded-xl space-y-3">
                      <h3 className="text-xs font-bold text-red-400 uppercase">Deductions (-)</h3>
                      {Object.keys(form.deductions).map(k => (
                        <div key={k} className="flex items-center justify-between">
                          <label className="text-xs text-[var(--text-secondary)] capitalize">{k}</label>
                          <input type="number" className="w-24 bg-black/20 border border-[var(--border-color)] rounded px-2 py-1 text-[var(--text-primary)] text-xs"
                            value={form.deductions[k]} onChange={e => setForm({...form, deductions: { ...form.deductions, [k]: e.target.value }})} />
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className={labelCls}>Status</label>
                      <select value={form.paymentStatus} onChange={e => setForm({...form, paymentStatus: e.target.value})} className={selectCls}>
                        <option value="pending">Pending</option>
                        <option value="paid">Paid</option>
                        <option value="on_hold">On Hold</option>
                      </select>
                    </div>
                    <div>
                      <label className={labelCls}>Method</label>
                      <select value={form.paymentMethod} onChange={e => setForm({...form, paymentMethod: e.target.value})} className={selectCls}>
                        <option value="bank_transfer">Bank Transfer</option>
                        <option value="cash">Cash</option>
                        <option value="cheque">Cheque</option>
                      </select>
                    </div>
                    <div>
                      <label className={labelCls}>Payment Date</label>
                      <input type="date" value={form.paymentDate} onChange={e => setForm({...form, paymentDate: e.target.value})} className={inputCls} />
                    </div>
                  </div>
                </form>
              </div>
              <div className="p-6 border-t border-[var(--border-color)] shrink-0 bg-[var(--bg-primary)] flex justify-between items-center">
                 <div className="px-4 py-2 bg-green-500/10 border border-green-500/20 rounded-xl">
                    <p className="text-[10px] text-green-400 font-bold uppercase mb-0.5">Calculated Net</p>
                    <p className="text-lg text-[var(--text-primary)] font-black">PKR {getNetSalary().toLocaleString()}</p>
                 </div>
                 <div className="flex gap-3">
                  <button type="button" onClick={closeModal} className="px-5 py-2.5 bg-[var(--bg-card)]/5 border border-[var(--border-color)] rounded-xl text-slate-300 font-semibold text-sm hover:bg-[var(--bg-card)]/10">Cancel</button>
                  <button type="submit" form="payroll-form" disabled={saving} className="px-6 py-2.5 bg-green-600 hover:bg-green-500 rounded-xl text-[var(--text-primary)] font-bold text-sm transition disabled:opacity-50">
                    {saving ? 'Saving...' : 'Save Payroll'}
                  </button>
                 </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ManageSalaries;
