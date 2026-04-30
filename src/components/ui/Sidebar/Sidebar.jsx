import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Building2, DoorOpen, Users, UserCog, FileText, Receipt, CreditCard, X,
  CalendarCheck, Wrench, ChevronDown, ShieldCheck, Settings as SettingsIcon, LogOut, KeyRound,
  QrCode, Activity, Bell, ScrollText, BarChart3
} from 'lucide-react';
import { useLanguage } from '../../../i18n/LanguageContext';
import { useUser } from '../../../context/UserContext';
import config from '../../../config/config';
import logo from '../../../assets/logo.png';

const navItems = [
  { to: '/dashboard',       labelKey: 'Dashboard',      Icon: LayoutDashboard, permKey: 'Dashboard.View', color: 'indigo' },
  { to: '/reports',         labelKey: 'Reports',        Icon: BarChart3,       permKey: 'Reports.View',   color: 'blue' },
  { to: '/activity-logs',   labelKey: 'ActivityLogs',   Icon: ScrollText,      permKey: 'ActivityLogs.View', color: 'slate', roles: ['Super Admin'] },
  { to: '/buildings',       labelKey: 'Buildings',      Icon: Building2,       permKey: 'Buildings.View', color: 'emerald' },
  { to: '/rooms',           labelKey: 'Rooms',          Icon: DoorOpen,        permKey: 'Rooms.View',     color: 'blue' },
  { to: '/bookings',        labelKey: 'Bookings',       Icon: CalendarCheck,   permKey: 'Booking.View',   color: 'amber' },
  { to: '/payments',        labelKey: 'Payments',       Icon: CreditCard,      permKey: 'Payment.View',   color: 'violet' },
  { to: '/invoices',        labelKey: 'Invoices',       Icon: Receipt,         permKey: 'Invoice.View',   color: 'rose' },
  { to: '/utilities',       labelKey: 'Utilities',      Icon: Activity,        permKey: 'Invoice.View',   color: 'cyan' },
  { to: '/contracts',       labelKey: 'Contracts',      Icon: FileText,        permKey: 'Contract.View',  color: 'indigo' },
  { to: '/maintenance',     labelKey: 'Maintenance',    Icon: Wrench,          permKey: 'Maintenance.View', color: 'orange' },
  { to: '/scan',            labelKey: 'Scan',           Icon: QrCode,          permKey: 'Scan.View',      color: 'teal' },
  { to: '/track',           labelKey: 'Track',          Icon: Activity,        permKey: 'Track.View',     color: 'sky' },
  {
    isGroup: true,
    titleKey: 'User Management',
    Icon: ShieldCheck,
    items: [
      { to: '/tenants',     labelKey: 'Tenants',     Icon: Users,       permKey: 'Tenants.View', color: 'indigo' },
      { to: '/owners',      labelKey: 'PropertyOwners', Icon: Users,    permKey: 'Users.View', color: 'blue' },
      { to: '/users',       labelKey: 'Users',       Icon: UserCog,     permKey: 'Users.View', color: 'blue' },
      { to: '/roles',       labelKey: 'Roles',       Icon: ShieldCheck, permKey: 'Roles.View', color: 'violet' },
      { to: '/permissions', labelKey: 'Permissions', Icon: KeyRound,    permKey: 'Permissions.View', color: 'amber' },
    ],
  },
  { to: '/notifications',   labelKey: 'Notifications',  Icon: Bell,            permKey: 'Notifications.View', color: 'pink' },
  { to: '/settings', labelKey: 'Settings', Icon: SettingsIcon, pinned: true },
];

