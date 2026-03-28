import { useState, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Building2, DoorOpen, Users, UserCog, FileText, Receipt, CreditCard, X,
  CalendarCheck, Wrench, ChevronDown, ShieldCheck, Settings as SettingsIcon, LogOut, KeyRound,
  QrCode, Activity, Bell
} from 'lucide-react';
import { useLanguage } from '../../../i18n/LanguageContext';
import { useUser } from '../../../context/UserContext';
import config from '../../../config/config';

const navItems = [
  { to: '/dashboard',   labelKey: 'Dashboard',   Icon: LayoutDashboard, permKey: 'Dashboard.View' },
  { to: '/buildings',   labelKey: 'Buildings',   Icon: Building2,       permKey: 'Buildings.View' },
  { to: '/rooms',       labelKey: 'Rooms',       Icon: DoorOpen,        permKey: 'Rooms.View' },
  { to: '/bookings',    labelKey: 'Bookings',    Icon: CalendarCheck,   permKey: 'Booking.View' },
  { to: '/contracts',   labelKey: 'Contracts',   Icon: FileText,        permKey: 'Contract.View' },
  { to: '/invoices',    labelKey: 'Invoices',    Icon: Receipt,         permKey: 'Invoice.View' },
  { to: '/payments',    labelKey: 'Payments',    Icon: CreditCard,      permKey: 'Payment.View' },
  { to: '/maintenance', labelKey: 'Maintenance', Icon: Wrench,          permKey: 'Maintenance.View' },
  { to: '/scan',          labelKey: 'Scan',          Icon: QrCode,      permKey: 'Scan.View' },
  { to: '/track',         labelKey: 'Track',         Icon: Activity,    permKey: 'Track.View' },
  { to: '/notifications', labelKey: 'Notifications', Icon: Bell, pinned: true, permKey: 'Notifications.View' },
  {
    isGroup: true,
    titleKey: 'UserManagement',
    Icon: ShieldCheck,
    items: [
      { to: '/tenants',     labelKey: 'Tenants',     Icon: Users,       permKey: 'Tenants.View' },
      { to: '/users',       labelKey: 'Users',       Icon: UserCog,     permKey: 'Users.View' },
      { to: '/roles',       labelKey: 'Roles',       Icon: ShieldCheck, permKey: 'Roles.View' },
      { to: '/permissions', labelKey: 'Permissions', Icon: KeyRound,    permKey: 'Permissions.View' },
    ],
  },
  { to: '/settings', labelKey: 'Settings', Icon: SettingsIcon, pinned: true },
];

