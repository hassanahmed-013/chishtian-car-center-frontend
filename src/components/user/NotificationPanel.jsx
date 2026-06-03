import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const NotificationPanel = () => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const res = await axios.get('/api/notifications', {
        withCredentials: true
      });
      if (res.data.success) {
        setNotifications(res.data.notifications);
        setUnreadCount(res.data.unreadCount);
      }
    } catch (err) {
      console.error('Failed to fetch notifications');
    } finally {
      setLoading(false);
    }
  };

  // Fetch on mount + auto refresh every 30 seconds
  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleMarkAllRead = async () => {
    try {
      await axios.put('/api/notifications/read-all', {}, { withCredentials: true });
      setUnreadCount(0);
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    } catch (err) {
      console.error('Failed to mark all as read');
    }
  };

  const handleClick = async (notification) => {
    // Mark as read
    if (!notification.isRead) {
      try {
        await axios.put(`/api/notifications/${notification._id}/read`, {},
          { withCredentials: true }
        );
        setUnreadCount(prev => Math.max(0, prev - 1));
        setNotifications(prev =>
          prev.map(n =>
            n._id === notification._id ? { ...n, isRead: true } : n
          )
        );
      } catch (err) {
        console.error('Failed to mark as read');
      }
    }
    // Navigate to link
    if (notification.link) {
      navigate(notification.link);
      setIsOpen(false);
    }
  };

  const getIcon = (type) => {
    const icons = {
      order: '📦',
      booking: '📅',
      inquiry: '💬',
      price_alert: '💰',
      warranty: '🛡️',
      general: '🔔'
    };
    return icons[type] || '🔔';
  };

  const timeAgo = (date) => {
    const seconds = Math.floor((new Date() - new Date(date)) / 1000);
    if (seconds < 60) return 'just now';
    if (seconds < 3600) return `${Math.floor(seconds/60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds/3600)}h ago`;
    return `${Math.floor(seconds/86400)}d ago`;
  };

  return (
    <div style={{ position: 'relative' }}>
      {/* Bell Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        style={{ position: 'relative', background: 'none', border: 'none', cursor: 'pointer', fontSize: '20px', display: 'flex', alignItems: 'center' }}
      >
        🔔
        {unreadCount > 0 && (
          <span style={{
            position: 'absolute',
            top: '-6px',
            right: '-6px',
            background: '#ef4444',
            color: 'white',
            borderRadius: '50%',
            width: '18px',
            height: '18px',
            fontSize: '11px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 'bold'
          }}>
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown Panel */}
      {isOpen && (
        <>
          <div 
            onClick={() => setIsOpen(false)} 
            style={{ position: 'fixed', inset: 0, zIndex: 9998 }} 
          />
          <div style={{
            position: 'absolute',
            top: '40px',
            right: '0',
            width: '360px',
            background: '#161b22',
            border: '1px solid #30363d',
            borderRadius: '12px',
            boxShadow: '0 16px 48px rgba(0,0,0,0.4)',
            zIndex: 9999,
            maxHeight: '480px',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column'
          }}>
            {/* Header */}
            <div style={{
              padding: '16px',
              borderBottom: '1px solid #21262d',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <span style={{ color: '#fff', fontWeight: '700' }}>
                Notifications {unreadCount > 0 && `(${unreadCount})`}
              </span>
              {unreadCount > 0 && (
                <button
                  onClick={handleMarkAllRead}
                  style={{ color: '#3b82f6', background: 'none', border: 'none', cursor: 'pointer', fontSize: '13px' }}
                >
                  Mark all read
                </button>
              )}
            </div>

            {/* Notifications List */}
            <div style={{ overflowY: 'auto', flex: 1, maxHeight: '400px' }}>
              {loading && notifications.length === 0 ? (
                <div style={{ padding: '20px', textAlign: 'center', color: '#8b949e' }}>
                  Loading...
                </div>
              ) : notifications.length === 0 ? (
                /* Empty State */
                <div style={{ padding: '40px 20px', textAlign: 'center' }}>
                  <div style={{ fontSize: '40px', marginBottom: '12px' }}>🔔</div>
                  <p style={{ color: '#8b949e', margin: 0 }}>
                    You're all caught up!
                  </p>
                  <p style={{ color: '#484f58', fontSize: '13px', marginTop: '4px' }}>
                    No notifications yet
                  </p>
                </div>
              ) : (
                notifications.map(notification => (
                  <div
                    key={notification._id}
                    onClick={() => handleClick(notification)}
                    style={{
                      padding: '14px 16px',
                      borderBottom: '1px solid #21262d',
                      cursor: 'pointer',
                      background: notification.isRead
                        ? 'transparent'
                        : 'rgba(59,130,246,0.05)',
                      transition: 'background 0.2s ease',
                      display: 'flex',
                      gap: '12px',
                      alignItems: 'flex-start'
                    }}
                    onMouseEnter={e => e.currentTarget.style.background = '#1c2128'}
                    onMouseLeave={e => e.currentTarget.style.background = notification.isRead ? 'transparent' : 'rgba(59,130,246,0.05)'}
                  >
                    {/* Unread indicator */}
                    <div style={{
                      width: '8px',
                      height: '8px',
                      borderRadius: '50%',
                      background: notification.isRead ? 'transparent' : '#3b82f6',
                      marginTop: '6px',
                      flexShrink: 0
                    }} />

                    {/* Icon */}
                    <span style={{ fontSize: '20px', flexShrink: 0 }}>
                      {getIcon(notification.type)}
                    </span>

                    {/* Content */}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{
                        color: notification.isRead ? '#8b949e' : '#ffffff',
                        fontWeight: notification.isRead ? '400' : '600',
                        fontSize: '14px',
                        marginBottom: '2px'
                      }}>
                        {notification.title}
                      </div>
                      <div style={{
                        color: '#8b949e',
                        fontSize: '13px',
                        lineHeight: '1.4'
                      }}>
                        {notification.message}
                      </div>
                      <div style={{ color: '#484f58', fontSize: '11px', marginTop: '4px' }}>
                        {timeAgo(notification.createdAt)}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default NotificationPanel;
