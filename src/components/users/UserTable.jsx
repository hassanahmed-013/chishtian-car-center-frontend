import { motion } from 'framer-motion';
import { Mail, Phone, Calendar, Eye, Edit2, Trash2, Power, PowerOff, Search } from 'lucide-react';

const ROLE_STYLE = {
  admin:    'bg-red-500/10 text-red-400 border-red-500/30 hover:border-red-500/50',
  customer: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30 hover:border-emerald-500/50',
  sales:    'bg-blue-500/10 text-blue-400 border-blue-500/30 hover:border-blue-500/50',
  hr:       'bg-purple-500/10 text-purple-400 border-purple-500/30 hover:border-purple-500/50',
};

export default function UserTable({ users, loading, onView, onEdit, onDelete, onUpdateRole, onToggleStatus, onSort, sortConfig }) {
  if (loading) {
    return (
      <div className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-2xl overflow-hidden">
        <div className="p-4 space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-16 bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-xl relative overflow-hidden">
              <div className="absolute inset-0 -translate-x-full animate-[shimmer_2s_infinite] bg-gradient-to-r from-transparent via-[#30363d]/30 to-transparent" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  const renderSortArrow = (key) => {
    if (sortConfig.key !== key) return <span className="text-[#30363d] ml-1">⇅</span>;
    return sortConfig.direction === 'asc' ? <span className="text-blue-400 ml-1">↑</span> : <span className="text-blue-400 ml-1">↓</span>;
  };

  return (
    <div className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-2xl overflow-hidden shadow-xl">
      <div className="overflow-x-auto custom-scrollbar">
        <table className="w-full text-left border-collapse min-w-[900px]">
          <thead>
            <tr className="border-b border-[var(--border-color)] bg-[var(--bg-primary)]/50 text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider">
              <th className="px-6 py-4 cursor-pointer hover:text-[var(--text-primary)] transition" onClick={() => onSort('name')}>
                User {renderSortArrow('name')}
              </th>
              <th className="px-6 py-4">Contact</th>
              <th className="px-6 py-4 cursor-pointer hover:text-[var(--text-primary)] transition" onClick={() => onSort('role')}>
                Role {renderSortArrow('role')}
              </th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4 cursor-pointer hover:text-[var(--text-primary)] transition" onClick={() => onSort('createdAt')}>
                Joined {renderSortArrow('createdAt')}
              </th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#30363d]/50">
            {users.map((user, i) => {
              const isActive = user.status !== 'suspended';
              
              return (
                <motion.tr
                  key={user._id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="hover:bg-[#30363d]/20 transition-colors group"
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full overflow-hidden bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center text-sm font-bold text-[var(--text-primary)] shrink-0 border border-[var(--border-color)] group-hover:border-blue-500/50 transition-colors shadow-lg">
                        {user.avatar ? (
                          <img src={user.avatar} alt="" className="w-full h-full object-cover" />
                        ) : (
                          (user.name || '?').charAt(0).toUpperCase()
                        )}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-[var(--text-primary)] group-hover:text-blue-400 transition-colors">{user.name}</p>
                        <p className="text-xs text-[var(--text-secondary)]">{user.city || 'No city provided'}</p>
                      </div>
                    </div>
                  </td>
                  
                  <td className="px-6 py-4">
                    <div className="flex flex-col gap-1.5">
                      <div className="flex items-center gap-2 text-xs text-[#e6edf3]">
                        <Mail className="w-3.5 h-3.5 text-[var(--text-secondary)]" />
                        {user.email}
                      </div>
                      {user.phone && (
                        <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                          <Phone className="w-3.5 h-3.5" />
                          {user.phone}
                        </div>
                      )}
                    </div>
                  </td>

                  <td className="px-6 py-4">
                    <select
                      value={user.role}
                      onChange={(e) => onUpdateRole(user._id, e.target.value)}
                      className={`text-xs font-bold px-3 py-1.5 rounded-lg border outline-none cursor-pointer transition-all ${ROLE_STYLE[user.role] || ROLE_STYLE.customer}`}
                    >
                      <option value="customer" className="bg-[var(--bg-card)] text-[var(--text-primary)]">Customer</option>
                      <option value="admin" className="bg-[var(--bg-card)] text-[var(--text-primary)]">Admin</option>
                      <option value="sales" className="bg-[var(--bg-card)] text-[var(--text-primary)]">Sales</option>
                      <option value="hr" className="bg-[var(--bg-card)] text-[var(--text-primary)]">HR</option>
                    </select>
                  </td>

                  <td className="px-6 py-4">
                    <button
                      onClick={() => onToggleStatus(user._id, isActive ? 'suspended' : 'active')}
                      className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-bold transition-all ${
                        isActive 
                          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/20' 
                          : 'bg-red-500/10 text-red-400 border-red-500/30 hover:bg-red-500/20'
                      }`}
                      title={isActive ? "Suspend User" : "Activate User"}
                    >
                      {isActive ? <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> : <span className="w-1.5 h-1.5 rounded-full bg-red-400" />}
                      {isActive ? 'Active' : 'Suspended'}
                    </button>
                  </td>

                  <td className="px-6 py-4">
                    <div className="flex flex-col gap-1 text-xs text-[var(--text-secondary)]">
                      <div className="flex items-center gap-1.5 text-[#e6edf3]">
                        <Calendar className="w-3.5 h-3.5" />
                        {new Date(user.createdAt).toLocaleDateString()}
                      </div>
                      {user.lastLogin && (
                        <span>Login: {new Date(user.lastLogin).toLocaleDateString()}</span>
                      )}
                    </div>
                  </td>

                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => onView(user)} className="p-1.5 bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-lg text-blue-400 hover:bg-blue-500/20 hover:border-blue-500/30 transition tooltip" title="View Profile">
                        <Eye className="w-4 h-4" />
                      </button>
                      <button onClick={() => onEdit(user)} className="p-1.5 bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-lg text-amber-400 hover:bg-amber-500/20 hover:border-amber-500/30 transition tooltip" title="Edit User">
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button onClick={() => onDelete(user._id)} className="p-1.5 bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-lg text-red-400 hover:bg-red-500/20 hover:border-red-500/30 transition tooltip" title="Delete User">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </motion.tr>
              );
            })}
          </tbody>
        </table>
      </div>
      
      {users.length === 0 && !loading && (
        <div className="flex flex-col items-center justify-center py-20 text-center bg-[var(--bg-primary)]/50">
          <div className="w-16 h-16 bg-[var(--bg-card)] border border-[var(--border-color)] rounded-full flex items-center justify-center mb-4">
            <Search className="w-6 h-6 text-[var(--text-secondary)]" />
          </div>
          <h3 className="text-[var(--text-primary)] font-bold mb-1">No users found</h3>
          <p className="text-sm text-[var(--text-secondary)]">Try adjusting your search or filters.</p>
        </div>
      )}
    </div>
  );
}
