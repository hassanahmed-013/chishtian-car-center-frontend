import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { CreditCard, Wallet, Building2, CheckCircle, ArrowLeft } from 'lucide-react';
import { ordersAPI, paymentsAPI } from '../services/api';
import toast from 'react-hot-toast';
import { loadStripe } from '@stripe/stripe-js';
import { Elements } from '@stripe/react-stripe-js';
import CheckoutForm from '../components/CheckoutForm';

// Load stripe using environment variable
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY || 'pk_test_51TBhhAENpbXDont7DrVk6UVH3zJWiE2v5sOoR9cK1uofjf46zN6mTtrWR0Vl7gZkpkFhtXrCn5zXJSxUNr5nhHdZ00DpNGzdBg');


const Checkout = () => {
  const { cart, getTotal, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [clientSecret, setClientSecret] = useState('');
  
  const [formData, setFormData] = useState({
    fullName: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    address: '',
    city: '',
    zipCode: '',
    notes: ''
  });

  const subtotal = getTotal();
  const tax = subtotal * 0.05; // 5% tax
  const total = subtotal + tax;

  useEffect(() => {
    if (total > 0) {
      // In Test Mode, exorbitant car prices might hit Stripe limit caps. We clamp the amount to a safe test value if needed, 
      // or simply rely on the actual amount while handling the catch.
      const safeAmount = total > 9999999 ? 9999999 : total;
      
      paymentsAPI.createPaymentIntent({ amount: safeAmount })
        .then(res => setClientSecret(res.data.clientSecret))
        .catch(err => {
          console.error("Error creating intent:", err);
          setClientSecret('error');
        });
    }
  }, [total]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleOrderSuccess = async () => {
    try {
      // Create orders for each car in cart
      // Cart items store id as normalized string (_id from DB)
      const orderPromises = cart.map(car =>
        ordersAPI.create({
          car: car._id || car.id,   // support both formats
          customer: user._id,
          totalAmount: car.price,
          status: paymentMethod === 'card' ? 'confirmed' : 'pending',
          paymentMethod: paymentMethod,
          deliveryAddress: {
            street: formData.address,
            city: formData.city,
            zipCode: formData.zipCode
          },
          notes: formData.notes
        })
      );

      const orders = await Promise.all(orderPromises);

      // Create a single payment record for the whole cart total
      await paymentsAPI.create({
        order: orders[0].data._id,
        customer: user._id,
        amount: total,
        paymentMethod: paymentMethod,
        paymentStatus: paymentMethod === 'card' ? 'completed' : 'pending'
      });

      toast.success('Order placed successfully!');
      clearCart();
      navigate('/dashboard');
    } catch (error) {
      console.error('Checkout error:', error);
      toast.error(error.response?.data?.message || 'Failed to place order');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (paymentMethod === 'card') {
      // With card, we rely on the sub-form in CheckoutForm.jsx to process it,
      // so this overarching form shouldn't intercept if it gets triggered directly
      return; 
    }
    
    setLoading(true);
    await handleOrderSuccess();
    setLoading(false);
  };

  const paymentMethods = [
    { id: 'cash', name: 'Cash on Delivery', icon: <Wallet className="w-6 h-6" /> },
    { id: 'card', name: 'Credit/Debit Card', icon: <CreditCard className="w-6 h-6" /> }
  ];

  if (cart.length === 0) {
    return (
      <div className="min-h-screen bg-[var(--bg-primary)] flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Your cart is empty</h2>
          <button
            onClick={() => navigate('/cars')}
            className="bg-blue-600 text-[var(--text-primary)] px-6 py-3 rounded-lg hover:bg-blue-700 transition"
          >
            Browse Cars
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate('/cart')}
            className="flex items-center text-blue-600 hover:text-blue-700 mb-4"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            Back to Cart
          </button>
          <h1 className="text-4xl font-bold text-gray-900">Checkout</h1>
          <p className="text-gray-600 mt-2">Complete your purchase</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Checkout Form */}
          <div className="lg:col-span-2">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Customer Information */}
              <div className="bg-[var(--bg-card)] rounded-xl shadow-lg p-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Customer Information</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input
                    type="text"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleChange}
                    placeholder="Full Name"
                    className="border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Email"
                    className="border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="Phone Number"
                    className="border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                  <input
                    type="text"
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    placeholder="City"
                    className="border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                  <input
                    type="text"
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    placeholder="Street Address"
                    className="md:col-span-2 border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                  <input
                    type="text"
                    name="zipCode"
                    value={formData.zipCode}
                    onChange={handleChange}
                    placeholder="Zip Code"
                    className="border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <textarea
                    name="notes"
                    value={formData.notes}
                    onChange={handleChange}
                    placeholder="Order Notes (Optional)"
                    rows="3"
                    className="md:col-span-2 border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              {/* Payment Method */}
              <div className="bg-[var(--bg-card)] rounded-xl shadow-lg p-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Payment Method</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {paymentMethods.map((method) => (
                    <button
                      key={method.id}
                      type="button"
                      onClick={() => setPaymentMethod(method.id)}
                      className={`p-4 border-2 rounded-xl transition-all duration-200 ${
                        paymentMethod === method.id
                          ? 'border-blue-600 bg-blue-50'
                          : 'border-gray-300 hover:border-blue-400'
                      }`}
                    >
                      <div className="flex flex-col items-center space-y-2">
                        {method.icon}
                        <span className="font-medium text-sm">{method.name}</span>
                        {paymentMethod === method.id && (
                          <CheckCircle className="w-5 h-5 text-blue-600" />
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Conditional Submit Button / Stripe Form */}
              {paymentMethod === 'card' ? (
                clientSecret === 'error' ? (
                  <div className="p-4 border border-red-200 bg-red-50 text-red-600 rounded-xl text-center">
                    Stripe Error: Could not initialize payment. The requested amount may exceed test mode limits.
                  </div>
                ) : clientSecret ? (
                  <Elements options={{ clientSecret, appearance: { theme: 'stripe' } }} stripe={stripePromise}>
                    <CheckoutForm amount={total} onSuccess={handleOrderSuccess} onLoading={setLoading} />
                  </Elements>
                ) : (
                  <div className="p-4 bg-[var(--bg-primary)] flex items-center justify-center text-[var(--text-secondary)] rounded-xl border border-[var(--border-color)]">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-gray-500 mr-2" />
                    Connecting to secure payment gateway...
                  </div>
                )
              ) : (
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-[var(--text-primary)] py-4 rounded-xl font-bold text-lg hover:from-blue-700 hover:to-purple-700 transition-all duration-300 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Processing...' : `Place Order - PKR ${total.toLocaleString()}`}
                </button>
              )}
            </form>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-[var(--bg-card)] rounded-xl shadow-lg p-6 sticky top-4">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Order Summary</h2>
              
              {/* Cart Items */}
              <div className="space-y-4 mb-6">
                {cart.map((car) => (
                  <div key={car.id} className="flex items-center space-x-4 pb-4 border-b">
                    <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                      <span className="text-[var(--text-primary)] font-bold">{car.brand?.charAt(0)}</span>
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900">{car.name}</h3>
                      <p className="text-sm text-gray-600">{car.brand}</p>
                    </div>
                    <p className="font-bold text-blue-600">PKR {car.price.toLocaleString()}</p>
                  </div>
                ))}
              </div>

              {/* Price Breakdown */}
              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal</span>
                  <span>PKR {subtotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Tax (5%)</span>
                  <span>PKR {tax.toLocaleString()}</span>
                </div>
                <div className="border-t pt-3 flex justify-between text-xl font-bold text-gray-900">
                  <span>Total</span>
                  <span className="text-blue-600">PKR {total.toLocaleString()}</span>
                </div>
              </div>

              {/* Security Badge */}
              <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
                <CheckCircle className="w-8 h-8 text-green-600 mx-auto mb-2" />
                <p className="text-sm text-green-800 font-medium">Secure Checkout</p>
                <p className="text-xs text-green-600 mt-1">Your information is protected</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
