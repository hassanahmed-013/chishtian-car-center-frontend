import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, CheckCircle, Clock, ChevronDown, Plus } from 'lucide-react';
import { inquiriesAPI } from '../../services/api';
import { Link } from 'react-router-dom';

const MyInquiries = () => {
  const [inquiries, setInquiries] = useState([]);
  const [expandedId, setExpandedId] = useState(null);

  useEffect(() => {
    inquiriesAPI.getMy(3).then(res => setInquiries(res.data)).catch(console.error);
  }, []);

  const getStatusBadge = (status, hasReply) => {
    if (hasReply) {
      return (
        <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded border border-emerald-500/20 uppercase">
          <CheckCircle className="w-3 h-3" /> Replied ✓
        </span>
      );
    }
    
    const s = (status || '').toLowerCase();
    if (s === 'resolved') return <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded border border-emerald-500/20 uppercase">Resolved</span>;
    if (s === 'in progress') return <span className="flex items-center gap-1 text-[10px] font-bold text-orange-400 bg-orange-500/10 px-2 py-1 rounded border border-orange-500/20 uppercase">In Progress</span>;
    
    return <span className="flex items-center gap-1 text-[10px] font-bold text-yellow-400 bg-yellow-500/10 px-2 py-1 rounded border border-yellow-500/20 uppercase">New</span>;
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }} 
      animate={{ opacity: 1, y: 0 }} 
      transition={{ delay: 0.5 }}
      className="bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-2xl p-6 h-full flex flex-col"
    >
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-sm font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-indigo-400" /> My Inquiries
        </h2>
        <Link 
          to="/contact" 
          className="flex items-center gap-1 bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-1.5 rounded-lg text-xs font-semibold transition shadow-sm"
        >
          <Plus className="w-3 h-3" /> Send New Inquiry
        </Link>
      </div>

      {inquiries.length > 0 ? (
        <div className="space-y-3">
          {inquiries.map(inq => {
            const hasReply = inq.replies && inq.replies.length > 0;
            return (
              <div key={inq._id} className="bg-[var(--bg-card)]/5 border border-[var(--border-color)] rounded-xl overflow-hidden transition-all hover:border-indigo-500/30">
                <div 
                  className="p-4 cursor-pointer flex justify-between items-start"
                  onClick={() => setExpandedId(expandedId === inq._id ? null : inq._id)}
                >
                  <div className="flex-1 pr-4">
                    <h4 className="text-[var(--text-primary)] font-semibold text-sm mb-1">{inq.subject}</h4>
                    <div className="flex items-center gap-3 text-xs text-[var(--text-secondary)]">
                      <span>{new Date(inq.createdAt).toLocaleDateString()}</span>
                      <span className="capitalize px-2 py-0.5 rounded border border-[var(--border-color)] bg-[var(--bg-primary)]">{inq.inquiryType || 'General'}</span>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    {getStatusBadge(inq.status, hasReply)}
                    {hasReply && (
                      <span className="flex items-center gap-1 text-[10px] font-semibold text-indigo-400 mt-1">
                        View Reply <ChevronDown className={`w-3 h-3 transition-transform ${expandedId === inq._id ? 'rotate-180' : ''}`} />
                      </span>
                    )}
                  </div>
                </div>

                <AnimatePresence>
                  {expandedId === inq._id && hasReply && (
                    <motion.div 
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="border-t border-[var(--border-color)] bg-indigo-500/5 p-4"
                    >
                      <p className="text-xs text-[var(--text-secondary)] mb-2 font-medium uppercase tracking-wider">Admin Reply:</p>
                      <p className="text-sm text-[var(--text-primary)] whitespace-pre-wrap leading-relaxed">
                        {inq.replies[inq.replies.length - 1].replyText || inq.response}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-10 bg-[var(--bg-card)]/5 rounded-xl border border-[var(--border-color)] border-dashed flex-1 flex flex-col items-center justify-center">
          <MessageSquare className="w-10 h-10 text-slate-600 mx-auto mb-3 opacity-50" />
          <p className="text-[var(--text-primary)] font-medium mb-1">No inquiries yet</p>
          <p className="text-[var(--text-secondary)] text-sm mb-4">Have a question? We're here to help.</p>
          <Link to="/contact" className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition shadow-lg shadow-indigo-500/25">
            Contact Us
          </Link>
        </div>
      )}
    </motion.div>
  );
};

export default MyInquiries;
