import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Search, UserPlus, Trash2, X, Edit, Phone, Mail, Car as CarIcon, Calendar, TrendingUp, Users, CheckCircle, Clock } from "lucide-react";
import { leadsAPI, carsAPI } from "../../services/api";
import toast from "react-hot-toast";
import QuickContact from "../../components/QuickContact";

const iCls = "w-full bg-[var(--bg-card)]/5 border border-[var(--border-color)] rounded-xl px-4 py-2.5 text-[var(--text-primary)] placeholder-slate-500 focus:outline-none focus:border-indigo-500/60 transition text-sm [color-scheme:dark]";
const sCls = "w-full bg-[#1a2235] border border-[var(--border-color)] rounded-xl px-4 py-2.5 text-[var(--text-primary)] focus:outline-none focus:border-indigo-500/60 transition text-sm";
const lCls = "block text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider mb-1.5";

const STAGES = [
  { key: "new",                  label: "New",                  icon: UserPlus,    bg: "bg-blue-500/15",   text: "text-blue-400",   border: "border-blue-500/30"   },
  { key: "contacted",            label: "Contacted",            icon: Phone,       bg: "bg-yellow-500/15", text: "text-yellow-400", border: "border-yellow-500/30" },
  { key: "test_drive_scheduled", label: "Test Drive Scheduled", icon: CarIcon,     bg: "bg-purple-500/15", text: "text-purple-400", border: "border-purple-500/30" },
  { key: "sold",                 label: "Sold",                 icon: CheckCircle, bg: "bg-green-500/15",  text: "text-green-400",  border: "border-green-500/30"  },
  { key: "lost",                 label: "Lost",                 icon: X,           bg: "bg-red-500/15",    text: "text-red-400",    border: "border-red-500/30"    },
];
const STAGE_MAP = Object.fromEntries(STAGES.map(s => [s.key, s]));
const SOURCES = ["website","walk_in","referral","social_media","advertisement","other"];
const EMPTY = { name:"", email:"", phone:"", source:"walk_in", interestedIn:"", carModel:"", budget:{min:"",max:""}, status:"new", notes:"", followUpDate:"" };

const StageBadge = ({ status }) => {
  const s = STAGE_MAP[status] || STAGE_MAP.new;
  const Icon = s.icon;
  return <span className={"inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full border " + s.bg + " " + s.text + " " + s.border}><Icon className="w-3 h-3" />{s.label}</span>;
};

const KanbanCard = ({ lead, onEdit, onDelete, onStatusChange }) => (
  <motion.div layout initial={{ opacity:0, y:8 }} animate={{ opacity:1, y:0 }}
    className="bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-xl p-3.5 hover:border-[var(--border-color)] transition group">
    <div className="flex items-start justify-between gap-2 mb-2">
      <div className="flex-1 min-w-0">
        <p className="text-sm font-bold text-[var(--text-primary)] truncate">{lead.name}</p>
        <p className="text-[10px] text-[var(--text-secondary)] capitalize">{(lead.source||"").replace("_"," ")}</p>
      </div>
      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition shrink-0">
        <button onClick={() => onEdit(lead)} className="p-1 rounded-lg bg-blue-600/10 text-blue-400 hover:bg-blue-600/20 transition"><Edit className="w-3 h-3" /></button>
        <button onClick={() => onDelete(lead._id)} className="p-1 rounded-lg bg-red-600/10 text-red-400 hover:bg-red-600/20 transition"><Trash2 className="w-3 h-3" /></button>
      </div>
    </div>
    {(lead.interestedIn || lead.carModel) && (
      <div className="flex items-center gap-1.5 mb-1.5">
        <CarIcon className="w-3 h-3 text-indigo-400 shrink-0" />
        <p className="text-xs text-indigo-300 truncate">{lead.interestedIn?.title || (lead.interestedIn?.brand ? lead.interestedIn.brand+" "+lead.interestedIn.model : "") || lead.carModel}</p>
      </div>
    )}
    <div className="flex items-center gap-1.5 mb-1"><Phone className="w-3 h-3 text-[var(--text-secondary)] shrink-0" /><p className="text-xs text-[var(--text-secondary)]">{lead.phone}</p></div>
    {lead.email && <div className="flex items-center gap-1.5 mb-1"><Mail className="w-3 h-3 text-[var(--text-secondary)] shrink-0" /><p className="text-xs text-[var(--text-secondary)] truncate">{lead.email}</p></div>}
    {(lead.budget?.min || lead.budget?.max) && <p className="text-[10px] text-[var(--text-secondary)] mt-1">Budget: PKR {Number(lead.budget.min||0).toLocaleString()} - {Number(lead.budget.max||0).toLocaleString()}</p>}
    {lead.followUpDate && <div className="flex items-center gap-1.5 mt-1.5"><Calendar className="w-3 h-3 text-yellow-500 shrink-0" /><p className="text-[10px] text-yellow-400">Follow-up: {new Date(lead.followUpDate).toLocaleDateString()}</p></div>}
    <div className="flex items-center gap-2 mt-3 pt-2.5 border-t border-[var(--border-color)]">
      <select value={lead.status} onChange={e => onStatusChange(lead._id, e.target.value)}
        className="flex-1 bg-[var(--bg-card)]/5 border border-[var(--border-color)] rounded-lg px-2 py-1 text-[10px] text-[var(--text-primary)] focus:outline-none cursor-pointer">
        {STAGES.map(s => <option key={s.key} value={s.key} className="bg-[#1a2235]">{s.label}</option>)}
      </select>
      <QuickContact lead={lead} size="sm" label="Contact" />
    </div>
  </motion.div>
);

