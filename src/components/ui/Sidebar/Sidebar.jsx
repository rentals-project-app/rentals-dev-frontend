import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Building2, DoorOpen, Users, UserCog, FileText, Receipt, CreditCard, X,
  CalendarCheck, Wrench, ChevronDown, ShieldCheck, Settings as SettingsIcon, LogOut, KeyRound,
  QrCode, Activity, Bell, ScrollText
} from 'lucide-react';
import { useLanguage } from '../../../i18n/LanguageContext';
import { useUser } from '../../../context/UserContext';
import config from '../../../config/config';
import logo from '../../../assets/logo.png';

const navItems = [
  { to: '/dashboard',       labelKey: 'Dashboard',      Icon: LayoutDashboard, permKey: 'Dashboard.View' },
  { to: '/activity-logs',   labelKey: 'ActivityLogs',   Icon: ScrollText,      permKey: 'ActivityLogs.View' },
  { to: '/buildings',       labelKey: 'Buildings',      Icon: Building2,       permKey: 'Buildings.View' },
  { to: '/rooms',           labelKey: 'Rooms',          Icon: DoorOpen,        permKey: 'Rooms.View' },
  { to: '/bookings',        labelKey: 'Bookings',       Icon: CalendarCheck,   permKey: 'Booking.View' },
  { to: '/payments',        labelKey: 'Payments',       Icon: CreditCard,      permKey: 'Payment.View' },
  { to: '/invoices',        labelKey: 'Invoices',       Icon: Receipt,         permKey: 'Invoice.View' },
  { to: '/contracts',       labelKey: 'Contracts',      Icon: FileText,        permKey: 'Contract.View' },
  { to: '/maintenance',     labelKey: 'Maintenance',    Icon: Wrench,          permKey: 'Maintenance.View' },
  { to: '/scan',            labelKey: 'Scan',           Icon: QrCode,          permKey: 'Scan.View' },
  { to: '/track',           labelKey: 'Track',          Icon: Activity,        permKey: 'Track.View' },
  { to: '/notifications',   labelKey: 'Notifications',  Icon: Bell,            permKey: 'Notifications.View' },
  {
    isGroup: true,
    titleKey: 'User Management',
    Icon: ShieldCheck,
    items: [
      { to: '/tenants',     labelKey: 'Tenants',     Icon: Users,       permKey: 'Tenants.View' },
      { to: '/owners',      labelKey: 'PropertyOwners', Icon: Users,    permKey: 'Users.View' },
      { to: '/users',       labelKey: 'Users',       Icon: UserCog,     permKey: 'Users.View' },
      { to: '/roles',       labelKey: 'Roles',       Icon: ShieldCheck, permKey: 'Roles.View' },
      { to: '/permissions', labelKey: 'Permissions', Icon: KeyRound,    permKey: 'Permissions.View' },
    ],
  },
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
        className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all
          ${isActive ? 'text-blue-600 dark:text-blue-400 bg-blue-50/50 dark:bg-blue-900/20' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700'}`}
      >
        <div className="flex items-center gap-3">
          <group.Icon size={18} className="flex-shrink-0" />
          <span>{t(group.titleKey)}</span>
        </div>
        <ChevronDown size={14} className={`transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="pl-3 pr-2 mt-1 space-y-1 relative">
          <div className="absolute left-[21px] top-2 bottom-2 w-px bg-slate-200 dark:bg-slate-700" />
          {group.items.map(({ to, labelKey, Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onClose}
              className={({ isActive: sub }) =>
                `w-full flex items-center gap-3 pl-8 pr-3 py-2 rounded-xl text-sm font-medium transition-all relative
                ${sub ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700 hover:text-slate-800 dark:hover:text-white'}`
              }
            >
              <div className="absolute left-0 top-1/2 w-4 border-t border-slate-200 dark:border-slate-700" />
              <Icon size={16} />
              {t(labelKey)}
            </NavLink>
          ))}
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
    if (item.isGroup) {
      item._filteredItems = item.items.filter(sub => {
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
          <span className="font-black text-slate-800 dark:text-white text-2xl tracking-tighter">Rentals</span>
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
              className={({ isActive }) =>
                `w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all
                ${isActive ? 'bg-blue-600 text-white shadow-sm shadow-blue-200 dark:shadow-blue-900/20' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 hover:text-slate-800 dark:hover:text-white'}`
              }
            >
              <item.Icon size={18} className="flex-shrink-0" />
              <span>{t(item.labelKey)}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="border-t border-slate-100 dark:border-slate-700 flex-shrink-0 py-3 px-4 space-y-3">
        <div className="flex items-center gap-3 px-2">
          <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white font-bold shadow-lg shadow-blue-500/20 overflow-hidden flex-shrink-0">
            {userAvatar ? <img src={userAvatar} alt="Avatar" className="w-full h-full object-cover" /> : userInitial}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold text-slate-800 dark:text-white truncate">{currentUser?.name || 'User'}</p>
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
