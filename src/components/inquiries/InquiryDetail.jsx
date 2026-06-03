import { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, Phone, Calendar, User, Clock, AlertCircle, Send, Flag, Tag, Inbox } from 'lucide-react';
import toast from 'react-hot-toast';

const STATUS_BADGES = {
  new: 'bg-blue-500/20 text-blue-400 border border-blue-500/30',
  in_progress: 'bg-orange-500/20 text-orange-400 border border-orange-500/30',
  resolved: 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30',
  closed: 'bg-slate-500/20 text-[var(--text-secondary)] border border-slate-500/30',
};

const PRIORITY_BADGES = {
  high: 'bg-red-500/10 text-red-400 border border-red-500/20',
  medium: 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20',
  low: 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20',
};

export default function InquiryDetail({ inquiry, onUpdateStatus, onUpdatePriority, onReply, users = [] }) {
  const [replyText, setReplyText] = useState('');
  const [sending, setSending] = useState(false);

  if (!inquiry) {
    return (
      <div className="h-full bg-[var(--bg-card)] border border-[var(--border-color)] rounded-2xl flex flex-col items-center justify-center p-10 text-center">
        <div className="w-24 h-24 mb-6 relative">
          <div className="absolute inset-0 bg-blue-500/20 blur-xl rounded-full" />
          <Inbox className="w-full h-full text-[#30363d] relative z-10" strokeWidth={1} />
        </div>
        <h2 className="text-xl font-bold text-[var(--text-primary)] mb-2">No Inquiry Selected</h2>
        <p className="text-[var(--text-secondary)] max-w-sm">
          Select an inquiry from the list on the left to view details, update status, and reply to the customer.
        </p>
      </div>
    );
  }

  const handleReplySubmit = async () => {
    if (!replyText.trim()) return;
    setSending(true);
    try {
      await onReply(inquiry._id, replyText);
      setReplyText('');
    } catch (err) {
      toast.error('Failed to send reply');
    } finally {
      setSending(false);
    }
  };

  return (
    <motion.div
      key={inquiry._id}
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className="h-full bg-[var(--bg-card)] border border-[var(--border-color)] rounded-2xl flex flex-col overflow-hidden shadow-2xl"
    >
      {/* Header Info */}
      <div className="p-6 border-b border-[var(--border-color)] bg-[var(--bg-primary)]/50 backdrop-blur-md">
        <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
          <h2 className="text-xl font-black text-[var(--text-primary)] leading-tight">{inquiry.subject}</h2>
          
          <div className="flex flex-wrap gap-2">
            {/* Status Dropdown */}
            <select 
              value={inquiry.status}
              onChange={(e) => onUpdateStatus(inquiry._id, e.target.value)}
              className={`text-xs font-bold px-3 py-1.5 rounded-full outline-none cursor-pointer ${STATUS_BADGES[inquiry.status]} transition-all`}
            >
              <option value="new" className="bg-[var(--bg-card)] text-[var(--text-primary)]">New</option>
              <option value="in_progress" className="bg-[var(--bg-card)] text-[var(--text-primary)]">In Progress</option>
              <option value="resolved" className="bg-[var(--bg-card)] text-[var(--text-primary)]">Resolved</option>
              <option value="closed" className="bg-[var(--bg-card)] text-[var(--text-primary)]">Closed</option>
            </select>

            {/* Priority Dropdown */}
            <select 
              value={inquiry.priority || 'medium'}
              onChange={(e) => onUpdatePriority(inquiry._id, e.target.value)}
              className={`text-xs font-bold px-3 py-1.5 rounded-full outline-none cursor-pointer ${PRIORITY_BADGES[inquiry.priority || 'medium']} transition-all`}
            >
              <option value="high" className="bg-[var(--bg-card)] text-[var(--text-primary)]">High Priority</option>
              <option value="medium" className="bg-[var(--bg-card)] text-[var(--text-primary)]">Medium Priority</option>
              <option value="low" className="bg-[var(--bg-card)] text-[var(--text-primary)]">Low Priority</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-sm text-[var(--text-secondary)]">
          <div className="flex items-center gap-1.5">
            <User className="w-4 h-4" />
            <span className="font-semibold text-[#e6edf3]">{inquiry.name}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Mail className="w-4 h-4" />
            <a href={`mailto:${inquiry.email}`} className="hover:text-blue-400 transition">{inquiry.email}</a>
          </div>
          {inquiry.phone && (
            <div className="flex items-center gap-1.5">
              <Phone className="w-4 h-4" />
              <a href={`tel:${inquiry.phone}`} className="hover:text-blue-400 transition">{inquiry.phone}</a>
            </div>
          )}
          <div className="flex items-center gap-1.5">
            <Calendar className="w-4 h-4" />
            <span>{new Date(inquiry.createdAt).toLocaleString()}</span>
          </div>
        </div>
      </div>

      {/* Middle Scrollable Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar bg-[var(--bg-primary)]">
        {/* Customer Message Bubble */}
        <div>
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 rounded-full bg-[#30363d] flex items-center justify-center text-[var(--text-primary)] font-bold text-xs">
              {(inquiry.name || '?').charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="text-sm font-bold text-[#e6edf3]">{inquiry.name}</p>
              <p className="text-xs text-[var(--text-secondary)]">Customer</p>
            </div>
          </div>
          <div className="ml-10 bg-[var(--bg-card)] border border-[var(--border-color)] rounded-2xl rounded-tl-none p-4 shadow-md">
            <p className="text-[#e6edf3] text-sm leading-relaxed whitespace-pre-wrap">{inquiry.message}</p>
          </div>
        </div>

        {/* Reply Timeline */}
        {inquiry.replies && inquiry.replies.length > 0 && (
          <div className="space-y-6 pt-4 border-t border-[var(--border-color)]/50 relative">
            <div className="absolute left-[21px] top-4 bottom-0 w-px bg-[#30363d]/50" />
            
            {inquiry.replies.map((reply, i) => (
              <div key={i} className="relative z-10">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-[var(--text-primary)] font-bold text-xs ring-4 ring-[#0d1117]">
                    {reply.repliedByName ? reply.repliedByName.charAt(0).toUpperCase() : 'A'}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-blue-400">{reply.repliedByName || 'Admin'}</p>
                    <p className="text-xs text-[var(--text-secondary)]">{new Date(reply.repliedAt).toLocaleString()}</p>
                  </div>
                </div>
                <div className="ml-10 bg-blue-500/10 border border-blue-500/20 rounded-2xl rounded-tl-none p-4 shadow-md">
                  <p className="text-blue-100 text-sm leading-relaxed whitespace-pre-wrap">{reply.replyText}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Reply Box Footer */}
      <div className="p-6 border-t border-[var(--border-color)] bg-[var(--bg-card)]">
        <label className="block text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider mb-2">
          Admin Reply
        </label>
        <div className="relative">
          <textarea
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
            placeholder="Type your response here... (Will be emailed to customer)"
            className="w-full bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-xl px-4 py-3 text-[var(--text-primary)] placeholder-[#8b949e] focus:outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/50 transition resize-none text-sm min-h-[100px]"
          />
          <div className="absolute bottom-3 right-3">
            <button
              onClick={handleReplySubmit}
              disabled={sending || !replyText.trim()}
              className="flex items-center justify-center w-10 h-10 bg-blue-600 hover:bg-blue-500 text-[var(--text-primary)] rounded-lg disabled:opacity-50 disabled:hover:bg-blue-600 transition shadow-[0_0_15px_rgba(37,99,235,0.4)] hover:shadow-[0_0_20px_rgba(37,99,235,0.6)]"
            >
              {sending ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <Send className="w-4 h-4 ml-0.5" />
              )}
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
