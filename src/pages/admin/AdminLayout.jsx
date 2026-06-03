import { Link, Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Car, ShoppingCart, Users, DollarSign,
  Package, LogOut, Menu, X, FileText, Calendar,
  TrendingUp, Wrench, Bell, Search, ChevronRight, Camera, MessageSquare, Briefcase, Banknote, UserPlus, Receipt, Gauge
} from 'lucide-react';
import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { authAPI } from '../../services/api';
import Header from '../../components/layout/Header';

const AdminLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [avatarLoading, setAvatarLoading] = useState(false);
  const fileInputRef = useRef(null);
  const { user, logout, updateProfile, syncUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleAvatarChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { alert('Image must be under 5MB'); return; }
    setAvatarLoading(true);
    try {
      const formData = new FormData();
      formData.append('avatar', file);
      const res = await authAPI.uploadAvatar(formData);
      syncUser(res.data.user);
    } catch (err) {
      alert(err.response?.data?.message || 'Upload failed');
    } finally {
      setAvatarLoading(false);
      e.target.value = '';
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isActive = (path) => location.pathname === path;

  const menuGroups = [
    {
      label: 'Overview',
      items: [
        { path: '/admin/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
        { path: '/admin/analytics', icon: TrendingUp, label: 'Analytics' },
      ]
    },
    {
      label: 'Sales & Inventory',
      items: [
        { path: '/admin/cars', icon: Car, label: 'Cars' },
        { path: '/admin/inventory', icon: Package, label: 'Inventory' },
        { path: '/admin/orders', icon: ShoppingCart, label: 'Orders' },
        { path: '/admin/leads', icon: UserPlus, label: 'CRM Leads' },
      ]
    },
    {
      label: 'Finance & HR',
      items: [
        { path: '/admin/payments', icon: DollarSign, label: 'Payments' },
        { path: '/admin/vehicle-expenses', icon: Gauge, label: 'Vehicle Costs' },
        { path: '/admin/expenses', icon: Receipt, label: 'Expenses' },
        { path: '/admin/employees', icon: Briefcase, label: 'Employees' },
        { path: '/admin/salaries', icon: Banknote, label: 'Payroll' },
        { path: '/admin/reports', icon: FileText, label: 'Reports' },
      ]
    },
    {
      label: 'Operations',
      items: [
        { path: '/admin/appointments', icon: Calendar, label: 'Appointments' },
        { path: '/admin/services', icon: Wrench, label: 'Services' },
        { path: '/admin/users', icon: Users, label: 'System Users' },
        { path: '/admin/inquiries', icon: MessageSquare, label: 'Inquiries' },
      ]
    },
  ];

  return (
    <div className="flex h-screen bg-[var(--bg-primary)] dark:bg-[var(--bg-primary)] text-[var(--text-primary)] dark:text-[var(--text-primary)] overflow-hidden transition-colors duration-300">
      
      {/* Mobile Backdrop */}
      <AnimatePresence>
        {mobileSidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setMobileSidebarOpen(false)}
            className="fixed inset-0 bg-black/60 z-40 md:hidden backdrop-blur-sm"
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <motion.aside
        animate={{ width: sidebarOpen ? 240 : 72 }}
        transition={{ duration: 0.3, ease: 'easeInOut' }}
        className={`fixed md:relative flex flex-col bg-[var(--bg-sidebar)] border-r border-[var(--sidebar-border)] shrink-0 z-50 transition-transform duration-300 h-full ${
          mobileSidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        {/* Logo */}
        <div className="flex items-center justify-between px-4 h-16 border-b border-[var(--sidebar-border)]">
          <AnimatePresence>
            {sidebarOpen && (
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="flex items-center gap-2.5"
              >
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center shadow-[0_0_15px_rgba(59,130,246,0.5)]">
                  <Car className="w-4 h-4 text-white" />
                </div>
                <div>
                  <p className="text-sm font-bold text-[var(--text-primary)] leading-none">Chishtian</p>
                  <p className="text-[10px] text-[var(--text-secondary)] leading-none mt-0.5">Admin Panel</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          <button
            onClick={() => {
              if (window.innerWidth < 768) {
                setMobileSidebarOpen(false);
              } else {
                setSidebarOpen(!sidebarOpen);
              }
            }}
            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-[var(--sidebar-hover-bg)] transition text-[var(--sidebar-text)] hover:text-[var(--text-primary)]"
          >
            <X className="w-4 h-4 md:hidden" />
            <span className="hidden md:block">
              {sidebarOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </span>
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-4 px-2 space-y-6 scrollbar-hide">
          {menuGroups.map((group) => (
            <div key={group.label}>
              <AnimatePresence>
                {sidebarOpen && (
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="text-[10px] font-bold text-[var(--sidebar-section-label)] uppercase tracking-widest px-3 mb-2"
                  >
                    {group.label}
                  </motion.p>
                )}
              </AnimatePresence>
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = isActive(item.path);
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      title={!sidebarOpen ? item.label : undefined}
                      className={`relative flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group border-l-2 ${
                        active
                          ? 'bg-[var(--sidebar-active-bg)] text-[var(--sidebar-text-active)] border-blue-500 font-semibold'
                          : 'border-transparent text-[var(--sidebar-text)] hover:text-[var(--text-primary)] hover:bg-[var(--sidebar-hover-bg)]'
                      }`}
                    >
                      <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-blue-500' : ''}`} />
                      <AnimatePresence>
                        {sidebarOpen && (
                          <motion.span
                            initial={{ opacity: 0, x: -5 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -5 }}
                            className="text-sm font-medium"
                          >
                            {item.label}
                          </motion.span>
                        )}
                      </AnimatePresence>
                      {active && sidebarOpen && (
                        <ChevronRight className="w-3 h-3 ml-auto text-blue-400" />
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* User */}
        <div className="p-3 border-t border-[var(--sidebar-border)]">
          <div className={`flex items-center gap-3 p-2 rounded-xl hover:bg-[var(--sidebar-hover-bg)] transition cursor-pointer ${!sidebarOpen ? 'justify-center' : ''}`}>
            <div className="relative shrink-0">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-xs font-bold overflow-hidden">
                {user?.avatar
                  ? <img src={user.avatar} alt="avatar" className="w-full h-full object-cover" />
                  : <span>{user?.name?.charAt(0).toUpperCase()}</span>
                }
              </div>
              <button onClick={() => fileInputRef.current?.click()}
                className="absolute -bottom-0.5 -right-0.5 w-4 h-4 bg-blue-600 rounded-full flex items-center justify-center hover:bg-blue-500 transition">
                {avatarLoading
                  ? <svg className="animate-spin w-2.5 h-2.5 text-white" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>
                  : <Camera className="w-2.5 h-2.5 text-white" />
                }
              </button>
              <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
            </div>
            <AnimatePresence>
              {sidebarOpen && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex-1 min-w-0"
                >
                  <p className="text-xs font-semibold text-[var(--text-primary)] truncate">{user?.name}</p>
                  <p className="text-[10px] text-[var(--sidebar-text)] capitalize">{user?.role}</p>
                </motion.div>
              )}
            </AnimatePresence>
            {sidebarOpen && (
              <button
                onClick={handleLogout}
                className="p-1.5 rounded-lg hover:bg-red-500/20 text-[var(--sidebar-text)] hover:text-red-400 transition"
                title="Logout"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          {!sidebarOpen && (
            <button
              onClick={handleLogout}
              className="w-full mt-2 p-2 rounded-xl hover:bg-red-500/10 text-[var(--sidebar-text)] hover:text-red-400 transition flex items-center justify-center"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
      </motion.aside>

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-hidden w-full">
        {/* Top bar */}
        <div className="flex items-center bg-[var(--bg-card)] border-b border-[var(--border-color)]">
          <button
            onClick={() => setMobileSidebarOpen(true)}
            className="md:hidden ml-4 p-2 rounded-lg hover:bg-slate-800 text-[var(--text-primary)] transition"
          >
            <Menu className="w-6 h-6" />
          </button>
          <div className="flex-1">
            <Header />
          </div>
        </div>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto bg-[var(--bg-primary)] dark:bg-[var(--bg-primary)] transition-colors duration-300">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
