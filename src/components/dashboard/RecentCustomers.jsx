import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Users, Phone, Mail } from 'lucide-react';

const RecentCustomers = ({ customers }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.5 }}
      className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-2xl p-5"
    >
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-bold text-[var(--text-primary)]">Recent Customers</h2>
        <Link to="/admin/users" className="text-xs text-blue-400 hover:text-blue-300 font-semibold transition">View all →</Link>
      </div>

      {customers && customers.length > 0 ? (
        <div className="space-y-2">
          {customers.map((c, i) => (
            <motion.div 
              key={c._id} 
              initial={{ opacity: 0, x: -10 }} 
              animate={{ opacity: 1, x: 0 }} 
              transition={{ delay: 0.55 + i * 0.05 }}
              className="flex items-center justify-between p-3 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] hover:border-[var(--border-color)] transition-colors group"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-sm font-bold text-[var(--text-primary)] shadow-lg">
                  {c.avatar ? (
                    <img src={c.avatar} alt="avatar" className="w-full h-full object-cover rounded-full" />
                  ) : (
                    c.name?.charAt(0).toUpperCase()
                  )}
                </div>
                <div>
                  <p className="text-xs font-bold text-[var(--text-primary)]">{c.name}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="flex items-center gap-1 text-[9px] text-[var(--text-secondary)]"><Mail className="w-2.5 h-2.5" /> {c.email}</span>
                  </div>
                </div>
              </div>
              <div className="text-right flex flex-col items-end gap-1">
                <span className="text-[10px] text-[var(--text-secondary)]">{new Date(c.createdAt).toLocaleDateString()}</span>
                <span className="text-[9px] px-2 py-0.5 rounded-md bg-blue-500/10 text-blue-400 font-semibold border border-blue-500/20">
                  {c.totalOrders} Orders
                </span>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-10 bg-[var(--bg-primary)] rounded-xl border border-dashed border-[var(--border-color)]">
          <Users className="w-8 h-8 text-slate-600 mb-2" />
          <p className="text-xs text-[var(--text-secondary)] font-semibold">No customers yet</p>
        </div>
      )}
    </motion.div>
  );
};

export default RecentCustomers;
