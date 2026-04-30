import { useState, useEffect } from 'react';
import { Wrench, Plus, Clock, AlertTriangle, AlertCircle, Info, CheckCircle2, PlayCircle, Inbox, Sparkles } from 'lucide-react';
import { useLanguage } from '../../../../i18n/LanguageContext';
import { formatDateDDMMYY } from '../../../../utils/dateUtils';
import { useNotification } from '../../../../context/NotificationContext';
import { useUser } from '../../../../context/UserContext';
import Modal from '../../../ui/Modal/Modal';
import config from '../../../../config/config';

const emptyForm = { title: '', description: '', priority: 'low', room_id: '' };

export default function TenantMaintenance() {
  const { t, language } = useLanguage();
  const { notify } = useNotification();
  const { currentUser } = useUser();
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [rooms, setRooms] = useState([]);
  const [saving, setSaving] = useState(false);

  const fetchData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const headers = { 'Authorization': `Bearer ${token}` };

      const [mainRes, roomRes] = await Promise.all([
        fetch(`${config.API_BASE_URL}/maintenance`, { headers }),
        fetch(`${config.API_BASE_URL}/rooms`, { headers })
      ]);

      if (mainRes.ok) {
        const data = await mainRes.json();
        setList(data.list || []);
      }
      if (roomRes.ok) {
        const data = await roomRes.json();
        setRooms(data.list || []);
      }
    } catch (err) {
      console.error(err);
      notify('Failed to load maintenance data', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.room_id) return notify('Please select a room', 'error');
    if (!form.description) return notify('Description is required', 'error');

    try {
      setSaving(true);
      const res = await fetch(`${config.API_BASE_URL}/maintenance`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          ...form,
          tenant_id: currentUser?.id
        })
      });

      if (res.ok) {
        notify('Maintenance request submitted!');
        setShowAdd(false);
        setForm(emptyForm);
        fetchData();
      } else {
        const err = await res.json();
        notify(err.message || 'Submission failed', 'error');
      }
    } catch (err) {
      notify('Connection error', 'error');
    } finally {
      setSaving(false);
    }
  };

  const getPriorityConfig = (priority) => {
    switch (priority?.toLowerCase()) {
      case 'critical': return {
        icon: AlertTriangle,
        bg: 'bg-rose-50 dark:bg-rose-500/10',
        text: 'text-rose-600 dark:text-rose-400',
        border: 'border-rose-200/60 dark:border-rose-500/20',
        dot: 'bg-rose-500'
      };
      case 'high': return {
        icon: AlertCircle,
        bg: 'bg-orange-50 dark:bg-orange-500/10',
        text: 'text-orange-600 dark:text-orange-400',
        border: 'border-orange-200/60 dark:border-orange-500/20',
        dot: 'bg-orange-500'
      };
      case 'medium': return {
        icon: Info,
        bg: 'bg-amber-50 dark:bg-amber-500/10',
        text: 'text-amber-600 dark:text-amber-400',
        border: 'border-amber-200/60 dark:border-amber-500/20',
        dot: 'bg-amber-500'
      };
      default: return {
        icon: Info,
        bg: 'bg-blue-50 dark:bg-blue-500/10',
        text: 'text-blue-600 dark:text-blue-400',
        border: 'border-blue-200/60 dark:border-blue-500/20',
        dot: 'bg-blue-500'
      };
    }
  };

  const getStatusConfig = (status) => {
    switch (status?.toLowerCase()) {
      case 'completed':
      case 'resolved': return {
        bg: 'bg-emerald-50 dark:bg-emerald-500/10',
        text: 'text-emerald-600 dark:text-emerald-400',
        border: 'border-emerald-200/60 dark:border-emerald-500/20',
        dot: 'bg-emerald-500',
        icon: CheckCircle2,
        label: t('Resolved') || 'Resolved'
      };
      case 'in_progress': return {
        bg: 'bg-blue-50 dark:bg-blue-500/10',
        text: 'text-blue-600 dark:text-blue-400',
        border: 'border-blue-200/60 dark:border-blue-500/20',
        dot: 'bg-blue-500',
        icon: PlayCircle,
        label: t('InProgress') || 'In Progress'
      };
      default: return {
        bg: 'bg-slate-50 dark:bg-slate-500/10',
        text: 'text-slate-600 dark:text-slate-400',
        border: 'border-slate-200/60 dark:border-slate-500/20',
        dot: 'bg-slate-400',
        icon: Clock,
        label: t('Pending') || 'Pending'
      };
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <div className="relative">
          <div className="w-10 h-10 border-[3px] border-blue-200 dark:border-blue-900/40 rounded-full" />
          <div className="absolute inset-0 w-10 h-10 border-[3px] border-blue-600 border-t-transparent rounded-full animate-spin" />
        </div>
        <p className="text-slate-400 dark:text-slate-500 text-xs font-semibold animate-pulse">Loading maintenance...</p>
      </div>
    );
  }

  return (
    <>
      <div className="max-w-5xl mx-auto min-h-screen p-5 lg:p-8 pb-10">
        {/* Header */}
        <div className="flex items-center justify-between mb-6 animate-fade-in-down">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
                <Wrench size={16} className="text-white" />
              </div>
              <h1 className="text-xl font-black text-slate-800 dark:text-white tracking-tight">{t('Maintenance')}</h1>
            </div>
            <p className="text-slate-400 dark:text-slate-500 text-xs font-medium ml-10">{t('MaintenanceSubtitle') || 'Request repairs & track status'}</p>
          </div>
          <button
            onClick={() => setShowAdd(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-blue-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-blue-500/25 active:scale-95 hover:shadow-xl hover:shadow-blue-500/30 transition-all duration-200"
          >
            <Plus size={15} strokeWidth={2.5} />
            <span>{t('NewRequest') || 'New Request'}</span>
          </button>
        </div>

        {/* Stats Summary */}
        {list.length > 0 && (
          <div className="grid grid-cols-3 gap-3 mb-6 animate-fade-in-up stagger-1">
            {[
              { label: 'Total', count: list.length, color: 'from-slate-500 to-slate-600' },
              { label: 'Pending', count: list.filter(r => r.status === 'pending').length, color: 'from-amber-500 to-orange-500' },
              { label: 'Resolved', count: list.filter(r => r.status === 'completed' || r.status === 'resolved').length, color: 'from-emerald-500 to-teal-500' },
            ].map(({ label, count, color }) => (
              <div key={label} className="bg-white dark:bg-slate-900/60 backdrop-blur-xl rounded-xl p-3 border border-slate-100 dark:border-white/[0.05] shadow-premium text-center">
                <p className="text-2xl font-black text-slate-800 dark:text-white">{count}</p>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">{label}</p>
              </div>
            ))}
          </div>
        )}

        {/* List */}
        {list.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center bg-white dark:bg-slate-900/40 rounded-2xl border border-slate-100 dark:border-white/5 shadow-premium animate-fade-in-up">
            <div className="w-20 h-20 bg-slate-50 dark:bg-slate-900 rounded-2xl flex items-center justify-center text-slate-300 dark:text-slate-600 mb-4">
              <Inbox size={36} />
            </div>
            <h2 className="text-base font-bold text-slate-800 dark:text-white mb-1">No Requests Yet</h2>
            <p className="text-slate-400 dark:text-slate-500 max-w-xs mx-auto text-sm">You haven't submitted any maintenance requests.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {list.map((req, index) => {
              const statusConfig = getStatusConfig(req.status);
              const priorityConfig = getPriorityConfig(req.priority);
              const StatusIcon = statusConfig.icon;
              const PriorityIcon = priorityConfig.icon;

              return (
                <div
                  key={req.id}
                  className={`group bg-white dark:bg-slate-950/40 rounded-2xl shadow-premium border border-slate-100 dark:border-white/5 p-4 hover:shadow-premium-lg transition-all duration-300 animate-fade-in-up stagger-${Math.min(index + 1, 6)}`}
                >
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                          REQ-{req.id.toString().padStart(4, '0')}
                        </span>
                        <div className={`w-1.5 h-1.5 rounded-full ${priorityConfig.dot}`} />
                      </div>
                      <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 leading-snug mb-1">
                        {req.title || req.issue_description}
                      </h3>
                      <p className="text-[11px] text-blue-500 dark:text-blue-400 font-semibold">
                        RM {req.room_number} · {req.building_name || 'Property'}
                      </p>
                    </div>
                    <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border ${statusConfig.bg} ${statusConfig.border} flex-shrink-0 ml-3`}>
                      <StatusIcon size={12} className={statusConfig.text} />
                      <span className={`text-[10px] font-bold ${statusConfig.text}`}>{statusConfig.label}</span>
                    </div>
                  </div>

                  {req.issue_description && req.title && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mb-3 line-clamp-2 leading-relaxed">{req.issue_description}</p>
                  )}

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-lg border ${priorityConfig.bg} ${priorityConfig.border}`}>
                        <PriorityIcon size={11} className={priorityConfig.text} />
                        <span className={`text-[10px] font-bold capitalize ${priorityConfig.text}`}>{req.priority}</span>
                      </div>
                    </div>
                    <span className="flex items-center gap-1.5 text-[11px] text-slate-400 dark:text-slate-500 font-medium">
                      <Clock size={11} />
                      {formatDateDDMMYY(req.created_at, language)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Create Modal */}
      <Modal isOpen={showAdd} onClose={() => setShowAdd(false)} title={t('NewRequest') || 'New Maintenance Request'}>
        <form onSubmit={handleCreate} className="space-y-5 px-1">
          <div className="space-y-2">
            <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500 ml-1">{t('Room')}</label>
            <select
              required
              value={form.room_id}
              onChange={e => setForm({ ...form, room_id: e.target.value })}
              className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-sm font-medium text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none appearance-none transition-all"
            >
              <option value="">{t('Select Room')}...</option>
              {rooms.map(r => (
                <option key={r.id} value={r.id}>{r.building_name} · RM {r.room_number}</option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500 ml-1">{t('Priority')}</label>
            <div className="grid grid-cols-4 gap-2">
              {['low', 'medium', 'high', 'critical'].map(p => {
                const config = getPriorityConfig(p);
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setForm({ ...form, priority: p })}
                    className={`py-2.5 text-[10px] font-bold capitalize rounded-xl border transition-all duration-200 ${
                      form.priority === p
                        ? `${config.bg} ${config.border} ${config.text} shadow-premium`
                        : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-500 hover:border-slate-300 dark:hover:border-slate-600'
                    }`}
                  >
                    {p}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500 ml-1">{t('Title') || 'Issue Title'}</label>
            <input
              type="text"
              placeholder="e.g. Broken AC, Leaking Pipe"
              value={form.title}
              onChange={e => setForm({ ...form, title: e.target.value })}
              className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-sm font-medium text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all placeholder:text-slate-300 dark:placeholder:text-slate-600"
            />
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500 ml-1">{t('Description')}</label>
            <textarea
              rows={4}
              required
              placeholder="Describe the issue in detail..."
              value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })}
              className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-sm font-medium text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none resize-none transition-all placeholder:text-slate-300 dark:placeholder:text-slate-600"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={() => setShowAdd(false)}
              className="flex-1 py-3 text-sm font-semibold text-slate-500 bg-slate-100 dark:bg-slate-800 rounded-xl hover:bg-slate-200 dark:hover:bg-slate-700 transition-all"
            >
              {t('Cancel')}
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-[2] py-3 bg-gradient-to-r from-blue-600 to-blue-500 text-white text-sm font-bold rounded-xl shadow-lg shadow-blue-500/25 active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2 hover:shadow-xl hover:shadow-blue-500/30 transition-all"
            >
              {saving ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Plus size={15} />}
              {saving ? 'Submitting...' : (t('Create') || 'Submit Request')}
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
}
