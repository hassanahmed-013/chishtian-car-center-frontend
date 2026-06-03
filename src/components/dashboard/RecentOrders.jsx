import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ShoppingCart, Eye, Wrench, Car } from 'lucide-react';

const getStatusStyle = (status) => {
  const map = {
    completed: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    pending:   'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
    confirmed: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    cancelled: 'bg-red-500/10 text-red-400 border-red-500/20'
  };
  return map[status] || 'bg-slate-500/10 text-[var(--text-secondary)] border-slate-500/20';
};

const RecentOrders = ({ orders }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.45 }}
      className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-2xl p-5 lg:col-span-2"
    >
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-bold text-[var(--text-primary)]">Recent Orders</h2>
        <Link to="/admin/orders" className="text-xs text-blue-400 hover:text-blue-300 font-semibold transition">View all →</Link>
      </div>

      {orders && orders.length > 0 ? (
        <div className="overflow-x-auto">
          <div className="table-responsive-wrapper">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[var(--border-color)]">
                  <th className="px-4 py-3 text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-wider">Type</th>
                  <th className="px-4 py-3 text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-wider">Order ID</th>
                  <th className="px-4 py-3 text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-wider">Customer</th>
                  <th className="px-4 py-3 text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-wider">Item</th>
                  <th className="px-4 py-3 text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-wider">Amount (PKR)</th>
                  <th className="px-4 py-3 text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-wider">Status</th>
                  <th className="px-4 py-3 text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-wider text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#30363d]">
                {orders.map((order, i) => {
                  const isPart = order._type === 'part';
                  return (
                    <motion.tr
                      key={order._id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.5 + i * 0.05 }}
                      className="hover:bg-[var(--bg-card)]/5 transition-colors group"
                    >
                      {/* Type badge */}
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full font-bold border ${isPart ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20' : 'bg-blue-500/10 text-blue-400 border-blue-500/20'}`}>
                          {isPart ? <Wrench className="w-2.5 h-2.5" /> : <Car className="w-2.5 h-2.5" />}
                          {isPart ? 'Part' : 'Car'}
                        </span>
                      </td>

                      <td className="px-4 py-3 text-xs text-[var(--text-secondary)] font-mono">
                        #{order._id.substring(order._id.length - 6)}
                      </td>

                      <td className="px-4 py-3">
                        <p className="text-xs font-semibold text-[var(--text-primary)]">{order.customer?.name || 'N/A'}</p>
                        <p className="text-[10px] text-[var(--text-secondary)]">{new Date(order.createdAt).toLocaleDateString()}</p>
                      </td>

                      {/* Item — car image+title or part name */}
                      <td className="px-4 py-3 text-xs text-slate-300">
                        {isPart ? (
                          <div className="flex items-center gap-2">
                            {order.part?.images?.[0] ? (
                              <img src={order.part.images[0]} alt={order.part?.name} className="w-8 h-6 object-cover rounded shrink-0" />
                            ) : (
                              <div className="w-8 h-6 bg-cyan-600/20 rounded flex items-center justify-center shrink-0">
                                <Wrench className="w-3 h-3 text-cyan-400" />
                              </div>
                            )}
                            <span className="truncate max-w-[120px]">{order.part?.name || 'Part'}</span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2">
                            {order.car?.images?.[0] && (
                              <img src={order.car.images[0]} alt="car" className="w-8 h-6 object-cover rounded shrink-0" />
                            )}
                            <span className="truncate max-w-[120px]">{order.car?.title || 'Unknown Car'}</span>
                          </div>
                        )}
                      </td>

                      <td className="px-4 py-3 text-xs font-bold text-blue-400">
                        {order.totalAmount?.toLocaleString()}
                      </td>

                      <td className="px-4 py-3">
                        <span className={`text-[10px] px-2 py-1 border rounded-lg font-bold uppercase tracking-wider ${getStatusStyle(order.status)}`}>
                          {order.status}
                        </span>
                      </td>

                      <td className="px-4 py-3 text-right">
                        <Link to="/admin/orders"
                          className="inline-flex items-center justify-center p-1.5 rounded-lg bg-[var(--bg-primary)] border border-[var(--border-color)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card)]/10 transition-all opacity-0 group-hover:opacity-100">
                          <Eye className="w-3.5 h-3.5" />
                        </Link>
                      </td>
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-10 bg-[var(--bg-primary)] rounded-xl border border-dashed border-[var(--border-color)]">
          <ShoppingCart className="w-8 h-8 text-slate-600 mb-2" />
          <p className="text-xs text-[var(--text-secondary)] font-semibold">No orders placed yet</p>
        </div>
      )}
    </motion.div>
  );
};

export default RecentOrders;