// ── Desktop NavGroup (supports collapsed mini-mode) ────────────────────────
function NavGroup({ group, collapsed, onClose }) {
  const { t } = useLanguage();
  const location = useLocation();
  const isActive = group.items.some(i => location.pathname.startsWith(i.to));
  const [open, setOpen] = useState(isActive);

  if (collapsed) {
    return (
      <div className="space-y-1">
        <div className={`flex justify-center p-2 rounded-xl transition-all ${isActive ? 'bg-blue-600 text-white' : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700'}`}>
          <group.Icon size={20} />
        </div>
        {group.items.map(({ to, Icon, labelKey }) => (
          <NavLink
            key={to}
            to={to}
            title={t(labelKey)}
            className={({ isActive: sub }) =>
              `flex justify-center p-2 rounded-xl transition-all
              ${sub ? 'bg-blue-600 text-white' : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700'}`
            }
          >
            <Icon size={18} />
          </NavLink>
        ))}
      </div>
    );
  }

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
function SidebarPanel({ collapsed, onClose, onToggle, isMobile }) {
  const { t } = useLanguage();
  const { currentUser, permissions, logout } = useUser();
  const userInitial = currentUser?.name?.charAt(0).toUpperCase() || 'U';
  const userAvatar = currentUser?.avatar_url ? `${config.IMAGE_BASE_URL}/${currentUser.avatar_url}` : null;
  const userRole = currentUser?.roles?.[0] || '';

  const isAdmin = currentUser?.roles?.some(r => r.toLowerCase() === 'admin');

  const filteredNavItems = navItems.filter(item => {
    if (item.pinned) return true;
    if (isAdmin) return true;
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
      <div className={`flex items-center border-b border-slate-100 dark:border-slate-700 flex-shrink-0 px-3 py-4
        ${collapsed ? 'justify-center' : 'justify-between px-4'}`}>
        {!collapsed && (
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center flex-shrink-0">
              <Building2 size={16} className="text-white" />
            </div>
            <span className="font-bold text-slate-800 dark:text-white text-lg whitespace-nowrap">{t('AppName')}</span>
          </div>
        )}

        {collapsed && (
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center">
            <Building2 size={16} className="text-white" />
          </div>
        )}

        {isMobile ? (
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400 transition-colors">
            <X size={18} />
          </button>
        ) : (
          !collapsed && (
            <button
              onClick={onToggle}
              className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400 transition-colors"
            >
              <ChevronDown size={16} className="rotate-90" />
            </button>
          )
        )}
      </div>

      {/* Nav */}
      <nav className={`flex-1 py-4 space-y-1 overflow-y-auto overflow-x-hidden custom-scrollbar ${collapsed ? 'px-2' : 'px-3'}`}>
        {filteredNavItems.map((item, i) => {
          if (item.isGroup) {
            const displayGroup = item._filteredItems ? { ...item, items: item._filteredItems } : item;
            return <NavGroup key={i} group={displayGroup} collapsed={collapsed} onClose={onClose} />;
          }
          return collapsed ? (
            <NavLink
              key={item.to}
              to={item.to}
              title={t(item.labelKey)}
              className={({ isActive }) =>
                `flex justify-center p-2 rounded-xl transition-all
                ${isActive ? 'bg-blue-600 text-white' : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700'}`
              }
            >
              <item.Icon size={20} />
            </NavLink>
          ) : (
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
      <div className={`border-t border-slate-100 dark:border-slate-700 flex-shrink-0 py-3 ${collapsed ? 'flex flex-col items-center gap-2 px-2' : 'px-4 space-y-3'}`}>
        {collapsed ? (
          <>
            <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center text-white font-bold shadow-lg overflow-hidden flex-shrink-0" title={currentUser?.name}>
              {userAvatar ? <img src={userAvatar} alt="Avatar" className="w-full h-full object-cover" /> : userInitial}
            </div>
            <button onClick={logout} title={t('Logout')} className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/10 rounded-lg transition-colors">
              <LogOut size={16} />
            </button>
            <button onClick={onToggle} className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/10 rounded-lg transition-colors" title="Expand">
              <ChevronDown size={16} className="-rotate-90" />
            </button>
          </>
        ) : (
          <>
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
          </>
        )}
      </div>
    </div>
  );
}

// ── Main Sidebar export ─────────────────────────────────────────────────────
export default function Sidebar({ isOpen, setIsOpen }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      <aside
        className={`hidden lg:flex flex-col bg-white dark:bg-slate-800 border-r border-slate-100 dark:border-slate-700 h-screen overflow-hidden transition-all duration-300 flex-shrink-0
          ${isOpen ? 'w-64' : 'w-16'}`}
      >
        <SidebarPanel
          collapsed={!isOpen}
          onClose={null}
          onToggle={() => setIsOpen(!isOpen)}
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
          collapsed={false}
          onClose={() => setMobileOpen(false)}
          onToggle={null}
          isMobile={true}
        />
      </aside>

      <button
        onClick={() => setMobileOpen(true)}
        className="lg:hidden fixed top-4 left-4 z-40 p-2 bg-white dark:bg-slate-800 rounded-lg shadow border border-slate-200 dark:border-slate-700"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-slate-600 dark:text-slate-200">
          <line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="18" x2="21" y2="18" />
        </svg>
      </button>
    </>
  );
}
