import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, ShoppingCart, DollarSign, MessageSquare, UserPlus, Car, AlertTriangle, Check, Activity } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { notificationsAPI } from '../../services/api';

const NotificationPanel = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [activeTab, setActiveTab] = useState('all');
  const panelRef = useRef(null);
  const navigate = useNavigate();

  const fetchNotifications = async () => {
    try {
      const res = await notificationsAPI.getAll();
      setNotifications(Array.isArray(res.data) ? res.data : (res.data?.data || []));
      const countRes = await notificationsAPI.getUnreadCount();
      setUnreadCount(countRes.data?.count || 0);
    } catch (err) {
      console.error('Failed to fetch notifications', err);
    }
  };

  useEffect(() => {
    fetchNotifications();
    
    // Connect to Socket.io for real-time notifications
    import('socket.io-client').then(({ io }) => {
      const socketUrl = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000';
      const newSocket = io(socketUrl, {
        withCredentials: true,
      });

      newSocket.on("new_notification", (notif) => {
        setNotifications(prev => [notif, ...prev]);
        setUnreadCount(prev => prev + 1);
      });

      return () => newSocket.disconnect();
    });
  }, []);

  // Click outside to close
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (panelRef.current && !panelRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleMarkAsRead = async (id) => {
    try {
      await notificationsAPI.markAsRead(id);
      setNotifications(prev => prev.map(n => n._id === id ? { ...n, isRead: true } : n));
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (err) {
      console.error('Failed to mark read', err);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await notificationsAPI.markAllAsRead();
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch (err) {
      console.error('Failed to mark all read', err);
    }
  };

  const handleNotificationClick = (notif) => {
    if (!notif.isRead) handleMarkAsRead(notif._id);
    if (notif.link) {
      navigate(notif.link);
      setIsOpen(false);
    }
  };

  const getRelativeTime = (dateStr) => {
    const diff = new Date() - new Date(dateStr);
    const minutes = Math.floor(diff / 60000);
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    return `${Math.floor(hours / 24)}d ago`;
  };

  const getIconData = (type) => {
    switch (type) {
      case 'order': return { icon: ShoppingCart, color: 'text-purple-400', bg: 'bg-purple-500/10' };
      case 'payment': return { icon: DollarSign, color: 'text-green-400', bg: 'bg-green-500/10' };
      case 'inquiry': return { icon: MessageSquare, color: 'text-yellow-400', bg: 'bg-yellow-500/10' };
      case 'customer': return { icon: UserPlus, color: 'text-blue-400', bg: 'bg-blue-500/10' };
      case 'testdrive': return { icon: Car, color: 'text-cyan-400', bg: 'bg-cyan-500/10' };
      case 'warranty': return { icon: AlertTriangle, color: 'text-orange-400', bg: 'bg-orange-500/10' };
      default: return { icon: Activity, color: 'text-[var(--text-secondary)]', bg: 'bg-slate-500/10' };
    }
  };

  const filteredNotifications = notifications.filter(n => {
    if (activeTab === 'all') return true;
    if (activeTab === 'unread') return !n.isRead;
    return n.type === activeTab;
  });

  return (
    <div className="relative" ref={panelRef}>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="relative w-10 h-10 flex items-center justify-center rounded-full bg-gray-100 dark:bg-[var(--bg-card)] border border-[var(--border-color)] dark:border-[var(--border-color)] hover:bg-gray-200 dark:hover:bg-[var(--bg-card)]/5 hover:border-gray-300 dark:hover:border-[var(--border-color)] transition-all group"
      >
        <Bell className={`w-4 h-4 text-[var(--text-secondary)] dark:text-[var(--text-secondary)] group-hover:text-blue-600 dark:group-hover:text-[var(--text-primary)] transition-colors ${unreadCount > 0 ? 'animate-[shake_2s_ease-in-out_infinite]' : ''}`} />
        <style>{`@keyframes shake { 0%, 100% { transform: rotate(0deg); } 25% { transform: rotate(-15deg); } 75% { transform: rotate(15deg); } }`}</style>
        
        <AnimatePresence>
          {unreadCount > 0 && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
              className="absolute -top-1 -right-1 flex items-center justify-center w-4 h-4 bg-red-500 text-[var(--text-primary)] text-[9px] font-bold rounded-full shadow-[0_0_0_2px_#0d1117]"
            >
              {unreadCount > 9 ? '9+' : unreadCount}
            </motion.div>
          )}
        </AnimatePresence>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="absolute top-full right-0 mt-3 w-80 sm:w-96 bg-[var(--bg-card)] dark:bg-[var(--bg-card)] border border-[var(--border-color)] dark:border-[var(--border-color)] rounded-2xl shadow-2xl overflow-hidden z-50 flex flex-col max-h-[70vh]"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-[var(--border-color)] dark:border-[var(--border-color)]">
              <h3 className="font-bold text-[var(--text-primary)] dark:text-[var(--text-primary)] text-sm">Notifications</h3>
              {unreadCount > 0 && (
                <button 
                  onClick={handleMarkAllAsRead}
                  className="text-xs text-blue-400 hover:text-blue-300 font-semibold flex items-center gap-1 transition"
                >
                  <Check className="w-3 h-3" /> Mark all read
                </button>
              )}
            </div>

            {/* Tabs */}
            <div className="flex px-4 py-2 gap-2 border-b border-[var(--border-color)] dark:border-[var(--border-color)] overflow-x-auto scrollbar-hide shrink-0">
              {['all', 'unread', 'order', 'payment'].map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`text-[10px] font-bold uppercase tracking-wider px-3 py-1.5 rounded-full whitespace-nowrap transition ${activeTab === tab ? 'bg-blue-50 dark:bg-blue-600/20 text-blue-600 dark:text-blue-400' : 'bg-gray-100 dark:bg-[var(--bg-primary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] dark:hover:text-[var(--text-primary)]'}`}
                >
                  {tab}
                </button>
              ))}
            </div>

            {/* List */}
            <div className="flex-1 overflow-y-auto">
              {filteredNotifications.length > 0 ? (
                <div className="divide-y divide-gray-100 dark:divide-[#30363d]">
                  {filteredNotifications.map((notif) => {
                    const { icon: Icon, color, bg } = getIconData(notif.type);
                    return (
                      <div 
                        key={notif._id}
                        onClick={() => handleNotificationClick(notif)}
                        className={`flex items-start gap-3 p-4 cursor-pointer hover:bg-[var(--bg-primary)] dark:hover:bg-[var(--bg-card)]/5 transition relative ${!notif.isRead ? 'bg-blue-50 dark:bg-blue-900/10' : ''}`}
                      >
                        {!notif.isRead && <div className="absolute left-1.5 top-1/2 -translate-y-1/2 w-1.5 h-1.5 bg-blue-500 rounded-full" />}
                        
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${bg}`}>
                          <Icon className={`w-4 h-4 ${color}`} />
                        </div>
                        
                        <div className="flex-1 min-w-0 pr-2">
                          <p className={`text-xs mb-0.5 truncate ${!notif.isRead ? 'font-bold text-[var(--text-primary)] dark:text-[var(--text-primary)]' : 'font-semibold text-slate-600 dark:text-slate-300'}`}>
                            {notif.title}
                          </p>
                          <p className="text-[11px] text-[var(--text-secondary)] line-clamp-2 leading-relaxed">
                            {notif.message}
                          </p>
                          <p className="text-[9px] text-[var(--text-secondary)] mt-1 font-semibold uppercase tracking-wider">
                            {getRelativeTime(notif.createdAt)}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="p-8 flex flex-col items-center justify-center text-[var(--text-secondary)]">
                  <Bell className="w-8 h-8 mb-3 opacity-20" />
                  <p className="text-xs font-bold text-[var(--text-secondary)]">You're all caught up!</p>
                  <p className="text-[10px] mt-1 text-center">No notifications found for this tab.</p>
                </div>
              )}
            </div>
            
            {/* Footer */}
            <div className="p-3 border-t border-[var(--border-color)] dark:border-[var(--border-color)] bg-[var(--bg-primary)] dark:bg-[var(--bg-primary)] text-center shrink-0">
              <button className="text-[11px] text-[var(--text-secondary)] dark:text-[var(--text-secondary)] hover:text-[var(--text-primary)] dark:hover:text-[var(--text-primary)] font-semibold transition">
                View all notifications →
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default NotificationPanel;
