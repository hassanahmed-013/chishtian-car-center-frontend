import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Search, Car as CarIcon, X, Edit, Trash2, TrendingUp, TrendingDown, DollarSign, Receipt, ChevronDown, ChevronUp, AlertTriangle } from "lucide-react";
import { vehicleExpensesAPI, carsAPI } from "../../services/api";
import toast from "react-hot-toast";

const iCls = "w-full bg-[var(--bg-card)]/5 border border-[var(--border-color)] rounded-xl px-4 py-2.5 text-[var(--text-primary)] placeholder-slate-500 focus:outline-none focus:border-blue-500/60 transition text-sm [color-scheme:dark]";
const sCls = "w-full bg-[#1a2235] border border-[var(--border-color)] rounded-xl px-4 py-2.5 text-[var(--text-primary)] focus:outline-none focus:border-blue-500/60 transition text-sm";
const lCls = "block text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider mb-1.5";

const EXPENSE_TYPES = [
  { value: "detailing", label: "Detailing" },
  { value: "repair", label: "Repair" },
  { value: "oil_change", label: "Oil Change" },
  { value: "tyre_replacement", label: "Tyre Replacement" },
  { value: "paint_work", label: "Paint Work" },
  { value: "inspection_fee", label: "Inspection Fee" },
  { value: "registration", label: "Registration" },
  { value: "insurance", label: "Insurance" },
  { value: "transport", label: "Transport" },
  { value: "other", label: "Other" },
];

const EMPTY = { car: "", expenseType: "detailing", amount: "", description: "", vendor: "", expenseDate: "", paymentMethod: "cash", receiptNumber: "" };

