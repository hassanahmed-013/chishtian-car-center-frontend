import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Search, DollarSign, CheckCircle, Clock, TrendingUp, Car, Wrench } from 'lucide-react';import { paymentsAPI, partsAPI } from '../../services/api';
import toast from 'react-hot-toast';

const STATUS_STYLE = {
  pending:   'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  completed: 'bg-green-500/20 text-green-400 border-green-500/30',
  failed:    'bg-red-500/20 text-red-400 border-red-500/30',
  refunded:  'bg-slate-500/20 text-[var(--text-secondary)] border-slate-500/30',
};

const METHOD_STYLE = {
  cash:          'bg-purple-500/20 text-purple-400',
  card:          'bg-blue-500/20 text-blue-400',
  bank_transfer: 'bg-cyan-500/20 text-cyan-400',
  online:        'bg-emerald-500/20 text-emerald-400',
};

const METHOD_LABEL = {
  cash: 'Cash', card: 'Card', bank_transfer: 'Bank Transfer', online: 'Online'
};

const ManagePayments = () => {
  const [payments, setPayments] = useState([]);
  const [stats, setStats] = useState({ totalPayments: 0, completedPayments: 0, pendingPayments: 0, totalRevenue: 0 });
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [typeTab, setTypeTab] = useState('all');

  const fetchAll = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const params = {};
      if (statusFilter) params.status = statusFilter;
      if (searchTerm.trim()) params.search = searchTerm.trim();
      const [payRes, statsRes] = await Promise.all([
        paymentsAPI.getAll(params),
        paymentsAPI.getStats(),
      ]);
      setPayments(payRes.data || []);
      if (statsRes.data) setStats(statsRes.data);
    } catch {
      if (!silent) toast.error('Failed to load payments');
    } finally {
      if (!silent) setLoading(false);
    }
  }, [searchTerm, statusFilter]);

  useEffect(() => {
    const timer = setTimeout(() => fetchAll(), 300);
    return () => clearTimeout(timer);
  }, [fetchAll]);

  useEffect(() => {
    let socket = null;
    import('socket.io-client').then(({ io }) => {
      const socketUrl = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000';
      socket = io(socketUrl, { withCredentials: true });
      socket.on("new_payment_processed", () => fetchAll(true));
      socket.on("dashboardUpdate",       () => fetchAll(true));
      socket.on("analytics_update",      () => fetchAll(true));
    });
    return () => { if (socket) socket.disconnect(); };
  }, [fetchAll]);

  const handleStatusUpdate = async (id, paymentStatus, type) => {
    // Optimistic update
    setPayments(prev => prev.map(p =>
      p._id === id ? { ...p, paymentStatus } : p
    ));
    try {
      if (type === 'part') {
        // Update paymentStatus on the PartOrder directly
        const mappedPayStatus = paymentStatus === 'completed' ? 'paid' : 'pending';
        await partsAPI.updateOrderStatus(id, { paymentStatus: mappedPayStatus });
      } else {
        await paymentsAPI.update(id, { paymentStatus });
      }
      toast.success('Payment status updated!');
      // Re-fetch to get fresh stats
      fetchAll(true);
    } catch {
      // Rollback optimistic update
      fetchAll(true);
      toast.error('Failed to update');
    }
  };

  const fetchStats = async () => {}; // kept for compat — fetchAll handles stats now

  const formatDate = (d) => {
    if (!d) return '—';
    const dt = new Date(d);
    return `${String(dt.getDate()).padStart(2,'0')}-${String(dt.getMonth()+1).padStart(2,'0')}-${dt.getFullYear()}`;
  };

  const displayed = payments.filter(p =>
    typeTab === 'all' || p._type === typeTab
  );

  const carCount  = payments.filter(p => p._type === 'car').length;
  const partCount = payments.filter(p => p._type === 'part').length;

  return (
    <div className="p-6 min-h-screen bg-[var(--bg-primary)]">
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-black text-[var(--text-primary)]">Manage Payments</h1>
          <p className="text-[var(--text-secondary)] text-sm mt-0.5">Track all car and parts payment transactions</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
          {[
            { label: 'Total Payments', value: stats.totalPayments,     icon: DollarSign,  color: 'text-[var(--text-primary)]' },
            { label: 'Completed',      value: stats.completedPayments, icon: CheckCircle, color: 'text-green-400' },
            { label: 'Pending',        value: stats.pendingPayments,   icon: Clock,       color: 'text-yellow-400' },
            { label: 'Total Revenue',  value: `PKR ${stats.totalRevenue.toLocaleString('en-PK')}`, icon: TrendingUp, color: 'text-blue-400' },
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
            { key: 'all',  label: `All (${payments.length})` },
            { key: 'car',  label: `Car Payments (${carCount})` },
            { key: 'part', label: `Part Payments (${partCount})` },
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
            <input type="text" placeholder="Search by customer name or email..." value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-[var(--bg-card)]/5 border border-[var(--border-color)] rounded-xl pl-11 pr-4 py-2.5 text-[var(--text-primary)] placeholder-slate-500 focus:outline-none focus:border-blue-500/50 transition text-sm" />
          </div>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-[#1a2235] border border-[var(--border-color)] rounded-xl px-4 py-2.5 text-[var(--text-primary)] text-sm focus:outline-none focus:border-blue-500/50">
            <option value="">All Status</option>
            <option value="pending">Pending</option>
            <option value="completed">Completed</option>
            <option value="failed">Failed</option>
            <option value="refunded">Refunded</option>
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
                      {['Type', 'Payment ID', 'Customer', 'Item', 'Amount', 'Method', 'Status', 'Date', 'Update'].map(h => (
                        <th key={h} className="text-left px-5 py-4 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/3">
                    {displayed.map((payment, i) => {
                      const isPart = payment._type === 'part';
                      return (
                        <motion.tr key={`${payment._type}_${payment._id}`}
                          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}
                          className="hover:bg-[var(--bg-card)]/2 transition">

                          {/* Type */}
                          <td className="px-5 py-4">
                            <span className={`inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full font-bold border ${isPart ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20' : 'bg-blue-500/10 text-blue-400 border-blue-500/20'}`}>
                              {isPart ? <Wrench className="w-2.5 h-2.5" /> : <Car className="w-2.5 h-2.5" />}
                              {isPart ? 'Part' : 'Car'}
                            </span>
                          </td>

                          {/* Payment ID */}
                          <td className="px-5 py-4">
                            <span className="text-xs font-mono text-[var(--text-secondary)]">
                              #{payment.transactionId || payment._id?.slice(-8)}
                            </span>
                          </td>

                          {/* Customer */}
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-2">
                              <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-xs font-bold text-white shrink-0">
                                {payment.customer?.name?.charAt(0).toUpperCase() || '?'}
                              </div>
                              <div>
                                <p className="text-sm font-semibold text-[var(--text-primary)]">{payment.customer?.name || '—'}</p>
                                <p className="text-xs text-[var(--text-secondary)]">{payment.customer?.email}</p>
                              </div>
                            </div>
                          </td>

                          {/* Item */}
                          <td className="px-5 py-4">
                            {isPart ? (
                              <div>
                                <p className="text-xs text-slate-300 truncate max-w-[120px]">{payment.partName}</p>
                                <p className="text-[10px] text-[var(--text-secondary)]">Qty: {payment.quantity}</p>
                              </div>
                            ) : (
                              <div className="flex items-center gap-2">
                                {payment.carImage ? (
                                  <img src={payment.carImage} alt="" className="w-7 h-5 object-cover rounded shrink-0" />
                                ) : (
                                  <div className="w-7 h-5 bg-blue-600/20 rounded flex items-center justify-center shrink-0">
                                    <Car className="w-3 h-3 text-blue-400" />
                                  </div>
                                )}
                                <span className="text-xs text-slate-300 truncate max-w-[100px]">{payment.carName || 'Car Order'}</span>
                              </div>
                            )}
                          </td>

                          {/* Amount */}
                          <td className="px-5 py-4">
                            <span className="text-sm font-bold text-blue-400">
                              PKR {payment.amount?.toLocaleString('en-PK')}
                            </span>
                          </td>

                          {/* Method */}
                          <td className="px-5 py-4">
                            <span className={`text-xs px-2.5 py-1 rounded-lg font-semibold ${METHOD_STYLE[payment.paymentMethod] || 'bg-slate-500/20 text-[var(--text-secondary)]'}`}>
                              {METHOD_LABEL[payment.paymentMethod] || payment.paymentMethod}
                            </span>
                          </td>

                          {/* Status */}
                          <td className="px-5 py-4">
                            <span className={`text-xs px-2.5 py-1 rounded-lg border font-semibold ${STATUS_STYLE[payment.paymentStatus] || STATUS_STYLE.pending}`}>
                              {payment.paymentStatus}
                            </span>
                          </td>

                          {/* Date */}
                          <td className="px-5 py-4">
                            <span className="text-xs text-[var(--text-secondary)]">{formatDate(payment.createdAt)}</span>
                          </td>

                          {/* Update */}
                          <td className="px-5 py-4">
                            <select value={payment.paymentStatus}
                              onChange={(e) => handleStatusUpdate(payment._id, e.target.value, payment._type)}
                              className="bg-[#1a2235] border border-[var(--border-color)] rounded-lg px-2 py-1.5 text-[var(--text-primary)] text-xs focus:outline-none focus:border-blue-500/50 cursor-pointer">
                              <option value="pending">Pending</option>
                              <option value="completed">Completed</option>
                              {!isPart && <option value="failed">Failed</option>}
                              {!isPart && <option value="refunded">Refunded</option>}
                            </select>
                          </td>
                        </motion.tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
            {displayed.length === 0 && (
              <div className="flex flex-col items-center justify-center py-16 text-slate-600">
                <DollarSign className="w-10 h-10 mb-3" />
                <p className="text-sm">No payments found</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ManagePayments;
