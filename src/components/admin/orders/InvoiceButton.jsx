import { useState } from 'react';
import { FileDown } from 'lucide-react';
import toast from 'react-hot-toast';
import { ordersAPI } from '../../../services/api';

const InvoiceButton = ({ order }) => {
  const [downloading, setDownloading] = useState(false);

  // Only allow downloads for confirmed or completed orders
  const isActive = order.status === 'confirmed' || order.status === 'completed';

  const handleDownload = async () => {
    if (!isActive) return;
    
    try {
      setDownloading(true);
      const res = await ordersAPI.downloadInvoice(order._id);
      
      // Create a blob from the PDF stream
      const blob = new Blob([res.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      
      // Create a temporary link element to trigger the download
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `Invoice-${order._id.toString().substring(0, 8).toUpperCase()}.pdf`);
      document.body.appendChild(link);
      link.click();
      
      // Cleanup
      link.parentNode.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      toast.success('Invoice downloaded successfully');
    } catch (err) {
      console.error('Invoice download failed:', err);
      toast.error('Failed to download invoice');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <button
      onClick={handleDownload}
      disabled={!isActive || downloading}
      title={!isActive ? "Invoice only available for confirmed/completed orders" : "Download Invoice PDF"}
      className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg transition text-xs font-semibold ${
        !isActive 
          ? 'bg-slate-800/50 text-slate-500 cursor-not-allowed' 
          : 'bg-indigo-600/15 text-indigo-400 hover:bg-indigo-600/25'
      }`}
    >
      {downloading ? (
        <div className="animate-spin rounded-full h-3.5 w-3.5 border-b-2 border-indigo-400"></div>
      ) : (
        <FileDown className="w-3.5 h-3.5" />
      )}
      Invoice
    </button>
  );
};

export default InvoiceButton;
