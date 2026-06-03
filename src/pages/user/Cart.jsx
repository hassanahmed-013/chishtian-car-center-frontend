import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ShoppingCart, Trash2, ArrowRight, Car } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import CartPriceChange from '../../components/user/CartPriceChange';

const Cart = () => {
  const { cart, removeFromCart, clearCart, getTotal, loading } = useCart();
  const navigate = useNavigate();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  const handleCheckout = () => {
    // Only pass the first car ID to checkout as per the schema constraint
    if (cart.length > 0) {
      navigate(`/checkout?carId=${cart[0]._id}`);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-3xl font-bold text-[var(--text-primary)] flex items-center gap-3">
          <ShoppingCart className="w-8 h-8 text-blue-500" />
          Your Cart
        </h1>
        <p className="text-[var(--text-secondary)] mt-2">
          {cart.length} {cart.length === 1 ? 'item' : 'items'} in your cart
        </p>
      </motion.div>

      {cart.length === 0 ? (
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-2xl p-12 text-center shadow-xl"
        >
          <div className="w-24 h-24 bg-blue-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <ShoppingCart className="w-12 h-12 text-blue-500 opacity-50" />
          </div>
          <h2 className="text-2xl font-bold text-[var(--text-primary)] mb-2">Your cart is empty</h2>
          <p className="text-[var(--text-secondary)] mb-8 max-w-md mx-auto">
            Looks like you haven't added any vehicles to your cart yet. Explore our premium collection and find your dream car today.
          </p>
          <Link 
            to="/cars"
            className="inline-flex items-center gap-2 px-8 py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl transition shadow-lg shadow-blue-500/30"
          >
            <Car className="w-5 h-5" /> Browse Cars
          </Link>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items List */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex justify-between items-center mb-4 px-2">
              <span className="text-sm font-semibold text-[var(--text-secondary)] uppercase tracking-wider">Vehicle Details</span>
              <button 
                onClick={clearCart}
                className="text-sm text-red-500 hover:text-red-400 font-medium flex items-center gap-1 transition"
              >
                <Trash2 className="w-4 h-4" /> Clear All
              </button>
            </div>
            
            {cart.map((car, index) => (
              <motion.div 
                key={car._id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-2xl p-4 flex flex-col sm:flex-row gap-6 shadow-sm hover:shadow-md transition"
              >
                <div className="w-full sm:w-48 h-32 rounded-xl overflow-hidden shrink-0 bg-[var(--bg-primary)]">
                  <img 
                    src={car.images?.[0] || 'https://via.placeholder.com/400x300?text=No+Image'} 
                    alt={car.title} 
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex flex-col justify-between flex-grow">
                  <div>
                    <div className="flex justify-between items-start">
                      <h3 className="text-xl font-bold text-[var(--text-primary)] leading-tight">{car.title}</h3>
                      <p className="text-xl font-bold text-emerald-500">PKR {car.cartPrice?.toLocaleString() || car.price?.toLocaleString()}</p>
                    </div>
                    <p className="text-[var(--text-secondary)] mt-1">{car.brand} &bull; {car.year} &bull; {car.model}</p>
                    <CartPriceChange addedPrice={car.addedPrice} currentPrice={car.price} />
                  </div>
                  <div className="flex justify-between items-center mt-4 pt-4 border-t border-[var(--border-color)]">
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-blue-500/10 text-blue-500 uppercase">
                      Reservation Deposit required
                    </span>
                    <button 
                      onClick={() => removeFromCart(car._id)}
                      className="p-2 text-[var(--text-secondary)] hover:text-red-500 hover:bg-red-500/10 rounded-lg transition"
                      title="Remove from cart"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}

            {cart.length > 1 && (
              <div className="p-4 mb-4 bg-orange-500/10 border border-orange-500/20 rounded-xl text-orange-400 text-sm flex items-start gap-3">
                <div className="shrink-0 mt-0.5">⚠️</div>
                <p>
                  <strong>Notice:</strong> You have multiple cars in your cart. You can only checkout one vehicle per order. Proceeding to checkout will process the first vehicle ({cart[0].title}) and clear the rest.
                </p>
              </div>
            )}
          </div>

          {/* Cart Summary */}
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-1"
          >
            <div className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-2xl p-6 shadow-xl sticky top-24">
              <h3 className="text-lg font-bold text-[var(--text-primary)] mb-6 border-b border-[var(--border-color)] pb-4">Order Summary</h3>
              
              <div className="space-y-4 mb-6">
                <div className="flex justify-between text-[var(--text-secondary)]">
                  <span>Subtotal ({cart.length} items)</span>
                  <span>PKR {getTotal().toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-[var(--text-secondary)]">
                  <span>Processing Fee</span>
                  <span>Calculated at checkout</span>
                </div>
              </div>
              
              <div className="border-t border-[var(--border-color)] pt-4 mb-8">
                <div className="flex justify-between items-end">
                  <span className="text-[var(--text-primary)] font-bold">Estimated Total</span>
                  <span className="text-2xl font-black text-emerald-500">PKR {getTotal().toLocaleString()}</span>
                </div>
              </div>
              
              <button 
                onClick={handleCheckout}
                className="w-full flex items-center justify-center gap-2 py-4 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl transition shadow-lg shadow-blue-500/25"
              >
                Proceed to Checkout <ArrowRight className="w-5 h-5" />
              </button>
              
              <p className="text-xs text-center text-[var(--text-secondary)] mt-4">
                Secure checkout provided by Chishtian Car Center.
              </p>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default Cart;
