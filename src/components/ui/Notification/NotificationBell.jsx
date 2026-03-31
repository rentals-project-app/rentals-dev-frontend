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

      {isOpen && (
        <div className={`absolute top-full mt-[38px] w-[calc(100vw-2rem)] max-w-[22.5rem] sm:w-96 bg-white dark:bg-slate-800 rounded-2xl shadow-xl shadow-slate-200/50 dark:shadow-black/20 border border-slate-100 dark:border-slate-700 animate-in fade-in slide-in-from-top-2 duration-200 z-50 overflow-hidden text-left ${
          isTenant ? 'right-0' : 'right-[-100px] sm:right-[-110px] md:right-[-115px] lg:right-[-155px]'
        }`}>
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50">
            <h3 className="font-bold text-slate-800 dark:text-white">{t('Notifications')}</h3>
            <div className="flex items-center gap-2">
              {unreadCount > 0 && (
                <button 
                  onClick={(e) => { e.stopPropagation(); markAllAsRead(); }}
                  className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 flex items-center gap-1 transition-colors"
                >
                  <Check size={14} /> {t('MarkAllRead')}
                </button>
              )}
              {!isTenant && (
                <button 
                  onClick={(e) => { e.stopPropagation(); setIsOpen(false); navigate('/notifications'); }}
                  className="text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 flex items-center gap-1 transition-colors px-2 py-1 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/20"
                >
                  <ExternalLink size={12} /> {t('SeeAll')}
                </button>
              )}
            </div>
          </div>

          <div className="max-h-[450px] overflow-y-auto overflow-x-hidden custom-scrollbar border-b border-slate-100 dark:border-slate-700">
            {notifications.length === 0 ? (
              <div className="p-6 text-center text-slate-500 dark:text-slate-400">
                <Bell size={24} className="mx-auto mb-2 opacity-20" />
                <p className="text-sm">{t('NoNotificationsYet')}</p>
              </div>
            ) : (
              <div className="flex flex-col">
                {notifications.map((notif) => (
                  <div 
                    key={notif.id}
                    onClick={() => { if(!notif.is_read) markAsRead(notif.id); }}
                    className={`p-3 border-b border-slate-50 dark:border-slate-700/50 flex gap-3 cursor-pointer transition-colors hover:bg-slate-50 dark:hover:bg-slate-700/30 ${!notif.is_read ? 'bg-blue-50/30 dark:bg-blue-900/10' : ''}`}
                  >
                    <div className="mt-0.5 w-7 h-7 rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center flex-shrink-0">
                      {getIcon(notif.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start mb-0.5">
                        <p className={`text-sm truncate pr-2 ${!notif.is_read ? 'font-bold text-slate-800 dark:text-white' : 'font-medium text-slate-700 dark:text-slate-300'}`}>
                          {notif.title}
                        </p>
                        {!notif.is_read && <span className="w-2 h-2 rounded-full bg-blue-500 flex-shrink-0 mt-1.5" />}
                      </div>
                      <p className={`text-xs line-clamp-2 ${!notif.is_read ? 'text-slate-600 dark:text-slate-400' : 'text-slate-500 dark:text-slate-500'}`}>
                        {notif.message}
                      </p>
                      <p className="text-[10px] text-slate-400 mt-1">
                        {formatDateDDMMYY(notif.created_at, language)} {new Date(notif.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {notifications.length > 0 && (
            <div className="p-2 border-t border-slate-100 dark:border-slate-700 bg-slate-50/30 dark:bg-slate-800/30 flex justify-center gap-2">
              {!isTenant && (
                <button 
                  onClick={(e) => { e.stopPropagation(); setIsOpen(false); navigate('/notifications'); }}
                  className="text-[11px] font-black uppercase tracking-widest text-blue-600 hover:text-blue-700 transition-colors py-2 px-4 rounded-xl hover:bg-blue-500/10 flex items-center gap-1"
                >
                  <ExternalLink size={12} /> {t('SeeAll')}
                </button>
              )}
              <button 
                onClick={(e) => { e.stopPropagation(); clearNotifications(); }}
                className="text-[11px] font-black uppercase tracking-widest text-rose-500 hover:text-rose-600 transition-colors py-2 px-4 rounded-xl hover:bg-rose-500/10"
              >
                {t('ClearAll')}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
