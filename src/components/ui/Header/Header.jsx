import React from 'react';
import { useLocation, Link } from 'react-router-dom';
import { Search, ChevronDown, Globe, Moon, Sun, User, Settings, LogOut } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import NotificationBell from '../Notification/NotificationBell';
import { useLanguage } from '../../../i18n/LanguageContext';
import { useTheme } from '../../../context/ThemeContext';
import { useUser } from '../../../context/UserContext';
import config from '../../../config/config';

export default function Header({ onMenuClick }) {
  const { pathname } = useLocation();
  const { t, language, setLanguage } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const { currentUser, logout } = useUser();
  const [profileOpen, setProfileOpen] = useState(false);
  const dropdownRef = useRef(null);
  
  // Extract path to translate
  const pathKey = pathname === '/' ? 'dashboard' : pathname.replace('/', '');
  const titleKey = pathKey.charAt(0).toUpperCase() + pathKey.slice(1);
  const title = t(titleKey) || t('Dashboard');

  // Close on click outside
  useEffect(() => {
    const handleClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) setProfileOpen(false);
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleLogout = () => {
    logout();
  };

  const userInitial = currentUser?.name?.charAt(0).toUpperCase() || 'U';
  const userAvatar = currentUser?.avatar_url ? `${config.IMAGE_BASE_URL}/${currentUser.avatar_url}` : null;
  const userRole = currentUser?.roles?.[0] || 'Member';

  return (
    <header className="h-16 bg-white dark:bg-slate-800 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between px-4 md:px-6 flex-shrink-0 sticky top-0 z-50 transition-colors">
      {/* Left – Hamburger + Title */}
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-400 transition-colors"
          aria-label="Open menu"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>
        <h1 className="text-lg font-semibold text-slate-800 dark:text-white">{title}</h1>
      </div>

      {/* Center – search */}
      <div className="hidden md:flex items-center gap-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 w-72 transition-colors focus-within:ring-2 focus-within:ring-blue-500/20">
        <Search size={16} className="text-slate-400 flex-shrink-0" />
        <input
          type="text"
          placeholder={t('SearchPlaceholder')}
          className="bg-transparent text-sm text-slate-700 dark:text-slate-200 placeholder-slate-400 outline-none w-full"
        />
      </div>

      {/* Right */}
      <div className="flex items-center gap-3">
        {/* Language Switcher */}
        <button 
          onClick={() => setLanguage(language === 'en' ? 'kh' : 'en')}
          className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-700 hover:bg-slate-100 dark:hover:bg-slate-600 text-slate-600 dark:text-slate-200 transition-colors font-medium text-sm border border-slate-200 dark:border-slate-600"
        >
          <Globe size={16} className="text-blue-500" />
          <span className="hidden xs:block">{language === 'en' ? 'EN' : 'KH'}</span>
        </button>

        {/* Theme Switcher */}
        <button 
          onClick={toggleTheme}
          className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-400 transition-colors"
        >
          {theme === 'dark' ? <Sun size={20} className="text-amber-400" /> : <Moon size={20} />}
        </button>

        <NotificationBell />

        <div className="relative" ref={dropdownRef}>
          <button 
            onClick={() => setProfileOpen(!profileOpen)}
            className={`flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-xl transition-all ${profileOpen ? 'bg-slate-100 dark:bg-slate-700' : 'hover:bg-slate-100 dark:hover:bg-slate-700'}`}
          >
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white text-sm font-semibold shadow-sm overflow-hidden border-2 border-white dark:border-slate-700">
              {userAvatar ? <img src={userAvatar} alt="Avatar" className="w-full h-full object-cover" /> : userInitial}
            </div>
            <div className="hidden sm:block text-left mr-1">
              <p className="text-sm font-bold text-slate-700 dark:text-slate-200 leading-none truncate max-w-[100px]">{currentUser?.name || 'User'}</p>
              <p className="text-[10px] text-slate-400 dark:text-slate-500 font-medium tracking-tight mt-0.5 uppercase tracking-wider">{userRole}</p>
            </div>
            <ChevronDown size={14} className={`text-slate-400 hidden sm:block transition-transform duration-200 ${profileOpen ? 'rotate-180' : ''}`} />
          </button>

          {profileOpen && (
            <div className="absolute top-full right-0 mt-2 w-56 bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-slate-100 dark:border-slate-700 py-2 animate-in fade-in slide-in-from-top-2 duration-200 z-50">
              <div className="px-4 py-3 border-b border-slate-50 dark:border-slate-700/50 mb-1">
                <p className="text-xs text-slate-400 dark:text-slate-500 font-medium">Signed in as</p>
                <p className="text-sm font-bold text-slate-800 dark:text-white truncate">{currentUser?.email || 'user@example.com'}</p>
              </div>
              
              <Link to="/settings" onClick={() => setProfileOpen(false)} className="flex items-center gap-3 px-4 py-2 text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors">
                <User size={16} className="text-slate-400" />
                {t('MyProfile') || 'My Profile'}
              </Link>
              
              <Link to="/settings" onClick={() => setProfileOpen(false)} className="flex items-center gap-3 px-4 py-2 text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors">
                <Settings size={16} className="text-slate-400" />
                {t('Settings')}
              </Link>
              
              <div className="h-px bg-slate-50 dark:bg-slate-700/50 my-1 mx-2"></div>
              
              <button 
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-4 py-2 text-sm text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/10 transition-colors"
              >
                <LogOut size={16} />
                {t('Logout') || 'Log out'}
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
