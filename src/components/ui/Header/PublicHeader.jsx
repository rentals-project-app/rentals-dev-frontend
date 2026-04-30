import { Link, useNavigate } from 'react-router-dom';
import { Moon, Sun, Filter, Globe } from 'lucide-react';
import { useTheme } from '../../../context/ThemeContext';
import { useLanguage } from '../../../i18n/LanguageContext';

export default function PublicHeader({ onFilterClick, showFilterBtn = false }) {
  const { theme, toggleTheme } = useTheme();
  const { language, setLanguage, t } = useLanguage();
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-50 bg-white/80 dark:bg-slate-800/80 backdrop-blur-md border-b border-gray-200/50 dark:border-slate-700/50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 font-bold text-xl bg-gradient-to-r from-blue-600 to-emerald-600 bg-clip-text text-transparent">
            🏠 {t('Rentals Cambodia') || 'Rentals Cambodia'}
          </Link>
          <nav className="hidden md:flex gap-8 items-center text-sm font-medium">
            <Link to="/" className="text-gray-600 dark:text-gray-300 hover:text-blue-600 font-semibold transition">{t('Home') || 'Home'}</Link>
            <Link to="/guide" className="text-gray-600 dark:text-gray-300 hover:text-blue-600 font-semibold transition">{t('Guide') || 'Guide'}</Link>
            <Link to="/contact" className="text-gray-600 dark:text-gray-300 hover:text-blue-600 font-semibold transition">{t('Contact') || 'Contact'}</Link>
            
            <div className="flex items-center gap-2">
              <button
                onClick={() => setLanguage(language === 'en' ? 'kh' : 'en')}
                className="p-2 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg transition flex items-center gap-1 text-gray-600 dark:text-gray-400"
                title={`Switch to ${language === 'en' ? 'Khmer' : 'English'}`}
              >
                <Globe size={18} />
                <span className="text-[10px] font-bold uppercase tracking-wider">{language}</span>
              </button>
              <button
                onClick={toggleTheme}
                className="p-2 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg transition"
                title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
              >
                {theme === 'light' ? (
                  <Moon className="w-5 h-5 text-gray-600 hover:text-blue-600" />
                ) : (
                  <Sun className="w-5 h-5 text-gray-400 hover:text-yellow-400" />
                )}
              </button>
            </div>
            
            <Link to="/login" className="px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-full hover:shadow-lg transition text-xs font-bold tracking-widest uppercase">{t('Login') || 'LOGIN'}</Link>
          </nav>
          
          <div className="md:hidden flex items-center gap-1.5">
            {showFilterBtn && (
              <button onClick={onFilterClick} className="p-2 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg transition-colors">
                <Filter className="w-5 h-5 text-gray-600 dark:text-gray-400" />
              </button>
            )}
            <button
              onClick={() => setLanguage(language === 'en' ? 'kh' : 'en')}
              className="p-2 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg transition flex items-center gap-1 text-gray-600 dark:text-gray-400"
            >
              <Globe size={18} />
            </button>
            <button
              onClick={toggleTheme}
              className="p-2 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg transition text-gray-600 dark:text-gray-400"
            >
              {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
            </button>
            {!showFilterBtn && (
              <Link to="/login" className="px-3 py-1.5 bg-blue-600 text-white text-xs font-bold rounded-lg uppercase ml-1">{t('Login') || 'Login'}</Link>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
