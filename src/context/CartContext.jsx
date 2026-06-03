import { createContext, useContext, useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from './AuthContext';
import { cartAPI } from '../services/api';

const CartContext = createContext();

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within CartProvider');
  return context;
};

// Normalize: DB cars use _id
const getCarKey = (car) => String(car._id || car.id || '');

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState([]);
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);

  // Fetch cart from backend on mount or user change
  useEffect(() => {
    const fetchCart = async () => {
      if (!user) {
        setCart([]);
        setLoading(false);
        return;
      }
      try {
        setLoading(true);
        const res = await cartAPI.getCart(user._id);
        // Backend returns items: [{ carId: {...}, price }]
        // We map it to look like the array of cars expected by frontend components
        if (res.data && res.data.items) {
          const mappedCart = res.data.items
            .filter(item => item.carId) // ensure car isn't deleted
            .map(item => ({
              ...item.carId,
              cartPrice: item.price,
              addedPrice: item.addedPrice || item.price // fallback for older items
            }));
          setCart(mappedCart);
        } else {
          setCart([]);
        }
      } catch (err) {
        console.error("Failed to fetch cart:", err);
        setCart([]);
      } finally {
        setLoading(false);
      }
    };
    fetchCart();
  }, [user]);

  const addToCart = async (car) => {
    if (!user) { toast.error('Please login to add items to cart'); return; }
    const key = getCarKey(car);
    
    const exists = cart.find(item => getCarKey(item) === key);
    if (exists) { toast.error('Car already in cart'); return; }

    try {
      await cartAPI.add({ userId: user._id, carId: key });
      setCart(prev => [...prev, { ...car, cartPrice: car.price }]);
      toast.success('Added to cart');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add to cart');
    }
  };

  const removeFromCart = async (carId) => {
    if (!user) return;
    const key = String(carId);
    
    try {
      await cartAPI.remove(key);
      setCart(prev => prev.filter(item => getCarKey(item) !== key));
      toast.success('Removed from cart');
    } catch (err) {
      toast.error('Failed to remove from cart');
    }
  };

  const clearCart = async () => {
    if (!user) return;
    try {
      await cartAPI.clear(user._id);
      setCart([]);
      toast.success('Cart cleared');
    } catch (err) {
      console.error('Failed to clear cart:', err);
    }
  };

  const getTotal = () => cart.reduce((sum, item) => sum + (item.cartPrice || item.price || 0), 0);

  return (
    <CartContext.Provider value={{ cart, addToCart, removeFromCart, clearCart, getTotal, loading }}>
      {children}
    </CartContext.Provider>
  );
};
