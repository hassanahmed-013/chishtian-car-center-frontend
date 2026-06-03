import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { Trash2, ShoppingBag, ArrowRight } from 'lucide-react';

const Cart = () => {
  const { cart, removeFromCart, clearCart, getTotal } = useCart();

  if (cart.length === 0) {
    return (
      <div className="min-h-screen bg-[var(--bg-primary)] flex items-center justify-center">
        <div className="text-center">
          <ShoppingBag className="w-24 h-24 text-gray-400 mx-auto mb-4" />
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Your cart is empty</h2>
          <p className="text-gray-600 mb-8">Start adding some amazing cars to your cart!</p>
          <Link to="/cars" className="inline-flex items-center px-6 py-3 bg-blue-600 text-[var(--text-primary)] rounded-lg hover:bg-blue-700 transition">
            Browse Cars
            <ArrowRight className="w-5 h-5 ml-2" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900">Shopping Cart</h1>
          <button
            onClick={clearCart}
            className="px-4 py-2 text-red-600 hover:text-red-700 transition"
          >
            Clear Cart
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            {cart.map(car => (
              <div key={car.id} className="bg-[var(--bg-card)] rounded-lg shadow-lg p-6 flex items-center space-x-6">
                <img src={car.image} alt={car.name} className="w-32 h-32 object-cover rounded-lg" />
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-gray-900 mb-1">{car.name}</h3>
                  <p className="text-gray-600 mb-2">{car.brand}</p>
                  <p className="text-2xl font-bold text-blue-600">${car.price.toLocaleString()}</p>
                </div>
                <button
                  onClick={() => removeFromCart(car.id)}
                  className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                >
                  <Trash2 className="w-6 h-6" />
                </button>
              </div>
            ))}
          </div>

          <div className="lg:col-span-1">
            <div className="bg-[var(--bg-card)] rounded-lg shadow-lg p-6 sticky top-24">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Order Summary</h2>
              
              <div className="space-y-4 mb-6">
                <div className="flex justify-between">
                  <span className="text-gray-600">Subtotal</span>
                  <span className="font-semibold">${getTotal().toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Tax (10%)</span>
                  <span className="font-semibold">${(getTotal() * 0.1).toLocaleString()}</span>
                </div>
                <div className="border-t pt-4">
                  <div className="flex justify-between">
                    <span className="text-xl font-bold">Total</span>
                    <span className="text-xl font-bold text-blue-600">
                      ${(getTotal() * 1.1).toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>

              <Link
                to="/checkout"
                className="block w-full px-6 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-[var(--text-primary)] text-center rounded-lg hover:from-blue-700 hover:to-purple-700 transition text-lg font-semibold shadow-lg"
              >
                Proceed to Checkout
              </Link>
              
              <Link
                to="/cars"
                className="block w-full px-6 py-3 text-center text-blue-600 hover:text-blue-700 transition mt-4"
              >
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
