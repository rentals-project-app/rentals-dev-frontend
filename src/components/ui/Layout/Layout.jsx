import { Outlet } from 'react-router-dom';
import Sidebar from '../Sidebar/Sidebar';
import Header from '../Header/Header';

export default function Layout() {
  return (
    <div className="flex h-screen bg-slate-50 dark:bg-slate-900 overflow-hidden print:overflow-visible print:block print:h-auto print:bg-white transition-colors">
      <Sidebar />

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto print:overflow-visible print:block print:w-full scroll-smooth no-scrollbar">
        <Header />
        <main className="flex-1 p-4 md:p-6 lg:p-8 print:p-0 print:block w-full">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
