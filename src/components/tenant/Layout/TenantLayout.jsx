import { Outlet, NavLink } from 'react-router-dom';
import { Home, DoorOpen, ClipboardList, CreditCard, Clock, Building2, LogOut, Settings, Wrench, Sparkles, Receipt, Heart } from 'lucide-react';
import { useLanguage } from '../../../i18n/LanguageContext';
import { useUser } from '../../../context/UserContext';
import config from '../../../config/config';
import NotificationBell from '../../ui/Notification/NotificationBell';
import logo from '../../../assets/logo.png';

export default function TenantLayout() {
  const { t } = useLanguage();
  const { currentUser, logout } = useUser();
  const userInitial = currentUser?.name?.charAt(0).toUpperCase() || 'T';
  const userAvatar = currentUser?.avatar_url ? `${config.IMAGE_BASE_URL}/${currentUser.avatar_url}` : null;

  const navItems = [
    { to: '/tenant', end: true, icon: Home, label: t('Home') },
    { to: '/tenant/payment', icon: CreditCard, label: t('Payments') },
    { to: '/tenant/invoices', icon: Receipt, label: t('Invoices') },
    { to: '/tenant/track', icon: Clock, label: t('TrackStatus') },
    { to: '/tenant/maintenance', icon: Wrench, label: t('Maintenance') },
    { to: '/tenant/settings', icon: Settings, label: t('Settings') },
  ];

  return (
    <div className="bg-slate-50 dark:bg-[#020617] min-h-screen relative overflow-hidden">
      {/* Ambient Background Gradients */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-blue-400/5 dark:bg-blue-500/5 rounded-full blur-3xl" />
        <div className="absolute top-1/3 -left-20 w-64 h-64 bg-violet-400/5 dark:bg-violet-500/5 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-1/4 w-80 h-80 bg-cyan-400/3 dark:bg-cyan-500/3 rounded-full blur-3xl" />
      </div>

      {/* Left Sidebar - Desktop Only */}
      <aside className="hidden lg:flex fixed top-0 left-0 bottom-0 w-64 z-40 flex-col">
        <div className="bg-white dark:bg-[#020617]/95 backdrop-blur-2xl h-full flex flex-col border-r border-slate-200/50 dark:border-white/5 shadow-premium">
          {/* Sidebar Logo */}
          <div className="flex items-center gap-3 px-5 h-20 shrink-0 group cursor-pointer hover:opacity-90 transition-opacity">
            <div className="relative">
              <div className="w-14 h-14 rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-700 flex items-center justify-center shadow-premium-xl overflow-hidden transform group-hover:scale-105 transition-transform">
                <img src={logo} alt="Rentals Logo" className="w-full h-full object-contain p-1.5" />
              </div>
              <div className="absolute -top-1 -right-1 w-4 h-4 bg-emerald-400 rounded-full border-2 border-white dark:border-slate-900 shadow-sm animate-pulse" />
            </div>
            <div>
              <span className="font-black text-slate-900 dark:text-white text-xl tracking-tighter leading-tight">{t('AppName')}</span>
              <span className="text-blue-600 dark:text-blue-500 font-black text-xs uppercase tracking-[0.2em] block opacity-80">{t('Portal')}</span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
            {navItems.map(({ to, end, icon: Icon, label }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 relative group ${
                      isActive
                        ? 'bg-blue-600/5 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 shadow-[inset_0_0_20px_rgba(59,130,246,0.03)] dark:shadow-none'
                        : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-white/[0.03] hover:text-slate-900 dark:hover:text-slate-200'
                    }`
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-blue-500 rounded-r-full shadow-[0_0_12px_rgba(59,130,246,0.5)]" />
                    )}
                    <Icon size={20} strokeWidth={isActive ? 2.5 : 2} />
                    <span className="text-sm font-bold">{label}</span>
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          {/* Sidebar Footer - User */}
          <div className="px-4 py-4 border-t border-slate-200/50 dark:border-white/5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center text-white font-bold text-sm overflow-hidden shadow-lg shadow-blue-500/20 ring-2 ring-white/20 dark:ring-slate-700/50 shrink-0">
                {userAvatar ? (
                  <img src={userAvatar} alt="" className="w-full h-full object-cover" />
                ) : (
                  userInitial
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-slate-900 dark:text-slate-200 truncate">{currentUser?.name || t('Tenant')}</p>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium truncate">{currentUser?.email}</p>
              </div>
              <button
                onClick={logout}
                className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-all duration-200 shrink-0"
                title={t('Logout')}
              >
                <LogOut size={16} />
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Top Bar - Mobile Only */}
      <header className="lg:hidden fixed top-0 left-0 right-0 z-40 shrink-0">
        <div className="bg-white dark:bg-[#020617]/90 backdrop-blur-2xl shadow-premium border-b border-slate-100 dark:border-white/5">
          <div className="max-w-7xl mx-auto flex items-center justify-between px-6 h-14">
            {/* Logo */}
            <div className="flex items-center gap-3 flex-shrink-0 group">
              <div className="relative">
                <div className="w-10 h-10 rounded-xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-700 flex items-center justify-center shadow-lg overflow-hidden shrink-0">
                  <img src={logo} alt="Rentals Logo" className="w-full h-full object-contain p-1" />
                </div>
                <div className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 bg-emerald-400 rounded-full border-2 border-white dark:border-slate-900" />
              </div>
              <div>
                <span className="font-black text-slate-900 dark:text-white text-base tracking-tighter leading-tight">{t('AppName')}</span>
                <span className="text-blue-600 dark:text-blue-400 font-black text-[10px] uppercase tracking-widest block opacity-90 leading-tight">{t('Portal')}</span>
              </div>
            </div>

            {/* Right Side */}
            <div className="flex items-center gap-2 flex-shrink-0">
              <NotificationBell />
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center text-white font-bold text-sm overflow-hidden shadow-lg shadow-blue-500/20 ring-2 ring-white/20 dark:ring-slate-700/50">
                {userAvatar ? (
                  <img src={userAvatar} alt="" className="w-full h-full object-cover" />
                ) : (
                  userInitial
                )}
              </div>
              <button
                onClick={logout}
                className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 rounded-xl transition-all duration-200"
                title={t('Logout')}
              >
                <LogOut size={16} />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Top Bar - Desktop Only (with sidebar offset) */}
      <header className="hidden lg:flex fixed top-0 left-64 right-0 z-40 h-16 items-center justify-end px-6">
        <div className="flex items-center gap-3">
          <NotificationBell />
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto pt-14 pb-20 lg:pt-16 lg:pb-4 lg:pl-64 relative z-10">
        <Outlet />
      </main>

      {/* Bottom Navigation Bar - Mobile Only */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40">
        <div className="bg-white dark:bg-[#020617]/95 backdrop-blur-2xl shadow-premium-lg border-t border-slate-100 dark:border-white/5">
          <div className="max-w-7xl mx-auto flex items-center justify-around px-2 py-1.5">
            {navItems.map(({ to, end, icon: Icon, label }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition-all duration-200 relative min-w-0 ${
                    isActive
                      ? 'text-blue-600 dark:text-blue-400'
                      : 'text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <div className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-6 h-1 bg-blue-500 rounded-full" />
                    )}
                    <div className={`p-1.5 rounded-xl transition-all duration-200 ${isActive ? 'bg-blue-50 dark:bg-blue-500/10' : ''}`}>
                      <Icon size={18} strokeWidth={2} />
                    </div>
                    <span className="text-[9px] font-bold truncate max-w-[56px]">{label}</span>
                  </>
                )}
              </NavLink>
            ))}
          </div>
        </div>
      </nav>
    </div>
  );
}
