import { useState } from 'react';
import { Download, Loader2, FileText, ShoppingCart, DollarSign, Car, TrendingUp } from 'lucide-react';
import { reportsAPI } from '../../services/api';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import toast from 'react-hot-toast';

const downloadBlob = (blob, filename) => {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
};

const EXPORTS = [
  { type: 'finance-summary', label: 'Finance Summary', sub: 'Revenue, Expenses, Salaries', icon: FileText,     color: 'yellow', hasPDF: true  },
  { type: 'orders',          label: 'Orders',           sub: 'All order details',           icon: ShoppingCart, color: 'blue',   hasPDF: false },
  { type: 'payments',        label: 'Payments',         sub: 'Transaction history',         icon: DollarSign,   color: 'green',  hasPDF: false },
  { type: 'cars',            label: 'Cars Inventory',   sub: 'Full inventory list',         icon: Car,          color: 'purple', hasPDF: false },
  { type: 'profit-loss',     label: 'Profit / Loss',    sub: 'Monthly breakdown',           icon: TrendingUp,   color: 'teal',   hasPDF: false },
];

const COLOR_MAP = {
  yellow: 'border-yellow-500/30 hover:border-yellow-500/60',
  blue:   'border-blue-500/30 hover:border-blue-500/60',
  green:  'border-emerald-500/30 hover:border-emerald-500/60',
  purple: 'border-purple-500/30 hover:border-purple-500/60',
  teal:   'border-teal-500/30 hover:border-teal-500/60',
};
const BTN_MAP = {
  yellow: 'bg-yellow-600/20 text-yellow-400 hover:bg-yellow-600/30',
  blue:   'bg-blue-600/20 text-blue-400 hover:bg-blue-600/30',
  green:  'bg-emerald-600/20 text-emerald-400 hover:bg-emerald-600/30',
  purple: 'bg-purple-600/20 text-purple-400 hover:bg-purple-600/30',
  teal:   'bg-teal-600/20 text-teal-400 hover:bg-teal-600/30',
};

