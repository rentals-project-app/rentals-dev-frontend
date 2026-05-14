import { useLocation, Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Search, ChevronDown, Globe, Moon, Sun, User, Settings, LogOut, X, Home } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import NotificationBell from '../Notification/NotificationBell';
import { useLanguage } from '../../../i18n/LanguageContext';
import { useTheme } from '../../../context/ThemeContext';
import { useUser } from '../../../context/UserContext';
import config from '../../../config/config';

export default function Header() {
  const { pathname } = useLocation();
  const { t, language, setLanguage } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const { currentUser, logout } = useUser();
  const [profileOpen, setProfileOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Fullscreen toggle
  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  };

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialSearch = searchParams.get('search') || '';
  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [searchResults, setSearchResults] = useState({ buildings: [], rooms: [], tenants: [] });
  const [isSearching, setIsSearching] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const searchRef = useRef(null);
  
  // Update local state if URL changes
  useEffect(() => {
    setSearchQuery(searchParams.get('search') || '');
  }, [searchParams]);

  // Global Search Fetch Logic
  const fetchGlobalResults = async (query) => {
    if (!query || query.length < 2) {
      setSearchResults({ buildings: [], rooms: [], tenants: [] });
      return;
    }
    try {
      setIsSearching(true);
      const res = await fetch(`${config.API_BASE_URL}/search?q=${query}`, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) {
        const data = await res.json();
        setSearchResults(data);
      }
    } catch (err) {
      console.error('Search error:', err);
    } finally {
      setIsSearching(false);
    }
  };

  // Debounced URL and Search update
  useEffect(() => {
    const timer = setTimeout(() => {
      const currentSearch = searchParams.get('search') || '';
      if (searchQuery !== currentSearch) {
        const newParams = new URLSearchParams(searchParams);
        if (searchQuery) newParams.set('search', searchQuery);
        else newParams.delete('search');
        navigate({ search: newParams.toString() }, { replace: true });
      }
      
      // Fetch results for dropdown if query has changed
      if (searchQuery.length >= 2) {
        fetchGlobalResults(searchQuery);
        setShowResults(true);
      } else {
        setShowResults(false);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [searchQuery, navigate, searchParams]);

  // Close search results on click outside
  useEffect(() => {
    const handleClick = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setShowResults(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  // Extract path to translate
  const pathKey = pathname === '/' ? 'dashboard' : pathname.replace('/', '');
  const titleKey = pathKey.charAt(0).toUpperCase() + pathKey.slice(1);
  const title = t(titleKey) || t('Dashboard');

  // Close on click outside for profile dropdown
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

  const hasResults = searchResults.buildings.length > 0 || searchResults.rooms.length > 0 || searchResults.tenants.length > 0;

  return (
    <header className="h-16 bg-white/30 dark:bg-slate-900/40 backdrop-blur-2xl saturate-150 border-b border-white/20 dark:border-slate-800/20 flex items-center justify-between pl-14 pr-4 lg:px-6 flex-shrink-0 sticky top-0 z-50 transition-all shadow-[0_4px_30px_rgba(0,0,0,0.02)] dark:shadow-[0_4px_30px_rgba(0,0,0,0.15)] print:hidden">
      {/* Left – Title */}
      <div className="flex items-center gap-3">
        <h1 className="text-xl font-black text-slate-800 dark:text-white tracking-tight">{title}</h1>
      </div>

      {/* Center – search */}
      <div className="hidden md:block relative" ref={searchRef}>
        <div className="flex items-center gap-2 bg-slate-100/50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-700/60 backdrop-blur-md rounded-2xl px-4 py-2 w-80 transition-all focus-within:ring-4 focus-within:ring-blue-500/10 focus-within:border-blue-500/50 focus-within:w-96 group">
          <Search size={18} className={`transition-all duration-300 ${searchQuery ? 'text-blue-500 scale-110' : 'text-slate-400 group-focus-within:text-blue-400'}`} />
          <input
            type="text"
            value={searchQuery}
            onFocus={() => searchQuery.length >= 2 && setShowResults(true)}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('SearchPlaceholder') || 'Search everything...'}
            className="bg-transparent text-sm text-slate-700 dark:text-slate-200 placeholder-slate-400/70 outline-none w-full font-bold"
          />
          {isSearching ? (
            <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          ) : searchQuery && (
            <button 
              onClick={() => { setSearchQuery(''); setShowResults(false); }}
              className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors p-1 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg"
            >
              <X size={14} />
            </button>
          )}
        </div>

        {/* Search Results Dropdown */}
        {showResults && (hasResults || isSearching) && (
          <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-slate-800 rounded-2xl shadow-2xl border border-slate-100 dark:border-slate-700 overflow-hidden z-[60] animate-in fade-in slide-in-from-top-2 duration-200 max-h-[400px] overflow-y-auto">
            {isSearching && !hasResults && (
              <div className="p-8 text-center">
                <div className="w-8 h-8 border-3 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
                <p className="text-xs text-slate-400">Searching inventory...</p>
              </div>
            )}

            {!isSearching && !hasResults && (
              <div className="p-8 text-center text-slate-400">
                <p className="text-sm font-medium">No results found for "{searchQuery}"</p>
                <p className="text-[10px] mt-1 uppercase tracking-widest">Try another keyword</p>
              </div>
            )}

            {/* Buildings Section */}
            {searchResults.buildings.length > 0 && (
              <div className="p-2 border-b border-slate-50 dark:border-slate-700/50 last:border-0">
                <p className="px-3 py-1.5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Buildings</p>
                {searchResults.buildings.map(b => (
                  <Link 
                    key={b.id} 
                    to="/buildings" 
                    onClick={() => setShowResults(false)}
                    className="flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors group"
                  >
                    <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 dark:text-blue-400 group-hover:scale-110 transition-transform">
                      <Globe size={14} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-700 dark:text-slate-200 truncate">{b.name}</p>
                      <p className="text-[10px] text-slate-400 truncate">{b.address}</p>
                    </div>
                  </Link>
                ))}
              </div>
            )}

            {/* Rooms Section */}
            {searchResults.rooms.length > 0 && (
              <div className="p-2 border-b border-slate-50 dark:border-slate-700/50 last:border-0">
                <p className="px-3 py-1.5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Rooms</p>
                {searchResults.rooms.map(r => (
                  <Link 
                    key={r.id} 
                    to="/rooms" 
                    onClick={() => setShowResults(false)}
                    className="flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors group"
                  >
                    <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-900/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400 group-hover:scale-110 transition-transform">
                      <Home size={14} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-700 dark:text-slate-200 truncate">Room {r.room_number}</p>
                      <p className="text-[10px] text-slate-400 truncate">{r.building_name}</p>
                    </div>
                  </Link>
                ))}
              </div>
            )}

            {/* Tenants Section */}
            {searchResults.tenants.length > 0 && (
              <div className="p-2 border-b border-slate-50 dark:border-slate-700/50 last:border-0">
                <p className="px-3 py-1.5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Tenants</p>
                {searchResults.tenants.map(t => (
                  <Link 
                    key={t.id} 
                    to="/tenants" 
                    onClick={() => setShowResults(false)}
                    className="flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors group"
                  >
                    <div className="w-8 h-8 rounded-lg bg-violet-50 dark:bg-violet-900/30 flex items-center justify-center text-violet-600 dark:text-violet-400 group-hover:scale-110 transition-transform">
                      <User size={14} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-700 dark:text-slate-200 truncate">{t.name}</p>
                      <p className="text-[10px] text-slate-400 truncate">{t.email}</p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Right */}
      <div className="flex items-center gap-3">
        {/* Language Switcher */}
        <button 
          onClick={() => setLanguage(language === 'en' ? 'kh' : 'en')}
          className="flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold text-[11px]"
        >
          <span className={`px-2.5 py-1 rounded-md transition-all ${language !== 'en' ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-sm' : 'text-slate-500 dark:text-slate-400'}`}>Kh</span>
          <span className={`px-2.5 py-1 rounded-md transition-all ${language === 'en' ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-sm' : 'text-slate-500 dark:text-slate-400'}`}>En</span>
        </button>

        {/* Theme Switcher */}
        <button 
          onClick={toggleTheme}
          className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-400 transition-colors"
        >
          {theme === 'dark' ? <Sun size={20} className="text-amber-400" /> : <Moon size={20} />}
        </button>

        {/* Fullscreen Toggle */}
        <button
          id="fullscreen-toggle-btn"
          onClick={toggleFullscreen}
          title={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
          className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-400 transition-all hover:scale-110 active:scale-95"
        >
          {isFullscreen ? (
            /* Compress / exit-fullscreen: inward corners */
            <svg className="animate-fs-corners" width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="5,1 5,5 1,5" />
              <polyline points="13,1 13,5 17,5" />
              <polyline points="1,13 5,13 5,17" />
              <polyline points="17,13 13,13 13,17" />
            </svg>
          ) : (
            /* Expand / enter-fullscreen: outward corners */
            <svg className="animate-fs-corners" width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="1,5 1,1 5,1" />
              <polyline points="13,1 17,1 17,5" />
              <polyline points="1,13 1,17 5,17" />
              <polyline points="17,13 17,17 13,17" />
            </svg>
          )}
        </button>

        <NotificationBell />

        <div className="relative" ref={dropdownRef}>
          <button 
            onClick={() => setProfileOpen(!profileOpen)}
            className={`flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-xl transition-all ${profileOpen ? 'bg-slate-100 dark:bg-slate-700' : 'hover:bg-slate-100 dark:hover:bg-slate-700'}`}
          >
            <div className="relative">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white text-sm font-semibold shadow-sm overflow-hidden border-2 border-white dark:border-slate-700">
                {userAvatar ? <img src={userAvatar} alt="Avatar" className="w-full h-full object-cover" /> : userInitial}
              </div>
              <span className="absolute bottom-0 right-0 block h-2.5 w-2.5 rounded-full bg-emerald-500 border-2 border-white dark:border-slate-800 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.8)]" />
            </div>
            <div className="hidden sm:block text-left mr-1">
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-200 leading-none truncate max-w-[100px]">{currentUser?.name || 'User'}</p>
              <p className="text-[10px] text-slate-400 dark:text-slate-500 font-medium tracking-tight mt-0.5 tracking-wider">{userRole}</p>
            </div>
            <ChevronDown size={14} className={`text-slate-400 hidden sm:block transition-transform duration-200 ${profileOpen ? 'rotate-180' : ''}`} />
          </button>

          {profileOpen && (
            <div className="absolute top-full right-0 mt-2 w-64 bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-slate-100 dark:border-slate-700 py-2 animate-in fade-in slide-in-from-top-2 duration-200 z-50">
              <div className="px-4 py-3 border-b border-slate-50 dark:border-slate-700/50 mb-1 flex items-center gap-3">
                 <div className="relative">
                  <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 dark:text-blue-400 text-base font-black">
                    {userAvatar ? <img src={userAvatar} alt="Avatar" className="w-full h-full object-cover rounded-full" /> : userInitial}
                  </div>
                  <span className="absolute bottom-0 right-0 block h-2.5 w-2.5 rounded-full bg-emerald-500 border-2 border-white dark:border-slate-800 animate-pulse" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-slate-800 dark:text-white truncate">{currentUser?.name}</p>
                  <p className="text-[11px] text-emerald-500 font-semibold tracking-widest">Online Now</p>
                </div>
              </div>
              
              <Link to="/settings" onClick={() => setProfileOpen(false)} className="flex items-center gap-3 px-4 py-2 text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors">
                <User size={16} className="text-slate-400" />
                {t('MyProfile')}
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
                {t('Logout')}
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
