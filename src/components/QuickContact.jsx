import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, Copy, Check, ChevronDown, X, Phone, Send } from 'lucide-react';
import toast from 'react-hot-toast';

// â”€â”€ Message templates â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
// Each template is a function that receives { name, car, phone } and returns a string.
export const TEMPLATES = [
  {
    id: 'follow_up',
    label: 'Follow-Up',
    emoji: 'ðŸ‘‹',
    color: 'text-green-400',
    bg: 'bg-green-500/10',
    border: 'border-green-500/20',
    build: ({ name, car }) =>
      `Hi ${name}, this is Hassan Ahmed from Chishtian Motors. Are you still interested in the ${car}? We'd love to help you drive it home! ðŸš—`,
  },
  {
    id: 'test_drive',
    label: 'Test Drive Invite',
    emoji: 'ðŸ”‘',
    color: 'text-blue-400',
    bg: 'bg-blue-500/10',
    border: 'border-blue-500/20',
    build: ({ name, car }) =>
      `Hi ${name}! Hassan Ahmed here from Chishtian Motors. We have the ${car} ready for a test drive. Would you like to schedule one this week? Just reply and we'll arrange it for you! ðŸš—âœ¨`,
  },
  {
    id: 'price_drop',
    label: 'Special Offer',
    emoji: 'ðŸ’°',
    color: 'text-yellow-400',
    bg: 'bg-yellow-500/10',
    border: 'border-yellow-500/20',
    build: ({ name, car }) =>
      `Hi ${name}, great news! We have a special offer on the ${car} right now. This is a limited-time deal â€” contact us today before it's gone! Hassan Ahmed, Chishtian Motors ðŸ“ž`,
  },
  {
    id: 'new_arrival',
    label: 'New Arrival',
    emoji: 'ðŸ†•',
    color: 'text-purple-400',
    bg: 'bg-purple-500/10',
    border: 'border-purple-500/20',
    build: ({ name, car }) =>
      `Hi ${name}! We just got a fresh stock of ${car} at Chishtian Motors. Since you showed interest earlier, I wanted to let you know first. Want to come have a look? â€” Hassan Ahmed`,
  },
  {
    id: 'closing',
    label: 'Closing',
    emoji: 'ðŸ¤',
    color: 'text-cyan-400',
    bg: 'bg-cyan-500/10',
    border: 'border-cyan-500/20',
    build: ({ name, car }) =>
      `Hi ${name}, this is Hassan Ahmed from Chishtian Motors. I wanted to check in one last time about the ${car}. We can offer flexible payment options. Let me know if you'd like to discuss â€” no pressure! ðŸ˜Š`,
  },
];

// â”€â”€ Main component â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
/**
 * QuickContact
 * Props:
 *   lead  â€” { name, phone, interestedIn: { title, brand, model }, carModel }
 *   size  â€” 'sm' | 'md' (default 'md')
 *   label â€” button label override
 */
