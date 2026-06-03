import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, Shield, User, Download, Plus, Search, ChevronLeft, ChevronRight, WifiOff, AlertCircle, RefreshCw } from 'lucide-react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import UserTable from '../../components/users/UserTable';
import ViewUserModal from '../../components/users/ViewUserModal';
import EditUserModal from '../../components/users/EditUserModal';
import AddUserModal from '../../components/users/AddUserModal';

const CountUp = ({ end, duration = 1 }) => {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (end === undefined || isNaN(end)) return;
    let startTime = null;
    let animationFrame;
    const startValue = count;
    const step = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / (duration * 1000), 1);
      const ease = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      setCount(startValue + (end - startValue) * ease);
      if (progress < 1) animationFrame = requestAnimationFrame(step);
      else setCount(end);
    };
    animationFrame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(animationFrame);
  }, [end, duration]);
  return <span>{Math.floor(count) || 0}</span>;
};

const KPICard = ({ title, value, color, icon: Icon }) => {
  const styles = {
    blue: 'from-blue-500/20 text-blue-400 border-blue-500/30 hover:border-blue-400 hover:shadow-[0_0_20px_rgba(59,130,246,0.2)]',
    red: 'from-red-500/20 text-red-400 border-red-500/30 hover:border-red-400 hover:shadow-[0_0_20px_rgba(239,68,68,0.2)]',
    green: 'from-emerald-500/20 text-emerald-400 border-emerald-500/30 hover:border-emerald-400 hover:shadow-[0_0_20px_rgba(16,185,129,0.2)]',
    purple: 'from-purple-500/20 text-purple-400 border-purple-500/30 hover:border-purple-400 hover:shadow-[0_0_20px_rgba(168,85,247,0.2)]',
  };
  const style = styles[color];

  return (
    <div className={`bg-[var(--bg-card)] border rounded-2xl p-5 relative overflow-hidden transition-all duration-300 group ${style}`}>
      <div className={`absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl ${style.split(' ')[0]} to-transparent rounded-full blur-2xl opacity-40`} />
      <div className="relative z-10 flex items-start justify-between">
        <div>
          <p className="text-sm font-semibold text-[var(--text-secondary)] mb-1">{title}</p>
          <p className="text-3xl font-black text-[var(--text-primary)]"><CountUp end={value || 0} /></p>
        </div>
        <div className={`p-2.5 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] ${style.split(' ')[1]}`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
    </div>
  );
};

export default function ManageUsers() {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState({ total: 0, admins: 0, customers: 0, staff: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [limit] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [sortConfig, setSortConfig] = useState({ key: 'createdAt', direction: 'desc' });

  const [live, setLive] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(0);
  const [failCount, setFailCount] = useState(0);
  const intervalRef = useRef(null);
  const tickRef = useRef(null);

  const [viewUser, setViewUser] = useState(null);
  const [editUser, setEditUser] = useState(null);
  const [isAddOpen, setIsAddOpen] = useState(false);

  const fetchData = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const [usersRes, statsRes] = await Promise.all([
        api.get(`/admin/users?page=${page}&limit=${limit}&search=${searchTerm}&role=${roleFilter}`).catch(() => ({ data: [] })),
        api.get(`/admin/users/stats`).catch(() => ({ data: { total: 0, admins: 0, customers: 0, staff: 0 } }))
      ]);

      let fetchedUsers = usersRes.data.users || usersRes.data || [];
      if (!Array.isArray(fetchedUsers)) fetchedUsers = [];

      fetchedUsers.sort((a, b) => {
        if (a[sortConfig.key] < b[sortConfig.key]) return sortConfig.direction === 'asc' ? -1 : 1;
        if (a[sortConfig.key] > b[sortConfig.key]) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
      });

      setUsers(fetchedUsers);
      setTotalPages(usersRes.data.pages || 1);
      setStats(statsRes.data || { total: 0, admins: 0, customers: 0, staff: 0 });
      
      setLastUpdated(0);
      setLive(true);
      setError(null);
      setFailCount(0);
    } catch (err) {
      console.error('Fetch data failed:', err);
      if (err.response?.status === 401) {
        toast.error('Session expired. Redirecting to login.');
        return navigate('/admin/login');
      }
      setLive(false);
      setFailCount(prev => prev + 1);
      if (!silent) setError('Failed to load users. Please try again.');
    } finally {
      if (!silent) setLoading(false);
    }
  }, [page, limit, searchTerm, roleFilter, sortConfig, navigate]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchData();
    }, 300);
    return () => clearTimeout(timer);
  }, [fetchData]);

  useEffect(() => {
    clearInterval(intervalRef.current);
    if (failCount >= 3) return;

    intervalRef.current = setInterval(() => {
      fetchData(true);
    }, 60000);
    return () => clearInterval(intervalRef.current);
  }, [fetchData, failCount]);

  useEffect(() => {
    clearInterval(tickRef.current);
    if (live) {
      tickRef.current = setInterval(() => setLastUpdated(s => s + 1), 1000);
    }
    return () => clearInterval(tickRef.current);
  }, [live]);

  const handleSort = (key) => {
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  const handleUpdateRole = async (id, role) => {
    try {
      await api.put(`/admin/users/${id}/role`, { role });
      setUsers(prev => prev.map(u => u._id === id ? { ...u, role } : u));
      toast.success('User role updated successfully');
    } catch {
      toast.error('Failed to update role');
    }
  };

  const handleToggleStatus = async (id, status) => {
    try {
      await api.put(`/admin/users/${id}/status`, { status });
      setUsers(prev => prev.map(u => u._id === id ? { ...u, status } : u));
      toast.success(`User account ${status === 'active' ? 'activated' : 'suspended'}`);
      if (viewUser && viewUser._id === id) {
        setViewUser(prev => ({ ...prev, status }));
      }
    } catch {
      toast.error('Failed to update status');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this user? This cannot be undone.')) return;
    try {
      await api.delete(`/admin/users/${id}`);
      toast.success('User deleted successfully');
      fetchData(true);
    } catch {
      toast.error('Failed to delete user');
    }
  };

  const exportCSV = () => {
    const headers = ['Name,Email,Phone,City,Role,Status,Joined Date'];
    const rows = users.map(u => 
      `"${u.name||''}","${u.email||''}","${u.phone||''}","${u.city||''}","${u.role||''}","${u.status||'active'}","${new Date(u.createdAt).toISOString()}"`
    );
    const csvContent = "data:text/csv;charset=utf-8," + headers.concat(rows).join("\n");
    const link = document.createElement("a");
    link.href = encodeURI(csvContent);
    link.download = `users_export_${new Date().getTime()}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] p-6 space-y-8 font-sans">
      
      {error && (
        <div className="bg-red-500/10 border border-red-500/50 rounded-xl p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-red-400" />
            <span className="text-red-400 font-bold">{error}</span>
          </div>
          <button onClick={() => fetchData()} className="px-4 py-2 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 transition flex items-center gap-2">
            <RefreshCw className="w-4 h-4" /> Retry
          </button>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-black tracking-tight">System Users</h1>
            {live ? (
              <div className="flex items-center gap-1.5 px-3 py-1 bg-emerald-500/10 border border-emerald-500/30 rounded-full shadow-[0_0_10px_rgba(16,185,129,0.2)]">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping absolute" />
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 relative" />
                <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">Live</span>
              </div>
            ) : (
              <div className="flex items-center gap-2 px-3 py-1 bg-red-500/10 border border-red-500/30 rounded-full">
                <WifiOff className="w-3.5 h-3.5 text-red-400" />
                <span className="text-xs font-bold text-red-400 uppercase tracking-wider">
                  {failCount >= 3 ? 'Disconnected' : 'Reconnecting...'}
                </span>
                {failCount >= 3 && (
                  <button onClick={() => fetchData()} className="ml-2 text-red-300 hover:text-[var(--text-primary)] transition">
                    <RefreshCw className="w-3 h-3" />
                  </button>
                )}
              </div>
            )}
          </div>
          <div className="flex items-center gap-2 mt-2 text-sm text-[var(--text-secondary)]">
            <span>Manage accounts and roles</span>
            {live && (
              <>
                <span className="text-[#30363d]">•</span>
                <span className="text-[var(--text-secondary)]">Updated {lastUpdated}s ago</span>
              </>
            )}
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <button onClick={exportCSV} className="flex items-center gap-2 px-4 py-2 bg-[var(--bg-card)] border border-[var(--border-color)] rounded-xl text-sm font-semibold hover:bg-[#30363d]/50 hover:text-[var(--text-primary)] transition shadow-lg">
            <Download className="w-4 h-4" /> Export CSV
          </button>
          <button onClick={() => setIsAddOpen(true)} className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-[var(--text-primary)] rounded-xl text-sm font-semibold transition shadow-[0_0_15px_rgba(37,99,235,0.4)]">
            <Plus className="w-4 h-4" /> Add New User
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <KPICard title="Total Users" value={stats?.total} color="blue" icon={Users} />
        <KPICard title="Administrators" value={stats?.admins} color="red" icon={Shield} />
        <KPICard title="Customers" value={stats?.customers} color="green" icon={User} />
        <KPICard title="Staff" value={stats?.staff} color="purple" icon={Users} />
      </div>

      {/* Filters Area */}
      <div className="flex flex-col sm:flex-row gap-4 bg-[var(--bg-card)] border border-[var(--border-color)] rounded-2xl p-4">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-secondary)]" />
          <input 
            type="text" 
            placeholder="Search users by name, email, or phone..." 
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setPage(1);
            }}
            className="w-full bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-xl pl-11 pr-4 py-2.5 text-[var(--text-primary)] placeholder-[#8b949e] focus:outline-none focus:border-blue-500/50 transition text-sm shadow-inner" 
          />
        </div>
        <select 
          value={roleFilter} 
          onChange={(e) => {
            setRoleFilter(e.target.value);
            setPage(1);
          }}
          className="bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-xl px-4 py-2.5 text-sm font-semibold text-[var(--text-primary)] focus:outline-none focus:border-blue-500/50 cursor-pointer min-w-[150px]"
        >
          <option value="all">All Roles</option>
          <option value="admin">Admins</option>
          <option value="customer">Customers</option>
          <option value="sales">Sales</option>
          <option value="hr">HR</option>
        </select>
      </div>

      {/* Data Table */}
      <UserTable 
        users={users} 
        loading={loading && users.length === 0} 
        onView={setViewUser}
        onEdit={setEditUser}
        onDelete={handleDelete}
        onUpdateRole={handleUpdateRole}
        onToggleStatus={handleToggleStatus}
        onSort={handleSort}
        sortConfig={sortConfig}
      />

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between bg-[var(--bg-card)] border border-[var(--border-color)] rounded-2xl p-4">
          <p className="text-sm text-[var(--text-secondary)]">
            Showing page <span className="font-bold text-[var(--text-primary)]">{page}</span> of <span className="font-bold text-[var(--text-primary)]">{totalPages}</span>
          </p>
          <div className="flex items-center gap-2">
            <button 
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1 || loading}
              className="p-2 bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-lg text-[var(--text-primary)] disabled:opacity-50 hover:bg-[#30363d]/50 transition"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button 
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              disabled={page === totalPages || loading}
              className="p-2 bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-lg text-[var(--text-primary)] disabled:opacity-50 hover:bg-[#30363d]/50 transition"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      {/* Modals */}
      <ViewUserModal 
        user={viewUser} 
        isOpen={!!viewUser} 
        onClose={() => setViewUser(null)} 
        onToggleStatus={handleToggleStatus}
      />

      <EditUserModal 
        user={editUser} 
        isOpen={!!editUser} 
        onClose={() => setEditUser(null)}
        onUpdate={() => fetchData(true)}
      />

      <AddUserModal
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        onAdd={() => fetchData(true)}
      />
    </div>
  );
}
