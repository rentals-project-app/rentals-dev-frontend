import React, { useState, useRef, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Bell, Check, Info, AlertTriangle, XCircle, CheckCircle2, ExternalLink } from 'lucide-react';
import { useNotification } from '../../../context/NotificationContext';
import { useLanguage } from '../../../i18n/LanguageContext';
import { formatDateDDMMYY } from '../../../utils/dateUtils';

export default function NotificationBell() {
  const { notifications, unreadCount, markAsRead, markAllAsRead, clearNotifications } = useNotification();
  const { t, language } = useLanguage();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);
  
  const isTenant = pathname.startsWith('/tenant');

  useEffect(() => {
    const handleClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const getIcon = (type) => {
    switch(type) {
      case 'success': return <CheckCircle2 size={16} className="text-emerald-500" />;
      case 'warning': return <AlertTriangle size={16} className="text-amber-500" />;
      case 'error': return <XCircle size={16} className="text-rose-500" />;
      default: return <Info size={16} className="text-blue-500" />;
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-300 transition-colors"
      >
        <Bell size={20} />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 w-4 h-4 bg-rose-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center ring-2 ring-white dark:ring-slate-800">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {/* Backdrop */}
      <div 
        className={`fixed inset-0 z-[60] bg-slate-900/20 backdrop-blur-sm transition-opacity duration-300 ${isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
        onClick={(e) => { e.stopPropagation(); setIsOpen(false); }}
      />
      
      {/* Drawer */}
      <div className={`fixed top-0 right-0 bottom-0 h-[100dvh] w-[calc(100vw-2rem)] sm:w-96 max-w-sm bg-white dark:bg-slate-800 shadow-2xl border-l border-slate-100 dark:border-slate-700 z-[70] flex flex-col text-left transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${isOpen ? 'translate-x-0' : 'translate-x-[100%]'}`}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50">
          <h3 className="font-black text-lg text-slate-800 dark:text-white">{t('Notifications')}</h3>
          <div className="flex items-center gap-2">
            {unreadCount > 0 && (
              <button 
                onClick={(e) => { e.stopPropagation(); markAllAsRead(); }}
                className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 flex items-center gap-1 transition-colors bg-blue-50 dark:bg-blue-900/20 px-3 py-1.5 rounded-lg"
              >
                <Check size={14} /> {t('MarkAllRead')}
              </button>
            )}
            {/* Close Button */}
            <button
              onClick={(e) => { e.stopPropagation(); setIsOpen(false); }}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors ml-1"
            >
              <XCircle size={20} />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto overflow-x-hidden custom-scrollbar bg-white dark:bg-slate-800">
          {notifications.length === 0 ? (
            <div className="p-8 text-center text-slate-400 dark:text-slate-500 flex flex-col items-center justify-center h-full min-h-[300px]">
              <Bell size={32} className="mx-auto mb-3 opacity-20" />
              <p className="text-sm font-medium tracking-wide uppercase">{t('NoNotificationsYet')}</p>
            </div>
          ) : (
            <div className="flex flex-col">
              {notifications.map((notif) => (
                <div 
                  key={notif.id}
                  onClick={() => { if(!notif.is_read) markAsRead(notif.id); }}
                  className={`p-4 border-b border-slate-50 dark:border-slate-700/50 flex gap-4 cursor-pointer transition-all hover:bg-slate-50 dark:hover:bg-slate-700/30 ${!notif.is_read ? 'bg-blue-50/30 dark:bg-blue-900/10' : ''}`}
                >
                  <div className="mt-1 w-8 h-8 rounded-full bg-white dark:bg-slate-800 flex items-center justify-center flex-shrink-0 shadow-sm border border-slate-100 dark:border-slate-700">
                    {getIcon(notif.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start mb-1">
                      <p className={`text-sm truncate pr-2 ${!notif.is_read ? 'font-black text-slate-800 dark:text-white tracking-tight' : 'font-bold text-slate-600 dark:text-slate-300'}`}>
                        {notif.title}
                      </p>
                      {!notif.is_read && <span className="w-2.5 h-2.5 rounded-full bg-blue-500 shadow-sm shadow-blue-500/50 flex-shrink-0 mt-1" />}
                    </div>
                    <p className={`text-[13px] leading-relaxed ${!notif.is_read ? 'text-slate-700 dark:text-slate-300 font-medium' : 'text-slate-500 dark:text-slate-400'}`}>
                      {notif.message}
                    </p>
                    <p className="text-[10px] uppercase tracking-widest font-bold text-slate-400 mt-2">
                      {formatDateDDMMYY(notif.created_at, language)} • {new Date(notif.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {notifications.length > 0 && (
          <div className="p-4 border-t border-slate-100 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/80 flex items-center justify-between gap-3">
            {!isTenant && (
              <button 
                onClick={(e) => { e.stopPropagation(); setIsOpen(false); navigate('/notifications'); }}
                className="flex-1 py-3 bg-white dark:bg-slate-900 text-[11px] font-black uppercase tracking-widest text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors rounded-xl flex items-center justify-center gap-2 shadow-sm"
              >
                <ExternalLink size={14} /> {t('SeeAll')}
              </button>
            )}
            <button 
              onClick={(e) => { e.stopPropagation(); clearNotifications(); }}
              className="flex-1 py-3 text-[11px] font-black uppercase tracking-widest text-rose-500 bg-rose-50 dark:bg-rose-500/10 hover:bg-rose-100 dark:hover:bg-rose-500/20 transition-colors rounded-xl shadow-sm"
            >
              {t('ClearAll')}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
