import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Search, Trash2, Package, CheckCircle, XCircle, Clock, Car, DollarSign, FileText, UploadCloud, X, Wrench } from 'lucide-react';
import { ordersAPI, paymentsAPI, partsAPI } from '../../services/api';
import { generateSalePDF } from '../../utils/generateSalePDF';
import InvoiceButton from '../../components/admin/orders/InvoiceButton';
import toast from 'react-hot-toast';

const STATUS_STYLE = {
  pending:   'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  confirmed: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  completed: 'bg-green-500/20 text-green-400 border-green-500/30',
  cancelled: 'bg-red-500/20 text-red-400 border-red-500/30',
};

const ManageOrders = () => {
  const [orders, setOrders]         = useState([]);
  const [partOrders, setPartOrders] = useState([]);
  const [loading, setLoading]       = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [typeTab, setTypeTab]       = useState('all'); // 'all' | 'cars' | 'parts'
  const [docModal, setDocModal]     = useState({ open: false, order: null });
  const [uploading, setUploading]   = useState(false);
  const [files, setFiles]           = useState({ registrationScan: null, transferPapers: null });

  useEffect(() => { 
    let isMounted = true;
    const initFetch = async () => {
      try {
        const [carRes, partRes] = await Promise.all([
          ordersAPI.getAll(),
          partsAPI.getAllOrders(),
        ]);
        if (isMounted) {
          setOrders(carRes.data || []);
          setPartOrders(partRes.data?.orders || partRes.data || []);
        }
      } catch {
        if (isMounted) toast.error('Failed to load orders');
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    initFetch();
    return () => { isMounted = false; };
  }, []);

  const fetchOrders = async () => {
    try {
      const [carRes, partRes] = await Promise.all([
        ordersAPI.getAll(),
        partsAPI.getAllOrders(),
      ]);
      setOrders(carRes.data || []);
      setPartOrders(partRes.data?.orders || partRes.data || []);
    } catch { toast.error('Failed to load orders'); }
    finally { setLoading(false); }
  };

  // Re-fetch when payment status changes (e.g. admin marks payment completed in Payments section)
  useEffect(() => {
    let socket = null;
    import('socket.io-client').then(({ io }) => {
      const socketUrl = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000';
      socket = io(socketUrl, { withCredentials: true });
      socket.on('dashboardUpdate', () => fetchOrders());
      socket.on('new_payment_processed', () => fetchOrders());
    });
    return () => { if (socket) socket.disconnect(); };
  }, []);

  const handleStatusUpdate = async (id, status) => {
    try {
      await ordersAPI.update(id, { status });
      setOrders(prev => prev.map(o => o._id === id ? { ...o, status } : o));
      toast.success('Order status updated!');

      // Auto-update linked payment when order completes
      if (status === 'completed') {
        const order = orders.find(o => o._id === id);
        if (order) {
          try {
            const paymentsRes = await paymentsAPI.getAll();
            const linked = paymentsRes.data.find(p => p.order === id || p.order?._id === id);
            if (linked) await paymentsAPI.update(linked._id, { paymentStatus: 'completed' });
          } catch { /* payment update is best-effort */ }
        }
      }
    } catch { toast.error('Failed to update order'); }
  };

  const handlePartStatusUpdate = async (id, status) => {
    try {
      await partsAPI.updateOrderStatus(id, { status });
      setPartOrders(prev => prev.map(o => o._id === id ? { ...o, status } : o));
      toast.success('Part order status updated!');
    } catch { toast.error('Failed to update part order'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this order?')) return;
    try {
      await ordersAPI.delete(id);
      toast.success('Order deleted!');
      fetchOrders();
    } catch { toast.error('Failed to delete'); }
  };

  const handleCompleteSale = async (order) => {
    try {
      // Mark order as completed first
      if (order.status !== 'completed') {
        await ordersAPI.update(order._id, { status: 'completed' });
        setOrders(prev => prev.map(o => o._id === order._id ? { ...o, status: 'completed' } : o));
      }
      // Generate PDF — Sales Invoice + Gate Pass
      const filename = generateSalePDF(order);
      toast.success(`PDF saved: ${filename}`);
    } catch (err) {
      console.error('PDF error:', err);
      toast.error('Failed to generate PDF');
    }
  };

  const handleUploadDocs = async (e) => {
    e.preventDefault();
    if (!files.registrationScan && !files.transferPapers) return toast.error('Select at least one file');
    setUploading(true);
    try {
      const formData = new FormData();
      if (files.registrationScan) formData.append('registrationScan', files.registrationScan);
      if (files.transferPapers) formData.append('transferPapers', files.transferPapers);
      
      const res = await ordersAPI.uploadDocs(docModal.order._id, formData);
      setOrders(prev => prev.map(o => o._id === res.data._id ? res.data : o));
      toast.success('Documents uploaded successfully!');
      setDocModal({ open: false, order: null });
      setFiles({ registrationScan: null, transferPapers: null });
    } catch (err) {
      toast.error('Failed to upload documents');
    } finally {
      setUploading(false);
    }
  };

  const filtered = orders.filter(o => {
    const q = searchTerm.toLowerCase();
    const matchSearch = !q ||
      o.customer?.name?.toLowerCase().includes(q) ||
      o.customer?.email?.toLowerCase().includes(q) ||
      o.car?.title?.toLowerCase().includes(q);
    const matchStatus = !statusFilter || o.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const filteredParts = partOrders.filter(o => {
    const q = searchTerm.toLowerCase();
    const matchSearch = !q ||
      o.customer?.name?.toLowerCase().includes(q) ||
      o.part?.name?.toLowerCase().includes(q);
    const matchStatus = !statusFilter || o.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const carRevenue  = orders.filter(o => o.paymentStatus === 'paid').reduce((s, o) => s + (o.totalAmount || 0), 0);
  const partRevenue = partOrders.filter(o => o.paymentStatus === 'paid').reduce((s, o) => s + (o.totalAmount || 0), 0);
  const totalRevenue = carRevenue + partRevenue;

  return (
    <div className="p-6 min-h-screen bg-[var(--bg-primary)]">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-black text-[var(--text-primary)]">Manage Orders</h1>
          <p className="text-[var(--text-secondary)] text-sm mt-0.5">View and manage customer orders</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
          {[
            { label: 'Car Orders',   value: orders.length,                                                                                          icon: Car,          color: 'text-blue-400' },
            { label: 'Part Orders',  value: partOrders.length,                                                                                       icon: Wrench,       color: 'text-cyan-400' },
            { label: 'Completed',    value: orders.filter(o => o.status === 'completed').length + partOrders.filter(o => o.status === 'completed').length, icon: CheckCircle,  color: 'text-green-400' },
            { label: 'Total Revenue',value: `PKR ${(totalRevenue/1000).toFixed(0)}K`,                                                                icon: DollarSign,   color: 'text-emerald-400' },
          ].map(s => {
            const Icon = s.icon;
            return (
              <div key={s.label} className="bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-2xl p-4 flex items-center gap-3">
                <Icon className={`w-5 h-5 ${s.color} shrink-0`} />
                <div>
                  <p className={`text-xl font-bold ${s.color}`}>{s.value}</p>
                  <p className="text-[var(--text-secondary)] text-xs">{s.label}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Type tabs */}
        <div className="flex gap-2 mb-4">
          {[
            { key: 'all',   label: `All (${orders.length + partOrders.length})` },
            { key: 'cars',  label: `Car Orders (${orders.length})` },
            { key: 'parts', label: `Part Orders (${partOrders.length})` },
          ].map(t => (
            <button key={t.key} onClick={() => setTypeTab(t.key)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition ${typeTab === t.key ? 'bg-blue-600 text-white' : 'bg-[var(--bg-card)]/5 border border-[var(--border-color)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}`}>
              {t.label}
            </button>
          ))}
        </div>

        {/* Filters */}
        <div className="flex gap-3 mb-5">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-secondary)]" />
            <input type="text" placeholder="Search by customer or car..." value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-[var(--bg-card)]/5 border border-[var(--border-color)] rounded-xl pl-11 pr-4 py-2.5 text-[var(--text-primary)] placeholder-slate-500 focus:outline-none focus:border-blue-500/50 transition text-sm" />
          </div>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-[#1a2235] border border-[var(--border-color)] rounded-xl px-4 py-2.5 text-[var(--text-primary)] text-sm focus:outline-none focus:border-blue-500/50">
            <option value="">All Status</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>

        {/* Table */}
        {loading ? (
          <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-500" /></div>
        ) : (
          <>
          {/* ── Car Orders Table ── */}
          {(typeTab === 'all' || typeTab === 'cars') && (
          <div className="bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-2xl overflow-hidden mb-6">
            {typeTab === 'all' && <div className="px-5 py-3 border-b border-[var(--border-color)] flex items-center gap-2"><Car className="w-4 h-4 text-blue-400" /><span className="text-sm font-bold text-[var(--text-primary)]">Car Orders</span></div>}
            <div className="overflow-x-auto">
              <div className="table-responsive-wrapper">
<table className="w-full">
                <thead>
                  <tr className="border-b border-[var(--border-color)]">
                    {['Order ID','Customer','Car','Amount','Payment','Status','Date','Actions'].map(h => (
                      <th key={h} className="text-left px-5 py-4 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/3">
                  {filtered.map((order, i) => (
                    <motion.tr key={order._id} initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay: i*0.03 }}
                      className="hover:bg-[var(--bg-card)]/2 transition">
                      <td className="px-5 py-4"><span className="text-xs font-mono text-[var(--text-secondary)]">#{order._id?.slice(-6)}</span></td>
                      <td className="px-5 py-4">
                        <p className="text-sm font-semibold text-[var(--text-primary)]">{order.customer?.name || '—'}</p>
                        <p className="text-xs text-[var(--text-secondary)]">{order.customer?.email}</p>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          {order.car?.images?.[0]
                            ? <img src={order.car.images[0]} alt="" className="w-8 h-7 object-cover rounded-lg shrink-0" />
                            : <div className="w-8 h-7 bg-blue-600/20 rounded-lg flex items-center justify-center shrink-0"><Car className="w-3.5 h-3.5 text-blue-400" /></div>
                          }
                          <span className="text-xs text-slate-300 truncate max-w-[120px]">{order.car?.title || '—'}</span>
                        </div>
                      </td>
                      <td className="px-5 py-4"><span className="text-sm font-bold text-blue-400">PKR {order.totalAmount?.toLocaleString()}</span></td>
                      <td className="px-5 py-4">
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${order.paymentStatus === 'paid' ? 'bg-green-500/10 text-green-400' : 'bg-yellow-500/10 text-yellow-400'}`}>
                          {order.paymentStatus || 'pending'}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <select value={order.status} onChange={(e) => handleStatusUpdate(order._id, e.target.value)}
                          className={`text-xs px-3 py-1.5 rounded-lg border font-semibold cursor-pointer bg-transparent focus:outline-none ${STATUS_STYLE[order.status] || STATUS_STYLE.pending}`}>
                          <option value="pending" className="bg-[#1a2235] text-[var(--text-primary)]">Pending</option>
                          <option value="confirmed" className="bg-[#1a2235] text-[var(--text-primary)]">Confirmed</option>
                          <option value="completed" className="bg-[#1a2235] text-[var(--text-primary)]">Completed</option>
                          <option value="cancelled" className="bg-[#1a2235] text-[var(--text-primary)]">Cancelled</option>
                        </select>
                      </td>
                      <td className="px-5 py-4"><span className="text-xs text-[var(--text-secondary)]">{new Date(order.createdAt).toLocaleDateString()}</span></td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          {order.status !== 'cancelled' && (
                            <button onClick={() => handleCompleteSale(order)} title="Complete Sale & Generate PDF"
                              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-emerald-600/15 text-emerald-400 hover:bg-emerald-600/25 transition text-xs font-semibold">
                              <FileText className="w-3.5 h-3.5" />{order.status === 'completed' ? 'PDF' : 'Complete Sale'}
                            </button>
                          )}
                          {order.status === 'completed' && (
                            <button onClick={() => setDocModal({ open: true, order })} title="Upload Documents"
                              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-blue-600/15 text-blue-400 hover:bg-blue-600/25 transition text-xs font-semibold">
                              <UploadCloud className="w-3.5 h-3.5" /> Docs
                            </button>
                          )}
                          <InvoiceButton order={order} />
                          <button onClick={() => handleDelete(order._id)} className="p-1.5 rounded-lg bg-red-600/10 text-red-400 hover:bg-red-600/20 transition">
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
              <div className="flex flex-col items-center justify-center py-12 text-slate-600">
                <Package className="w-10 h-10 mb-3" /><p className="text-sm">No car orders found</p>
              </div>
            )}
          </div>
          )}

          {/* ── Part Orders Table ── */}
          {(typeTab === 'all' || typeTab === 'parts') && (
          <div className="bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-2xl overflow-hidden">
            {typeTab === 'all' && <div className="px-5 py-3 border-b border-[var(--border-color)] flex items-center gap-2"><Wrench className="w-4 h-4 text-cyan-400" /><span className="text-sm font-bold text-[var(--text-primary)]">Part Orders</span></div>}
            <div className="overflow-x-auto">
              <div className="table-responsive-wrapper">
<table className="w-full">
                <thead>
                  <tr className="border-b border-[var(--border-color)]">
                    {['Order ID','Customer','Part','Qty','Amount','Payment','Status','Date'].map(h => (
                      <th key={h} className="text-left px-5 py-4 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/3">
                  {filteredParts.map((order, i) => (
                    <motion.tr key={order._id} initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay: i*0.03 }}
                      className="hover:bg-[var(--bg-card)]/2 transition">
                      <td className="px-5 py-4"><span className="text-xs font-mono text-[var(--text-secondary)]">#{order._id?.slice(-6)}</span></td>
                      <td className="px-5 py-4">
                        <p className="text-sm font-semibold text-[var(--text-primary)]">{order.customer?.name || '—'}</p>
                        <p className="text-xs text-[var(--text-secondary)]">{order.customer?.email}</p>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          {order.part?.images?.[0] ? (
                            <img src={order.part.images[0]} alt={order.part?.name} className="w-7 h-7 object-cover rounded-lg shrink-0" />
                          ) : (
                            <div className="w-7 h-7 bg-cyan-600/20 rounded-lg flex items-center justify-center shrink-0"><Wrench className="w-3.5 h-3.5 text-cyan-400" /></div>
                          )}
                          <span className="text-xs text-slate-300 truncate max-w-[120px]">{order.part?.name || '—'}</span>
                        </div>
                      </td>
                      <td className="px-5 py-4"><span className="text-sm text-[var(--text-primary)]">{order.quantity}</span></td>
                      <td className="px-5 py-4"><span className="text-sm font-bold text-cyan-400">PKR {order.totalAmount?.toLocaleString()}</span></td>
                      <td className="px-5 py-4">
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${order.paymentStatus === 'paid' ? 'bg-green-500/10 text-green-400' : 'bg-yellow-500/10 text-yellow-400'}`}>
                          {order.paymentStatus || 'pending'}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <select value={order.status} onChange={(e) => handlePartStatusUpdate(order._id, e.target.value)}
                          className={`text-xs px-3 py-1.5 rounded-lg border font-semibold cursor-pointer bg-transparent focus:outline-none ${STATUS_STYLE[order.status] || STATUS_STYLE.pending}`}>
                          <option value="pending"   className="bg-[#1a2235] text-[var(--text-primary)]">Pending</option>
                          <option value="confirmed" className="bg-[#1a2235] text-[var(--text-primary)]">Confirmed</option>
                          <option value="completed" className="bg-[#1a2235] text-[var(--text-primary)]">Completed</option>
                          <option value="cancelled" className="bg-[#1a2235] text-[var(--text-primary)]">Cancelled</option>
                        </select>
                      </td>
                      <td className="px-5 py-4"><span className="text-xs text-[var(--text-secondary)]">{new Date(order.createdAt).toLocaleDateString()}</span></td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
</div>
            </div>
            {filteredParts.length === 0 && (
              <div className="flex flex-col items-center justify-center py-12 text-slate-600">
                <Wrench className="w-10 h-10 mb-3" /><p className="text-sm">No part orders found</p>
              </div>
            )}
          </div>
          )}
          </>
        )}
      </div>

      {/* Upload Docs Modal */}
      {docModal.open && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }}
            className="bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-2xl w-full max-w-md p-6 relative">
            <button onClick={() => { setDocModal({ open: false, order: null }); setFiles({ registrationScan: null, transferPapers: null }); }} className="absolute top-4 right-4 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition">
              <X className="w-5 h-5" />
            </button>
            <h2 className="text-xl font-bold text-[var(--text-primary)] mb-2">Upload Legal Documents</h2>
            <p className="text-sm text-[var(--text-secondary)] mb-6">Attach official scans for Order #{docModal.order?._id?.slice(-6)}.</p>
            
            <form onSubmit={handleUploadDocs} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider mb-1.5">Original Registration Scan</label>
                <div className="relative">
                  <input type="file" accept=".pdf,image/*" onChange={(e) => setFiles({ ...files, registrationScan: e.target.files[0] })}
                    className="w-full bg-[var(--bg-card)]/5 border border-[var(--border-color)] rounded-xl px-4 py-2.5 text-slate-300 text-sm file:mr-4 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-blue-600 file:text-[var(--text-primary)] hover:file:bg-blue-500 transition cursor-pointer" />
                </div>
                {docModal.order?.documents?.registrationScan?.url && <p className="text-xs text-green-400 mt-1">✓ Already uploaded. Uploading again will replace it.</p>}
              </div>
              
              <div>
                <label className="block text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider mb-1.5">Transfer Papers</label>
                <div className="relative">
                  <input type="file" accept=".pdf,image/*" onChange={(e) => setFiles({ ...files, transferPapers: e.target.files[0] })}
                    className="w-full bg-[var(--bg-card)]/5 border border-[var(--border-color)] rounded-xl px-4 py-2.5 text-slate-300 text-sm file:mr-4 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-blue-600 file:text-[var(--text-primary)] hover:file:bg-blue-500 transition cursor-pointer" />
                </div>
                {docModal.order?.documents?.transferPapers?.url && <p className="text-xs text-green-400 mt-1">✓ Already uploaded. Uploading again will replace it.</p>}
              </div>

              <button type="submit" disabled={uploading}
                className="w-full py-3 mt-4 bg-gradient-to-r from-blue-600 to-cyan-500 rounded-xl text-[var(--text-primary)] font-bold transition disabled:opacity-50">
                {uploading ? 'Uploading...' : 'Save Documents'}
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default ManageOrders;
