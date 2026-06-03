import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, Users, Trash2, X, Edit, FileText } from 'lucide-react';
import { employeesAPI } from '../../services/api';
import toast from 'react-hot-toast';

const inputCls = "w-full bg-[var(--bg-card)]/5 border border-[var(--border-color)] rounded-xl px-4 py-2.5 text-[var(--text-primary)] placeholder-slate-500 focus:outline-none focus:border-blue-500/60 transition text-sm [color-scheme:dark]";
const selectCls = "w-full bg-[#1a2235] border border-[var(--border-color)] rounded-xl px-4 py-2.5 text-[var(--text-primary)] focus:outline-none focus:border-blue-500/60 transition text-sm";
const labelCls = "block text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider mb-1.5";

const EMPTY = { 
  fullName: '', cnic: '', gender: 'Male', phone: '', address: '', 
  department: 'Sales', joiningDate: '', status: 'Active', 
  salary: '', employmentType: 'Permanent', designation: '' 
};

const ManageEmployees = () => {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);

  const [profilePhoto, setProfilePhoto] = useState(null);
  const [contract, setContract] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);

  useEffect(() => { 
    let isMounted = true;
    const initFetch = async () => {
      try {
        const res = await employeesAPI.getAll();
        if (isMounted) setEmployees(res.data || []);
      } catch {
        if (isMounted) toast.error('Failed to load employees');
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    initFetch();
    return () => { isMounted = false; };
  }, []);

  const fetchEmployees = async () => {
    try {
      const res = await employeesAPI.getAll();
      setEmployees(res.data || []);
    } catch { toast.error('Failed to load employees'); }
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setProfilePhoto(file);
      setPhotoPreview(URL.createObjectURL(file));
    }
  };

  const handleContractChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setContract(file);
    }
  };

  const [uploadProgress, setUploadProgress] = useState(0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setUploadProgress(0);
    try {
      const formData = new FormData();
      Object.keys(form).forEach(key => formData.append(key, form[key]));
      if (profilePhoto) formData.append('profilePhoto', profilePhoto);
      if (contract) formData.append('contract', contract);

      const config = {
        onUploadProgress: (progressEvent) => {
          const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          setUploadProgress(percent);
        }
      };

      if (editing) {
        await employeesAPI.update(editing._id, formData, config);
        toast.success('Updated successfully!');
      } else {
        await employeesAPI.create(formData, config);
        toast.success('Created successfully!');
      }
      fetchEmployees(); 
      closeModal();
    } catch (err) {
      let msg = err.response?.data?.message || 'Upload failed, please try again';
      if (err.message === 'Network Error') msg = 'Check your internet connection';
      if (msg.includes('File too large') || msg.includes('limit')) msg = 'Image must be under 10MB';
      toast.error(msg);
    } finally { setSaving(false); setUploadProgress(0); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this employee?')) return;
    try {
      await employeesAPI.delete(id);
      toast.success('Deleted!');
      fetchEmployees();
    } catch { toast.error('Failed to delete'); }
  };

  const openEdit = (emp) => {
    setEditing(emp);
    setForm({
      fullName: emp.fullName || '',
      cnic: emp.cnic || '',
      gender: emp.gender || 'Male',
      phone: emp.phone || '',
      address: emp.address || '',
      department: emp.department || 'Sales',
      joiningDate: emp.joiningDate ? new Date(emp.joiningDate).toISOString().slice(0, 10) : '',
      status: emp.status || 'Active',
      salary: emp.salary || '',
      employmentType: emp.employmentType || 'Permanent',
      designation: emp.designation || ''
    });
    setPhotoPreview(emp.profilePhotoUrl || null);
    setProfilePhoto(null);
    setContract(null);
    setShowModal(true);
  };

  const closeModal = () => { 
    setShowModal(false); 
    setEditing(null); 
    setForm(EMPTY); 
    setProfilePhoto(null);
    setContract(null);
    setPhotoPreview(null);
  };
  
  const set = (f) => (e) => setForm({ ...form, [f]: e.target.value });

  const filtered = employees.filter(e => {
    const q = searchTerm.toLowerCase();
    return (e.fullName || '').toLowerCase().includes(q) || 
           (e.employeeId || '').toLowerCase().includes(q) || 
           (e.designation || '').toLowerCase().includes(q) ||
           (e.department || '').toLowerCase().includes(q);
  });

  return (
    <div className="p-6 min-h-screen bg-[var(--bg-primary)]">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-black text-[var(--text-primary)]">Manage Employees</h1>
            <p className="text-[var(--text-secondary)] text-sm mt-0.5">{employees.length} internal staff records</p>
          </div>
          <button onClick={() => { closeModal(); setShowModal(true); }}
            className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-cyan-500 text-[var(--text-primary)] rounded-xl text-sm font-semibold shadow-[0_0_20px_rgba(59,130,246,0.3)] hover:shadow-[0_0_30px_rgba(59,130,246,0.5)] transition">
            <Plus className="w-4 h-4" /> Add Employee
          </button>
        </div>

        <div className="relative mb-6">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-secondary)]" />
          <input type="text" placeholder="Search by name, ID, or designation..." value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-[#111827] border border-[var(--border-color)] rounded-xl pl-11 pr-4 py-3 text-sm text-[var(--text-primary)] placeholder-slate-500 focus:outline-none focus:border-blue-500/50 transition" />
        </div>

        {loading ? (
          <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-500" /></div>
        ) : (
          <div className="bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <div className="table-responsive-wrapper">
<table className="w-full">
                <thead>
                  <tr className="border-b border-[var(--border-color)] bg-[var(--bg-card)]/2">
                    <th className="text-left px-5 py-4 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">Employee</th>
                    <th className="text-left px-5 py-4 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">Designation</th>
                    <th className="text-left px-5 py-4 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">Base Salary</th>
                    <th className="text-left px-5 py-4 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">Status</th>
                    <th className="text-left px-5 py-4 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/3">
                  {filtered.map((emp) => (
                    <tr key={emp._id} className="hover:bg-[var(--bg-card)]/2 transition">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          {emp.profilePhotoUrl ? (
                            <img src={emp.profilePhotoUrl} alt={emp.fullName} className="w-10 h-10 rounded-full object-cover border border-[var(--border-color)]" />
                          ) : (
                            <div className="w-10 h-10 rounded-full bg-blue-600/20 flex items-center justify-center border border-blue-500/30 text-blue-400 font-bold shrink-0">
                              {emp.fullName ? emp.fullName.charAt(0) : '?'}
                            </div>
                          )}
                          <div>
                            <p className="text-sm font-semibold text-[var(--text-primary)]">{emp.fullName}</p>
                            <p className="text-xs text-[var(--text-secondary)]">{emp.employeeId}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <p className="text-sm text-slate-300">{emp.designation}</p>
                        <p className="text-[10px] text-[var(--text-secondary)] mt-1 uppercase">{emp.department} • {emp.employmentType}</p>
                      </td>
                      <td className="px-5 py-4">
                        <span className="text-sm font-bold text-cyan-400">PKR {Number(emp.salary).toLocaleString()}</span>
                      </td>
                      <td className="px-5 py-4">
                        <span className={`text-xs px-2.5 py-1 rounded-full font-semibold border ${
                          emp.status === 'Active' ? 'bg-green-500/10 text-green-400 border-green-500/20' : 'bg-red-500/10 text-red-400 border-red-500/20'
                        }`}>
                          {emp.status}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          {emp.contractUrl && (
                            <a href={emp.contractUrl} target="_blank" rel="noreferrer" title="View Contract" className="p-1.5 rounded-lg bg-indigo-600/10 text-indigo-400 hover:bg-indigo-600/20 transition">
                              <FileText className="w-3.5 h-3.5" />
                            </a>
                          )}
                          <button onClick={() => openEdit(emp)} className="p-1.5 rounded-lg bg-blue-600/10 text-blue-400 hover:bg-blue-600/20 transition">
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                          <button onClick={() => handleDelete(emp._id)} className="p-1.5 rounded-lg bg-red-600/10 text-red-400 hover:bg-red-600/20 transition">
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
                <Users className="w-10 h-10 mb-3" />
                <p className="text-sm">No employees found.</p>
              </div>
            )}
          </div>
        )}
      </div>

      <AnimatePresence>
        {showModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4 overflow-y-auto pt-20 pb-20">
            <motion.div initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95 }}
              className="bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-2xl w-full max-w-4xl overflow-hidden my-auto">
              <div className="flex justify-between items-center p-6 border-b border-[var(--border-color)]">
                <h2 className="text-lg font-black text-[var(--text-primary)]">{editing ? 'Edit Employee' : 'New Employee'}</h2>
                <button type="button" onClick={closeModal} className="p-1.5 rounded-xl hover:bg-[var(--bg-card)]/5 text-[var(--text-secondary)] transition">
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <form onSubmit={handleSubmit} className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                  {/* Left Column */}
                  <div className="space-y-4">
                    <div>
                      <label className={labelCls}>Profile Photo</label>
                      <div className="flex items-center gap-4">
                        <div className="w-16 h-16 rounded-full bg-[var(--bg-card)]/5 border border-[var(--border-color)] overflow-hidden flex items-center justify-center shrink-0">
                          {photoPreview ? (
                            <img src={photoPreview} alt="Preview" className="w-full h-full object-cover" />
                          ) : (
                            <Users className="w-6 h-6 text-[var(--text-secondary)]" />
                          )}
                        </div>
                        <input type="file" accept="image/*" onChange={handlePhotoChange} 
                          className="text-xs text-[var(--text-secondary)] file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-blue-600/10 file:text-blue-400 hover:file:bg-blue-600/20" />
                      </div>
                    </div>
                    
                    <div>
                      <label className={labelCls}>Full Name *</label>
                      <input type="text" value={form.fullName} onChange={set('fullName')} placeholder="Ali Hassan" className={inputCls} required />
                    </div>

                    <div>
                      <label className={labelCls}>CNIC Number *</label>
                      <input type="text" value={form.cnic} onChange={set('cnic')} placeholder="XXXXX-XXXXXXX-X" pattern="^\d{5}-\d{7}-\d{1}$" title="Format: XXXXX-XXXXXXX-X" className={inputCls} required />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className={labelCls}>Gender</label>
                        <select value={form.gender} onChange={set('gender')} className={selectCls}>
                          <option value="Male">Male</option>
                          <option value="Female">Female</option>
                        </select>
                      </div>
                      <div>
                        <label className={labelCls}>Phone Number *</label>
                        <input type="text" value={form.phone} onChange={set('phone')} placeholder="03001234567" className={inputCls} required />
                      </div>
                    </div>

                    <div>
                      <label className={labelCls}>Home Address</label>
                      <textarea value={form.address} onChange={set('address')} rows="3" placeholder="123 Street Name, City" className={inputCls}></textarea>
                    </div>
                  </div>

                  {/* Right Column */}
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className={labelCls}>Department *</label>
                        <select value={form.department} onChange={set('department')} className={selectCls} required>
                          <option value="Workshop">Workshop</option>
                          <option value="Sales">Sales</option>
                          <option value="Reception">Reception</option>
                          <option value="Accounts">Accounts</option>
                          <option value="Management">Management</option>
                        </select>
                      </div>
                      <div>
                        <label className={labelCls}>Designation / Role *</label>
                        <input type="text" value={form.designation} onChange={set('designation')} placeholder="Sales Manager" className={inputCls} required />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className={labelCls}>Employment Type</label>
                        <select value={form.employmentType} onChange={set('employmentType')} className={selectCls}>
                          <option value="Permanent">Permanent</option>
                          <option value="Contract">Contract</option>
                          <option value="Probation">Probation</option>
                        </select>
                      </div>
                      <div>
                        <label className={labelCls}>Status</label>
                        <select value={form.status} onChange={set('status')} className={selectCls}>
                          <option value="Active">Active</option>
                          <option value="Inactive">Inactive</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className={labelCls}>Base Salary (PKR) *</label>
                        <input type="number" value={form.salary} onChange={set('salary')} placeholder="150000" min="0" className={inputCls} required />
                      </div>
                      <div>
                        <label className={labelCls}>Joining Date *</label>
                        <input type="date" value={form.joiningDate} onChange={set('joiningDate')} className={inputCls} required />
                      </div>
                    </div>

                    <div>
                      <label className={labelCls}>Employment Contract (PDF)</label>
                      <div className="flex items-center gap-3 bg-[var(--bg-card)]/5 border border-[var(--border-color)] rounded-xl px-4 py-2.5 mt-1">
                        <input type="file" accept="application/pdf" onChange={handleContractChange} className="hidden" id="contract-upload" />
                        <label htmlFor="contract-upload" className="cursor-pointer bg-blue-600/20 text-blue-400 px-3 py-1.5 rounded-lg text-xs font-semibold hover:bg-blue-600/30 transition shrink-0">
                          Choose PDF
                        </label>
                        <span className="text-xs text-[var(--text-secondary)] truncate">
                          {contract ? contract.name : (editing && editing.contractUrl ? 'Contract Uploaded' : 'No file chosen')}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex gap-4 pt-6 border-t border-[var(--border-color)]">
                  <button type="button" onClick={closeModal} className="w-32 py-3 bg-[var(--bg-card)]/5 border border-[var(--border-color)] rounded-xl text-slate-300 font-semibold text-sm hover:bg-[var(--bg-card)]/10 transition">
                    Cancel
                  </button>
                  <button type="submit" disabled={saving} className="flex-1 relative overflow-hidden bg-gradient-to-r from-blue-600 to-cyan-500 rounded-xl text-[var(--text-primary)] font-bold text-sm shadow-[0_0_20px_rgba(59,130,246,0.3)] hover:shadow-[0_0_30px_rgba(59,130,246,0.5)] transition disabled:opacity-50">
                    {saving && uploadProgress > 0 && (
                      <div className="absolute top-0 left-0 h-full bg-white/20 transition-all duration-300" style={{ width: `${uploadProgress}%` }} />
                    )}
                    <span className="relative z-10 flex items-center justify-center py-3">{saving ? `Saving... ${uploadProgress > 0 && uploadProgress < 100 ? uploadProgress + '%' : ''}` : editing ? 'Update Employee' : 'Add Employee'}</span>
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

export default ManageEmployees;
