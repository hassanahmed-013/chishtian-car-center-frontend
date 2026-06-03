import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Package, Search, ShoppingBag, X, Filter, ClipboardList, Truck, CreditCard, Lock, CheckCircle2, AlertCircle } from 'lucide-react';
import { partsAPI, paymentsAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);

const CATEGORIES = ['all','engine','transmission','brakes','suspension','electrical','body','interior','other'];
const categoryColors = {
  engine:'bg-blue-500/10 text-blue-400 border-blue-500/20',
  transmission:'bg-purple-500/10 text-purple-400 border-purple-500/20',
  brakes:'bg-red-500/10 text-red-400 border-red-500/20',
  suspension:'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
  electrical:'bg-amber-500/10 text-amber-400 border-amber-500/20',
  body:'bg-pink-500/10 text-pink-400 border-pink-500/20',
  interior:'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
  other:'bg-slate-500/10 text-slate-400 border-slate-500/20',
};

// ── Stripe card form for parts ────────────────────────────────────────────────
const PartStripeForm = ({ part, qty, formData, onSuccess, onCancel }) => {
  const stripe = useStripe();
  const elements = useElements();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [cardError, setCardError] = useState(null);

  const cardStyle = {
    style: {
      base: { color:'#ffffff', fontFamily:'Inter,sans-serif', fontSize:'16px', '::placeholder':{ color:'#8b949e' } },
      invalid: { color:'#ef4444' }
    }
  };

  const handlePay = async (e) => {
    e.preventDefault();
    if (!stripe || !elements) return;
    setLoading(true); setCardError(null);
    const toastId = toast.loading('Processing payment...');
    try {
      const { data } = await paymentsAPI.createPaymentIntent({ amount: part.price * qty, carId: null });
      const { error: stripeErr, paymentIntent } = await stripe.confirmCardPayment(data.clientSecret, {
        payment_method: {
          card: elements.getElement(CardElement),
          billing_details: { name: formData.fullName, email: user.email, phone: formData.phone }
        }
      });
      if (stripeErr) { setCardError(stripeErr.message); toast.error(stripeErr.message, { id: toastId }); setLoading(false); return; }
      const res = await partsAPI.confirmStripe({
        partId: part._id, quantity: qty,
        deliveryAddress: { street: formData.street, city: formData.city, zipCode: formData.zipCode },
        phone: formData.phone, notes: formData.notes,
        paymentIntentId: paymentIntent.id,
      });
      toast.success('Payment successful! Order confirmed.', { id: toastId });
      onSuccess(res.data.order);
    } catch (err) {
      const msg = err.response?.data?.message || 'Payment failed';
      setCardError(msg); toast.error(msg, { id: toastId });
    } finally { setLoading(false); }
  };

  return (
    <form onSubmit={handlePay}>
      <div className="bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-xl p-4 mb-4">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-12 h-12 rounded-lg overflow-hidden bg-blue-500/10 border border-blue-500/20 flex items-center justify-center shrink-0">
            {part.images?.[0]
              ? <img src={part.images[0]} alt={part.name} className="w-full h-full object-cover" />
              : <CreditCard className="w-5 h-5 text-blue-400" />
            }
          </div>
          <div>
            <p className="font-bold text-[var(--text-primary)] text-sm">{part.name}</p>
            <p className="text-xs text-blue-400 font-black">PKR {(part.price * qty).toLocaleString()}</p>
          </div>
        </div>
        <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-2 flex items-center gap-2">
          <CreditCard className="w-4 h-4 text-blue-400" /> Secure Card Details
        </label>
        <div className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-lg p-3">
          <CardElement options={cardStyle} />
        </div>
      </div>
      {cardError && <p className="text-red-400 text-xs mb-3 bg-red-500/10 p-2 rounded-lg">{cardError}</p>}
      <div className="flex gap-3">
        <button type="button" onClick={onCancel} className="flex-1 py-3 rounded-xl border border-[var(--border-color)] text-[var(--text-secondary)] text-sm font-semibold hover:text-[var(--text-primary)] transition">Back</button>
        <button type="submit" disabled={!stripe || loading}
          className="flex-1 py-3 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white rounded-xl font-bold transition flex items-center justify-center gap-2">
          {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            : <><Lock className="w-4 h-4" /> Pay PKR {(part.price * qty).toLocaleString()}</>}
        </button>
      </div>
    </form>
  );
};

