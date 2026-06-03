import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Bell, Trash2, TrendingDown, TrendingUp, Minus } from 'lucide-react';
import api from '../../services/api';
import toast from 'react-hot-toast';

const PriceAlerts = () => {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAlerts();
  }, []);

  const fetchAlerts = async () => {
    try {
      const res = await api.get('/price-alerts/user');
      setAlerts(res.data);
    } catch (error) {
      toast.error('Failed to load price alerts');
    } finally {
      setLoading(false);
    }
  };

  const removeAlert = async (carId) => {
    try {
      await api.delete(`/price-alerts/${carId}`);
      setAlerts(alerts.filter(alert => alert.carId._id !== carId));
      toast.success('Price alert removed');
    } catch (error) {
      toast.error('Failed to remove price alert');
    }
  };

  const getStatusBadge = (alertPrice, currentPrice) => {
    if (currentPrice < alertPrice) {
      return (
        <span className="flex items-center gap-1 bg-green-500/10 text-green-400 border border-green-500/30 px-3 py-1 rounded-full text-xs font-bold uppercase">
          <TrendingDown className="w-4 h-4" /> Price Dropped!
        </span>
      );
    }
    if (currentPrice > alertPrice) {
      return (
        <span className="flex items-center gap-1 bg-red-500/10 text-red-400 border border-red-500/30 px-3 py-1 rounded-full text-xs font-bold uppercase">
          <TrendingUp className="w-4 h-4" /> Price Increased
        </span>
      );
    }
    return (
      <span className="flex items-center gap-1 bg-yellow-500/10 text-yellow-400 border border-yellow-500/30 px-3 py-1 rounded-full text-xs font-bold uppercase">
        <Minus className="w-4 h-4" /> No Change
      </span>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white flex items-center gap-3">
          <Bell className="w-8 h-8 text-blue-500" />
          My Price Alerts
        </h1>
        <p className="text-gray-400 mt-2">
          Track price changes on the cars you're watching.
        </p>
      </div>

      {alerts.length === 0 ? (
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-[#1c2128] border border-[#30363d] rounded-2xl p-12 text-center shadow-xl"
        >
          <div className="w-24 h-24 bg-blue-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <Bell className="w-12 h-12 text-blue-500 opacity-50" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">No price alerts set</h2>
          <p className="text-gray-400 mb-8 max-w-md mx-auto">
            Browse cars and click the 🔔 icon on any car details page to get notified when the price drops!
          </p>
          <Link 
            to="/cars"
            className="inline-block px-8 py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl transition"
          >
            Browse Cars
          </Link>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {alerts.map((alert, index) => {
            const { carId, alertPrice } = alert;
            if (!carId) return null; // safety check if car was deleted

            return (
              <motion.div 
                key={alert._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-[#1c2128] border border-[#30363d] rounded-2xl overflow-hidden flex flex-col shadow-sm"
              >
                <div className="h-48 relative bg-[#0d1117]">
                  {carId.images && carId.images.length > 0 ? (
                    <img src={carId.images[0]} alt={carId.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-600">No Image</div>
                  )}
                  <div className="absolute top-4 left-4 z-10">
                    {getStatusBadge(alertPrice, carId.price)}
                  </div>
                </div>
                
                <div className="p-6 flex flex-col flex-1">
                  <h3 className="text-xl font-bold text-white mb-4 line-clamp-1">{carId.title}</h3>
                  
                  <div className="space-y-3 mb-6 flex-1">
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-gray-400">Alert set at:</span>
                      <span className="font-semibold text-gray-300">PKR {alertPrice.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-gray-400">Current Price:</span>
                      <span className={`font-bold ${carId.price < alertPrice ? 'text-green-400' : carId.price > alertPrice ? 'text-red-400' : 'text-blue-400'}`}>
                        PKR {carId.price?.toLocaleString()}
                      </span>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <Link 
                      to={`/cars/${carId._id}`}
                      className="flex-1 bg-blue-600 hover:bg-blue-700 text-white text-center font-bold py-2.5 rounded-xl transition text-sm"
                    >
                      View Car
                    </Link>
                    <button 
                      onClick={() => removeAlert(carId._id)}
                      className="px-4 bg-[#21262d] hover:bg-red-500/10 border border-[#30363d] hover:border-red-500/30 text-gray-400 hover:text-red-500 rounded-xl transition"
                      title="Remove Alert"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default PriceAlerts;