const ProfitBadge = ({ profit, margin }) => {
  const pos = profit >= 0;
  return (
    <span className={`inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-lg ${pos ? "bg-emerald-500/15 text-emerald-400" : "bg-red-500/15 text-red-400"}`}>
      {pos ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
      PKR {Math.abs(profit).toLocaleString()} ({pos ? "+" : "-"}{Math.abs(margin)}%)
    </span>
  );
};

const CarRow = ({ item, onAdd, onEdit, onDelete }) => {
  const [open, setOpen] = useState(false);
  const { car, costPrice, totalExpenses, totalLandedCost, askingPrice, projectedProfit, profitMargin, expenses = [] } = item;
  return (
    <div className="bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-2xl overflow-hidden hover:border-[var(--border-color)] transition">
      <div className="flex items-center gap-4 p-4 flex-wrap">
        <div className="w-16 h-12 rounded-xl overflow-hidden bg-blue-900/20 shrink-0">
          {car.images?.[0] ? <img src={car.images[0]} alt={car.title} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center"><CarIcon className="w-6 h-6 text-slate-600" /></div>}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <p className="text-sm font-bold text-[var(--text-primary)]">{car.title}</p>
            <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${car.status === "available" ? "bg-green-500/15 text-green-400" : car.status === "sold" ? "bg-red-500/15 text-red-400" : "bg-yellow-500/15 text-yellow-400"}`}>{car.status}</span>
            {costPrice === 0 && <span className="flex items-center gap-1 text-[10px] text-yellow-400 bg-yellow-500/10 px-2 py-0.5 rounded-full"><AlertTriangle className="w-2.5 h-2.5" /> Set cost price</span>}
          </div>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">{car.brand} {car.model} {car.year}</p>
        </div>
        <div className="hidden md:grid grid-cols-4 gap-6 text-center shrink-0">
          {[["Cost Price", `PKR ${(costPrice/1000).toFixed(0)}K`, false], ["Expenses", `PKR ${(totalExpenses/1000).toFixed(0)}K`, false], ["Landed Cost", `PKR ${(totalLandedCost/1000).toFixed(0)}K`, true], ["Asking", `PKR ${(askingPrice/1000).toFixed(0)}K`, false]].map(([l, v, bold]) => (
            <div key={l}><p className={`text-sm font-bold ${bold ? "text-cyan-400" : "text-[var(--text-primary)]"}`}>{v}</p><p className="text-[10px] text-[var(--text-secondary)]">{l}</p></div>
          ))}
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <ProfitBadge profit={projectedProfit} margin={profitMargin} />
          <button onClick={() => onAdd(car)} className="p-2 rounded-xl bg-blue-600/15 text-blue-400 hover:bg-blue-600/25 transition"><Plus className="w-4 h-4" /></button>
          <button onClick={() => setOpen(!open)} className="p-2 rounded-xl bg-[var(--bg-card)]/5 text-[var(--text-secondary)] hover:bg-[var(--bg-card)]/10 transition">{open ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}</button>
        </div>
      </div>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="border-t border-[var(--border-color)] overflow-hidden">
            {expenses.length > 0 ? (
              <div className="table-responsive-wrapper">
<table className="w-full">
                <thead><tr className="bg-[var(--bg-card)]/2">{["Type","Description","Vendor","Date","Method","Amount",""].map(h => <th key={h} className="text-left px-4 py-2.5 text-[10px] font-semibold text-slate-600 uppercase">{h}</th>)}</tr></thead>
                <tbody className="divide-y divide-white/3">
                  {expenses.map(exp => (
                    <tr key={exp._id} className="hover:bg-[var(--bg-card)]/2 transition">
                      <td className="px-4 py-3 text-xs text-slate-300 capitalize">{exp.expenseType?.replace(/_/g, " ")}</td>
                      <td className="px-4 py-3 text-xs text-[var(--text-primary)] max-w-[180px] truncate">{exp.description}</td>
                      <td className="px-4 py-3 text-xs text-[var(--text-secondary)]">{exp.vendor || ""}</td>
                      <td className="px-4 py-3 text-xs text-[var(--text-secondary)]">{new Date(exp.expenseDate).toLocaleDateString()}</td>
                      <td className="px-4 py-3 text-xs text-[var(--text-secondary)] capitalize">{exp.paymentMethod}</td>
                      <td className="px-4 py-3 text-xs font-bold text-red-400">PKR {exp.amount?.toLocaleString()}</td>
                      <td className="px-4 py-3"><div className="flex gap-1.5"><button onClick={() => onEdit(exp)} className="p-1 rounded-lg bg-blue-600/10 text-blue-400 hover:bg-blue-600/20 transition"><Edit className="w-3 h-3" /></button><button onClick={() => onDelete(exp._id)} className="p-1 rounded-lg bg-red-600/10 text-red-400 hover:bg-red-600/20 transition"><Trash2 className="w-3 h-3" /></button></div></td>
                    </tr>
                  ))}
                </tbody>
              </table>
</div>
            ) : (
              <div className="flex items-center justify-center py-6 text-slate-600 text-xs gap-2"><Receipt className="w-4 h-4" /> No expenses for this car yet.</div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const VehicleExpenseTracker = () => {
  const [summary, setSummary] = useState([]);
  const [allExpenses, setAllExpenses] = useState([]);
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [view, setView] = useState("summary");

  

  useEffect(() => { 
    let isMounted = true;
    const initFetch = async () => {
      try {
        const [sumRes, expRes, carRes] = await Promise.all([
          vehicleExpensesAPI.getSummary().catch(() => ({ data: [] })),
          vehicleExpensesAPI.getAll().catch(() => ({ data: [] })),
          carsAPI.getAll().catch(() => ({ data: [] }))
        ]);
        if (isMounted) {
          const expMap = {};
          (expRes.data || []).forEach(e => { const id = e.car?._id || e.car; if (!expMap[id]) expMap[id] = []; expMap[id].push(e); });
          setSummary((sumRes.data || []).map(i => ({ ...i, expenses: expMap[i.car._id] || [] })));
          setAllExpenses(expRes.data || []);
          setCars(carRes.data || []);
        }
      } catch {
        if (isMounted) toast.error("Failed to load data");
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    initFetch();
    return () => { isMounted = false; };
  }, []);

  const fetchAll = async () => {
    try {
      const [sumRes, expRes, carRes] = await Promise.all([
        vehicleExpensesAPI.getSummary().catch(() => ({ data: [] })),
        vehicleExpensesAPI.getAll().catch(() => ({ data: [] })),
        carsAPI.getAll().catch(() => ({ data: [] }))
      ]);
      const expMap = {};
      (expRes.data || []).forEach(e => { const id = e.car?._id || e.car; if (!expMap[id]) expMap[id] = []; expMap[id].push(e); });
      setSummary((sumRes.data || []).map(i => ({ ...i, expenses: expMap[i.car._id] || [] })));
      setAllExpenses(expRes.data || []);
      setCars(carRes.data || []);
    } catch { toast.error("Failed to load data"); }
  };

  const openAdd = (car = null) => { setEditing(null); setForm({ ...EMPTY, car: car?._id || "" }); setShowModal(true); };
  const openEdit = (exp) => {
    setEditing(exp);
    setForm({ car: exp.car?._id || exp.car || "", expenseType: exp.expenseType || "detailing", amount: exp.amount || "", description: exp.description || "", vendor: exp.vendor || "", expenseDate: exp.expenseDate ? exp.expenseDate.slice(0, 10) : "", paymentMethod: exp.paymentMethod || "cash", receiptNumber: exp.receiptNumber || "" });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this expense?")) return;
    try { await vehicleExpensesAPI.delete(id); toast.success("Deleted"); fetchAll(); } catch { toast.error("Failed"); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.car) { toast.error("Select a car"); return; }
    setSaving(true);
    try {
      editing ? await vehicleExpensesAPI.update(editing._id, form) : await vehicleExpensesAPI.create(form);
      toast.success(editing ? "Updated!" : "Added!");
      fetchAll(); setShowModal(false);
    } catch (err) { toast.error(err.response?.data?.message || "Failed"); }
    finally { setSaving(false); }
  };

  const set = (f) => (e) => setForm({ ...form, [f]: e.target.value });
  const totalExp = summary.reduce((s, i) => s + i.totalExpenses, 0);
  const totalLanded = summary.reduce((s, i) => s + i.totalLandedCost, 0);
  const totalAsking = summary.reduce((s, i) => s + i.askingPrice, 0);
  const totalProfit = summary.reduce((s, i) => s + i.projectedProfit, 0);
  const filtered = summary.filter(i => !search || i.car.title?.toLowerCase().includes(search.toLowerCase()) || i.car.brand?.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="p-6 min-h-screen bg-[var(--bg-primary)]">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div><h1 className="text-2xl font-black text-[var(--text-primary)]">Vehicle Expense Tracker</h1><p className="text-[var(--text-secondary)] text-sm mt-0.5">Track per-car costs  Landed cost  Projected profit</p></div>
          <button onClick={() => openAdd()} className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-cyan-500 text-[var(--text-primary)] rounded-xl text-sm font-semibold shadow-[0_0_20px_rgba(59,130,246,0.3)] transition"><Plus className="w-4 h-4" /> Add Expense</button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[["Total Expenses", `PKR ${(totalExp/1000).toFixed(0)}K`, Receipt, "text-red-400", "bg-red-500/10"], ["Landed Cost", `PKR ${(totalLanded/1000).toFixed(0)}K`, DollarSign, "text-cyan-400", "bg-cyan-500/10"], ["Asking Price", `PKR ${(totalAsking/1000).toFixed(0)}K`, CarIcon, "text-blue-400", "bg-blue-500/10"], ["Projected Profit", `PKR ${(totalProfit/1000).toFixed(0)}K`, totalProfit >= 0 ? TrendingUp : TrendingDown, totalProfit >= 0 ? "text-emerald-400" : "text-red-400", totalProfit >= 0 ? "bg-emerald-500/10" : "bg-red-500/10"]].map(([label, value, Icon, color, bg]) => (
            <div key={label} className="bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-2xl p-4 flex items-center gap-3">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${bg}`}><Icon className={`w-5 h-5 ${color}`} /></div>
              <div><p className={`text-lg font-bold ${color}`}>{value}</p><p className="text-xs text-[var(--text-secondary)]">{label}</p></div>
            </div>
          ))}
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-xl p-1 gap-1">
            {[["summary","By Car"],["all","All Expenses"]].map(([k,l]) => <button key={k} onClick={() => setView(k)} className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition ${view===k?"bg-blue-600 text-[var(--text-primary)]":"text-[var(--text-secondary)] hover:text-[var(--text-primary)]"}`}>{l}</button>)}
          </div>
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-secondary)]" />
            <input type="text" placeholder="Search by car name or brand..." value={search} onChange={e => setSearch(e.target.value)} className="w-full bg-[var(--bg-card)]/5 border border-[var(--border-color)] rounded-xl pl-11 pr-4 py-2.5 text-[var(--text-primary)] placeholder-slate-500 focus:outline-none focus:border-blue-500/50 transition text-sm" />
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-500" /></div>
        ) : view === "summary" ? (
          <div className="space-y-3">
            {filtered.length === 0 ? <div className="flex flex-col items-center justify-center py-20 text-slate-600"><CarIcon className="w-12 h-12 mb-3" /><p className="text-sm">No cars found. Add cars from the Cars section first.</p></div>
              : filtered.map(item => <CarRow key={item.car._id} item={item} onAdd={openAdd} onEdit={openEdit} onDelete={handleDelete} />)}
          </div>
        ) : (
          <div className="bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <div className="table-responsive-wrapper">
<table className="w-full">
                <thead><tr className="border-b border-[var(--border-color)]">{["Car","Type","Description","Vendor","Date","Method","Amount",""].map(h => <th key={h} className="text-left px-5 py-4 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">{h}</th>)}</tr></thead>
                <tbody className="divide-y divide-white/3">
                  {allExpenses.filter(e => !search || e.car?.title?.toLowerCase().includes(search.toLowerCase())).map(exp => (
                    <tr key={exp._id} className="hover:bg-[var(--bg-card)]/2 transition">
                      <td className="px-5 py-3"><div className="flex items-center gap-2">{exp.car?.images?.[0] ? <img src={exp.car.images[0]} alt="" className="w-8 h-6 object-cover rounded shrink-0" /> : <div className="w-8 h-6 bg-blue-900/20 rounded flex items-center justify-center shrink-0"><CarIcon className="w-3 h-3 text-slate-600" /></div>}<span className="text-xs text-[var(--text-primary)] truncate max-w-[120px]">{exp.car?.title || ""}</span></div></td>
                      <td className="px-5 py-3 text-xs text-slate-300 capitalize">{exp.expenseType?.replace(/_/g, " ")}</td>
                      <td className="px-5 py-3 text-xs text-[var(--text-primary)] max-w-[180px] truncate">{exp.description}</td>
                      <td className="px-5 py-3 text-xs text-[var(--text-secondary)]">{exp.vendor || ""}</td>
                      <td className="px-5 py-3 text-xs text-[var(--text-secondary)]">{new Date(exp.expenseDate).toLocaleDateString()}</td>
                      <td className="px-5 py-3 text-xs text-[var(--text-secondary)] capitalize">{exp.paymentMethod}</td>
                      <td className="px-5 py-3 text-xs font-bold text-red-400">PKR {exp.amount?.toLocaleString()}</td>
                      <td className="px-5 py-3"><div className="flex gap-1.5"><button onClick={() => openEdit(exp)} className="p-1.5 rounded-lg bg-blue-600/10 text-blue-400 hover:bg-blue-600/20 transition"><Edit className="w-3.5 h-3.5" /></button><button onClick={() => handleDelete(exp._id)} className="p-1.5 rounded-lg bg-red-600/10 text-red-400 hover:bg-red-600/20 transition"><Trash2 className="w-3.5 h-3.5" /></button></div></td>
                    </tr>
                  ))}
                </tbody>
              </table>
</div>
            </div>
            {allExpenses.length === 0 && <div className="flex flex-col items-center justify-center py-16 text-slate-600"><Receipt className="w-10 h-10 mb-3" /><p className="text-sm">No vehicle expenses recorded yet.</p></div>}
          </div>
        )}
      </div>

      <AnimatePresence>
        {showModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <motion.div initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95 }} className="bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center p-6 border-b border-[var(--border-color)]">
                <div><h2 className="text-lg font-black text-[var(--text-primary)]">{editing ? "Edit Expense" : "Add Vehicle Expense"}</h2><p className="text-xs text-[var(--text-secondary)] mt-0.5">Link this cost to a specific car</p></div>
                <button onClick={() => setShowModal(false)} className="p-2 rounded-xl hover:bg-[var(--bg-card)]/5 text-[var(--text-secondary)] transition"><X className="w-5 h-5" /></button>
              </div>
              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                <div><label className={lCls}>Car *</label>
                  <select value={form.car} onChange={set("car")} className={sCls} required>
                    <option value=""> Select Car </option>
                    {cars.map(c => <option key={c._id} value={c._id} className="bg-[#1a2235]">{c.title} ({c.brand} {c.year})  {c.status}</option>)}
                  </select>
                </div>
                {form.car && (() => { const s = cars.find(c => c._id === form.car); if (!s) return null; return (<div className="bg-blue-500/5 border border-blue-500/15 rounded-xl p-3 grid grid-cols-3 gap-3 text-center"><div><p className="text-xs text-[var(--text-secondary)]">Cost Price</p><p className="text-sm font-bold text-[var(--text-primary)]">PKR {(s.costPrice||0).toLocaleString()}</p></div><div><p className="text-xs text-[var(--text-secondary)]">Asking Price</p><p className="text-sm font-bold text-blue-400">PKR {(s.price||0).toLocaleString()}</p></div><div><p className="text-xs text-[var(--text-secondary)]">Gross Margin</p><p className={`text-sm font-bold ${(s.price-s.costPrice)>=0?"text-emerald-400":"text-red-400"}`}>PKR {((s.price||0)-(s.costPrice||0)).toLocaleString()}</p></div></div>); })()}
                <div className="grid grid-cols-2 gap-3">
                  <div><label className={lCls}>Expense Type *</label><select value={form.expenseType} onChange={set("expenseType")} className={sCls}>{EXPENSE_TYPES.map(t => <option key={t.value} value={t.value} className="bg-[#1a2235]">{t.label}</option>)}</select></div>
                  <div><label className={lCls}>Amount (PKR) *</label><input type="number" min="0" value={form.amount} onChange={set("amount")} placeholder="5000" className={iCls} required /></div>
                  <div className="col-span-2"><label className={lCls}>Description *</label><input type="text" value={form.description} onChange={set("description")} placeholder="Full exterior detailing" className={iCls} required /></div>
                  <div><label className={lCls}>Vendor</label><input type="text" value={form.vendor} onChange={set("vendor")} placeholder="Ali Auto Workshop" className={iCls} /></div>
                  <div><label className={lCls}>Date *</label><input type="date" value={form.expenseDate} onChange={set("expenseDate")} className={iCls} required /></div>
                  <div><label className={lCls}>Payment Method</label><select value={form.paymentMethod} onChange={set("paymentMethod")} className={sCls}><option value="cash">Cash</option><option value="bank_transfer">Bank Transfer</option><option value="cheque">Cheque</option><option value="card">Card</option></select></div>
                  <div><label className={lCls}>Receipt No.</label><input type="text" value={form.receiptNumber} onChange={set("receiptNumber")} placeholder="RCP-001" className={iCls} /></div>
                </div>
                {form.car && form.amount && (() => { const s = cars.find(c => c._id === form.car); if (!s) return null; const existing = summary.find(x => x.car._id === form.car)?.totalExpenses || 0; const landed = (s.costPrice||0) + existing + Number(form.amount||0); const profit = (s.price||0) - landed; return (<div className={`rounded-xl p-3 border text-sm ${profit>=0?"bg-emerald-500/5 border-emerald-500/20":"bg-red-500/5 border-red-500/20"}`}><p className="text-xs text-[var(--text-secondary)] mb-2 font-semibold uppercase tracking-wider">After adding this expense</p><div className="grid grid-cols-3 gap-2 text-center"><div><p className="text-xs text-[var(--text-secondary)]">New Landed Cost</p><p className="font-bold text-cyan-400">PKR {landed.toLocaleString()}</p></div><div><p className="text-xs text-[var(--text-secondary)]">Asking Price</p><p className="font-bold text-[var(--text-primary)]">PKR {(s.price||0).toLocaleString()}</p></div><div><p className="text-xs text-[var(--text-secondary)]">Projected Profit</p><p className={`font-bold ${profit>=0?"text-emerald-400":"text-red-400"}`}>PKR {profit.toLocaleString()}</p></div></div></div>); })()}
                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-3 bg-[var(--bg-card)]/5 border border-[var(--border-color)] rounded-xl text-slate-300 font-semibold text-sm hover:bg-[var(--bg-card)]/10 transition">Cancel</button>
                  <button type="submit" disabled={saving} className="flex-[2] py-3 bg-gradient-to-r from-blue-600 to-cyan-500 rounded-xl text-[var(--text-primary)] font-bold text-sm transition disabled:opacity-50">{saving ? "Saving..." : editing ? "Update Expense" : "Add Expense"}</button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default VehicleExpenseTracker;