const ExportSection = ({ period, year, summary }) => {
  const [loading, setLoading] = useState({});

  const handleCSV = async (type) => {
    setLoading(p => ({ ...p, [type]: 'csv' }));
    try {
      const res = await reportsAPI.exportCSV(type, { period, year });
      downloadBlob(new Blob([res.data], { type: 'text/csv;charset=utf-8' }), `${type}-${period}.csv`);
      toast.success('CSV downloaded!');
    } catch { toast.error('Export failed'); }
    finally { setLoading(p => ({ ...p, [type]: null })); }
  };

  const handlePDF = async () => {
    setLoading(p => ({ ...p, 'finance-summary-pdf': 'pdf' }));
    try {
      const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      // Header
      doc.setFillColor(30, 64, 175);
      doc.rect(0, 0, 210, 28, 'F');
      doc.setFillColor(6, 182, 212);
      doc.rect(0, 24, 210, 4, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold'); doc.setFontSize(17);
      doc.text('Chishtian Car Center', 14, 11);
      doc.setFont('helvetica', 'normal'); doc.setFontSize(8);
      doc.text('Finance Summary Report', 14, 17);
      doc.setFontSize(8);
      doc.text(`Generated: ${new Date().toLocaleDateString('en-PK')}  |  Period: ${period.toUpperCase()}`, 196, 17, { align: 'right' });
      doc.setTextColor(0, 0, 0);

      autoTable(doc, {
        startY: 36,
        head: [['Category', 'Amount (PKR)', 'Notes']],
        body: [
          ['Total Revenue (Cars + Parts)', `PKR ${(summary?.totalRevenue || 0).toLocaleString('en-PK')}`,      'All non-cancelled orders'],
          ['  Car Revenue',                `PKR ${(summary?.carRevenue  || 0).toLocaleString('en-PK')}`,      'Car orders only'],
          ['  Part Revenue',               `PKR ${(summary?.partRevenue || 0).toLocaleString('en-PK')}`,      'Part orders only'],
          ['Total Car Cost Prices',        `PKR ${(summary?.totalCarCosts  || 0).toLocaleString('en-PK')}`,   'Purchase cost of sold cars'],
          ['Total Part Cost Prices',       `PKR ${(summary?.totalPartCosts || 0).toLocaleString('en-PK')}`,   'Purchase cost of sold parts'],
          ['Total Expenses',               `PKR ${(summary?.totalExpenses || 0).toLocaleString('en-PK')}`,    'All expense categories'],
          ['Salaries Paid',                `PKR ${(summary?.totalSalariesPaid || 0).toLocaleString('en-PK')}`, 'Paid salaries only'],
          ['Net Profit',                   `PKR ${(summary?.totalProfit || 0).toLocaleString('en-PK')}`,      'Revenue − Car Costs − Part Costs − Expenses − Salaries'],
          ['Total Orders',                 String(summary?.totalOrders || 0),                                  'Cars + Parts combined'],
          ['Completed Orders',             String(summary?.completedOrders || 0),                              ''],
          ['Pending Orders',               String(summary?.pendingOrders || 0),                                ''],
          ['Cancelled Orders',             String(summary?.cancelledOrders || 0),                              ''],
        ],
        styles: { fontSize: 9, cellPadding: 3 },
        headStyles: { fillColor: [30, 64, 175], textColor: 255, fontStyle: 'bold' },
        alternateRowStyles: { fillColor: [248, 250, 252] },
        margin: { left: 14, right: 14 },
        theme: 'grid',
      });

      // Footer
      const y = 283;
      doc.setDrawColor(6, 182, 212); doc.setLineWidth(0.5); doc.line(14, y, 196, y);
      doc.setFontSize(7); doc.setTextColor(100, 116, 139);
      doc.text('Main Road, Chishtian, Punjab, Pakistan  |  info@chishtiancar.com', 14, y + 5);
      doc.text('Computer-generated document', 196, y + 5, { align: 'right' });

      doc.save(`finance-summary-${period}.pdf`);
      toast.success('PDF downloaded!');
    } catch (e) { toast.error('PDF failed: ' + e.message); }
    finally { setLoading(p => ({ ...p, 'finance-summary-pdf': null })); }
  };

  return (
    <div className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-2xl p-5">
      <h2 className="text-sm font-bold text-[var(--text-primary)] mb-4">Export Reports</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {EXPORTS.map(({ type, label, sub, icon: Icon, color, hasPDF }) => (
          <div key={type} className={`bg-[var(--bg-card)]/3 border rounded-xl p-4 transition ${COLOR_MAP[color]}`}>
            <div className="flex items-center gap-2.5 mb-3">
              <div className="w-8 h-8 rounded-lg bg-[var(--bg-card)]/5 flex items-center justify-center">
                <Icon className="w-4 h-4 text-[var(--text-secondary)]" />
              </div>
              <div>
                <p className="text-sm font-semibold text-[var(--text-primary)] leading-tight">{label}</p>
                <p className="text-[10px] text-[var(--text-secondary)]">{sub}</p>
              </div>
            </div>
            <div className="space-y-2">
              <button onClick={() => handleCSV(type)} disabled={!!loading[type]}
                className={`w-full flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold transition ${BTN_MAP[color]} disabled:opacity-50`}>
                {loading[type] === 'csv' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
                Export CSV
              </button>
              {hasPDF && (
                <button onClick={handlePDF} disabled={!!loading['finance-summary-pdf']}
                  className="w-full flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold bg-slate-600/20 text-slate-300 hover:bg-slate-600/30 transition disabled:opacity-50">
                  {loading['finance-summary-pdf'] === 'pdf' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <FileText className="w-3.5 h-3.5" />}
                  Export PDF
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ExportSection;
