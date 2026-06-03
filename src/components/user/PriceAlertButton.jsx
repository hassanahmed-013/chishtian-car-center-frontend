import { useState, useEffect } from 'react';
import { Bell, BellRing, Loader } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import toast from 'react-hot-toast';

const PriceAlertButton = ({ carId, carTitle }) => {
  const { user } = useAuth();
  const [isActive, setIsActive] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user && carId) {
      checkAlertStatus();
    }
  }, [user, carId]);

  const checkAlertStatus = async () => {
    try {
      const res = await api.get(`/price-alerts/check/${carId}`);
      setIsActive(res.data.hasAlert);
    } catch (error) {
      console.error("Error checking price alert status", error);
    }
  };

  const toggleAlert = async () => {
    if (!user) {
      toast.error('Please login to set a price alert');
      return;
    }

    setLoading(true);
    try {
      const res = await api.post('/price-alerts', { carId });
      setIsActive(res.data.isSet);
      
      if (res.data.isSet) {
        toast.success(`✅ We'll notify you if ${carTitle}'s price drops!`);
      } else {
        toast.success('🔕 Price alert removed');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to toggle price alert');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <button disabled className="flex items-center gap-2 px-4 py-2 rounded-xl font-bold transition-all text-gray-400 bg-[#21262d] border border-[#30363d] cursor-not-allowed">
        <Loader className="w-5 h-5 animate-spin" /> Setting Alert...
      </button>
    );
  }

  if (isActive) {
    return (
      <button 
        onClick={toggleAlert}
        className="flex items-center gap-2 px-4 py-2 rounded-xl font-bold transition-all bg-blue-500/10 text-blue-400 border border-blue-500/30 hover:bg-blue-500/20"
        title="Remove price alert"
      >
        <BellRing className="w-5 h-5 fill-current" /> Price Alert Active
      </button>
    );
  }

  return (
    <button 
      onClick={toggleAlert}
      className="flex items-center gap-2 px-4 py-2 rounded-xl font-bold transition-all bg-[#21262d] text-gray-300 border border-[#30363d] hover:text-white hover:bg-[#30363d] group"
      title={!user ? "Login to set price alert" : "Set price alert"}
    >
      <Bell className="w-5 h-5 group-hover:text-blue-400 transition-colors" /> Notify me if price drops
    </button>
  );
};

export default PriceAlertButton;
