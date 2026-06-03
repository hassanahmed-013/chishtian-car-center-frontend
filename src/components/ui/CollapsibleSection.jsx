import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown } from 'lucide-react';

/**
 * Accordion section — click header to expand/collapse content.
 */
const CollapsibleSection = ({
  title,
  subtitle,
  icon: Icon,
  children,
  defaultOpen = false,
  badge,
  variant = 'default',
}) => {
  const [open, setOpen] = useState(defaultOpen);

  const borderCls =
    variant === 'danger'
      ? 'border-red-500/25 bg-red-500/[0.04]'
      : 'border-[var(--border-color)] bg-[var(--bg-card)]';

  return (
    <section className={`rounded-2xl border overflow-hidden ${borderCls}`}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="w-full flex items-center justify-between gap-4 p-5 sm:p-6 text-left hover:bg-[var(--bg-primary)]/40 transition-colors"
      >
        <div className="flex items-center gap-4 min-w-0">
          {Icon && (
            <div
              className={`shrink-0 w-11 h-11 rounded-xl flex items-center justify-center ${
                variant === 'danger'
                  ? 'bg-red-500/15 text-red-400'
                  : 'bg-blue-500/10 text-blue-500'
              }`}
            >
              <Icon className="w-5 h-5" />
            </div>
          )}
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h2
                className={`font-bold text-base sm:text-lg ${
                  variant === 'danger' ? 'text-red-400' : 'text-[var(--text-primary)]'
                }`}
              >
                {title}
              </h2>
              {badge}
            </div>
            {subtitle && (
              <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-0.5 truncate">
                {subtitle}
              </p>
            )}
          </div>
        </div>
        <ChevronDown
          className={`w-5 h-5 shrink-0 text-[var(--text-secondary)] transition-transform duration-200 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="content"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: 'easeInOut' }}
            className="overflow-hidden"
          >
            <div className="px-5 sm:px-6 pb-5 sm:pb-6 pt-0 border-t border-[var(--border-color)]/80">
              <div className="pt-5">{children}</div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};

export default CollapsibleSection;