// ── Checkout Modal ────────────────────────────────────────────────────────────
const CheckoutModal = ({ part, qty, onClose, onSuccess }) => {
  const { user } = useAuth();
  const [step, setStep] = useState('details'); // 'details' | 'stripe'
  const [placing, setPlacing] = useState(false);
  const [form, setForm] = useState({
    fullName: user?.name || '', phone: user?.phone || '',
    street: user?.address || '', city: user?.city || '', zipCode: '',
    paymentMethod: 'cash', notes: ''
  });

  const inp = (e) => setForm(p => ({ ...p, [e.target.name]: e.target.value }));

  const validate = () => {
    if (!form.fullName || !form.phone || !form.street || !form.city) {
      toast.error('Please fill in all required fields'); return false;
    }
    return true;
  };

  const handleCashSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setPlacing(true);
    try {
      const res = await partsAPI.order({
        partId: part._id, quantity: qty,
        paymentMethod: form.paymentMethod,
        deliveryAddress: { street: form.street, city: form.city, zipCode: form.zipCode },
        phone: form.phone, notes: form.notes,
      });
      toast.success('Order placed successfully!');
      onSuccess(res.data.order);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to place order');
    } finally { setPlacing(false); }
  };

  const handleProceed = (e) => {
    e.preventDefault();
    if (!validate()) return;
    if (form.paymentMethod === 'stripe') { setStep('stripe'); return; }
    handleCashSubmit(e);
  };

  const iCls = "w-full bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-xl px-4 py-3 text-sm text-[var(--text-primary)] focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition";

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <motion.div initial={{ opacity:0, scale:0.95, y:20 }} animate={{ opacity:1, scale:1, y:0 }} exit={{ opacity:0, scale:0.95 }}
        className="bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">

        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-[var(--border-color)] sticky top-0 bg-[var(--bg-primary)] z-10">
          <h3 className="font-bold text-[var(--text-primary)] text-lg flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-blue-400" />
            {step === 'stripe' ? 'Card Payment' : 'Order Details'}
          </h3>
          <button onClick={onClose} className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:text-red-400 hover:bg-red-400/10 transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Left — form */}
          <div className="lg:col-span-3">
            {step === 'details' ? (
              <form onSubmit={handleProceed} className="space-y-4">
                <div>
                  <h4 className="text-sm font-bold text-[var(--text-secondary)] uppercase tracking-wider mb-3 flex items-center gap-2">
                    <Truck className="w-4 h-4" /> Delivery Details
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Full Name *</label>
                      <input name="fullName" required value={form.fullName} onChange={inp} placeholder="Your full name" className={iCls} />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Phone *</label>
                      <input name="phone" required value={form.phone} onChange={inp} placeholder="Phone number" className={iCls} />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Street Address *</label>
                      <input name="street" required value={form.street} onChange={inp} placeholder="House/Street" className={iCls} />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">City *</label>
                      <input name="city" required value={form.city} onChange={inp} placeholder="City" className={iCls} />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Zip Code</label>
                      <input name="zipCode" value={form.zipCode} onChange={inp} placeholder="Optional" className={iCls} />
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="text-sm font-bold text-[var(--text-secondary)] uppercase tracking-wider mb-3 flex items-center gap-2">
                    <CreditCard className="w-4 h-4" /> Payment Method
                  </h4>
                  <div className="space-y-2">
                    {[
                      { id:'stripe', label:'Credit / Debit Card (Stripe)', desc:'Pay securely with Visa or Mastercard' },
                      { id:'cash',   label:'Cash on Delivery',              desc:'Pay when you receive the part' },
                    ].map(m => (
                      <label key={m.id} className={`flex items-start gap-3 p-3 rounded-xl border-2 cursor-pointer transition ${form.paymentMethod===m.id ? 'border-blue-500 bg-blue-500/5' : 'border-[var(--border-color)] hover:border-blue-500/40'}`}>
                        <input type="radio" name="paymentMethod" value={m.id} checked={form.paymentMethod===m.id} onChange={inp} className="mt-0.5 h-4 w-4 text-blue-600" />
                        <div>
                          <p className={`text-sm font-bold ${form.paymentMethod===m.id ? 'text-blue-400' : 'text-[var(--text-primary)]'}`}>{m.label}</p>
                          <p className="text-xs text-[var(--text-secondary)]">{m.desc}</p>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Notes (Optional)</label>
                  <textarea name="notes" value={form.notes} onChange={inp} rows={2} placeholder="Any special instructions?" className={`${iCls} resize-none`} />
                </div>

                <button type="submit" disabled={placing}
                  className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white rounded-xl font-bold transition flex items-center justify-center gap-2">
                  {placing ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    : form.paymentMethod === 'stripe' ? 'Continue to Payment' : 'Place Order'}
                </button>
              </form>
            ) : (
              <Elements stripe={stripePromise}>
                <PartStripeForm part={part} qty={qty} formData={form}
                  onSuccess={onSuccess} onCancel={() => setStep('details')} />
              </Elements>
            )}
          </div>

          {/* Right — order summary */}
          <div className="lg:col-span-2">
            <div className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-xl p-4 sticky top-4">
              <h4 className="text-sm font-bold text-[var(--text-secondary)] uppercase tracking-wider mb-4 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" /> Order Summary
              </h4>
              <div className="flex items-center gap-3 mb-4 pb-4 border-b border-[var(--border-color)]">
                <div className="w-14 h-14 rounded-xl overflow-hidden bg-blue-500/10 border border-blue-500/20 flex items-center justify-center shrink-0">
                  {part.images?.[0]
                    ? <img src={part.images[0]} alt={part.name} className="w-full h-full object-cover" />
                    : <Package className="w-7 h-7 text-blue-400" />
                  }
                </div>
                <div>
                  <p className="font-bold text-[var(--text-primary)] text-sm">{part.name}</p>
                  {part.partNumber && <p className="text-xs text-[var(--text-secondary)] font-mono">{part.partNumber}</p>}
                </div>
              </div>
              <div className="space-y-2 text-sm mb-4">
                <div className="flex justify-between text-[var(--text-secondary)]">
                  <span>Unit Price</span><span>PKR {part.price?.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-[var(--text-secondary)]">
                  <span>Quantity</span><span>× {qty}</span>
                </div>
                <div className="flex justify-between text-[var(--text-secondary)]">
                  <span>Delivery</span><span className="text-emerald-400">Free</span>
                </div>
              </div>
              <div className="border-t border-[var(--border-color)] pt-3">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-[var(--text-primary)]">Total</span>
                  <span className="text-xl font-black text-blue-400">PKR {(part.price * qty).toLocaleString()}</span>
                </div>
              </div>
              <div className="mt-4 flex items-start gap-2 p-3 bg-blue-500/10 rounded-xl text-xs text-blue-400">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <p>Our team will contact you to confirm delivery details.</p>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

// ── Main BuyParts page ────────────────────────────────────────────────────────
const BuyParts = () => {
  const { user } = useAuth();
  const [parts, setParts]         = useState([]);
  const [myOrders, setMyOrders]   = useState([]);
  const [loading, setLoading]     = useState(true);
  const [search, setSearch]       = useState('');
  const [category, setCategory]   = useState('all');
  const [activeTab, setActiveTab] = useState('browse');
  const [checkout, setCheckout]   = useState(null); // { part, qty }
  const [success, setSuccess]     = useState(null); // completed order

  const fetchParts = async () => {
    try {
      setLoading(true);
      const res = await partsAPI.getAll({ category: category !== 'all' ? category : undefined, search: search || undefined });
      setParts(res.data?.parts || res.data || []);
    } catch { toast.error('Failed to load parts'); }
    finally { setLoading(false); }
  };

  const fetchMyOrders = async () => {
    try {
      const res = await partsAPI.getMyOrders();
      setMyOrders(res.data?.orders || []);
    } catch { /* silent */ }
  };

  useEffect(() => { fetchParts(); }, [category]);
  useEffect(() => { if (activeTab === 'orders') fetchMyOrders(); }, [activeTab]);

  const handleSearch = (e) => { e.preventDefault(); fetchParts(); };

  const openCheckout = (part) => {
    if (!user) { toast.error('Please login to buy parts'); return; }
    setCheckout({ part, qty: 1 });
  };

  const handleOrderSuccess = (order) => {
    setCheckout(null);
    setSuccess(order);
    fetchParts();
    fetchMyOrders();
  };

  const getStatusColor = (s) => {
    if (s === 'confirmed')  return 'bg-blue-500/20 text-blue-400';
    if (s === 'completed')  return 'bg-green-500/20 text-green-400';
    if (s === 'cancelled')  return 'bg-red-500/20 text-red-400';
    return 'bg-yellow-500/20 text-yellow-400';
  };

  return (
    <div className="p-6 max-w-6xl mx-auto min-h-screen">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)] flex items-center gap-2">
            <Package className="w-6 h-6 text-blue-400" /> Car Parts Shop
          </h1>
          <p className="text-[var(--text-secondary)] text-sm mt-1">Browse and order genuine car parts</p>
        </div>
        <div className="flex gap-2">
          {['browse','orders'].map(t => (
            <button key={t} onClick={() => setActiveTab(t)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition capitalize ${activeTab===t ? 'bg-blue-600 text-white' : 'bg-[var(--bg-card)] border border-[var(--border-color)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}`}>
              {t === 'browse' ? <><Package className="w-4 h-4 inline mr-1.5" />Browse Parts</> : <><ClipboardList className="w-4 h-4 inline mr-1.5" />My Orders</>}
            </button>
          ))}
        </div>
      </div>

      {/* Success banner */}
      <AnimatePresence>
        {success && (
          <motion.div initial={{ opacity:0, y:-10 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0 }}
            className="mb-6 p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl flex items-center justify-between">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
              <div>
                <p className="font-bold text-emerald-400">Order Placed Successfully!</p>
                <p className="text-xs text-[var(--text-secondary)]">Our team will contact you to confirm delivery.</p>
              </div>
            </div>
            <button onClick={() => setSuccess(null)} className="text-[var(--text-secondary)] hover:text-[var(--text-primary)]"><X className="w-4 h-4" /></button>
          </motion.div>
        )}
      </AnimatePresence>

      {activeTab === 'browse' && (
        <>
          {/* Search + Filter */}
          <div className="flex flex-col sm:flex-row gap-3 mb-6">
            <form onSubmit={handleSearch} className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-secondary)]" />
              <input type="text" placeholder="Search parts..." value={search} onChange={e => setSearch(e.target.value)}
                className="w-full bg-[var(--bg-card)] border border-[var(--border-color)] rounded-xl pl-10 pr-4 py-2.5 text-sm text-[var(--text-primary)] focus:border-blue-500 focus:outline-none transition" />
            </form>
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              <Filter className="w-4 h-4 text-[var(--text-secondary)] shrink-0" />
              {CATEGORIES.map(cat => (
                <button key={cat} onClick={() => setCategory(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize whitespace-nowrap transition ${category===cat ? 'bg-blue-600 text-white' : 'bg-[var(--bg-card)] border border-[var(--border-color)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}`}>
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Parts Grid */}
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[...Array(6)].map((_,i) => <div key={i} className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-2xl p-5 animate-pulse h-48" />)}
            </div>
          ) : parts.length === 0 ? (
            <div className="text-center py-20 bg-[var(--bg-card)] rounded-2xl border border-[var(--border-color)]">
              <Package className="w-14 h-14 text-slate-600 mx-auto mb-3 opacity-50" />
              <p className="text-[var(--text-primary)] font-semibold mb-1">No parts found</p>
              <p className="text-[var(--text-secondary)] text-sm">Try a different category or search term</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {parts.map((part, i) => (
                <motion.div key={part._id} initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }} transition={{ delay: i*0.04 }}
                  className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-2xl p-5 hover:border-blue-500/40 transition flex flex-col gap-3">
                  <div className="flex items-start gap-3">
                    <div className="w-16 h-16 rounded-xl overflow-hidden bg-blue-500/10 border border-blue-500/20 flex items-center justify-center shrink-0">
                      {part.images?.[0]
                        ? <img src={part.images[0]} alt={part.name} className="w-full h-full object-cover" />
                        : <Package className="w-7 h-7 text-blue-400" />
                      }
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-bold text-[var(--text-primary)] truncate">{part.name}</h3>
                      {part.partNumber && <p className="text-xs text-[var(--text-secondary)] font-mono">{part.partNumber}</p>}
                      {part.brand && <p className="text-xs text-[var(--text-secondary)]">{part.brand}</p>}
                    </div>
                  </div>
                  <span className={`self-start text-[10px] px-2.5 py-1 rounded-full font-bold border uppercase tracking-wider capitalize ${categoryColors[part.category] || categoryColors.other}`}>
                    {part.category}
                  </span>
                  {part.description && <p className="text-xs text-[var(--text-secondary)] line-clamp-2">{part.description}</p>}
                  <div className="flex items-center justify-between mt-auto pt-2 border-t border-[var(--border-color)]">
                    <div>
                      <p className="text-lg font-black text-blue-400">PKR {part.price?.toLocaleString()}</p>
                      <p className={`text-xs font-semibold ${part.quantity > 5 ? 'text-emerald-400' : part.quantity > 0 ? 'text-yellow-400' : 'text-red-400'}`}>
                        {part.quantity > 0 ? `${part.quantity} in stock` : 'Out of stock'}
                      </p>
                    </div>
                    <button onClick={() => openCheckout(part)} disabled={part.quantity === 0}
                      className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-xl text-sm font-semibold transition">
                      <ShoppingBag className="w-4 h-4" /> Order
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </>
      )}

      {/* My Orders Tab */}
      {activeTab === 'orders' && (
        <div className="space-y-4">
          {myOrders.length === 0 ? (
            <div className="text-center py-20 bg-[var(--bg-card)] rounded-2xl border border-[var(--border-color)]">
              <ClipboardList className="w-14 h-14 text-slate-600 mx-auto mb-3 opacity-50" />
              <p className="text-[var(--text-primary)] font-semibold mb-1">No orders yet</p>
              <p className="text-[var(--text-secondary)] text-sm">Browse parts and place your first order</p>
            </div>
          ) : myOrders.map((order, i) => (
            <motion.div key={order._id} initial={{ opacity:0, y:12 }} animate={{ opacity:1, y:0 }} transition={{ delay: i*0.04 }}
              className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center shrink-0">
                  <Package className="w-5 h-5 text-blue-400" />
                </div>
                <div>
                  <p className="font-bold text-[var(--text-primary)]">{order.part?.name || 'Part'}</p>
                  <p className="text-xs text-[var(--text-secondary)]">Qty: {order.quantity} · PKR {order.unitPrice?.toLocaleString()} each</p>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {order.deliveryAddress?.city && `Delivery to: ${order.deliveryAddress.city} · `}
                    {new Date(order.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
              <div className="flex flex-col sm:items-end gap-2">
                <p className="text-emerald-400 font-black">PKR {order.totalAmount?.toLocaleString()}</p>
                <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider w-max ${getStatusColor(order.status)}`}>{order.status}</span>
                <p className="text-xs text-[var(--text-secondary)] capitalize">{order.paymentMethod?.replace('_',' ')} · {order.paymentStatus}</p>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Checkout Modal */}
      <AnimatePresence>
        {checkout && (
          <CheckoutModal part={checkout.part} qty={checkout.qty}
            onClose={() => setCheckout(null)} onSuccess={handleOrderSuccess} />
        )}
      </AnimatePresence>
    </div>
  );
};

export default BuyParts;
