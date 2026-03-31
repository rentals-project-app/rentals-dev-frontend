import { Outlet, NavLink } from 'react-router-dom';
import { Home, DoorOpen, ClipboardList, CreditCard, Clock, Building2, LogOut, Settings, Wrench, Sparkles } from 'lucide-react';
import { useLanguage } from '../../../i18n/LanguageContext';
import { useUser } from '../../../context/UserContext';
import config from '../../../config/config';
import NotificationBell from '../../ui/Notification/NotificationBell';

export default function TenantLayout() {
  const { t } = useLanguage();
  const { currentUser, logout } = useUser();
  const userInitial = currentUser?.name?.charAt(0).toUpperCase() || 'T';
  const userAvatar = currentUser?.avatar_url ? `${config.IMAGE_BASE_URL}/${currentUser.avatar_url}` : null;

  const navItems = [
    { to: '/tenant', end: true, icon: Home, label: t('Home') },
    { to: '/tenant/scan', icon: DoorOpen, label: t('Rooms') },
    { to: '/tenant/booking', icon: ClipboardList, label: t('BookRoom') },
    { to: '/tenant/payment', icon: CreditCard, label: t('Payments') },
    { to: '/tenant/track', icon: Clock, label: t('TrackStatus') },
    { to: '/tenant/maintenance', icon: Wrench, label: t('Maintenance') },
    { to: '/tenant/settings', icon: Settings, label: t('Settings') },
  ];

  return (
    <div className="bg-slate-50 dark:bg-[#020617] min-h-screen flex flex-col relative overflow-hidden">
      {/* Ambient Background Gradients */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-blue-400/5 dark:bg-blue-500/5 rounded-full blur-3xl" />
        <div className="absolute top-1/3 -left-20 w-64 h-64 bg-violet-400/5 dark:bg-violet-500/5 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-1/4 w-80 h-80 bg-cyan-400/3 dark:bg-cyan-500/3 rounded-full blur-3xl" />
      </div>

      {/* Top Bar - Minimal */}
      <header className="fixed top-0 left-0 right-0 z-40 shrink-0">
        <div className="glass dark:glass-dark shadow-premium">
          <div className="max-w-7xl mx-auto flex items-center justify-between px-6 h-14">
            {/* Logo */}
            <div className="flex items-center gap-3 flex-shrink-0">
              <div className="relative">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 via-blue-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
                  <Building2 size={16} className="text-white" />
                </div>
                <div className="absolute -top-0.5 -right-0.5 w-3 h-3 bg-emerald-400 rounded-full border-2 border-white dark:border-slate-900">
                  <Sparkles size={6} className="text-white absolute top-0.5 left-0.5" />
                </div>
              </div>
              <div>
                <span className="font-extrabold text-slate-900 dark:text-white text-sm tracking-tight">Rentals</span>
                <span className="text-blue-500 font-extrabold text-sm"> Portal</span>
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
                title="Logout"
              >
                <LogOut size={16} />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto pt-14 pb-20 relative z-10">
        <Outlet />
      </main>

      {/* Bottom Navigation Bar */}
      <nav className="fixed bottom-0 left-0 right-0 z-40">
        <div className="glass dark:glass-dark shadow-premium-lg border-t border-slate-200/50 dark:border-slate-700/50">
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
                      : 'text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-400'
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
