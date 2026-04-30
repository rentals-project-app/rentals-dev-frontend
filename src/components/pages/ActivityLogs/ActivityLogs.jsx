import { useState, useEffect } from 'react';
import { Activity, Search, Trash2, RefreshCw, Clock, LogIn, LogOut, UserPlus, ShieldCheck, Eye, Edit3, X, Zap, Filter } from 'lucide-react';
import { useLanguage } from '../../../i18n/LanguageContext';
import { formatDateShortYear } from '../../../utils/dateUtils';
import { useNotification } from '../../../context/NotificationContext';
import { useUser } from '../../../context/UserContext';
import Modal from '../../ui/Modal/Modal';
import Pagination from '../../ui/Pagination/Pagination';
import config from '../../../config/config';

const FILTERS = [
  { key: 'all', label: 'All Activity' },
  { key: 'login', label: 'Logins' },
  { key: 'action', label: 'Actions' },
  { key: 'tracking', label: 'Trackings' },
];

export default function ActivityLogs() {
  const { t, language } = useLanguage();
  const { notify } = useNotification();
  const { currentUser, hasPermission } = useUser();
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [trackings, setTrackings] = useState([]);

  if (!currentUser?.roles?.includes('Super Admin')) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
        <div className="w-20 h-20 bg-rose-50 dark:bg-rose-900/20 rounded-3xl flex items-center justify-center text-rose-500 mb-6">
          <ShieldCheck size={40} />
        </div>
        <h2 className="text-2xl font-black text-slate-800 dark:text-white mb-2">Access Restricted</h2>
        <p className="text-slate-500 dark:text-slate-400 max-w-md mx-auto font-medium">
          Detailed activity logs are only accessible to Super Administrators for security reasons.
        </p>
      </div>
    );
  }

  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    total: 0,
    totalPages: 1,
    limit: 5
  });

  const fetchData = async (p = page) => {
    try {
      setLoading(true);
      const headers = { 'Authorization': `Bearer ${localStorage.getItem('token')}` };
      const [logsRes, trackRes] = await Promise.all([
        fetch(`${config.API_BASE_URL}/activity-logs?page=${p}&limit=${pagination.limit}`, { headers }),
        fetch(`${config.API_BASE_URL}/trackings/recent`, { headers })
      ]);
      if (logsRes.ok) {
        const data = await logsRes.json();
        setList(data.list || []);
        setPagination({
          total: data.total,
          totalPages: data.totalPages,
          limit: data.limit
        });
      }
      if (trackRes.ok) {
        const data = await trackRes.json();
        setTrackings(data.list || []);
      }
    } catch (err) {
      console.error(err);
      notify('Failed to load activity logs', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(page); }, [page]);

  const handleDelete = async (id) => {
    try {
      const res = await fetch(`${config.API_BASE_URL}/activity-logs/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) {
        setList(prev => prev.filter(l => l.id !== id));
        notify(t('ActivityLogDeleted'));
      }
    } catch (err) {
      console.error(err);
      notify('Error deleting log', 'error');
    }
  };

  const handleClearAll = async () => {
    try {
      const res = await fetch(`${config.API_BASE_URL}/activity-logs/clear`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) {
        setList([]);
        notify(t('AllActivityLogsCleared'));
      }
    } catch (err) {
      console.error(err);
      notify('Error clearing logs', 'error');
    }
  };

  const formatTime = (dateStr) => {
    const d = new Date(dateStr);
    const now = new Date();
    const diffMs = now - d;
    const diffMin = Math.floor(diffMs / 60000);
    const diffHr = Math.floor(diffMs / 3600000);
    const diffDay = Math.floor(diffMs / 86400000);

    if (diffMin < 1) return 'Just now';
    if (diffMin < 60) return `${diffMin}m ago`;
    if (diffHr < 24) return `${diffHr}h ago`;
    if (diffDay < 7) return `${diffDay}d ago`;
    return formatDateShortYear(dateStr, language);
  };

  const getActionMeta = (action) => {
    const a = (action || '').toLowerCase();
    if (a.includes('logged in')) return { Icon: LogIn, color: 'text-emerald-500 bg-emerald-50 dark:bg-emerald-900/20 ring-emerald-200 dark:ring-emerald-800' };
    if (a.includes('logged out')) return { Icon: LogOut, color: 'text-rose-500 bg-rose-50 dark:bg-rose-900/20 ring-rose-200 dark:ring-rose-800' };
    if (a.includes('registered')) return { Icon: UserPlus, color: 'text-violet-500 bg-violet-50 dark:bg-violet-900/20 ring-violet-200 dark:ring-violet-800' };
    if (a.includes('created')) return { Icon: Eye, color: 'text-blue-500 bg-blue-50 dark:bg-blue-900/20 ring-blue-200 dark:ring-blue-800' };
    if (a.includes('updated')) return { Icon: Edit3, color: 'text-amber-500 bg-amber-50 dark:bg-amber-900/20 ring-amber-200 dark:ring-amber-800' };
    if (a.includes('deleted') || a.includes('removed')) return { Icon: Trash2, color: 'text-rose-500 bg-rose-50 dark:bg-rose-900/20 ring-rose-200 dark:ring-rose-800' };
    return { Icon: ShieldCheck, color: 'text-slate-500 bg-slate-50 dark:bg-slate-700/50 ring-slate-200 dark:ring-slate-600' };
  };

  // Merge logs + trackings into one feed
  const combined = [
    ...list.map(l => ({ ...l, _source: 'log' })),
    ...trackings.map(t => ({ id: `tr-${t.id}`, action: t.status, user_name: t.guest_name, room_number: t.room_number, created_at: t.created_at, _source: 'tracking' }))
  ].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

  const filtered = combined.filter(item => {
    const matchesSearch = !search ||
      (item.action || '').toLowerCase().includes(search.toLowerCase()) ||
      (item.user_name || '').toLowerCase().includes(search.toLowerCase());

    if (!matchesSearch) return false;
    if (filter === 'all') return true;
    if (filter === 'login') return (item.action || '').toLowerCase().includes('logged');
    if (filter === 'action') return item._source === 'log' && !(item.action || '').toLowerCase().includes('logged');
    if (filter === 'tracking') return item._source === 'tracking';
    return true;
  });

  // Group by date
  const grouped = {};
  filtered.forEach(item => {
    const d = new Date(item.created_at);
    const dateLocale = language === 'kh' ? 'km-KH' : 'en-US';
    const key = d.toLocaleDateString(dateLocale, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
    if (!grouped[key]) grouped[key] = [];
    grouped[key].push(item);
  });
  const dateGroups = Object.entries(grouped);

  // Stats
  const stats = {
    total: combined.length,
    logins: combined.filter(c => (c.action || '').toLowerCase().includes('logged in')).length,
    actions: combined.filter(c => c._source === 'log' && !(c.action || '').toLowerCase().includes('logged')).length,
    trackings: combined.filter(c => c._source === 'tracking').length,
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-10">
      {/* Header */}
      <div className="relative bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 dark:from-slate-800 dark:via-slate-900 dark:to-slate-950 rounded-3xl p-8 text-white overflow-hidden">
        <div className="absolute top-0 right-0 w-48 h-48 bg-blue-500/10 rounded-full -translate-y-1/3 translate-x-1/4 blur-2xl" />
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-violet-500/10 rounded-full translate-y-1/3 -translate-x-1/4 blur-2xl" />
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-2xl bg-white/10 backdrop-blur-sm flex items-center justify-center border border-white/10">
              <Activity size={24} className="text-blue-400" />
            </div>
            <div>
              <h1 className="text-2xl font-black tracking-tight">{t('ActivityLogs') || 'Activity Logs'}</h1>
              <p className="text-slate-400 text-sm">Track all system and user activities</p>
            </div>
          </div>
          <div className="grid grid-cols-4 gap-3">
            <div className="bg-white/5 backdrop-blur-sm rounded-xl p-3 border border-white/5">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total</p>
              <p className="text-2xl font-black mt-0.5">{stats.total}</p>
            </div>
            <div className="bg-white/5 backdrop-blur-sm rounded-xl p-3 border border-white/5">
              <p className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider">Logins</p>
              <p className="text-2xl font-black mt-0.5">{stats.logins}</p>
            </div>
            <div className="bg-white/5 backdrop-blur-sm rounded-xl p-3 border border-white/5">
              <p className="text-[10px] font-bold text-amber-400 uppercase tracking-wider">Actions</p>
              <p className="text-2xl font-black mt-0.5">{stats.actions}</p>
            </div>
            <div className="bg-white/5 backdrop-blur-sm rounded-xl p-3 border border-white/5">
              <p className="text-[10px] font-bold text-blue-400 uppercase tracking-wider">Trackings</p>
              <p className="text-2xl font-black mt-0.5">{stats.trackings}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-2">
            <Filter size={16} className="text-slate-400" />
            <div className="flex gap-1.5">
              {FILTERS.map(f => (
                <button
                  key={f.key}
                  onClick={() => setFilter(f.key)}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-bold uppercase tracking-wider transition-all ${
                    filter === f.key
                      ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20'
                      : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder={t('SearchActivity')}
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-slate-200 outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 w-52"
              />
              {search && (
                <button onClick={() => setSearch('')} className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                  <X size={14} />
                </button>
              )}
            </div>
            <button
              onClick={fetchData}
              className="p-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-500 hover:text-blue-600 hover:border-blue-300 transition-colors"
              title={t('Refresh')}
            >
              <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
            </button>
            {hasPermission('ActivityLogs.Remove') && list.length > 0 && (
              <button
                onClick={handleClearAll}
                className="p-2 bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800 rounded-xl text-rose-500 hover:bg-rose-100 dark:hover:bg-rose-900/40 transition-colors"
                title={t('ClearAll')}
              >
                <Trash2 size={18} />
              </button>
            )}
          </div>
        </div>

        {/* Timeline */}
        {loading ? (
          <div className="py-20 text-center">
            <div className="w-10 h-10 border-3 border-blue-500/20 rounded-full animate-spin mx-auto mb-3" style={{ borderTopColor: '#3b82f6' }} />
            <p className="text-sm text-slate-400 font-bold">{t('LoadingActivities')}</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-20 text-center">
            <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-slate-700 flex items-center justify-center mx-auto mb-4">
              <Clock size={28} className="text-slate-400" />
            </div>
            <p className="text-lg font-bold text-slate-700 dark:text-slate-300">No Activity Found</p>
            <p className="text-sm text-slate-400 mt-1">Activity will appear here as users interact with the system</p>
          </div>
        ) : (
          <div className="space-y-8">
            {dateGroups.map(([dateLabel, items]) => (
              <div key={dateLabel}>
                <div className="flex items-center gap-3 mb-4">
                  <div className="h-px flex-1 bg-gradient-to-r from-slate-200 to-transparent dark:from-slate-700" />
                  <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 bg-white dark:bg-slate-800 px-3 py-1 rounded-full border border-slate-100 dark:border-slate-700">{dateLabel}</span>
                  <div className="h-px flex-1 bg-gradient-to-l from-slate-200 to-transparent dark:from-slate-700" />
                </div>
                <div className="relative">
                  <div className="absolute left-[19px] top-3 bottom-3 w-px bg-gradient-to-b from-slate-200 via-slate-200 to-transparent dark:from-slate-700 dark:via-slate-700" />
                  <div className="space-y-0.5">
                    {items.map((item, i) => {
                      const { Icon, color } = getActionMeta(item.action);
                      const isTracking = item._source === 'tracking';
                      return (
                        <div key={item.id} className="flex items-start gap-4 py-2.5 group relative hover:bg-slate-50 dark:hover:bg-slate-900/30 rounded-xl px-2 -mx-2 transition-colors">
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ring-1 ${color} group-hover:scale-110 transition-transform`}>
                            <Icon size={16} />
                          </div>
                          <div className="flex-1 min-w-0 pt-0.5">
                            {isTracking ? (
                              <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                                <span className="font-bold text-slate-800 dark:text-white">Room {item.room_number}</span> — {item.action}
                              </p>
                            ) : (
                              <p className="text-sm font-medium text-slate-700 dark:text-slate-300">{item.action}</p>
                            )}
                            <p className="text-[10px] text-slate-400 font-bold mt-0.5">
                              {item.user_name || 'System'}
                              {isTracking && item.room_number ? ` · Room ${item.room_number}` : ''}
                              {' · '}
                              {formatTime(item.created_at)}
                            </p>
                          </div>
                          {item._source === 'log' && hasPermission('ActivityLogs.Remove') && (
                            <button
                              onClick={() => handleDelete(item.id)}
                              className="p-1.5 rounded-lg text-slate-300 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/20 opacity-0 group-hover:opacity-100 transition-all"
                            >
                              <Trash2 size={14} />
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
        
        <Pagination 
          currentPage={page}
          totalPages={pagination.totalPages}
          onPageChange={setPage}
        />
      </div>
    </div>
  );
}
