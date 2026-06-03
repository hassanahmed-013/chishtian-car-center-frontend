import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Loader2, Car, ShoppingCart, Users, Briefcase, MessageSquare, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { searchAPI } from '../../services/api';

const SearchBar = () => {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const searchRef = useRef(null);
  const navigate = useNavigate();

  // Debounce search
  useEffect(() => {
    if (!query.trim()) {
      setResults(null);
      setLoading(false);
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await searchAPI.globalSearch(query);
        setResults(res.data);
        setSelectedIndex(-1);
      } catch (err) {
        console.error('Search failed', err);
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  // Click outside to close
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Keyboard shortcut Ctrl+K to focus
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        searchRef.current?.querySelector('input')?.focus();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Flatten results for keyboard navigation
  const flatResults = [];
  if (results) {
    if (results.cars?.length) results.cars.forEach(c => flatResults.push({ ...c, _category: 'car', _path: `/admin/cars/${c._id}` }));
    if (results.orders?.length) results.orders.forEach(o => flatResults.push({ ...o, _category: 'order', _path: `/admin/orders` }));
    if (results.customers?.length) results.customers.forEach(c => flatResults.push({ ...c, _category: 'customer', _path: `/admin/users` }));
    if (results.employees?.length) results.employees.forEach(e => flatResults.push({ ...e, _category: 'employee', _path: `/admin/employees` }));
    if (results.inquiries?.length) results.inquiries.forEach(i => flatResults.push({ ...i, _category: 'inquiry', _path: `/admin/inquiries` }));
  }

  const handleKeyDown = (e) => {
    if (!isOpen) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(prev => (prev < flatResults.length - 1 ? prev + 1 : prev));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => (prev > 0 ? prev - 1 : 0));
    } else if (e.key === 'Enter' && selectedIndex >= 0) {
      e.preventDefault();
      handleSelect(flatResults[selectedIndex]);
    } else if (e.key === 'Escape') {
      setIsOpen(false);
      searchRef.current?.querySelector('input')?.blur();
    }
  };

  const handleSelect = (item) => {
    navigate(item._path);
    setIsOpen(false);
    setQuery('');
  };

  const CategorySection = ({ title, items, icon: Icon, color, renderItem }) => {
    if (!items || items.length === 0) return null;
    return (
      <div className="mb-4 last:mb-0">
        <h4 className="flex items-center gap-2 text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-wider mb-2 px-3">
          <Icon className={`w-3 h-3 ${color}`} />
          {title}
        </h4>
        <div className="space-y-1">
          {items.map((item) => {
            const index = flatResults.findIndex(r => r._id === item._id && r._category === item._category);
            const isSelected = selectedIndex === index;
            return (
              <button
                key={item._id}
                onMouseEnter={() => setSelectedIndex(index)}
                onClick={() => handleSelect(item)}
                className={`w-full text-left px-3 py-2 rounded-lg flex flex-col gap-1 transition-colors ${isSelected ? 'bg-gray-100 dark:bg-[var(--bg-card)]/10' : 'hover:bg-[var(--bg-primary)] dark:hover:bg-[var(--bg-card)]/5'}`}
              >
                {renderItem(item)}
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  const hasResults = flatResults.length > 0;

  return (
    <div className="relative w-full max-w-md" ref={searchRef}>
      <div className={`relative flex items-center transition-all duration-300 ${isOpen ? 'ring-2 ring-blue-500/50' : ''} bg-gray-100 dark:bg-[var(--bg-card)] border border-[var(--border-color)] dark:border-[var(--border-color)] rounded-full overflow-hidden`}>
        <div className="pl-4">
          {loading ? <Loader2 className="w-4 h-4 text-blue-500 animate-spin" /> : <Search className="w-4 h-4 text-[var(--text-secondary)]" />}
        </div>
        <input
          type="text"
          placeholder="Search..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          className="w-full bg-transparent border-none text-sm text-[var(--text-primary)] dark:text-[var(--text-primary)] placeholder-slate-500 px-3 py-2 focus:outline-none focus:ring-0"
        />
        <div className="pr-4 flex items-center gap-2">
          {!query && <span className="hidden sm:inline-block text-[10px] font-bold text-[var(--text-secondary)] bg-gray-200 dark:bg-[var(--bg-primary)] border border-gray-300 dark:border-[var(--border-color)] px-1.5 py-0.5 rounded shadow-inner">Ctrl+K</span>}
          {query && (
            <button onClick={() => { setQuery(''); setIsOpen(false); }} className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] dark:hover:text-[var(--text-primary)]">
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      <AnimatePresence>
        {isOpen && query.trim() && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="absolute top-full left-0 right-0 mt-2 bg-[var(--bg-card)] dark:bg-[var(--bg-card)] border border-[var(--border-color)] dark:border-[var(--border-color)] rounded-xl shadow-2xl overflow-hidden z-50 max-h-[60vh] overflow-y-auto"
          >
            {loading && !results ? (
              <div className="p-8 flex flex-col items-center justify-center text-[var(--text-secondary)]">
                <Loader2 className="w-6 h-6 animate-spin mb-2 text-blue-500" />
                <p className="text-xs font-semibold">Searching...</p>
              </div>
            ) : hasResults ? (
              <div className="p-2">
                <CategorySection 
                  title="Cars" 
                  items={flatResults.filter(r => r._category === 'car')} 
                  icon={Car} 
                  color="text-blue-400"
                  renderItem={(item) => (
                    <>
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold text-[var(--text-primary)] dark:text-[var(--text-primary)] truncate">{item.title}</span>
                        <span className={`text-[9px] px-1.5 py-0.5 rounded border uppercase font-bold tracking-wider ${item.status === 'available' ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20' : 'bg-slate-500/10 text-slate-600 dark:text-[var(--text-secondary)] border-slate-500/20'}`}>{item.status}</span>
                      </div>
                      <span className="text-[10px] text-[var(--text-secondary)]">PKR {item.price?.toLocaleString()}</span>
                    </>
                  )}
                />
                
                <CategorySection 
                  title="Orders" 
                  items={flatResults.filter(r => r._category === 'order')} 
                  icon={ShoppingCart} 
                  color="text-purple-400"
                  renderItem={(item) => (
                    <>
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold text-[var(--text-primary)] dark:text-[var(--text-primary)] truncate font-mono">#{item._id.slice(-6).toUpperCase()}</span>
                        <span className="text-[10px] font-bold text-[var(--text-secondary)] dark:text-[var(--text-secondary)]">PKR {item.totalAmount?.toLocaleString()}</span>
                      </div>
                      <span className="text-[10px] text-[var(--text-secondary)]">{item.customer?.name}</span>
                    </>
                  )}
                />

                <CategorySection 
                  title="Customers" 
                  items={flatResults.filter(r => r._category === 'customer')} 
                  icon={Users} 
                  color="text-orange-400"
                  renderItem={(item) => (
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-[var(--text-primary)] dark:text-[var(--text-primary)] truncate">{item.name}</span>
                      <span className="text-[10px] text-[var(--text-secondary)] dark:text-[var(--text-secondary)]">{item.phone || item.email}</span>
                    </div>
                  )}
                />

                <CategorySection 
                  title="Employees" 
                  items={flatResults.filter(r => r._category === 'employee')} 
                  icon={Briefcase} 
                  color="text-cyan-400"
                  renderItem={(item) => (
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-[var(--text-primary)] dark:text-[var(--text-primary)] truncate">{item.firstName} {item.lastName}</span>
                      <span className="text-[10px] text-[var(--text-secondary)] dark:text-[var(--text-secondary)]">{item.department}</span>
                    </div>
                  )}
                />

                <CategorySection 
                  title="Inquiries" 
                  items={flatResults.filter(r => r._category === 'inquiry')} 
                  icon={MessageSquare} 
                  color="text-yellow-400"
                  renderItem={(item) => (
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-[var(--text-primary)] dark:text-[var(--text-primary)] truncate">{item.subject}</span>
                      <span className="text-[10px] text-[var(--text-secondary)] dark:text-[var(--text-secondary)]">{item.name}</span>
                    </div>
                  )}
                />
              </div>
            ) : (
              <div className="p-8 flex flex-col items-center justify-center text-[var(--text-secondary)]">
                <Search className="w-8 h-8 mb-2 opacity-50" />
                <p className="text-xs font-semibold">No results found for "{query}"</p>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default SearchBar;
