import { motion } from 'framer-motion';
import { Package, ChevronRight, Car, ExternalLink, Wrench } from 'lucide-react';
import { Link } from 'react-router-dom';
import OrderReceiptButton from './OrderReceiptButton';

const MyOrdersPreview = ({ orders }) => {
  const recentOrders = orders ? orders.slice(0, 4) : [];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.5 }}
      className="bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-2xl p-6 h-full mt-6"
    >
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-sm font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
          <Package className="w-4 h-4 text-purple-400" /> Recent Orders
        </h2>
        {orders?.length > 4 && (
          <Link to="/user/orders" className="text-xs text-blue-400 hover:text-blue-300 transition font-medium flex items-center gap-1">
            View All <ChevronRight className="w-3 h-3" />
          </Link>
        )}
      </div>

      {recentOrders.length > 0 ? (
        <div className="space-y-4">
          {recentOrders.map((order) => {
            const isPart = order._type === 'part';
            return (
              <div key={`${order._type}_${order._id}`}
                className="flex flex-col sm:flex-row items-start sm:items-center gap-4 bg-[var(--bg-card)]/3 border border-[var(--border-color)] rounded-xl p-4 hover:border-purple-500/30 transition">

                {/* Thumbnail — same size/shape for both */}
                <div className="w-full sm:w-24 h-20 rounded-lg overflow-hidden bg-black shrink-0 relative">
                  {isPart ? (
                    order.part?.images?.[0] ? (
                      <img src={order.part.images[0]} alt={order.part?.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-cyan-900/40 to-slate-800 flex items-center justify-center">
                        <Wrench className="w-9 h-9 text-cyan-400/60" />
                      </div>
                    )
                  ) : order.car?.images?.[0] ? (
                    <img src={order.car.images[0]} alt={order.car?.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-blue-900/40 to-slate-800 flex items-center justify-center">
                      <Car className="w-9 h-9 text-blue-400/60" />
                    </div>
                  )}
                  {/* Completed badge — same position as car */}
                  <div className="absolute top-1 left-1 px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider backdrop-blur-md bg-green-500/80 text-white">
                    completed
                  </div>
                </div>

                {/* Info — same layout as car */}
                <div className="flex-1 min-w-0 w-full">
                  <h3 className="text-[var(--text-primary)] font-semibold truncate">
                    {isPart
                      ? (order.part?.name || 'Car Part')
                      : (order.car?.title || 'Unknown Vehicle')}
                  </h3>
                  <p className="text-[var(--text-secondary)] text-xs mt-0.5">
                    Order ID: <span className="font-mono">{order._id.substring(0, 8).toUpperCase()}</span>
                  </p>
                  {isPart && (
                    <p className="text-[var(--text-secondary)] text-xs mt-0.5">
                      Qty: {order.quantity} · PKR {order.unitPrice?.toLocaleString()} each
                    </p>
                  )}
                  <p className="text-emerald-400 text-sm font-bold mt-1">
                    PKR {order.totalAmount?.toLocaleString() || order.car?.price?.toLocaleString() || 0}
                  </p>
                </div>

                {/* Actions — same as car */}
                <div className="w-full sm:w-auto shrink-0 mt-2 sm:mt-0 flex flex-col sm:flex-row gap-2">
                  {!isPart && <OrderReceiptButton order={order} />}
                  <Link
                    to="/user/orders"
                    className="w-full sm:w-auto px-4 py-2 bg-purple-500/10 hover:bg-purple-500/20 text-purple-400 text-xs font-semibold rounded-lg transition border border-purple-500/20 flex items-center justify-center gap-1.5"
                  >
                    View Details <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-10 bg-[var(--bg-card)]/5 rounded-xl border border-[var(--border-color)] border-dashed">
          <Package className="w-10 h-10 text-slate-600 mx-auto mb-2 opacity-50" />
          <p className="text-[var(--text-primary)] font-medium mb-1">No completed orders yet</p>
          <p className="text-[var(--text-secondary)] text-xs mb-3">Completed car and part orders will appear here</p>
          <div className="flex gap-2 justify-center">
            <Link to="/cars" className="inline-block bg-[var(--bg-primary)] border border-[var(--border-color)] hover:border-blue-500/50 text-[var(--text-primary)] px-4 py-2 rounded-lg text-xs font-semibold transition">
              Browse Cars
            </Link>
            <Link to="/user/parts" className="inline-block bg-[var(--bg-primary)] border border-[var(--border-color)] hover:border-cyan-500/50 text-[var(--text-primary)] px-4 py-2 rounded-lg text-xs font-semibold transition">
              Buy Parts
            </Link>
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default MyOrdersPreview;
