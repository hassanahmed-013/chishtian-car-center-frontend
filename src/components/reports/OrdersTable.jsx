import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, ChevronLeft, ChevronRight, Eye, X, Car, Wrench } from 'lucide-react';
import { reportsAPI } from '../../services/api';
import toast from 'react-hot-toast';

const STATUS_STYLE = {
  completed: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  pending:   'bg-yellow-500/15 text-yellow-400 border-yellow-500/30',
  cancelled: 'bg-red-500/15 text-red-400 border-red-500/30',
  confirmed: 'bg-blue-500/15 text-blue-400 border-blue-500/30',
};

const OrderModal = ({ order, onClose }) => {
  if (!order) return null;
  const isPart = order._type === 'part';
  const rows = isPart ? [
    ['Customer',    order.customer?.name || 'N/A'],
    ['Email',       order.customer?.email || '—'],
    ['Phone',       order.customer?.phone || '—'],
    ['Part',        order.part?.name || '—'],
    ['Part No.',    order.part?.partNumber || '—'],
    ['Quantity',    String(order.quantity || 1)],
    ['Unit Price',  `PKR ${(order.unitPrice || 0).toLocaleString('en-PK')}`],
    ['Amount',      `PKR ${(order.totalAmount || 0).toLocaleString('en-PK')}`],
    ['Status',      order.status],
    ['Payment',     order.paymentStatus],
    ['Method',      order.paymentMethod],
    ['Delivery',    order.deliveryAddress?.city ? `${order.deliveryAddress.street || ''}, ${order.deliveryAddress.city}` : '—'],
    ['Date',        new Date(order.createdAt).toLocaleDateString('en-PK')],
    ['Notes',       order.notes || '—'],
  ] : [
    ['Customer',    order.customer?.name || 'N/A'],
    ['Email',       order.customer?.email || '—'],
    ['Phone',       order.customer?.phone || '—'],
    ['Car',         order.car?.title || '—'],
    ['Amount',      `PKR ${(order.totalAmount || 0).toLocaleString('en-PK')}`],
    ['Status',      order.status],
    ['Payment',     order.paymentStatus],
    ['Method',      order.paymentMethod],
    ['Date',        new Date(order.createdAt).toLocaleDateString('en-PK')],
    ['Notes',       order.notes || '—'],
  ];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      onClick={onClose}>
      <motion.div initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95 }}
        className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-2xl w-full max-w-md p-6 max-h-[85vh] overflow-y-auto"
        onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-black text-[var(--text-primary)]">Order #{order._id?.slice(-6).toUpperCase()}</h3>
            <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold border ${isPart ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20' : 'bg-blue-500/10 text-blue-400 border-blue-500/20'}`}>
              {isPart ? 'Part' : 'Car'}
            </span>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-[var(--bg-card)]/5 text-[var(--text-secondary)] transition"><X className="w-4 h-4" /></button>
        </div>
        <div className="space-y-3">
          {rows.map(([k, v]) => (
            <div key={k} className="flex items-start gap-3">
              <span className="text-xs text-[var(--text-secondary)] w-24 shrink-0 pt-0.5">{k}</span>
              <span className="text-sm text-[var(--text-primary)] font-medium">{v}</span>
            </div>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
};

const OrdersTable = ({ period }) => {
  const [orders, setOrders] = useState([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const res = await reportsAPI.getOrdersBreakdown({ period, page, limit: 10, status, search });
      setOrders(res.data.orders);
      setTotal(res.data.total);
      setPages(res.data.pages);
    } catch { toast.error('Failed to load orders'); }
    finally { setLoading(false); }
  }, [period, page, status, search]);

  useEffect(() => { setPage(1); }, [period, status, search]);
  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  return (
    <div className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-2xl overflow-hidden">
      {/* Toolbar */}
      <div className="flex items-center justify-between gap-3 p-4 border-b border-[var(--border-color)] flex-wrap">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-bold text-[var(--text-primary)]">Orders Breakdown</h2>
          <span className="text-xs text-[var(--text-secondary)] bg-[var(--bg-card)]/5 px-2 py-0.5 rounded-full">{total} total</span>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[var(--text-secondary)]" />
            <input type="text" placeholder="Search customer or ID..." value={search}
              onChange={e => setSearch(e.target.value)}
              className="bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-lg pl-9 pr-4 py-1.5 text-[var(--text-primary)] text-xs focus:outline-none focus:border-blue-500/50 w-48 transition" />
          </div>
          <select value={status} onChange={e => setStatus(e.target.value)}
            className="bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-lg px-3 py-1.5 text-[var(--text-primary)] text-xs focus:outline-none focus:border-blue-500/50">
            <option value="all">All Status</option>
            <option value="completed">Completed</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-[var(--border-color)]">
              {['Type','Order ID','Customer','Item','Amount','Status','Date','Action'].map(h => (
                <th key={h} className="text-left px-4 py-3 text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-wider">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#21262d]">
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <tr key={i} className="animate-pulse">
                  {Array.from({ length: 8 }).map((_, j) => (
                    <td key={j} className="px-4 py-3"><div className="h-4 bg-[var(--bg-card)]/5 rounded" /></td>
                  ))}
                </tr>
              ))
            ) : orders.length === 0 ? (
              <tr><td colSpan={8} className="px-4 py-12 text-center text-slate-600 text-sm">No orders found</td></tr>
            ) : orders.map((order, i) => {
              const isPart = order._type === 'part';
              return (
              <motion.tr key={order._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.02 }}
                className={`hover:bg-[var(--bg-card)]/2 transition ${i % 2 === 0 ? '' : 'bg-[var(--bg-card)]/[0.01]'}`}>
                {/* Type */}
                <td className="px-4 py-3">
                  <span className={`inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full font-bold border ${isPart ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20' : 'bg-blue-500/10 text-blue-400 border-blue-500/20'}`}>
                    {isPart ? <Wrench className="w-2.5 h-2.5" /> : <Car className="w-2.5 h-2.5" />}
                    {isPart ? 'Part' : 'Car'}
                  </span>
                </td>
                <td className="px-4 py-3 text-xs font-mono text-[var(--text-secondary)]">#{order._id?.slice(-6).toUpperCase()}</td>
                <td className="px-4 py-3">
                  <p className="text-xs font-semibold text-[var(--text-primary)]">{order.customer?.name || '—'}</p>
                  <p className="text-[10px] text-[var(--text-secondary)]">{order.customer?.email}</p>
                </td>
                {/* Item — car or part */}
                <td className="px-4 py-3">
                  {isPart ? (
                    <div className="flex items-center gap-2">
                      {order.part?.images?.[0] ? (
                        <img src={order.part.images[0]} alt={order.part?.name} className="w-7 h-5 object-cover rounded shrink-0" />
                      ) : (
                        <div className="w-7 h-5 bg-cyan-900/20 rounded flex items-center justify-center shrink-0">
                          <Wrench className="w-3 h-3 text-cyan-600" />
                        </div>
                      )}
                      <span className="text-xs text-slate-300 truncate max-w-[100px]">{order.part?.name || '—'}</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      {order.car?.images?.[0]
                        ? <img src={order.car.images[0]} alt="" className="w-7 h-5 object-cover rounded shrink-0" />
                        : <div className="w-7 h-5 bg-blue-900/20 rounded flex items-center justify-center shrink-0"><Car className="w-3 h-3 text-slate-600" /></div>
                      }
                      <span className="text-xs text-slate-300 truncate max-w-[100px]">{order.car?.title || '—'}</span>
                    </div>
                  )}
                </td>
                <td className="px-4 py-3 text-xs font-bold text-blue-400">PKR {(order.totalAmount || 0).toLocaleString('en-PK')}</td>
                <td className="px-4 py-3">
                  <span className={`text-[10px] px-2.5 py-1 rounded-full font-semibold border ${STATUS_STYLE[order.status] || STATUS_STYLE.pending}`}>
                    {order.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-xs text-[var(--text-secondary)]">{new Date(order.createdAt).toLocaleDateString('en-PK')}</td>
                <td className="px-4 py-3">
                  <button onClick={() => setSelected(order)}
                    className="flex items-center gap-1 px-2.5 py-1.5 bg-blue-600/15 hover:bg-blue-600/25 text-blue-400 rounded-lg text-[10px] font-semibold transition">
                    <Eye className="w-3 h-3" /> View
                  </button>
                </td>
              </motion.tr>
            );})}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {pages > 1 && (
        <div className="flex items-center justify-between px-4 py-3 border-t border-[var(--border-color)]">
          <span className="text-xs text-[var(--text-secondary)]">Page {page} of {pages}</span>
          <div className="flex items-center gap-1">
            <button onClick={() => setPage(p => Math.max(1, p-1))} disabled={page === 1}
              className="p-1.5 rounded-lg bg-[var(--bg-card)]/5 hover:bg-[var(--bg-card)]/10 text-[var(--text-secondary)] disabled:opacity-30 transition">
              <ChevronLeft className="w-4 h-4" />
            </button>
            {Array.from({ length: Math.min(pages, 5) }, (_, i) => {
              const n = page <= 3 ? i+1 : page - 2 + i;
              if (n < 1 || n > pages) return null;
              return (
                <button key={n} onClick={() => setPage(n)}
                  className={`w-7 h-7 rounded-lg text-xs font-semibold transition ${n === page ? 'bg-blue-600 text-[var(--text-primary)]' : 'bg-[var(--bg-card)]/5 text-[var(--text-secondary)] hover:bg-[var(--bg-card)]/10'}`}>
                  {n}
                </button>
              );
            })}
            <button onClick={() => setPage(p => Math.min(pages, p+1))} disabled={page === pages}
              className="p-1.5 rounded-lg bg-[var(--bg-card)]/5 hover:bg-[var(--bg-card)]/10 text-[var(--text-secondary)] disabled:opacity-30 transition">
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      <AnimatePresence>
        {selected && <OrderModal order={selected} onClose={() => setSelected(null)} />}
      </AnimatePresence>
    </div>
  );
};

export default OrdersTable;