const KanbanCol = ({ stage, leads, onEdit, onDelete, onStatusChange }) => {
  const Icon = stage.icon;
  return (
    <div className="flex flex-col min-w-[260px] max-w-[280px]">
      <div className={"flex items-center justify-between px-3 py-2.5 rounded-xl mb-3 " + stage.bg + " border " + stage.border}>
        <div className="flex items-center gap-2"><Icon className={"w-4 h-4 " + stage.text} /><span className={"text-sm font-bold " + stage.text}>{stage.label}</span></div>
        <span className={"text-xs font-bold px-2 py-0.5 rounded-full bg-black/20 " + stage.text}>{leads.length}</span>
      </div>
      <div className="space-y-2.5 flex-1">
        {leads.map(lead => <KanbanCard key={lead._id} lead={lead} onEdit={onEdit} onDelete={onDelete} onStatusChange={onStatusChange} />)}
        {leads.length === 0 && <div className="border-2 border-dashed border-[var(--border-color)] rounded-xl p-4 text-center"><p className="text-xs text-slate-600">No leads</p></div>}
      </div>
    </div>
  );
};

const ManageLeads = () => {
  const [leads, setLeads] = useState([]);
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [stageFilter, setStageFilter] = useState("all");
  const [viewMode, setViewMode] = useState("kanban");
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);

  

  useEffect(() => { 
    let isMounted = true;
    const initFetch = async () => {
      try {
        const [leadsRes, carsRes] = await Promise.all([
          leadsAPI.getAll().catch(() => ({ data: [] })),
          carsAPI.getAll().catch(() => ({ data: [] }))
        ]);
        if (isMounted) {
          setLeads(leadsRes.data || []);
          setCars(carsRes.data || []);
        }
      } catch {
        if (isMounted) toast.error('Failed to load');
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    initFetch();
    return () => { isMounted = false; };
  }, []);

  const fetchAll = async () => {
    try {
      const [leadsRes, carsRes] = await Promise.all([
        leadsAPI.getAll().catch(() => ({ data: [] })),
        carsAPI.getAll().catch(() => ({ data: [] }))
      ]);
      setLeads(leadsRes.data || []);
      setCars(carsRes.data || []);
    } catch {
      toast.error('Failed to load');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form };
      if (form.interestedIn) {
        const car = cars.find(c => c._id === form.interestedIn);
        if (car) payload.carModel = car.title || (car.brand + " " + car.model);
      }
      if (editing) await leadsAPI.update(editing._id, payload);
      else await leadsAPI.create(payload);
      toast.success(editing ? "Lead updated!" : "Lead added!");
      const res = await leadsAPI.getAll();
      setLeads(res.data || []);
      closeModal();
    } catch (err) { toast.error(err.response?.data?.message || "Failed to save"); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this lead?")) return;
    try { await leadsAPI.delete(id); setLeads(prev => prev.filter(l => l._id !== id)); toast.success("Deleted"); }
    catch { toast.error("Failed to delete"); }
  };

  const handleStatusChange = async (id, status) => {
    try { await leadsAPI.update(id, { status }); setLeads(prev => prev.map(l => l._id === id ? { ...l, status } : l)); toast.success("Stage updated!"); }
    catch { toast.error("Failed"); }
  };

  const openEdit = (ld) => {
    setEditing(ld);
    setForm({ name: ld.name||"", email: ld.email||"", phone: ld.phone||"", source: ld.source||"walk_in",
      interestedIn: ld.interestedIn?._id||ld.interestedIn||"", carModel: ld.carModel||"",
      budget: ld.budget||{min:"",max:""}, status: ld.status||"new",
      notes: ld.notes||"", followUpDate: ld.followUpDate ? ld.followUpDate.slice(0,10) : "" });
    setShowModal(true);
  };

  const closeModal = () => { setShowModal(false); setEditing(null); setForm(EMPTY); };
  const set = (f) => (e) => setForm({ ...form, [f]: e.target.value });

  const filtered = leads.filter(l => {
    const q = search.toLowerCase();
    return (!q || l.name?.toLowerCase().includes(q) || l.phone?.includes(q) || l.email?.toLowerCase().includes(q))
      && (stageFilter === "all" || l.status === stageFilter);
  });

  const byStage = Object.fromEntries(STAGES.map(s => [s.key, filtered.filter(l => l.status === s.key)]));
  const soldCount = leads.filter(l => l.status === "sold").length;
  const convRate = leads.length > 0 ? ((soldCount / leads.length) * 100).toFixed(0) : 0;

  return (
    <div className="p-6 min-h-screen bg-[var(--bg-primary)]">
      <div className="max-w-full mx-auto space-y-5">

        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-2xl font-black text-[var(--text-primary)]">CRM Lead Pipeline</h1>
            <p className="text-[var(--text-secondary)] text-sm mt-0.5">Track leads from first contact to sale</p>
          </div>
          <button onClick={() => { closeModal(); setShowModal(true); }}
            className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-500 text-[var(--text-primary)] rounded-xl text-sm font-semibold shadow-[0_0_20px_rgba(99,102,241,0.3)] hover:shadow-[0_0_30px_rgba(99,102,241,0.4)] transition">
            <Plus className="w-4 h-4" /> Add Lead
          </button>
        </div>

        {/* KPI strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: "Total Leads", value: leads.length, icon: Users, color: "text-[var(--text-primary)]" },
            { label: "New", value: leads.filter(l => l.status === "new").length, icon: UserPlus, color: "text-blue-400" },
            { label: "Test Drives", value: leads.filter(l => l.status === "test_drive_scheduled").length, icon: CarIcon, color: "text-purple-400" },
            { label: "Conversion", value: convRate + "%", icon: TrendingUp, color: "text-green-400" },
          ].map(s => { const Icon = s.icon; return (
            <div key={s.label} className="bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-2xl p-4 flex items-center gap-3">
              <Icon className={"w-5 h-5 shrink-0 " + s.color} />
              <div><p className={"text-xl font-bold " + s.color}>{s.value}</p><p className="text-xs text-[var(--text-secondary)]">{s.label}</p></div>
            </div>
          ); })}
        </div>

        {/* Toolbar */}
        <div className="flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-secondary)]" />
            <input type="text" placeholder="Search by name, phone or email..." value={search} onChange={e => setSearch(e.target.value)}
              className="w-full bg-[var(--bg-card)]/5 border border-[var(--border-color)] rounded-xl pl-11 pr-4 py-2.5 text-[var(--text-primary)] placeholder-slate-500 focus:outline-none focus:border-indigo-500/50 transition text-sm" />
          </div>
          <select value={stageFilter} onChange={e => setStageFilter(e.target.value)}
            className="bg-[#1a2235] border border-[var(--border-color)] rounded-xl px-4 py-2.5 text-[var(--text-primary)] text-sm focus:outline-none">
            <option value="all">All Stages</option>
            {STAGES.map(s => <option key={s.key} value={s.key}>{s.label}</option>)}
          </select>
          <div className="flex bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-xl p-1 gap-1">
            {[["kanban","Kanban"],["table","Table"]].map(([k,l]) => (
              <button key={k} onClick={() => setViewMode(k)}
                className={"px-4 py-1.5 rounded-lg text-xs font-semibold transition " + (viewMode===k ? "bg-indigo-600 text-[var(--text-primary)]" : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]")}>
                {l}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        {loading ? (
          <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-500" /></div>
        ) : viewMode === "kanban" ? (
          <div className="flex gap-4 overflow-x-auto pb-4">
            {STAGES.map(stage => (
              <KanbanCol key={stage.key} stage={stage} leads={byStage[stage.key]||[]}
                onEdit={openEdit} onDelete={handleDelete} onStatusChange={handleStatusChange} />
            ))}
          </div>
        ) : (
          <div className="bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <div className="table-responsive-wrapper">
<table className="w-full">
                <thead>
                  <tr className="border-b border-[var(--border-color)]">
                    {["Lead","Phone / Email","Interested In","Budget","Follow-up","Stage","Actions"].map(h => (
                      <th key={h} className="text-left px-5 py-4 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/3">
                  {filtered.map((lead, i) => (
                    <motion.tr key={lead._id} initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay: i*0.02 }} className="hover:bg-[var(--bg-card)]/2 transition">
                      <td className="px-5 py-4">
                        <p className="text-sm font-bold text-[var(--text-primary)]">{lead.name}</p>
                        <p className="text-[10px] text-[var(--text-secondary)] capitalize mt-0.5">{(lead.source||"").replace("_"," ")}</p>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-1.5 text-xs text-slate-300"><Phone className="w-3 h-3 text-[var(--text-secondary)]" />{lead.phone}</div>
                        {lead.email && <div className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)] mt-0.5"><Mail className="w-3 h-3 text-[var(--text-secondary)]" />{lead.email}</div>}
                      </td>
                      <td className="px-5 py-4">
                        <p className="text-xs text-indigo-300 max-w-[160px] truncate">
                          {lead.interestedIn?.title || (lead.interestedIn?.brand ? lead.interestedIn.brand+" "+lead.interestedIn.model : "") || lead.carModel || "—"}
                        </p>
                      </td>
                      <td className="px-5 py-4">
                        <p className="text-xs text-[var(--text-secondary)]">
                          {lead.budget?.min||lead.budget?.max ? "PKR "+Number(lead.budget.min||0).toLocaleString()+" – "+Number(lead.budget.max||0).toLocaleString() : "—"}
                        </p>
                      </td>
                      <td className="px-5 py-4">
                        {lead.followUpDate
                          ? <div className="flex items-center gap-1.5 text-xs text-yellow-400"><Clock className="w-3 h-3" />{new Date(lead.followUpDate).toLocaleDateString()}</div>
                          : <span className="text-xs text-slate-600">—</span>}
                      </td>
                      <td className="px-5 py-4">
                        <select value={lead.status} onChange={e => handleStatusChange(lead._id, e.target.value)}
                          className="bg-transparent border border-[var(--border-color)] rounded-lg px-2 py-1 text-xs text-[var(--text-primary)] focus:outline-none cursor-pointer">
                          {STAGES.map(s => <option key={s.key} value={s.key} className="bg-[#1a2235]">{s.label}</option>)}
                        </select>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <QuickContact lead={lead} />
                          <button onClick={() => openEdit(lead)} className="p-1.5 rounded-lg bg-blue-600/10 text-blue-400 hover:bg-blue-600/20 transition"><Edit className="w-3.5 h-3.5" /></button>
                          <button onClick={() => handleDelete(lead._id)} className="p-1.5 rounded-lg bg-red-600/10 text-red-400 hover:bg-red-600/20 transition"><Trash2 className="w-3.5 h-3.5" /></button>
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
                <UserPlus className="w-10 h-10 mb-3" /><p className="text-sm">No leads found.</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ── Add / Edit Modal ── */}
      <AnimatePresence>
        {showModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <motion.div initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95 }}
              className="bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-2xl w-full max-w-xl max-h-[90vh] flex flex-col">
              <div className="flex justify-between items-center p-6 border-b border-[var(--border-color)] shrink-0">
                <div>
                  <h2 className="text-lg font-black text-[var(--text-primary)]">{editing ? 'Edit Lead' : 'Add New Lead'}</h2>
                  <p className="text-xs text-[var(--text-secondary)] mt-0.5">Fill in the lead details below</p>
                </div>
                <button onClick={closeModal} className="p-2 rounded-xl hover:bg-[var(--bg-card)]/5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form id="lead-form" onSubmit={handleSubmit} className="overflow-y-auto p-6 space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="col-span-2">
                    <label className={lCls}>Full Name *</label>
                    <input type="text" value={form.name} onChange={set('name')} placeholder="Muhammad Ali" className={iCls} required />
                  </div>
                  <div>
                    <label className={lCls}>Phone *</label>
                    <input type="tel" value={form.phone} onChange={set('phone')} placeholder="+92 300 1234567" className={iCls} required />
                  </div>
                  <div>
                    <label className={lCls}>Email</label>
                    <input type="email" value={form.email} onChange={set('email')} placeholder="ali@example.com" className={iCls} />
                  </div>
                  <div>
                    <label className={lCls}>Source</label>
                    <select value={form.source} onChange={set('source')} className={sCls}>
                      {SOURCES.map(s => <option key={s} value={s} className="bg-[#1a2235] capitalize">{s.replace('_', ' ')}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className={lCls}>Stage</label>
                    <select value={form.status} onChange={set('status')} className={sCls}>
                      {STAGES.map(s => <option key={s.key} value={s.key} className="bg-[#1a2235]">{s.label}</option>)}
                    </select>
                  </div>
                </div>

                <div className="bg-[var(--bg-card)]/3 border border-[var(--border-color)] rounded-xl p-4 space-y-3">
                  <p className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider">Vehicle Interest</p>
                  <div>
                    <label className={lCls}>Select from Inventory</label>
                    <select value={form.interestedIn} onChange={set('interestedIn')} className={sCls}>
                      <option value="">— Select Car —</option>
                      {cars.map(c => <option key={c._id} value={c._id} className="bg-[#1a2235]">{c.title} ({c.brand} {c.year})</option>)}
                    </select>
                  </div>
                  <div>
                    <label className={lCls}>Or type car model manually</label>
                    <input type="text" value={form.carModel} onChange={set('carModel')} placeholder="e.g. Toyota Corolla 2022" className={iCls} />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className={lCls}>Min Budget (PKR)</label>
                      <input type="number" value={form.budget.min}
                        onChange={e => setForm({ ...form, budget: { ...form.budget, min: e.target.value } })}
                        placeholder="1,500,000" className={iCls} />
                    </div>
                    <div>
                      <label className={lCls}>Max Budget (PKR)</label>
                      <input type="number" value={form.budget.max}
                        onChange={e => setForm({ ...form, budget: { ...form.budget, max: e.target.value } })}
                        placeholder="3,000,000" className={iCls} />
                    </div>
                  </div>
                </div>

                <div>
                  <label className={lCls}>Follow-up Date</label>
                  <input type="date" value={form.followUpDate} onChange={set('followUpDate')} className={iCls} />
                </div>
                <div>
                  <label className={lCls}>Notes</label>
                  <textarea rows={3} value={form.notes} onChange={set('notes')}
                    placeholder="Customer preferences, discussion notes..." className={`${iCls} resize-none`} />
                </div>

                {form.name && (form.interestedIn || form.carModel) && (
                  <div className="bg-[#25D366]/5 border border-[#25D366]/20 rounded-xl p-3">
                    <p className="text-[10px] text-[#25D366] font-bold uppercase tracking-wider mb-1.5">WhatsApp Message Preview</p>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      Hi {form.name}, this is Hassan from Chishtian Motors. Are you still interested in the{' '}
                      {cars.find(c => c._id === form.interestedIn)?.title || form.carModel || '[Car Model]'}?
                    </p>
                  </div>
                )}
              </form>

              <div className="p-6 border-t border-[var(--border-color)] shrink-0 flex gap-3">
                <button type="button" onClick={closeModal}
                  className="flex-1 py-3 bg-[var(--bg-card)]/5 border border-[var(--border-color)] rounded-xl text-slate-300 font-semibold text-sm hover:bg-[var(--bg-card)]/10 transition">
                  Cancel
                </button>
                <button type="submit" form="lead-form" disabled={saving}
                  className="flex-1 py-3 bg-gradient-to-r from-indigo-600 to-purple-500 rounded-xl text-[var(--text-primary)] font-bold text-sm transition disabled:opacity-50">
                  {saving ? 'Saving...' : editing ? 'Update Lead' : 'Add Lead'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ManageLeads;
