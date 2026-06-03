import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCircle, Package, ArrowRight, Home } from 'lucide-react';
import { ordersAPI } from '../../services/api';

const OrderConfirmed = () => {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const res = await ordersAPI.getById(orderId);
        setOrder(res.data);
      } catch (err) {
        console.error("Failed to load order:", err);
      } finally {
        setLoading(false);
      }
    };
    if (orderId) {
      fetchOrder();
    }
  }, [orderId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[70vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-500"></div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] text-center px-4">
        <h1 className="text-3xl font-bold text-red-500 mb-4">Order Not Found</h1>
        <p className="text-[var(--text-secondary)] mb-8">We couldn't find the order you're looking for.</p>
        <Link to="/dashboard" className="px-6 py-3 bg-blue-600 text-white rounded-lg font-bold">Go to Dashboard</Link>
      </div>
    );
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4">
      <div className="max-w-3xl w-full">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-3xl p-8 md:p-12 shadow-2xl overflow-hidden relative text-center"
        >
          {/* Confetti / background effects could go here */}
          
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 200, delay: 0.2 }}
            className="w-32 h-32 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto mb-8"
          >
            <CheckCircle className="w-16 h-16 text-emerald-500" />
          </motion.div>

          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="text-4xl md:text-5xl font-extrabold text-[var(--text-primary)] mb-4 tracking-tight"
          >
            Order Placed Successfully!
          </motion.h1>
          
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="text-lg text-[var(--text-secondary)] mb-10 max-w-lg mx-auto"
          >
            Thank you for choosing Chishtian Car Center. Your vehicle reservation has been confirmed and our team will contact you within 24 hours.
          </motion.p>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-2xl p-6 mb-10 text-left max-w-xl mx-auto"
          >
            <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-4 mb-4">
              <span className="text-[var(--text-secondary)]">Order ID</span>
              <span className="font-mono font-bold text-[var(--text-primary)] bg-blue-500/10 text-blue-500 px-3 py-1 rounded-lg">
                #{String(order._id).substring(0, 8).toUpperCase()}
              </span>
            </div>
            
            <div className="flex gap-4">
              <div className="w-20 h-20 rounded-lg overflow-hidden shrink-0">
                <img src={order.car?.images?.[0] || 'https://via.placeholder.com/150'} alt="car" className="w-full h-full object-cover" />
              </div>
              <div className="flex flex-col justify-center">
                <h4 className="font-bold text-[var(--text-primary)]">{order.car?.title}</h4>
                <p className="text-sm text-[var(--text-secondary)] capitalize mb-1">Method: {order.paymentMethod.replace('_', ' ')}</p>
                <p className="font-bold text-emerald-500">PKR {order.totalAmount.toLocaleString()}</p>
              </div>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Link 
              to="/dashboard"
              className="w-full sm:w-auto px-8 py-4 bg-[var(--bg-primary)] hover:bg-[var(--sidebar-hover-bg)] text-[var(--text-primary)] border border-[var(--border-color)] font-bold rounded-xl transition flex items-center justify-center gap-2"
            >
              <Package className="w-5 h-5" /> View My Orders
            </Link>
            <Link 
              to="/cars"
              className="w-full sm:w-auto px-8 py-4 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl transition shadow-lg shadow-blue-500/30 flex items-center justify-center gap-2"
            >
              Browse More Cars <ArrowRight className="w-5 h-5" />
            </Link>
          </motion.div>

        </motion.div>
      </div>
    </div>
  );
};

export default OrderConfirmed;