const QuickContact = ({ lead, size = 'md', label }) => {
  const [open, setOpen] = useState(false);
  const [selectedId, setSelectedId] = useState('follow_up');
  const [copied, setCopied] = useState(false);
  const ref = useRef(null);

  // Close on outside click
  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const carName =
    lead.interestedIn?.title ||
    (lead.interestedIn?.brand ? `${lead.interestedIn.brand} ${lead.interestedIn.model}` : '') ||
    lead.carModel ||
    'the car';

  const phone = (lead.phone || '').replace(/\D/g, '');
  const selected = TEMPLATES.find(t => t.id === selectedId) || TEMPLATES[0];
  const message = selected.build({ name: lead.name || 'Customer', car: carName, phone });

  const sendWhatsApp = () => {
    if (!phone) { toast.error('No phone number for this lead'); return; }
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
    setOpen(false);
    toast.success(`WhatsApp opened for ${lead.name}`);
  };

  const copyMessage = async () => {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      toast.success('Message copied!');
      setTimeout(() => setCopied(false), 2000);
    } catch { toast.error('Copy failed'); }
  };

  const btnBase = size === 'sm'
    ? 'flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-bold transition'
    : 'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition';

  return (
    <div className="relative" ref={ref}>
      {/* Trigger button */}
      <button
        onClick={() => setOpen(!open)}
        className={`${btnBase} bg-[#25D366]/15 hover:bg-[#25D366]/25 border border-[#25D366]/30 text-[#25D366]`}
        title="Quick Contact via WhatsApp">
        <MessageCircle className={size === 'sm' ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
        {label || 'Quick Contact'}
        <ChevronDown className={`${size === 'sm' ? 'w-2.5 h-2.5' : 'w-3 h-3'} transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {/* Dropdown panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.97 }}
            transition={{ duration: 0.15 }}
            className="absolute z-50 bottom-full mb-2 right-0 w-80 bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-2xl shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--border-color)] bg-[#25D366]/5">
              <div className="flex items-center gap-2">
                <MessageCircle className="w-4 h-4 text-[#25D366]" />
                <span className="text-sm font-bold text-[var(--text-primary)]">Quick Contact</span>
              </div>
              <button onClick={() => setOpen(false)} className="p-1 rounded-lg hover:bg-[var(--bg-card)]/5 text-[var(--text-secondary)] transition">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="p-4 space-y-3">
              {/* Lead info */}
              <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                <Phone className="w-3 h-3 text-[#25D366]" />
                <span className="font-semibold text-[var(--text-primary)]">{lead.name}</span>
                <span>Â·</span>
                <span>{lead.phone || 'No phone'}</span>
              </div>

              {/* Template selector */}
              <div>
                <p className="text-[10px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider mb-2">Message Template</p>
                <div className="grid grid-cols-1 gap-1.5">
                  {TEMPLATES.map(t => (
                    <button key={t.id} onClick={() => setSelectedId(t.id)}
                      className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-left transition border ${
                        selectedId === t.id
                          ? `${t.bg} ${t.border} ${t.color}`
                          : 'bg-[var(--bg-card)]/3 border-[var(--border-color)] text-[var(--text-secondary)] hover:bg-[var(--bg-card)]/5 hover:text-[var(--text-primary)]'
                      }`}>
                      <span className="text-base leading-none">{t.emoji}</span>
                      <span className="text-xs font-semibold">{t.label}</span>
                      {selectedId === t.id && <Check className="w-3 h-3 ml-auto" />}
                    </button>
                  ))}
                </div>
              </div>

              {/* Message preview */}
              <div className="bg-[#25D366]/5 border border-[#25D366]/15 rounded-xl p-3">
                <p className="text-[10px] font-bold text-[#25D366] uppercase tracking-wider mb-1.5">Preview</p>
                <p className="text-xs text-slate-300 leading-relaxed">{message}</p>
              </div>

              {/* Actions */}
              <div className="flex gap-2">
                <button onClick={copyMessage}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-[var(--bg-card)]/5 hover:bg-[var(--bg-card)]/10 border border-[var(--border-color)] rounded-xl text-xs font-semibold text-slate-300 transition">
                  {copied ? <><Check className="w-3.5 h-3.5 text-green-400" /> Copied!</> : <><Copy className="w-3.5 h-3.5" /> Copy</>}
                </button>
                <button onClick={sendWhatsApp} disabled={!phone}
                  className="flex-[2] flex items-center justify-center gap-1.5 py-2 bg-[#25D366] hover:bg-[#20b858] rounded-xl text-xs font-bold text-[var(--text-primary)] transition disabled:opacity-40 disabled:cursor-not-allowed shadow-[0_0_15px_rgba(37,211,102,0.3)]">
                  <Send className="w-3.5 h-3.5" />
                  Send on WhatsApp
                </button>
              </div>

              {!phone && (
                <p className="text-[10px] text-red-400 text-center">âš  No phone number â€” add one to enable WhatsApp</p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default QuickContact;

