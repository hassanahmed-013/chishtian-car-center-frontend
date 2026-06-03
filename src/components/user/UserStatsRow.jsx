import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, ShoppingCart, Heart, DollarSign, Package, ShieldCheck } from 'lucide-react';

const StatCard = ({ card, loading }) => {
  const [displayValue, setDisplayValue] = useState(0);

  // Count-up animation
  useEffect(() => {
    if (loading) return;
    const numericValue = typeof card.value === 'number' ? card.value : 0;
    
    // For string values (like "PKR 50,000"), just skip the animation for simplicity or handle separately
    if (typeof card.value === 'string') {
      return;
    }
    
    let start = 0;
    const duration = 1000;
    const increment = numericValue / (duration / 16);

    const timer = setInterval(() => {
      start += increment;
      if (start >= numericValue) {
        setDisplayValue(numericValue);
        clearInterval(timer);
      } else {
        setDisplayValue(Math.floor(start));
      }
    }, 16);

    return () => clearInterval(timer);
  }, [card.value, loading]);

  const IconComponent = card.icon;

  return (
    <div
      onClick={card.onClick}
      style={{
        background: card.gradient,
        borderRadius: '16px',
        padding: '20px',
        cursor: 'pointer',
        transition: 'all 0.3s ease',
        position: 'relative',
        overflow: 'hidden',
        minHeight: '140px'
      }}
      onMouseEnter={e => {
        e.currentTarget.style.transform = 'translateY(-4px)';
        e.currentTarget.style.boxShadow = '0 12px 30px rgba(0,0,0,0.3)';
      }}
      onMouseLeave={e => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = 'none';
      }}
    >
      {loading ? (
        <div style={{
          background: 'rgba(255,255,255,0.2)',
          borderRadius: '8px',
          height: '80px',
          animation: 'pulse 1.5s infinite'
        }} />
      ) : (
        <>
          <div style={{
            background: 'rgba(255,255,255,0.2)',
            borderRadius: '12px',
            width: '44px',
            height: '44px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '12px'
          }}>
            <IconComponent style={{ color: 'white', width: '24px', height: '24px' }} />
          </div>

          <div style={{
            color: 'rgba(255,255,255,0.8)',
            fontSize: '11px',
            fontWeight: '600',
            letterSpacing: '1px',
            marginBottom: '4px'
          }}>
            {card.label}
          </div>

          <div style={{
            color: '#ffffff',
            fontSize: '28px',
            fontWeight: '800',
            marginBottom: '4px'
          }}>
            {typeof card.value === 'string'
              ? card.value
              : displayValue
            }
          </div>

          <div style={{
            color: 'rgba(255,255,255,0.7)',
            fontSize: '11px'
          }}>
            {card.subtitle}
          </div>

          <div style={{
            position: 'absolute',
            bottom: '-10px',
            right: '-10px',
            opacity: '0.15'
          }}>
            <IconComponent style={{ width: '80px', height: '80px', color: 'white' }} />
          </div>
        </>
      )}
    </div>
  );
};

const UserStatsRow = ({ stats, loading, lastUpdated, onRefresh }) => {
  const navigate = useNavigate();

  const cards = [
    {
      id: 'bookings',
      label: 'MY BOOKINGS',
      value: stats?.myBookings || 0,
      subtitle: stats?.upcomingBooking
        ? `Next: ${stats.upcomingBooking.service}`
        : 'No upcoming bookings',
      icon: Calendar,
      gradient: 'linear-gradient(135deg, #f97316, #ea580c)',
      onClick: () => navigate('/user/bookings')
    },
    {
      id: 'cart',
      label: 'CART ITEMS',
      value: stats?.cartItems || 0,
      subtitle: stats?.cartItems > 0
        ? `PKR ${(stats?.cartTotal || 0).toLocaleString()} total`
        : 'No items in cart',
      icon: ShoppingCart,
      gradient: 'linear-gradient(135deg, #3b82f6, #1d4ed8)',
      onClick: () => navigate('/cart')
    },
    {
      id: 'favorites',
      label: 'FAVORITES',
      value: stats?.favorites || 0,
      subtitle: stats?.favorites > 0
        ? `${stats.favorites} cars saved`
        : 'No saved cars',
      icon: Heart,
      gradient: 'linear-gradient(135deg, #ec4899, #be185d)',
      onClick: () => navigate('/favorites')
    },
    {
      id: 'cartTotal',
      label: 'CART TOTAL',
      value: `PKR ${(stats?.cartTotal || 0).toLocaleString()}`,
      subtitle: stats?.cartItems > 0
        ? `${stats.cartItems} cars in cart`
        : 'Cart is empty',
      icon: DollarSign,
      gradient: 'linear-gradient(135deg, #22c55e, #15803d)',
      onClick: () => navigate('/cart')
    },
    {
      id: 'orders',
      label: 'MY ORDERS',
      value: stats?.myOrders || 0,
      subtitle: stats?.pendingOrders > 0
        ? `${stats.pendingOrders} pending`
        : 'No pending orders',
      icon: Package,
      gradient: 'linear-gradient(135deg, #a855f7, #7c3aed)',
      onClick: () => navigate('/user/orders')
    },
    {
      id: 'warranties',
      label: 'WARRANTIES',
      value: stats?.warranties || 0,
      subtitle: stats?.expiringWarranties > 0
        ? `⚠️ ${stats.expiringWarranties} expiring soon`
        : 'All warranties active',
      icon: ShieldCheck,
      gradient: 'linear-gradient(135deg, #14b8a6, #0f766e)',
      onClick: () => navigate('/user/warranties')
    }
  ];

  return (
    <div className="mb-8">
      {lastUpdated && (
        <div style={{ color: '#8b949e', fontSize: '12px', textAlign: 'right', mb: '8px', paddingBottom: '8px' }}>
          Last updated: {Math.floor((new Date() - lastUpdated) / 1000)}s ago
          <button onClick={onRefresh} style={{ marginLeft: '8px', color: '#3b82f6', fontWeight: 'bold' }}>
            🔄 Refresh
          </button>
        </div>
      )}
      
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {cards.map((card) => (
          <StatCard key={card.id} card={card} loading={loading} />
        ))}
      </div>
    </div>
  );
};

export default UserStatsRow;
