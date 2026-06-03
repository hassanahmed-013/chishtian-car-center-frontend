import { useState, useEffect } from 'react';
import { ordersAPI, partsAPI } from '../../services/api';
import { Package, Download, Car, Calendar, ExternalLink, Wrench } from 'lucide-react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';

const MyOrders = () => {
  const [carOrders, setCarOrders]   = useState([]);
  const [partOrders, setPartOrders] = useState([]);
  const [loading, setLoading]       = useState(true);
  const [activeTab, setActiveTab]   = useState('all');
  const [typeTab, setTypeTab]       = useState('all'); // 'all' | 'cars' | 'parts'

  const fetchOrders = async () => {
    try {
      const [carRes, partRes] = await Promise.all([
        ordersAPI.getMy(),
        partsAPI.getMyOrders(),
      ]);
      setCarOrders(carRes.data || []);
      setPartOrders(partRes.data?.orders || partRes.data || []);
    } catch {
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchOrders(); }, []);

  const handleDownload = async (id) => {
    try {
      const res = await ordersAPI.downloadInvoice(id);
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `Receipt_${id.substring(0,8).toUpperCase()}.pdf`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success('Receipt downloaded');
    } catch {
      toast.error('Failed to download receipt');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending':    return 'bg-yellow-500/20 text-yellow-400';
      case 'confirmed':  return 'bg-blue-500/20 text-blue-400';
      case 'processing': return 'bg-orange-500/20 text-orange-400';
      case 'completed':  return 'bg-green-500/20 text-green-400';
      case 'cancelled':  return 'bg-red-500/20 text-red-400';
      default:           return 'bg-gray-500/20 text-gray-400';
    }
  };

  // Merge and tag orders
  const allOrders = [
    ...carOrders.map(o => ({ ...o, _type: 'car' })),
    ...partOrders.map(o => ({ ...o, _type: 'part' })),
  ].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  const displayed = allOrders.filter(o => {
    const matchType   = typeTab === 'all' || o._type === typeTab.replace('s','');
    const matchStatus = activeTab === 'all' || o.status === activeTab;
    return matchType && matchStatus;
  });

  if (loading) return <div className="p-8 text-center text-[var(--text-secondary)]">Loading your orders...</div>;

  return (
    <div className="p-6 max-w-5xl mx-auto min-h-screen">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[var(--text-primary)] mb-1">My Orders</h1>
        <p className="text-[var(--text-secondary)]">Track your vehicle purchases and parts orders</p>
      </div>

      {/* Type tabs */}
      <div className="flex gap-2 mb-4">
        {[
          { key: 'all',   label: `All (${allOrders.length})` },
          { key: 'cars',  label: `Cars (${carOrders.length})` },
          { key: 'parts', label: `Parts (${partOrders.length})` },
        ].map(t => (
          <button key={t.key} onClick={() => setTypeTab(t.key)}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition ${typeTab === t.key ? 'bg-blue-600 text-white' : 'bg-[var(--bg-card)] border border-[var(--border-color)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}`}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Status tabs */}
      <div className="flex gap-4 border-b border-[var(--border-color)] mb-6 overflow-x-auto pb-1">
        {['all','pending','confirmed','processing','completed','cancelled'].map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            className={`pb-3 px-2 font-medium capitalize transition border-b-2 whitespace-nowrap ${activeTab === tab ? 'border-blue-500 text-blue-400' : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}`}>
            {tab}
          </button>
        ))}
      </div>

      {displayed.length === 0 ? (
        <div className="text-center py-16 bg-[var(--bg-card)] rounded-xl border border-[var(--border-color)]">
          <Package className="w-16 h-16 text-[var(--text-secondary)] mx-auto mb-4 opacity-50" />
          <h3 className="text-xl font-bold text-[var(--text-primary)] mb-2">No orders found</h3>
          <p className="text-[var(--text-secondary)] mb-6">You don't have any orders in this category.</p>
          <Link to="/cars" className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-lg font-medium transition inline-flex items-center gap-2">
            <Car className="w-4 h-4" /> Browse Cars
          </Link>
        </div>
      ) : (
        <div className="grid gap-4">
          {displayed.map(order => (
            order._type === 'car'
              ? <CarOrderCard key={order._id} order={order} getStatusColor={getStatusColor} onDownload={handleDownload} />
              : <PartOrderCard key={order._id} order={order} getStatusColor={getStatusColor} />
          ))}
        </div>
      )}
    </div>
  );
};

// ── Car order card ────────────────────────────────────────────────────────────
const CarOrderCard = ({ order, getStatusColor, onDownload }) => (
  <div className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-xl overflow-hidden hover:border-blue-500/30 transition shadow-lg">
    <div className="flex flex-col md:flex-row">
      <div className="w-full md:w-48 h-36 md:h-auto shrink-0 bg-gray-800 relative">
        {order.car?.images?.[0]
          ? <img src={order.car.images[0]} alt={order.car.title} className="w-full h-full object-cover" />
          : <div className="w-full h-full flex items-center justify-center"><Car className="w-10 h-10 text-slate-600 opacity-40" /></div>
        }
        <span className="absolute top-2 left-2 bg-blue-600/80 text-white text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">Car</span>
      </div>
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex justify-between items-start mb-3">
            <h3 className="text-lg font-bold text-[var(--text-primary)]">
              {order.car?.title || 'Unknown Vehicle'} {order.car?.year || ''}
            </h3>
            <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${getStatusColor(order.status)}`}>
              {order.status}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-3 mb-3">
            <div>
              <p className="text-xs text-[var(--text-secondary)] uppercase font-semibold">Order ID</p>
              <p className="text-sm font-mono text-[var(--text-primary)]">{order._id.substring(0,8).toUpperCase()}</p>
            </div>
            <div>
              <p className="text-xs text-[var(--text-secondary)] uppercase font-semibold">Date</p>
              <p className="text-sm text-[var(--text-primary)] flex items-center gap-1">
                <Calendar className="w-3 h-3" />{new Date(order.createdAt).toLocaleDateString()}
              </p>
            </div>
            <div>
              <p className="text-xs text-[var(--text-secondary)] uppercase font-semibold">Amount</p>
              <p className="text-base font-bold text-emerald-400">PKR {order.totalAmount?.toLocaleString()}</p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3 pt-3 border-t border-[var(--border-color)]">
          {order.car?._id && (
            <Link to={`/cars/${order.car._id}`} className="text-blue-400 hover:text-blue-300 text-sm font-medium flex items-center gap-1">
              View Car <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          )}
          {(order.status === 'completed' || order.status === 'confirmed') && (
            <button onClick={() => onDownload(order._id)}
              className="ml-auto flex items-center gap-2 bg-[var(--bg-primary)] hover:bg-gray-800 border border-[var(--border-color)] px-3 py-1.5 rounded-lg text-sm font-medium text-[var(--text-primary)] transition">
              <Download className="w-4 h-4" /> Receipt
            </button>
          )}
        </div>
      </div>
    </div>
  </div>
);

// ── Part order card ───────────────────────────────────────────────────────────
const PartOrderCard = ({ order, getStatusColor }) => (
  <div className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-xl overflow-hidden hover:border-cyan-500/30 transition shadow-lg">
    <div className="flex flex-col md:flex-row">
      <div className="w-full md:w-48 h-36 md:h-auto shrink-0 bg-cyan-900/20 relative overflow-hidden">
        {order.part?.images?.[0] ? (
          <img src={order.part.images[0]} alt={order.part?.name} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Wrench className="w-12 h-12 text-cyan-500/40" />
          </div>
        )}
        <span className="absolute top-2 left-2 bg-cyan-600/80 text-white text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">Part</span>
      </div>
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex justify-between items-start mb-3">
            <h3 className="text-lg font-bold text-[var(--text-primary)]">{order.part?.name || 'Car Part'}</h3>
            <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${getStatusColor(order.status)}`}>
              {order.status}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-3 mb-3">
            <div>
              <p className="text-xs text-[var(--text-secondary)] uppercase font-semibold">Order ID</p>
              <p className="text-sm font-mono text-[var(--text-primary)]">{order._id.substring(0,8).toUpperCase()}</p>
            </div>
            <div>
              <p className="text-xs text-[var(--text-secondary)] uppercase font-semibold">Date</p>
              <p className="text-sm text-[var(--text-primary)] flex items-center gap-1">
                <Calendar className="w-3 h-3" />{new Date(order.createdAt).toLocaleDateString()}
              </p>
            </div>
            <div>
              <p className="text-xs text-[var(--text-secondary)] uppercase font-semibold">Amount</p>
              <p className="text-base font-bold text-emerald-400">PKR {order.totalAmount?.toLocaleString()}</p>
            </div>
          </div>
          <p className="text-xs text-[var(--text-secondary)]">
            Qty: {order.quantity} · PKR {order.unitPrice?.toLocaleString()} each
            {order.deliveryAddress?.city && ` · Delivery: ${order.deliveryAddress.city}`}
          </p>
        </div>
        <div className="flex items-center gap-3 pt-3 border-t border-[var(--border-color)]">
          <span className="text-xs text-[var(--text-secondary)] capitalize">
            {order.paymentMethod?.replace('_',' ')} · {order.paymentStatus}
          </span>
          {order.part?.category && (
            <span className="ml-auto text-xs bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 px-2 py-0.5 rounded-full capitalize">
              {order.part.category}
            </span>
          )}
        </div>
      </div>
    </div>
  </div>
);

export default MyOrders;
