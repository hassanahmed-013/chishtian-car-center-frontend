import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CreditCard, Truck, AlertCircle, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { carsAPI, ordersAPI } from '../../services/api';

// Stripe Imports
import { loadStripe } from '@stripe/stripe-js';
import { Elements } from '@stripe/react-stripe-js';
import CheckoutForm from '../../components/user/CheckoutForm';

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);

const Checkout = () => {
  const [searchParams] = useSearchParams();
  const carId = searchParams.get('carId');
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [car, setCar] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  
  const [formData, setFormData] = useState({
    fullName: user?.name || '',
    phone: user?.phone || '',
    street: user?.address || '',
    city: user?.city || '',
    zipCode: '',
    paymentMethod: 'stripe', // Default to stripe
    notes: ''
  });

  useEffect(() => {
    if (!carId) {
      toast.error('No car selected for checkout');
      navigate('/cart');
      return;
    }

    const fetchCar = async () => {
      try {
        const res = await carsAPI.getById(carId);
        if (res.data.status !== 'available') {
          toast.error('This car is no longer available');
          navigate('/cart');
          return;
        }
        setCar(res.data);
      } catch (err) {
        toast.error('Failed to load car details');
        navigate('/cart');
      } finally {
        setLoading(false);
      }
    };
    fetchCar();
  }, [carId, navigate]);

  const handleInputChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleCashOrTransferSubmit = async (e) => {
    e.preventDefault();
    if (!formData.fullName || !formData.phone || !formData.street || !formData.city) {
      toast.error('Please fill in all required delivery details');
      return;
    }

    try {
      setSubmitting(true);
      const payload = {
        userId: user._id,
        carId: car._id,
        amount: car.price,
        paymentMethod: formData.paymentMethod,
        deliveryAddress: {
          street: formData.street,
          city: formData.city,
          zipCode: formData.zipCode
        },
        notes: formData.notes
      };

      const res = await ordersAPI.checkout(payload);
      toast.success('Order placed successfully!');
      
      navigate(`/order-confirmed/${res.data.orderId}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to process checkout');
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!car) return null;

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8 border-b border-[var(--border-color)] pb-6"
      >
        <h1 className="text-3xl font-bold text-[var(--text-primary)]">Checkout</h1>
        <p className="text-[var(--text-secondary)] mt-1">Complete your secure reservation</p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Side - Forms */}
        <div className="lg:col-span-7 space-y-8">
          
          {/* Delivery Details */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-2xl p-6 shadow-sm"
          >
            <h2 className="text-xl font-bold text-[var(--text-primary)] mb-6 flex items-center gap-2">
              <Truck className="w-5 h-5 text-blue-500" /> 
              Contact & Delivery Details
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1">Full Name *</label>
                <input 
                  type="text" name="fullName" required
                  value={formData.fullName} onChange={handleInputChange}
                  className="w-full bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-xl px-4 py-3 text-[var(--text-primary)] focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                  placeholder="Enter your full name"
                />
              </div>
              
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1">Phone Number *</label>
                <input 
                  type="text" name="phone" required
                  value={formData.phone} onChange={handleInputChange}
                  className="w-full bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-xl px-4 py-3 text-[var(--text-primary)] focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                  placeholder="Enter your phone number"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1">Street Address *</label>
                <input 
                  type="text" name="street" required
                  value={formData.street} onChange={handleInputChange}
                  className="w-full bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-xl px-4 py-3 text-[var(--text-primary)] focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                  placeholder="House/Apartment, Street Name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1">City *</label>
                <input 
                  type="text" name="city" required
                  value={formData.city} onChange={handleInputChange}
                  className="w-full bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-xl px-4 py-3 text-[var(--text-primary)] focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                  placeholder="City"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1">Postal/Zip Code</label>
                <input 
                  type="text" name="zipCode"
                  value={formData.zipCode} onChange={handleInputChange}
                  className="w-full bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-xl px-4 py-3 text-[var(--text-primary)] focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                  placeholder="Optional"
                />
              </div>
            </div>
          </motion.div>

          {/* Payment Methods */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-2xl p-6 shadow-sm"
          >
            <h2 className="text-xl font-bold text-[var(--text-primary)] mb-6 flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-blue-500" /> 
              Payment Method
            </h2>
            
            <div className="space-y-3">
              {[
                { id: 'stripe', label: 'Credit/Debit Card (Stripe)', desc: 'Pay securely using your Visa or Mastercard.' },
                { id: 'cash', label: 'Cash on Delivery / In-Showroom', desc: 'Pay when you receive the vehicle or visit our showroom.' }
              ].map(method => (
                <label 
                  key={method.id}
                  className={`flex items-start gap-4 p-4 rounded-xl border-2 cursor-pointer transition ${
                    formData.paymentMethod === method.id 
                      ? 'border-blue-500 bg-blue-500/5' 
                      : 'border-[var(--border-color)] hover:border-[var(--sidebar-section-label)]'
                  }`}
                >
                  <div className="flex h-5 items-center">
                    <input 
                      type="radio" 
                      name="paymentMethod" 
                      value={method.id}
                      checked={formData.paymentMethod === method.id}
                      onChange={handleInputChange}
                      className="h-5 w-5 text-blue-600 focus:ring-blue-500 border-gray-300"
                    />
                  </div>
                  <div>
                    <span className={`block font-bold ${formData.paymentMethod === method.id ? 'text-blue-500' : 'text-[var(--text-primary)]'}`}>
                      {method.label}
                    </span>
                    <span className="block text-sm text-[var(--text-secondary)] mt-1">
                      {method.desc}
                    </span>
                  </div>
                </label>
              ))}
            </div>
          </motion.div>

          {/* Notes */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-2xl p-6 shadow-sm mb-8"
          >
            <h2 className="text-xl font-bold text-[var(--text-primary)] mb-4">Additional Notes</h2>
            <textarea 
              name="notes"
              value={formData.notes} onChange={handleInputChange}
              rows="3"
              className="w-full bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-xl px-4 py-3 text-[var(--text-primary)] focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition resize-none"
              placeholder="Any special instructions or questions for our team? (Optional)"
            ></textarea>
          </motion.div>

        </div>

        {/* Right Side - Summary */}
        <div className="lg:col-span-5">
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-2xl shadow-xl sticky top-24 overflow-hidden"
          >
            <div className="p-6 bg-slate-900 text-white relative">
              <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none">
                <CheckCircle2 className="w-24 h-24" />
              </div>
              <h3 className="text-xl font-bold mb-2">Order Summary</h3>
              <p className="text-slate-400 text-sm">Review your vehicle details before placing the order.</p>
            </div>
            
            <div className="p-6">
              <div className="flex gap-4 mb-6 pb-6 border-b border-[var(--border-color)]">
                <div className="w-24 h-24 rounded-lg bg-[var(--bg-primary)] overflow-hidden shrink-0 border border-[var(--border-color)]">
                  <img src={car.images?.[0]} alt={car.title} className="w-full h-full object-cover" />
                </div>
                <div>
                  <h4 className="font-bold text-[var(--text-primary)] text-lg">{car.title}</h4>
                  <p className="text-[var(--text-secondary)] text-sm">{car.year} &bull; {car.brand} &bull; {car.model}</p>
                </div>
              </div>

              <div className="space-y-4 mb-6">
                <div className="flex justify-between text-[var(--text-secondary)]">
                  <span>Vehicle Price</span>
                  <span className="font-medium">PKR {car.price.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-[var(--text-secondary)]">
                  <span>Processing Fee</span>
                  <span className="font-medium">Free</span>
                </div>
              </div>

              <div className="border-t border-[var(--border-color)] pt-4 mb-8">
                <div className="flex justify-between items-end">
                  <span className="text-[var(--text-primary)] font-bold text-lg">Total Amount</span>
                  <span className="text-3xl font-black text-emerald-500">PKR {car.price.toLocaleString()}</span>
                </div>
              </div>

              <div className="flex items-start gap-3 p-4 mb-6 bg-blue-500/10 rounded-xl text-sm text-blue-500">
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                <p>By placing this order, this vehicle will be reserved for you. Our team will contact you to finalize the transaction.</p>
              </div>

              {formData.paymentMethod === 'stripe' ? (
                <Elements stripe={stripePromise}>
                  <CheckoutForm car={car} user={user} formData={formData} />
                </Elements>
              ) : (
                <button 
                  type="button"
                  onClick={handleCashOrTransferSubmit}
                  disabled={submitting}
                  className="w-full py-4 bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-800 disabled:opacity-50 text-white font-bold rounded-xl transition shadow-lg shadow-emerald-500/25 flex justify-center items-center gap-2"
                >
                  {submitting ? (
                    <><div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div> Processing...</>
                  ) : (
                    'Place Order (Pay Later)'
                  )}
                </button>
              )}
            </div>
          </motion.div>
        </div>
        
      </div>
    </div>
  );
};

export default Checkout;
