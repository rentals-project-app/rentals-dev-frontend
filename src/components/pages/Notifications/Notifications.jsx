import { useState, useEffect } from 'react';
import { Bell, Send, Trash2, Info, CheckCircle2, AlertTriangle, XCircle, Radio, Users, Shield, Globe } from 'lucide-react';
import { useLanguage } from '../../../i18n/LanguageContext';
import { formatDateDDMMYY } from '../../../utils/dateUtils';
import { useNotification } from '../../../context/NotificationContext';
import config from '../../../config/config';

const TYPE_OPTIONS = [
  { value: 'info',    label: 'Info',    icon: <Info size={14} />,         cls: 'bg-blue-50 text-blue-600 border-blue-200 dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-800' },
  { value: 'success', label: 'Success', icon: <CheckCircle2 size={14} />, cls: 'bg-emerald-50 text-emerald-600 border-emerald-200 dark:bg-emerald-900/20 dark:text-emerald-400 dark:border-emerald-800' },
  { value: 'warning', label: 'Warning', icon: <AlertTriangle size={14} />,cls: 'bg-amber-50 text-amber-600 border-amber-200 dark:bg-amber-900/20 dark:text-amber-400 dark:border-amber-800' },
  { value: 'error',   label: 'Error',   icon: <XCircle size={14} />,      cls: 'bg-rose-50 text-rose-600 border-rose-200 dark:bg-rose-900/20 dark:text-rose-400 dark:border-rose-800' },
];
const getTypeLabelKey = (type) => ({ info: 'Info', success: 'Success', warning: 'Warning', error: 'Error' }[type] || 'Info');

