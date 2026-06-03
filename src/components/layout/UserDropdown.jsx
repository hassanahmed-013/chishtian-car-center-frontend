import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { User, Settings, Palette, LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const UserDropdown = () => {
  const { user, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  // Click outside to close
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const basePath = user?.role === 'admin' ? '/admin' : '';

  const go = (path) => {
    setIsOpen(false);
    navigate(path);
  };

  const handleLogout = async () => {
    setIsOpen(false);
    await logout();
    navigate(user?.role === 'admin' ? '/admin/login' : '/login');
  };

  const getRoleBadge = (role) => {
    switch (role?.toLowerCase()) {
      case 'admin': return 'bg-red-500/10 text-red-400 border-red-500/20';
      case 'staff': return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
      case 'hr': return 'bg-purple-500/10 text-purple-400 border-purple-500/20';
      default: return 'bg-slate-500/10 text-[var(--text-secondary)] border-slate-500/20';
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Trigger */}
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 pl-3 ml-2 border-l border-[var(--border-color)] dark:border-[var(--border-color)] hover:opacity-80 transition-opacity focus:outline-none"
      >
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-xs font-bold text-[var(--text-primary)] shadow-lg overflow-hidden border-2 border-transparent hover:border-blue-500 transition-colors">
          {user?.avatar
            ? <img src={user.avatar} alt="avatar" className="w-full h-full object-cover" />
            : <span>{user?.name?.charAt(0).toUpperCase() || 'U'}</span>
          }
        </div>
      </button>

      {/* Dropdown Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="absolute top-full right-0 mt-3 w-64 bg-[var(--bg-card)] dark:bg-[var(--bg-card)] border border-[var(--border-color)] dark:border-[var(--border-color)] rounded-2xl shadow-2xl overflow-hidden z-50"
          >
            {/* Header info */}
            <div className="p-4 border-b border-[var(--border-color)] dark:border-[var(--border-color)] bg-[var(--bg-primary)] dark:bg-[var(--bg-primary)]">
              <p className="text-sm font-bold text-[var(--text-primary)] dark:text-[var(--text-primary)] truncate">{user?.name}</p>
              <p className="text-[11px] text-[var(--text-secondary)] dark:text-[var(--text-secondary)] truncate mb-2">{user?.email}</p>
              <span className={`inline-block text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border ${getRoleBadge(user?.role)}`}>
                {user?.role || 'User'}
              </span>
            </div>

            {/* Menu Items */}
            <div className="p-2 space-y-1">
              <button onClick={() => go(`${basePath}/profile`)} className="w-full flex items-center gap-3 px-3 py-2 text-sm text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-[var(--text-primary)] hover:bg-gray-100 dark:hover:bg-[var(--bg-card)]/5 rounded-lg transition-colors">
                <User className="w-4 h-4 text-[var(--text-secondary)]" /> My Profile
              </button>
              <button onClick={() => go(`${basePath}/settings`)} className="w-full flex items-center gap-3 px-3 py-2 text-sm text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-[var(--text-primary)] hover:bg-gray-100 dark:hover:bg-[var(--bg-card)]/5 rounded-lg transition-colors">
                <Settings className="w-4 h-4 text-[var(--text-secondary)]" /> Account Settings
              </button>
              <button onClick={() => go(`${basePath}/preferences`)} className="w-full flex items-center gap-3 px-3 py-2 text-sm text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-[var(--text-primary)] hover:bg-gray-100 dark:hover:bg-[var(--bg-card)]/5 rounded-lg transition-colors">
                <Palette className="w-4 h-4 text-[var(--text-secondary)]" /> Preferences
              </button>
            </div>

            {/* Logout Footer */}
            <div className="p-2 border-t border-[var(--border-color)] dark:border-[var(--border-color)]">
              <button 
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-3 py-2 text-sm text-red-500 dark:text-red-400 hover:text-red-700 dark:hover:text-[var(--text-primary)] hover:bg-red-50 dark:hover:bg-red-500/20 rounded-lg transition-colors group"
              >
                <LogOut className="w-4 h-4 text-red-500/80 dark:text-red-400/80 group-hover:text-red-700 dark:group-hover:text-[var(--text-primary)]" /> Logout
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default UserDropdown;
