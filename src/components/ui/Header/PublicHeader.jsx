import { Link, useNavigate } from 'react-router-dom';
import { Moon, Sun, Filter } from 'lucide-react';
import { useTheme } from '../../../context/ThemeContext';

export default function PublicHeader({ onFilterClick, showFilterBtn = false }) {
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-50 bg-white/80 dark:bg-slate-800/80 backdrop-blur-md border-b border-gray-200/50 dark:border-slate-700/50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 font-bold text-xl bg-gradient-to-r from-blue-600 to-emerald-600 bg-clip-text text-transparent">
            🏠 Rentals Cambodia
          </Link>
          <nav className="hidden md:flex gap-8 items-center text-sm font-medium">
            <Link to="/" className="text-gray-600 dark:text-gray-300 hover:text-blue-600 font-semibold transition">Home</Link>
            <Link to="/guide" className="text-gray-600 dark:text-gray-300 hover:text-blue-600 font-semibold transition">Guide</Link>
            <Link to="/contact" className="text-gray-600 dark:text-gray-300 hover:text-blue-600 font-semibold transition">Contact</Link>
            <button
              onClick={toggleTheme}
              className="p-2.5 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg transition"
              title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
            >
              {theme === 'light' ? (
                <Moon className="w-5 h-5 text-gray-600 hover:text-blue-600" />
              ) : (
                <Sun className="w-5 h-5 text-gray-400 hover:text-yellow-400" />
              )}
            </button>
            <Link to="/login" className="px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-full hover:shadow-lg transition text-xs font-bold tracking-widest">LOGIN</Link>
          </nav>
          
          {showFilterBtn && (
            <button onClick={onFilterClick} className="md:hidden p-2 hover:bg-gray-100 dark:hover:bg-slate-700 rounded transition-colors">
              <Filter className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            </button>
          )}

          {!showFilterBtn && (
            <div className="md:hidden flex items-center gap-2">
               <button
                onClick={toggleTheme}
                className="p-2 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg transition"
              >
                {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
              </button>
              <Link to="/login" className="px-3 py-1.5 bg-blue-600 text-white text-xs font-bold rounded-lg uppercase">Login</Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
