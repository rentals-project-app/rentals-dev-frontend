import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Wrench, Search, AlertTriangle, AlertCircle, Info, MoreVertical, CheckCircle2, PlayCircle, Clock, Users, Plus, X, Home, User, PenTool, Activity, FileText } from 'lucide-react';
import { useLanguage } from '../../../i18n/LanguageContext';
import { formatDateDDMMYY } from '../../../utils/dateUtils';
import { useNotification } from '../../../context/NotificationContext';
import { useUser } from '../../../context/UserContext';
import Modal from '../../ui/Modal/Modal';
import Pagination from '../../ui/Pagination/Pagination';
import config from '../../../config/config';

const emptyForm = { title: '', description: '', priority: 'low', room_id: '', tenant_id: '' };

export default function Maintenance() {
  const { t, language } = useLanguage();
  const { notify } = useNotification();
  const { hasPermission } = useUser();
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Modal & Form State
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [rooms, setRooms] = useState([]);
  const [users, setUsers] = useState([]);
  const [saving, setSaving] = useState(false);

  const [page, setPage] = useState(1);
  const [searchParams] = useSearchParams();
  const search = searchParams.get('search') || '';

  const [pagination, setPagination] = useState({
    total: 0,
    totalPages: 1,
    limit: 5
  });

  const fetchData = async (p = page) => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const headers = { 'Authorization': `Bearer ${token}` };
      
      const [mainRes, roomRes, userRes] = await Promise.all([
        fetch(`${config.API_BASE_URL}/maintenance?page=${p}&limit=${pagination.limit}&search=${search}`, { headers }),
        fetch(`${config.API_BASE_URL}/rooms`, { headers }),
        fetch(`${config.API_BASE_URL}/users`, { headers })
      ]);
      
      if (mainRes.ok) {
        const data = await mainRes.json();
        setList(data.list || []);
        setPagination({
          total: data.total,
          totalPages: data.totalPages,
          limit: data.limit
        });
      }
      if (roomRes.ok) {
        const data = await roomRes.json();
        setRooms(data.list || []);
      }
      if (userRes.ok) {
        const data = await userRes.json();
        setUsers(data.list || []);
      }
    } catch (err) { 
      console.error(err); 
      notify(t('ErrorLoadingData') || 'Failed to sync maintenance logs', 'error');
    }
    finally { setLoading(false); }
  };

  useEffect(() => {
    if (page !== 1) setPage(1);
    else fetchData(1);
  }, [search]);

  useEffect(() => {
    fetchData(page);
  }, [page]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.room_id) return notify(t('PleaseSelectARoom'), 'error');
    if (!form.description) return notify(t('DescriptionRequired'), 'error');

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
          tenant_id: form.tenant_id
        })
      });
      
      if (res.ok) {
        notify(t('MaintenanceCreated') || 'Request submitted successfully');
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

  const handleStatusChange = async (id, newStatus) => {
    try {
      const res = await fetch(`${config.API_BASE_URL}/maintenance/${id}/status`, {
        method: 'PATCH',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ status: newStatus })
      });
      if (res.ok) {
        // Map UI status back to DB status for local update
        let dbStatus = newStatus.toLowerCase().replace(' ', '_');
        if (dbStatus === 'resolved') dbStatus = 'completed';
        
        setList(list.map(m => m.id === id ? { ...m, status: dbStatus } : m));
        notify(t('MaintenanceStatusUpdated'));
      } else {
          const err = await res.json();
          notify(err.message || 'Update failed', 'error');
      }
    } catch (err) {
        console.error(err);
        notify(t('ConnectionError'), 'error');
    }
  };

  const getPriorityIcon = (priority) => {
    switch(priority?.toLowerCase()) {
      case 'critical': return <AlertTriangle size={14} className="text-rose-500" />;
      case 'high':     return <AlertCircle size={14} className="text-orange-500" />;
      case 'medium':   return <Info size={14} className="text-amber-500" />;
      default:         return <Info size={14} className="text-blue-500" />;
    }
  };

  const getStatusBadge = (status) => {
    switch(status?.toLowerCase()) {
      case 'completed': 
      case 'resolved':    return 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20';
      case 'in_progress':
      case 'in progress': return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
      default:            return 'bg-slate-500/10 text-slate-400 border-slate-500/20';
    }
  };

  const formatStatus = (status) => {
    if (status === 'completed' || status === 'resolved') return t('Resolved');
    if (status === 'in_progress') return t('InProgress');
    return t('Pending');
  };

  const filtered = list.filter(m => 
    (m.issue_description || '').toLowerCase().includes(search.toLowerCase()) ||
    (m.room_number || '').toString().includes(search)
  );

  const isAdmin = hasPermission('Maintenance.Update') || hasPermission('Maintenance.Create');

  return (
    <div className="space-y-6 w-full pb-10">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* Total Requests */}
        <div className="group relative bg-gradient-to-br from-sky-400 via-blue-500 to-indigo-600 rounded-2xl p-5 overflow-hidden transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl cursor-default h-full flex items-center gap-4"
             style={{ boxShadow: '0 8px 32px -4px rgba(59,130,246,0.35)' }}>
          <div className="absolute -top-4 -right-4 w-24 h-24 rounded-full bg-white/10 transition-transform duration-500 group-hover:scale-125" />
          <div className="relative z-10 w-12 h-12 rounded-xl bg-white/20 backdrop-blur-sm border border-white/30 flex items-center justify-center text-white shadow-lg flex-shrink-0 animate-[bounce_3s_infinite]">
            <Wrench size={24} strokeWidth={2} />
          </div>
          <div className="relative z-10">
            <p className="text-[10px] font-black text-white/70 uppercase tracking-widest mb-0.5">{t('TotalRequests') || 'Total Cases'}</p>
            <p className="text-2xl font-black text-white tracking-tight drop-shadow-sm">{pagination.total}</p>
          </div>
        </div>

        {/* Pending */}
        <div className="group relative bg-gradient-to-br from-amber-400 via-orange-500 to-amber-600 rounded-2xl p-5 overflow-hidden transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl cursor-default h-full flex items-center gap-4"
             style={{ boxShadow: '0 8px 32px -4px rgba(245,158,11,0.35)' }}>
          <div className="absolute -top-4 -right-4 w-24 h-24 rounded-full bg-white/10 transition-transform duration-500 group-hover:scale-125" />
          <div className="relative z-10 w-12 h-12 rounded-xl bg-white/20 backdrop-blur-sm border border-white/30 flex items-center justify-center text-white shadow-lg flex-shrink-0 animate-[bounce_3s_infinite]">
            <Clock size={24} strokeWidth={2} />
          </div>
          <div className="relative z-10">
            <p className="text-[10px] font-black text-white/70 uppercase tracking-widest mb-0.5">{t('Pending')}</p>
            <p className="text-2xl font-black text-white tracking-tight drop-shadow-sm">{list.filter(m => m.status === 'pending').length}</p>
          </div>
        </div>

        {/* In Progress */}
        <div className="group relative bg-gradient-to-br from-blue-400 via-blue-500 to-indigo-600 rounded-2xl p-5 overflow-hidden transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl cursor-default h-full flex items-center gap-4"
             style={{ boxShadow: '0 8px 32px -4px rgba(59,130,246,0.35)' }}>
          <div className="absolute -top-4 -right-4 w-24 h-24 rounded-full bg-white/10 transition-transform duration-500 group-hover:scale-125" />
          <div className="relative z-10 w-12 h-12 rounded-xl bg-white/20 backdrop-blur-sm border border-white/30 flex items-center justify-center text-white shadow-lg flex-shrink-0 animate-[bounce_3s_infinite]">
            <PlayCircle size={24} strokeWidth={2} />
          </div>
          <div className="relative z-10">
            <p className="text-[10px] font-black text-white/70 uppercase tracking-widest mb-0.5">{t('InProgress')}</p>
            <p className="text-2xl font-black text-white tracking-tight drop-shadow-sm">{list.filter(m => m.status === 'in_progress').length}</p>
          </div>
        </div>

        {/* Resolved */}
        <div className="group relative bg-gradient-to-br from-emerald-400 via-emerald-500 to-teal-600 rounded-2xl p-5 overflow-hidden transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl cursor-default h-full flex items-center gap-4"
             style={{ boxShadow: '0 8px 32px -4px rgba(16,185,129,0.35)' }}>
          <div className="absolute -top-4 -right-4 w-24 h-24 rounded-full bg-white/10 transition-transform duration-500 group-hover:scale-125" />
          <div className="relative z-10 w-12 h-12 rounded-xl bg-white/20 backdrop-blur-sm border border-white/30 flex items-center justify-center text-white shadow-lg flex-shrink-0 animate-[bounce_3s_infinite]">
            <CheckCircle2 size={24} strokeWidth={2} />
          </div>
          <div className="relative z-10">
            <p className="text-[10px] font-black text-white/70 uppercase tracking-widest mb-0.5">{t('Resolved')}</p>
            <p className="text-2xl font-black text-white tracking-tight drop-shadow-sm">{list.filter(m => m.status === 'completed' || m.status === 'resolved').length}</p>
          </div>
        </div>
      </div>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 mb-8">
        <div>
          <h1 className="text-3xl font-black text-slate-800 dark:text-white flex items-center gap-3 tracking-tight uppercase">
            <Wrench size={32} className="text-blue-600" /> {t('Maintenance')}
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-[10px] font-black uppercase tracking-widest mt-1">{t('MaintenanceSubtitle')}</p>
        </div>
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input 
              type="text" 
              placeholder={t('SearchPlaceholder')} 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm font-bold text-slate-800 dark:text-slate-200 transition-all placeholder-slate-400" 
            />
          </div>
          {hasPermission('Maintenance.Create') && (
            <button 
              onClick={() => setShowAdd(true)}
              className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-black rounded-2xl shadow-xl shadow-blue-600/20 transition-all active:scale-95"
            >
              <Plus size={18} /> {t('AddRequest')}
            </button>
          )}
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-[2.5rem] shadow-sm overflow-hidden transition-colors p-8">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="bg-blue-600 dark:bg-blue-700 text-white text-left uppercase tracking-[0.2em] text-[10px] font-black shadow-lg">
                <th className="py-5 px-6 rounded-tl-3xl">{t('CaseID')}</th>
                <th className="py-5 pr-4 text-blue-50">{t('Description')}</th>
                <th className="py-5 pr-4 text-blue-50">{t('Timestamp')}</th>
                <th className="py-5 pr-4 text-blue-50">{t('Priority')}</th>
                <th className="py-5 pr-4 text-center text-blue-50">{t('Status')}</th>
                <th className="py-5 px-6 text-right rounded-tr-3xl text-blue-50">{t('Actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y-2 divide-slate-100 dark:divide-slate-800/50">
              {loading ? (
                <tr><td colSpan="6" className="py-20 text-center text-slate-400 font-black italic tracking-tighter">{t('Loading')}</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan="6" className="py-20 text-center text-slate-400 font-black italic tracking-tighter">{t('NoData')}</td></tr>
              ) : filtered.map(req => (
                <tr key={req.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-700/20 transition-all group">
                  <td className="py-6 px-4">
                    <p className="font-black text-slate-800 dark:text-slate-200 text-base leading-none mb-1">REQ-{req.id.toString().padStart(4, '0')}</p>
                    <p className="text-[10px] font-black text-blue-600 uppercase tracking-tighter">ROOM {req.room_number} • {req.building_name}</p>
                  </td>
                  <td className="py-6 pr-4">
                    <p className="font-bold text-slate-700 dark:text-slate-300 line-clamp-1">{req.issue_description}</p>
                    <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase flex items-center gap-1 mt-1">
                      <Users size={10} /> {req.tenant_name}
                    </p>
                  </td>
                  <td className="py-6 pr-4">
                    <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 font-black text-xs uppercase italic">
                       <Clock size={12} /> {formatDateDDMMYY(req.created_at, language)}
                    </div>
                  </td>
                  <td className="py-6 pr-4">
                    <div className="inline-flex items-center gap-1.5 font-black text-[10px] uppercase tracking-widest text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-900 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800">
                      {getPriorityIcon(req.priority)} {req.priority?.toUpperCase()}
                    </div>
                  </td>
                  <td className="py-6 pr-4 text-center">
                    <span className={`inline-flex items-center px-3 py-1.5 rounded-xl border text-[10px] font-black uppercase tracking-widest ${getStatusBadge(req.status)}`}>
                      {formatStatus(req.status)}
                    </span>
                  </td>
                  <td className="py-6 pr-4 text-right">
                    <div className="flex justify-end gap-2">
                      {hasPermission('Maintenance.Update') && (req.status === 'pending') && (
                        <button 
                          onClick={() => handleStatusChange(req.id, 'In Progress')} 
                          className="px-4 py-2 bg-blue-500 dark:bg-blue-600 text-white text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-blue-600 dark:hover:bg-blue-700 shadow-lg shadow-blue-500/20 dark:shadow-blue-900/40 transition-all flex items-center gap-2"
                        >
                          <PlayCircle size={14} /> {t('Start')}
                        </button>
                      )}
                      {hasPermission('Maintenance.Update') && (req.status === 'in_progress') && (
                        <button 
                          onClick={() => handleStatusChange(req.id, 'Resolved')} 
                          className="px-4 py-2 bg-emerald-500 dark:bg-emerald-600 text-white text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-emerald-600 dark:hover:bg-emerald-700 shadow-lg shadow-emerald-500/20 dark:shadow-emerald-900/40 transition-all flex items-center gap-2"
                        >
                          <CheckCircle2 size={14} /> {t('Resolve')}
                        </button>
                      )}
                      {!isAdmin && req.status === 'pending' && (
                         <button className="p-2.5 bg-rose-50 dark:bg-rose-900/30 text-rose-500 rounded-xl hover:bg-rose-100 transition-all opacity-0 group-hover:opacity-100">
                           <MoreVertical size={18} />
                         </button>
                      )}
                      {isAdmin && (hasPermission('Maintenance.Update') || hasPermission('Maintenance.Remove')) && (
                        <button className="p-2.5 bg-slate-100 dark:bg-slate-900 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-xl transition-all">
                          <MoreVertical size={18} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <Pagination 
          currentPage={page}
          totalPages={pagination.totalPages}
          onPageChange={setPage}
        />
      </div>

      {/* CREATE MODAL */}
      {/* CREATE MODAL */}
      <Modal isOpen={showAdd} onClose={() => setShowAdd(false)} title={t('AddRequest')} size="max-w-4xl">
        <form onSubmit={handleCreate} className="space-y-8 px-1">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Request Identity */}
            <div className="space-y-6">
              <label className="text-[11px] font-black uppercase text-slate-400 tracking-widest ml-1 flex items-center gap-2">
                <Home size={12} className="text-blue-500" /> {t('OriginatingUnit')}
              </label>

              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{t('Room')}</label>
                  <div className="relative group">
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors pointer-events-none">
                      <Home size={18} />
                    </div>
                    <select 
                      required
                      className="w-full bg-slate-50/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-2xl pl-12 pr-4 py-3.5 text-sm text-slate-800 dark:text-white focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-bold appearance-none cursor-pointer"
                      value={form.room_id}
                      onChange={e => setForm({...form, room_id: e.target.value})}
                    >
                      <option value="">{t('Select Room')}...</option>
                      {rooms.map(r => (
                        <option key={r.id} value={r.id}>{r.building_name} • RM {r.room_number}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {isAdmin && (
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{t('Tenant')}</label>
                    <div className="relative group">
                      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors pointer-events-none">
                        <User size={18} />
                      </div>
                      <select 
                        className="w-full bg-slate-50/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-2xl pl-12 pr-4 py-3.5 text-sm text-slate-800 dark:text-white focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-bold appearance-none cursor-pointer"
                        value={form.tenant_id}
                        onChange={e => setForm({...form, tenant_id: e.target.value})}
                      >
                        <option value="">{t('Select User')}...</option>
                        {users.map(u => (
                          <option key={u.id} value={u.id}>{u.name} ({u.role})</option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Urgency & Classification */}
            <div className="space-y-6">
               <label className="text-[11px] font-black uppercase text-slate-400 tracking-widest ml-1 flex items-center gap-2">
                <Activity size={12} className="text-blue-500" /> {t('UrgencyLevel')}
              </label>

              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{t('Priority')}</label>
                  <div className="flex bg-slate-100 dark:bg-slate-900/50 p-1.5 rounded-2xl border border-slate-200 dark:border-slate-700">
                    {['low', 'medium', 'high', 'critical'].map(p => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setForm({...form, priority: p})}
                        className={`flex-1 py-3 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all ${
                          form.priority === p 
                            ? 'bg-white dark:bg-slate-800 shadow-md text-blue-600 scale-105 z-10' 
                            : 'text-slate-400 hover:text-slate-600'
                        }`}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <label className="text-[11px] font-black uppercase text-slate-400 tracking-widest ml-1 flex items-center gap-2">
              <PenTool size={12} className="text-blue-500" /> {t('IssueSpecifications')}
            </label>

            <div className="space-y-5">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{t('Title') || 'Issue Title'}</label>
                <div className="relative group">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors pointer-events-none">
                    <FileText size={18} />
                  </div>
                  <input 
                    type="text"
                    required
                    placeholder={t('IssueTitlePlaceholder')}
                    className="w-full bg-slate-50/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-2xl pl-12 pr-4 py-3.5 text-sm font-black text-slate-800 dark:text-white focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all"
                    value={form.title}
                    onChange={e => setForm({...form, title: e.target.value})}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{t('Description')}</label>
                <textarea 
                  rows={4}
                  required
                  placeholder={t('IssueDescriptionPlaceholder')}
                  className="w-full bg-slate-50/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-2xl px-5 py-4 text-sm font-bold text-slate-700 dark:text-slate-300 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all resize-none"
                  value={form.description}
                  onChange={e => setForm({...form, description: e.target.value})}
                />
              </div>
            </div>
          </div>

          <div className="flex gap-4 pt-4 border-t border-slate-100 dark:border-slate-700">
            <button 
              type="button"
              onClick={() => setShowAdd(false)}
              className="flex-1 py-4 text-xs font-black uppercase tracking-widest text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-900 rounded-2xl transition-all"
            >
              {t('Cancel')}
            </button>
            <button 
              type="submit"
              disabled={saving}
              className="flex-[2] py-4 bg-blue-600 hover:bg-blue-700 text-white text-xs font-black uppercase tracking-widest rounded-2xl shadow-xl shadow-blue-600/20 active:scale-95 transition-all disabled:opacity-50"
            >
              {saving ? t('TransmittingRequest') : t('Create')}
            </button>
          </div>
        </form>
      </Modal>

    </div>
  );
}
