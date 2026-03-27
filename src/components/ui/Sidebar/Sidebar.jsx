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
  { to: '/dashboard',   labelKey: 'Dashboard',   Icon: LayoutDashboard },
  { to: '/buildings',   labelKey: 'Buildings',   Icon: Building2 },
  { to: '/rooms',       labelKey: 'Rooms',       Icon: DoorOpen },
  { to: '/bookings',    labelKey: 'Bookings',    Icon: CalendarCheck },
  { to: '/contracts',   labelKey: 'Contracts',   Icon: FileText },
  { to: '/invoices',    labelKey: 'Invoices',    Icon: Receipt },
  { to: '/payments',    labelKey: 'Payments',    Icon: CreditCard },
  { to: '/maintenance', labelKey: 'Maintenance', Icon: Wrench },
  { to: '/scan',          labelKey: 'Scan',          Icon: QrCode },
  { to: '/track',         labelKey: 'Track',         Icon: Activity },
  { to: '/notifications', labelKey: 'Notifications', Icon: Bell, pinned: true },
  {
    isGroup: true,
    titleKey: 'UserManagement',
    Icon: ShieldCheck,
    items: [
      { to: '/tenants',     labelKey: 'Tenants',     Icon: Users },
      { to: '/users',       labelKey: 'Users',       Icon: UserCog },
      { to: '/roles',       labelKey: 'Roles',       Icon: ShieldCheck },
      { to: '/permissions', labelKey: 'Permissions', Icon: KeyRound },
    ],
  },
  { to: '/settings', labelKey: 'Settings', Icon: SettingsIcon, pinned: true },
];

// Routes accessible per role (role name → allowed route paths)
// Routes NOT listed here for a role will be hidden.
// 'Admin' (or any unrecognized role) sees everything.
const ROLE_ROUTES = {
  Admin: null, // null = show all
  Manager: [
    '/dashboard', '/buildings', '/rooms', '/bookings', '/contracts',
    '/invoices', '/payments', '/maintenance', '/scan', '/track',
    '/tenants', '/users', '/settings',
  ],
  Staff: [
    '/dashboard', '/buildings', '/rooms', '/bookings',
    '/maintenance', '/scan', '/track', '/settings',
  ],
  Tenant: [
    '/dashboard', '/bookings', '/contracts', '/invoices', '/payments',
    '/maintenance', '/track', '/settings',
  ],
};

// Get the filtered navItems for a given list of user roles
function getNavItemsByRoles(roles = []) {
  // Collect all allowed routes across all user roles
  let allowedRoutes = null;

  for (const role of roles) {
    // Find matching role key (case-insensitive)
    const key = Object.keys(ROLE_ROUTES).find(k => k.toLowerCase() === role.toLowerCase());
    if (key && ROLE_ROUTES[key] === null) return navItems; // Admin → show all
    if (key && ROLE_ROUTES[key]) {
      if (allowedRoutes === null) allowedRoutes = new Set(ROLE_ROUTES[key]);
      else ROLE_ROUTES[key].forEach(r => allowedRoutes.add(r));
    }
  }

  if (!allowedRoutes) return navItems; // Unknown role → show all

  return navItems.reduce((acc, item) => {
    if (item.isGroup) {
      const filteredItems = item.items.filter(sub => allowedRoutes.has(sub.to));
      if (filteredItems.length > 0) acc.push({ ...item, items: filteredItems });
    } else if (allowedRoutes.has(item.to)) {
      acc.push(item);
    }
    return acc;
  }, []);
}

// ── Desktop NavGroup (supports collapsed mini-mode) ────────────────────────
function NavGroup({ group, collapsed, onClose }) {
  const { t } = useLanguage();
  const location = useLocation();
  const isActive = group.items.some(i => location.pathname.startsWith(i.to));
  const [open, setOpen] = useState(isActive);

  if (collapsed) {
    // In mini mode just show the group icon; clicking navigates to first item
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
  const { currentUser, logout, permissions } = useUser();
  const userInitial = currentUser?.name?.charAt(0).toUpperCase() || 'U';
  const userAvatar = currentUser?.avatar_url ? `${config.IMAGE_BASE_URL}/${currentUser.avatar_url}` : null;
  const userRole = currentUser?.roles?.[0] || 'Member';

  const [filteredNavItems, setFilteredNavItems] = useState([]);

  useEffect(() => {
    // If no permissions returned (no RBAC), show all nav items
    if (!permissions || permissions.length === 0) {
      setFilteredNavItems(navItems);
      return;
    }

    let sidebar_left = [];

    navItems.forEach((item) => {
      const itemCopy = { ...item };

      // Always include pinned items (e.g. Notifications, Settings)
      if (itemCopy.pinned) {
        sidebar_left.push(itemCopy);
        return;
      }

      // Check level 1 items (not groups)
      let findLevelIndex = permissions?.findIndex((p) => {
        const routeKey = p.web_route_key?.startsWith('/') ? p.web_route_key : '/' + p.web_route_key;
        return routeKey === itemCopy.to;
      });

      if (findLevelIndex !== -1 && findLevelIndex !== undefined) {
        sidebar_left.push(itemCopy);
      }

      // Check children if it's a group
      if (itemCopy.isGroup && itemCopy.items && itemCopy.items.length > 0) {
        let childTmp = [];
        itemCopy.items.forEach((data1) => {
          permissions?.forEach((data2) => {
            const routeKey = data2.web_route_key?.startsWith('/') ? data2.web_route_key : '/' + data2.web_route_key;
            if (routeKey === data1.to) {
              // Avoid duplicates if multiple permissions map to same route
              if (!childTmp.find(c => c.to === data1.to)) {
                childTmp.push(data1);
              }
            }
          });
        });

        if (childTmp.length > 0) {
          itemCopy.items = childTmp;
          // Only add group if not already added by level 1 check
          if (!sidebar_left.find(i => i.titleKey === itemCopy.titleKey)) {
            sidebar_left.push(itemCopy);
          }
        }
      }
    });

    setFilteredNavItems(sidebar_left);
  }, [permissions]);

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

        {/* Toggle / close */}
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
            return <NavGroup key={i} group={item} collapsed={collapsed} onClose={onClose} />;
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
            {/* Expand button when collapsed */}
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
              © 2026 {t('AppName')} v1.0
            </p>
          </>
        )}
      </div>
    </div>
  );
}

// ── Main Sidebar export ─────────────────────────────────────────────────────
export default function Sidebar({ isOpen, setIsOpen }) {
  // Desktop: true = full sidebar, false = mini icon strip
  // isOpen is reused as the expanded/collapsed toggle on desktop
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      {/* ── DESKTOP: static, toggles between w-64 and w-16 ── */}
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

      {/* ── MOBILE: fixed overlay ── */}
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

      {/* Mobile hamburger */}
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
