import { Outlet, NavLink } from 'react-router-dom';
import { QrCode, ClipboardList, CreditCard, Clock } from 'lucide-react';
import { useLanguage } from '../../../i18n/LanguageContext';
import NotificationBell from '../../ui/Notification/NotificationBell';

export default function TenantLayout() {
  const { t } = useLanguage();

  return (
    <div className="bg-slate-50 dark:bg-slate-900 min-h-screen pb-20 md:max-w-md md:mx-auto md:shadow-xl md:border-x border-slate-100 dark:border-slate-800 relative overflow-hidden flex flex-col transition-colors">
      {/* Mobile Top Header */}
      <header className="relative h-14 bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between px-4 z-40 transition-colors shrink-0">
        <h1 className="font-bold text-slate-800 dark:text-white">Tenant Portal</h1>
        <NotificationBell />
      </header>

      {/* Dynamic Content */}
      <main className="flex-1 overflow-y-auto">
        <Outlet />
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="fixed bottom-0 w-full bg-white dark:bg-slate-800 border-t border-slate-200 dark:border-slate-700 flex justify-around items-center py-2 md:max-w-md md:mx-auto md:left-1/2 md:-translate-x-1/2 z-50 transition-colors">
        <NavLink
          to="/tenant/scan"
          className={({ isActive }) =>
            `flex flex-col items-center p-2 rounded-xl transition-colors ${
              isActive ? 'text-blue-600 dark:text-blue-500' : 'text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300'
            }`
          }
        >
          <QrCode size={24} />
          <span className="text-[10px] mt-1 font-medium">Scan</span>
        </NavLink>
        <NavLink
          to="/tenant/booking"
          className={({ isActive }) =>
            `flex flex-col items-center p-2 rounded-xl transition-colors ${
              isActive ? 'text-blue-600 dark:text-blue-500' : 'text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300'
            }`
          }
        >
          <ClipboardList size={24} />
          <span className="text-[10px] mt-1 font-medium">Book</span>
        </NavLink>
        <NavLink
          to="/tenant/payment"
          className={({ isActive }) =>
            `flex flex-col items-center p-2 rounded-xl transition-colors ${
              isActive ? 'text-blue-600 dark:text-blue-500' : 'text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300'
            }`
          }
        >
          <CreditCard size={24} />
          <span className="text-[10px] mt-1 font-medium">Pay</span>
        </NavLink>
        <NavLink
          to="/tenant/track"
          className={({ isActive }) =>
            `flex flex-col items-center p-2 rounded-xl transition-colors ${
              isActive ? 'text-blue-600 dark:text-blue-500' : 'text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300'
            }`
          }
        >
          <Clock size={24} />
          <span className="text-[10px] mt-1 font-medium">Track</span>
        </NavLink>
      </nav>
    </div>
  );
}
