import { useState } from 'react';
import { Download } from 'lucide-react';
import toast from 'react-hot-toast';
import { ordersAPI } from '../../services/api';

const OrderReceiptButton = ({ order }) => {
  const [downloading, setDownloading] = useState(false);

  // Only allow downloads for confirmed or completed orders
  const isActive = order.status === 'confirmed' || order.status === 'completed';

  const handleDownload = async () => {
    if (!isActive) return;
    
    try {
      setDownloading(true);
      const res = await ordersAPI.downloadInvoice(order._id);
      
      const blob = new Blob([res.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `Receipt-${order._id.toString().substring(0, 8).toUpperCase()}.pdf`);
      document.body.appendChild(link);
      link.click();
      
      link.parentNode.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      toast.success('Receipt downloaded successfully');
    } catch (err) {
      console.error('Receipt download failed:', err);
      toast.error('Failed to download receipt');
    } finally {
      setDownloading(false);
    }
  };

  if (!isActive) return null; // Hide completely for pending/cancelled on user side

  return (
    <button
      onClick={handleDownload}
      disabled={downloading}
      title="Download Official PDF Receipt"
      className="w-full sm:w-auto px-4 py-2 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 text-xs font-semibold rounded-lg transition border border-emerald-500/20 flex items-center justify-center gap-1.5"
    >
      {downloading ? (
        <div className="animate-spin rounded-full h-3.5 w-3.5 border-b-2 border-emerald-400"></div>
      ) : (
        <Download className="w-3.5 h-3.5" />
      )}
      {downloading ? 'Downloading...' : 'Receipt'}
    </button>
  );
};

export default OrderReceiptButton;
