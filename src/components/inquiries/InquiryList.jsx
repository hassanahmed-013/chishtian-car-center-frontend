import { motion } from 'framer-motion';
import { MessageSquare } from 'lucide-react';

const STATUS_COLORS = {
  new: 'border-blue-500',
  in_progress: 'border-orange-500',
  resolved: 'border-emerald-500',
  closed: 'border-slate-500',
};

const CATEGORY_COLORS = {
  general: 'bg-slate-500/10 text-[var(--text-secondary)]',
  service: 'bg-indigo-500/10 text-indigo-400',
  cars: 'bg-teal-500/10 text-teal-400',
  payment: 'bg-amber-500/10 text-amber-400',
  sales: 'bg-blue-500/10 text-blue-400',
  complaint: 'bg-red-500/10 text-red-400',
  feedback: 'bg-green-500/10 text-green-400',
  other: 'bg-slate-500/10 text-[var(--text-secondary)]',
};

const PRIORITY_COLORS = {
  high: 'text-red-400',
  medium: 'text-yellow-400',
  low: 'text-emerald-400',
};

export default function InquiryList({ inquiries, selectedId, onSelect, loading, selectedIds, onToggleSelect }) {
  if (loading) {
    return (
      <div className="space-y-3 pr-2">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="h-24 bg-[var(--bg-card)] border border-[var(--border-color)] rounded-xl relative overflow-hidden">
            <div className="absolute inset-0 -translate-x-full animate-[shimmer_2s_infinite] bg-gradient-to-r from-transparent via-[#30363d]/30 to-transparent" />
          </div>
        ))}
      </div>
    );
  }

  if (inquiries.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="w-16 h-16 bg-[var(--bg-card)] rounded-full flex items-center justify-center mb-4 border border-[var(--border-color)]">
          <MessageSquare className="w-8 h-8 text-[var(--text-secondary)]" />
        </div>
        <h3 className="text-[var(--text-primary)] font-bold mb-1">No Inquiries Found</h3>
        <p className="text-[var(--text-secondary)] text-sm">Try adjusting your filters or search term.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3 overflow-y-auto max-h-[calc(100vh-280px)] pr-2 custom-scrollbar">
      {inquiries.map((inquiry, idx) => {
        const isSelected = selectedId === inquiry._id;
        const isChecked = selectedIds.includes(inquiry._id);
        const statusBorder = STATUS_COLORS[inquiry.status] || STATUS_COLORS.closed;
        const isNew = inquiry.status === 'new';

        return (
          <motion.div
            key={inquiry._id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
            onClick={() => onSelect(inquiry)}
            className={`cursor-pointer p-4 rounded-xl border-l-4 transition-all duration-200 group flex items-start gap-3 ${
              isSelected
                ? `bg-blue-600/10 border-y-[#30363d] border-r-[#30363d] ${statusBorder} shadow-[inset_0_0_20px_rgba(37,99,235,0.1)]`
                : `bg-[var(--bg-card)] border-y-[#30363d] border-r-[#30363d] ${statusBorder} hover:bg-[#30363d]/30`
            }`}
          >
            {/* Checkbox for bulk actions */}
            <div 
              className="mt-1 flex-shrink-0" 
              onClick={(e) => { e.stopPropagation(); onToggleSelect(inquiry._id); }}
            >
              <div className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${isChecked ? 'bg-blue-600 border-blue-500' : 'bg-[var(--bg-primary)] border-[var(--border-color)] group-hover:border-blue-500'}`}>
                {isChecked && <svg className="w-3 h-3 text-[var(--text-primary)]" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>}
              </div>
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <h4 className="text-sm font-bold text-[var(--text-primary)] truncate">{inquiry.name}</h4>
                {isNew && (
                  <span className="w-2 h-2 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.8)] animate-pulse shrink-0" />
                )}
                {inquiry.priority && inquiry.priority !== 'medium' && (
                  <span className={`text-[10px] font-bold tracking-wider ${PRIORITY_COLORS[inquiry.priority]}`}>
                    • {inquiry.priority.toUpperCase()}
                  </span>
                )}
              </div>
              <p className="text-xs text-[var(--text-secondary)] truncate mb-2 font-medium">{inquiry.subject}</p>
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider ${CATEGORY_COLORS[inquiry.inquiryType] || CATEGORY_COLORS.other}`}>
                    {inquiry.inquiryType}
                  </span>
                </div>
                <span className="text-[10px] text-[var(--text-secondary)] font-medium whitespace-nowrap">
                  {new Date(inquiry.createdAt).toLocaleDateString()}
                </span>
              </div>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