// ── Desktop NavGroup ────────────────────────────────────────────────────────
function NavGroup({ group, onClose }) {
  const { t } = useLanguage();
  const location = useLocation();
  const isActive = group.items.some(i => location.pathname.startsWith(i.to));
  const [open, setOpen] = useState(isActive);

  return (
    <div className="space-y-1">
      <button
        onClick={() => setOpen(!open)}
        className={`group w-full flex items-center justify-between px-3 py-2 rounded-xl text-sm font-bold transition-all duration-300
          ${isActive ? 'bg-slate-50 dark:bg-slate-700/50 text-slate-800 dark:text-white' : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50/50 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-slate-200'}`}
      >
        <div className="flex items-center gap-3">
          <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 transition-all duration-300 group-hover:scale-110 ${isActive ? 'bg-gradient-to-br from-slate-700 to-slate-900 dark:from-slate-600 dark:to-slate-800 text-white shadow-lg shadow-slate-900/20' : 'bg-slate-100 dark:bg-slate-800 text-slate-400 group-hover:bg-slate-200 dark:group-hover:bg-slate-700 group-hover:text-slate-600 dark:group-hover:text-slate-300'}`}>
            <group.Icon size={16} strokeWidth={isActive ? 2.5 : 2} />
          </div>
          <span className={isActive ? 'tracking-tight' : ''}>{t(group.titleKey)}</span>
        </div>
        <ChevronDown size={14} className={`transition-transform duration-300 ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="pl-3 pr-2 mt-1 space-y-1 relative">
          <div className="absolute left-[21px] top-2 bottom-2 w-px bg-slate-200 dark:bg-slate-700" />
          {group.items.map((item) => {
            const { to, labelKey, Icon, color = 'blue' } = item;
            
            const colorMap = {
              indigo: 'text-indigo-600 bg-indigo-50/50 dark:bg-indigo-900/10',
              blue: 'text-blue-600 bg-blue-50/50 dark:bg-blue-900/10',
              emerald: 'text-emerald-600 bg-emerald-50/50 dark:bg-emerald-900/10',
              amber: 'text-amber-600 bg-amber-50/50 dark:bg-amber-900/10',
              violet: 'text-violet-600 bg-violet-50/50 dark:bg-violet-900/10',
              rose: 'text-rose-600 bg-rose-50/50 dark:bg-rose-900/10',
              cyan: 'text-cyan-600 bg-cyan-50/50 dark:bg-cyan-900/10',
              orange: 'text-orange-600 bg-orange-50/50 dark:bg-orange-900/10',
              teal: 'text-teal-600 bg-teal-50/50 dark:bg-teal-900/10',
              sky: 'text-sky-600 bg-sky-50/50 dark:bg-sky-900/10',
              pink: 'text-pink-600 bg-pink-50/50 dark:bg-pink-900/10',
              slate: 'text-slate-600 bg-slate-50/50 dark:bg-slate-900/10'
            };

            const gradMap = {
              indigo: 'text-indigo-500 bg-indigo-50/50 dark:bg-indigo-900/20 from-indigo-500 to-indigo-600 shadow-indigo-500/20',
              blue: 'text-blue-500 bg-blue-50/50 dark:bg-blue-900/20 from-blue-500 to-blue-600 shadow-blue-500/20',
              emerald: 'text-emerald-500 bg-emerald-50/50 dark:bg-emerald-900/20 from-emerald-500 to-emerald-600 shadow-emerald-500/20',
              amber: 'text-amber-500 bg-amber-50/50 dark:bg-amber-900/20 from-amber-500 to-amber-600 shadow-amber-500/20',
              violet: 'text-violet-500 bg-violet-50/50 dark:bg-violet-900/20 from-violet-500 to-violet-600 shadow-violet-500/20',
              rose: 'text-rose-500 bg-rose-50/50 dark:bg-rose-900/20 from-rose-500 to-rose-600 shadow-rose-500/20',
              cyan: 'text-cyan-500 bg-cyan-50/50 dark:bg-cyan-900/20 from-cyan-500 to-cyan-600 shadow-cyan-500/20',
              orange: 'text-orange-500 bg-orange-50/50 dark:bg-orange-900/20 from-orange-500 to-orange-600 shadow-orange-500/20',
              teal: 'text-teal-500 bg-teal-50/50 dark:bg-teal-900/20 from-teal-500 to-teal-600 shadow-teal-500/20',
              sky: 'text-sky-500 bg-sky-50/50 dark:bg-sky-900/20 from-sky-500 to-sky-600 shadow-sky-500/20',
              pink: 'text-pink-500 bg-pink-50/50 dark:bg-pink-900/20 from-pink-500 to-pink-600 shadow-pink-500/20',
              slate: 'text-slate-500 bg-slate-50/50 dark:bg-slate-900/20 from-slate-500 to-slate-600 shadow-slate-500/20'
            };

            const gradParts = (gradMap[color] || gradMap.blue).split(' ');
            const inactiveIconClasses = gradParts.filter(p => p.startsWith('text-') || p.startsWith('bg-')).join(' ');
            const activeGradientClasses = gradParts.filter(p => p.startsWith('from-') || p.startsWith('to-')).join(' ');
            const activeShadowClasses = gradParts.filter(p => p.startsWith('shadow-')).join(' ');

            return (
              <NavLink
                key={to}
                to={to}
                onClick={onClose}
                className={({ isActive: sub }) =>
                  `group w-full flex items-center gap-3 pl-8 pr-3 py-2 rounded-xl text-sm font-bold transition-all duration-300 relative
                  ${sub ? (colorMap[color] || colorMap.blue) : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white hover:bg-slate-50/50 dark:hover:bg-slate-800'}`
                }
              >
                {({ isActive: sub }) => (
                  <>
                    <div className={`absolute left-0 top-1/2 w-4 border-t transition-colors duration-300 ${sub ? 'border-current opacity-50' : 'border-slate-200 dark:border-slate-700'}`} />
                    <div className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 transition-all duration-300 group-hover:scale-110 ${
                      sub 
                        ? `bg-gradient-to-br ${activeGradientClasses} text-white shadow-md ${activeShadowClasses}` 
                        : `${inactiveIconClasses} group-hover:opacity-80`
                    }`}>
                      <Icon size={14} strokeWidth={sub ? 2.5 : 2} />
                    </div>
                    <span className={sub ? 'font-black' : ''}>{t(labelKey)}</span>
                  </>
                )}
              </NavLink>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ── Shared sidebar panel ────────────────────────────────────────────────────
function SidebarPanel({ onClose, isMobile }) {
  const { t } = useLanguage();
  const { currentUser, permissions, logout } = useUser();
  const userInitial = currentUser?.name?.charAt(0).toUpperCase() || 'U';
  const userAvatar = currentUser?.avatar_url ? `${config.IMAGE_BASE_URL}/${currentUser.avatar_url}` : null;
  const userRole = currentUser?.roles?.[0] || '';

  const filteredNavItems = navItems.filter(item => {
    if (item.pinned) return true;
    if (item.roles && !item.roles.some(r => currentUser?.roles?.includes(r))) return false;
    if (item.isGroup) {
      item._filteredItems = item.items.filter(sub => {
        if (sub.roles && !sub.roles.some(r => currentUser?.roles?.includes(r))) return false;
        if (!sub.permKey) return true;
        return permissions.some(p => p.name === sub.permKey);
      });
      return item._filteredItems.length > 0;
    }
    if (!item.permKey) return true;
    return permissions.some(p => p.name === item.permKey);
  });

  return (
    <div className="flex flex-col h-full">

      {/* Header */}
      <div className="flex items-center justify-between px-4 py-5 border-b border-slate-100 dark:border-slate-700 flex-shrink-0">
        <div className="flex items-center gap-3 overflow-hidden group hover:opacity-90 transition-opacity">
          <div className="w-14 h-14 rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-700 flex items-center justify-center flex-shrink-0 shadow-premium-lg overflow-hidden transform group-hover:scale-105 transition-transform">
            <img src={logo} alt="Rentals Logo" className="w-full h-full object-contain p-1.5" />
          </div>
          <span className="font-black text-slate-800 dark:text-white text-2xl tracking-tighter">{t('AppName')}</span>
        </div>

        {isMobile && (
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400 transition-colors">
            <X size={18} />
          </button>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 py-4 space-y-1 overflow-y-auto overflow-x-hidden custom-scrollbar px-3">
        {filteredNavItems.map((item, i) => {
          if (item.isGroup) {
            const displayGroup = item._filteredItems ? { ...item, items: item._filteredItems } : item;
            return <NavGroup key={i} group={displayGroup} onClose={onClose} />;
          }
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onClose}
              className={({ isActive }) => {
                const colorMap = {
                  indigo: 'text-indigo-600 bg-indigo-50/50 dark:bg-indigo-900/10 border-indigo-200 dark:border-indigo-800',
                  blue: 'text-blue-600 bg-blue-50/50 dark:bg-blue-900/10 border-blue-200 dark:border-blue-800',
                  emerald: 'text-emerald-600 bg-emerald-50/50 dark:bg-emerald-900/10 border-emerald-200 dark:border-emerald-800',
                  amber: 'text-amber-600 bg-amber-50/50 dark:bg-amber-900/10 border-amber-200 dark:border-amber-800',
                  violet: 'text-violet-600 bg-violet-50/50 dark:bg-violet-900/10 border-violet-200 dark:border-violet-800',
                  rose: 'text-rose-600 bg-rose-50/50 dark:bg-rose-900/10 border-rose-200 dark:border-rose-800',
                  cyan: 'text-cyan-600 bg-cyan-50/50 dark:bg-cyan-900/10 border-cyan-200 dark:border-cyan-800',
                  orange: 'text-orange-600 bg-orange-50/50 dark:bg-orange-900/10 border-orange-200 dark:border-orange-800',
                  teal: 'text-teal-600 bg-teal-50/50 dark:bg-teal-900/10 border-teal-200 dark:border-teal-800',
                  sky: 'text-sky-600 bg-sky-50/50 dark:bg-sky-900/10 border-sky-200 dark:border-sky-800',
                  pink: 'text-pink-600 bg-pink-50/50 dark:bg-pink-900/10 border-pink-200 dark:border-pink-800',
                  slate: 'text-slate-600 bg-slate-50/50 dark:bg-slate-900/10 border-slate-200 dark:border-slate-800'
                };
                return `group w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-bold transition-all duration-300 border border-transparent
                ${isActive ? `${colorMap[item.color]} border-current shadow-sm` : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-slate-200'}`;
              }}
            >
              {({ isActive }) => {
                const gradMap = {
                  indigo: 'from-indigo-500 to-indigo-600 shadow-indigo-500/30 text-indigo-500 bg-indigo-50/50 dark:bg-indigo-900/20',
                  blue: 'from-blue-500 to-blue-600 shadow-blue-500/30 text-blue-500 bg-blue-50/50 dark:bg-blue-900/20',
                  emerald: 'from-emerald-500 to-emerald-600 shadow-emerald-500/30 text-emerald-500 bg-emerald-50/50 dark:bg-emerald-900/20',
                  amber: 'from-amber-500 to-amber-600 shadow-amber-500/30 text-amber-500 bg-amber-50/50 dark:bg-amber-900/20',
                  violet: 'from-violet-500 to-violet-600 shadow-violet-500/30 text-violet-500 bg-violet-50/50 dark:bg-violet-900/20',
                  rose: 'from-rose-500 to-rose-600 shadow-rose-500/30 text-rose-500 bg-rose-50/50 dark:bg-rose-900/20',
                  cyan: 'from-cyan-500 to-cyan-600 shadow-cyan-500/30 text-cyan-500 bg-cyan-50/50 dark:bg-cyan-900/20',
                  orange: 'from-orange-500 to-orange-600 shadow-orange-500/30 text-orange-500 bg-orange-50/50 dark:bg-orange-900/20',
                  teal: 'from-teal-500 to-teal-600 shadow-teal-500/30 text-teal-500 bg-teal-50/50 dark:bg-teal-900/20',
                  sky: 'from-sky-500 to-sky-600 shadow-sky-500/30 text-sky-500 bg-sky-50/50 dark:bg-sky-900/20',
                  pink: 'from-pink-500 to-pink-600 shadow-pink-500/30 text-pink-500 bg-pink-50/50 dark:bg-pink-900/20',
                  slate: 'from-slate-500 to-slate-600 shadow-slate-500/30 text-slate-500 bg-slate-50/50 dark:bg-slate-900/20'
                };
                
                const itemColor = item.color || 'blue';
                const gradString = gradMap[itemColor] || gradMap.blue;
                const parts = gradString.split(' ');
                const gradientClasses = parts.filter(p => p.startsWith('from-') || p.startsWith('to-')).join(' ');
                const shadowClasses = parts.filter(p => p.startsWith('shadow-')).join(' ');
                const inactiveClasses = parts.filter(p => p.startsWith('text-') || p.startsWith('bg-')).join(' ');

                return (
                  <>
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 transition-all duration-300 group-hover:scale-110 ${
                      isActive ? `bg-gradient-to-br ${gradientClasses} text-white shadow-lg ${shadowClasses}` : `${inactiveClasses} group-hover:opacity-80`
                    }`}>
                      <item.Icon size={16} strokeWidth={isActive ? 2.5 : 2} />
                    </div>
                    <span className={isActive ? 'font-black tracking-tight' : 'font-semibold'}>{t(item.labelKey)}</span>
                  </>
                );
              }}
            </NavLink>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="border-t border-slate-100 dark:border-slate-700 flex-shrink-0 py-3 px-4 space-y-3">
        <div className="flex items-center gap-3 px-2">
          <div className="relative flex-shrink-0 group cursor-pointer">
            <div className="w-11 h-11 rounded-full bg-gradient-to-br from-blue-600 to-blue-700 flex items-center justify-center text-white font-black shadow-lg shadow-blue-500/20 overflow-hidden transform group-hover:scale-105 transition-transform border-2 border-white dark:border-slate-800">
              {userAvatar ? <img src={userAvatar} alt="Avatar" className="w-full h-full object-cover" /> : userInitial}
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 block h-3 w-3 rounded-full bg-emerald-500 border-2 border-white dark:border-slate-800 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.8)]" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold text-slate-800 dark:text-white truncate">{currentUser?.name || t('User')}</p>
            <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">{userRole}</p>
          </div>
          <button onClick={logout} title={t('Logout')} className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/10 rounded-lg transition-colors">
            <LogOut size={18} />
          </button>
        </div>
        <p className="text-[10px] text-slate-400 dark:text-slate-500 text-center font-bold tracking-widest uppercase">
          &copy; 2026 {t('AppName')} v1.0
        </p>
      </div>
    </div>
  );
}

// ── Main Sidebar export ─────────────────────────────────────────────────────
export default function Sidebar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      <aside className="hidden lg:flex lg:flex-col w-64 bg-white dark:bg-slate-800 border-r border-slate-100 dark:border-slate-700 h-screen overflow-hidden flex-shrink-0 print:hidden">
        <SidebarPanel
          onClose={null}
          isMobile={false}
        />
      </aside>

      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-20 bg-slate-900/40" onClick={() => setMobileOpen(false)} />
      )}
      <aside
        className={`lg:hidden fixed top-0 left-0 h-screen w-64 bg-white dark:bg-slate-800 border-r border-slate-100 dark:border-slate-700 shadow-xl z-30 transition-transform duration-300
          ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <SidebarPanel
          onClose={() => setMobileOpen(false)}
          isMobile={true}
        />
      </aside>

      <button
        onClick={() => setMobileOpen(true)}
        className="lg:hidden fixed top-4 left-4 z-40 p-2 bg-white dark:bg-slate-800 rounded-lg shadow border border-slate-200 dark:border-slate-700 print:hidden"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-slate-600 dark:text-slate-200">
          <line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="18" x2="21" y2="18" />
        </svg>
      </button>
    </>
  );
}
