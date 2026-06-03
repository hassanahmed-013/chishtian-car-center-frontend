import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import SearchBar from './SearchBar';
import NotificationPanel from './NotificationPanel';
import UserDropdown from './UserDropdown';

const Header = () => {
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="h-16 bg-[var(--bg-card)] dark:bg-[var(--bg-primary)] border-b border-[var(--border-color)] dark:border-[var(--border-color)] flex items-center justify-between px-6 shrink-0 z-40 relative transition-colors duration-300">
      {/* Left side: Search */}
      <div className="flex-1 max-w-xl">
        <SearchBar />
      </div>

      {/* Right side: Actions */}
      <div className="flex items-center gap-4">
        <button className="theme-toggle flex items-center justify-center" onClick={toggleTheme}>
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        <NotificationPanel />
        <UserDropdown />
      </div>
    </header>
  );
};

export default Header;