const getTypeStyle = (type) => {
  switch (type) {
    case 'success': return { icon: <CheckCircle2 size={16} className="text-emerald-500" />, badge: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' };
    case 'warning': return { icon: <AlertTriangle size={16} className="text-amber-500" />,  badge: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' };
    case 'error':   return { icon: <XCircle size={16} className="text-rose-500" />,         badge: 'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400' };
    default:        return { icon: <Info size={16} className="text-blue-500" />,             badge: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' };
  }
};

const BLANK = { title: '', message: '', type: 'info', target_role: '' };

export default function Notifications() {
  const { t, language } = useLanguage();
  const { notify, notifications, markAsRead, markAllAsRead, clearNotifications } = useNotification();

  const [form, setForm] = useState(BLANK);
  const [sending, setSending] = useState(false);
  const [userCount, setUserCount] = useState(null);
  const [roles, setRoles] = useState([]);

  // Fetch roles and user count
  useEffect(() => {
    const token = localStorage.getItem('token');
    const headers = { 'Authorization': `Bearer ${token}` };

    const fetchData = async () => {
      try {
        const [rolesRes, usersRes] = await Promise.all([
          fetch(`${config.API_BASE_URL}/roles`, { headers }),
          fetch(`${config.API_BASE_URL}/users`, { headers })
        ]);
        if (rolesRes.ok) setRoles((await rolesRes.json()).list || []);
        if (usersRes.ok) setUserCount((await usersRes.json()).list?.length || 0);
      } catch {}
    };
    fetchData();
  }, []);

  const handleBroadcast = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.message.trim()) return;
    setSending(true);
    try {
      const res = await fetch(`${config.API_BASE_URL}/notifications/broadcast`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(form)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to broadcast');
      notify(data.message || `Notification sent to all users`, 'success');
      setForm(BLANK);
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      {/* Header */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 p-6">
        <h2 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
          <Bell size={24} className="text-blue-600" /> {t('Notifications') || 'Notifications'}
        </h2>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
          {t('NotificationsSubtitle') || 'Broadcast alerts and manage notifications across all users.'}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Broadcast Form */}
        <div className="lg:col-span-2">
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
            <div className="p-5 border-b border-slate-100 dark:border-slate-700 bg-gradient-to-r from-blue-600 to-blue-700">
              <div className="flex items-center gap-2 text-white">
                <Radio size={20} />
                <h3 className="font-bold">{form.target_role ? `${t('BroadcastToAllUsers')} → ${form.target_role}` : t('BroadcastToAllUsers')}</h3>
              </div>
              <div className="flex items-center gap-1.5 mt-2 text-blue-100 text-xs">
                {form.target_role ? <Shield size={12} /> : <Users size={12} />}
                <span>
                  {form.target_role 
                    ? `${t('TargetingUsers')}` 
                    : userCount !== null ? `${t('WillReach')} ` : t('SendingToAll')}
                  {!form.target_role && userCount !== null && <strong className="text-white">{userCount}</strong>}
                  {!form.target_role && userCount !== null && ` ${t('Users').toLowerCase()}`}
                </span>
              </div>
            </div>
            <form onSubmit={handleBroadcast} className="p-5 space-y-4">
              {/* Type selector */}
              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-2 uppercase tracking-wider">{t('AlertType')}</label>
                <div className="grid grid-cols-2 gap-2">
                  {TYPE_OPTIONS.map(opt => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setForm(f => ({ ...f, type: opt.value }))}
                      className={`flex items-center gap-2 p-2.5 rounded-xl border text-xs font-bold transition-all ${
                        form.type === opt.value
                          ? opt.cls + ' ring-2 ring-offset-1 ring-current shadow-sm'
                          : 'bg-slate-50 border-slate-200 text-slate-500 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-400 hover:border-slate-300'
                      }`}
                    >
                      {opt.icon} {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Target Role */}
              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-2 uppercase tracking-wider">{t('TargetAudience')}</label>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setForm(f => ({ ...f, target_role: '' }))}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-bold transition-all ${
                      !form.target_role
                        ? 'bg-blue-50 border-blue-200 text-blue-600 dark:bg-blue-900/20 dark:border-blue-800 dark:text-blue-400 ring-2 ring-blue-500/20'
                        : 'bg-slate-50 border-slate-200 text-slate-500 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-400 hover:border-slate-300'
                    }`}
                  >
                    <Globe size={14} /> {t('AllUsers')}
                  </button>
                  {roles.map(role => (
                    <button
                      key={role.id}
                      type="button"
                      onClick={() => setForm(f => ({ ...f, target_role: role.name }))}
                      className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-bold transition-all uppercase ${
                        form.target_role === role.name
                          ? 'bg-blue-50 border-blue-200 text-blue-600 dark:bg-blue-900/20 dark:border-blue-800 dark:text-blue-400 ring-2 ring-blue-500/20'
                          : 'bg-slate-50 border-slate-200 text-slate-500 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-400 hover:border-slate-300'
                      }`}
                    >
                      <Shield size={14} /> {role.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Title */}
              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wider">{t('TitleRequired')}</label>
                <input
                  required
                  value={form.title}
                  onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                  placeholder={t('SystemMaintenanceNotice')}
                  maxLength={120}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-sm text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/40 transition"
                />
              </div>

              {/* Message */}
              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wider">{t('MessageRequired')}</label>
                <textarea
                  required
                  rows={4}
                  value={form.message}
                  onChange={e => setForm(f => ({ ...f, message: e.target.value }))}
                  placeholder={t('WriteMessage')}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-sm text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/40 transition resize-none"
                />
              </div>

              {/* Preview */}
              {(form.title || form.message) && (
                <div className={`p-3 rounded-xl border text-sm ${TYPE_OPTIONS.find(o => o.value === form.type)?.cls || ''}`}>
                  <div className="flex items-start gap-2">
                    {TYPE_OPTIONS.find(o => o.value === form.type)?.icon}
                    <div>
                      <p className="font-bold leading-tight">{form.title || t('TitlePreview')}</p>
                      <p className="text-xs mt-0.5 opacity-80">{form.message || t('MessagePreview')}</p>
                    </div>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={sending || !form.title.trim() || !form.message.trim()}
                className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold py-3 rounded-xl shadow-lg shadow-blue-600/20 active:scale-[0.98] transition-all"
              >
                <Send size={16} />
                {sending ? t('Sending') : form.target_role ? `${t('SendToAllUsers')} → ${form.target_role}` : t('SendToAllUsers')}
              </button>
            </form>
          </div>
        </div>

        {/* My Notifications Panel */}
        <div className="lg:col-span-3">
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/20">
              <h3 className="font-bold text-slate-800 dark:text-white flex items-center gap-2">
                <Bell size={16} className="text-blue-500" /> {t('MyNotifications')}
                {notifications.filter(n => !n.is_read).length > 0 && (
                  <span className="bg-rose-500 text-white text-[10px] font-black px-1.5 py-0.5 rounded-full leading-none">
                    {notifications.filter(n => !n.is_read).length}
                  </span>
                )}
              </h3>
              <div className="flex gap-2">
                {notifications.some(n => !n.is_read) && (
                  <button
                    onClick={markAllAsRead}
                    className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:text-blue-700 transition-colors px-3 py-1.5 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/20"
                  >
                    {t('MarkAllRead')}
                  </button>
                )}
                {notifications.length > 0 && (
                  <button
                    onClick={clearNotifications}
                    className="text-xs font-bold text-rose-500 hover:text-rose-600 transition-colors px-3 py-1.5 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-900/20 flex items-center gap-1"
                  >
                    <Trash2 size={12} /> {t('ClearAll')}
                  </button>
                )}
              </div>
            </div>

            <div className="divide-y divide-slate-50 dark:divide-slate-700/40 max-h-[540px] overflow-y-auto custom-scrollbar">
              {notifications.length === 0 ? (
                <div className="py-16 text-center text-slate-400 dark:text-slate-500">
                  <Bell size={36} className="mx-auto mb-3 opacity-20" />
                  <p className="text-sm font-medium">{t('NoNotificationsYet')}</p>
                  <p className="text-xs mt-1 opacity-70">{t('BroadcastMessage')}</p>
                </div>
              ) : notifications.map(n => {
                const { icon, badge } = getTypeStyle(n.type);
                return (
                  <div
                    key={n.id}
                    onClick={() => { if (!n.is_read) markAsRead(n.id); }}
                    className={`flex gap-4 p-4 cursor-pointer transition-colors hover:bg-slate-50 dark:hover:bg-slate-700/30 ${!n.is_read ? 'bg-blue-50/30 dark:bg-blue-900/10' : ''}`}
                  >
                    <div className="w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center flex-shrink-0 mt-0.5">
                      {icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2 mb-0.5">
                        <p className={`text-sm truncate ${!n.is_read ? 'font-bold text-slate-800 dark:text-white' : 'font-medium text-slate-700 dark:text-slate-300'}`}>
                          {n.title}
                        </p>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full capitalize ${badge}`}>{t(getTypeLabelKey(n.type))}</span>
                          {!n.is_read && <span className="w-2 h-2 rounded-full bg-blue-500 flex-shrink-0" />}
                        </div>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">{n.message}</p>
                      <p className="text-[10px] text-slate-400 mt-1.5">
                        {formatDateDDMMYY(n.created_at, language)} {new Date(n.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
