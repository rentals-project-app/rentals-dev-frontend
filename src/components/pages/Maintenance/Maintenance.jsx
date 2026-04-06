import { useState, useEffect } from 'react';
import { Wrench, Search, AlertTriangle, AlertCircle, Info, MoreVertical, CheckCircle2, PlayCircle, Clock, Users, Plus, X, Home, User, PenTool, Activity, FileText } from 'lucide-react';
import { useLanguage } from '../../../i18n/LanguageContext';
import { formatDateDDMMYY } from '../../../utils/dateUtils';
import { useNotification } from '../../../context/NotificationContext';
import { useUser } from '../../../context/UserContext';
import Modal from '../../ui/Modal/Modal';
import config from '../../../config/config';

const emptyForm = { title: '', description: '', priority: 'low', room_id: '', tenant_id: '' };

export default function Maintenance() {
  const { t, language } = useLanguage();
  const { notify } = useNotification();
  const { hasPermission } = useUser();
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  
  // Modal & Form State
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [rooms, setRooms] = useState([]);
  const [users, setUsers] = useState([]);
  const [saving, setSaving] = useState(false);

  const fetchData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const headers = { 'Authorization': `Bearer ${token}` };
      
      const [mainRes, roomRes, userRes] = await Promise.all([
        fetch(`${config.API_BASE_URL}/maintenance`, { headers }),
        fetch(`${config.API_BASE_URL}/rooms`, { headers }),
        fetch(`${config.API_BASE_URL}/users`, { headers })
      ]);
      
      if (mainRes.ok) {
        const data = await mainRes.json();
        setList(data.list || []);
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
    fetchData();
  }, []);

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
    if (status === 'completed' || status === 'resolved') return t('Resolved') || 'Resolved';
    if (status === 'in_progress') return t('InProgress') || 'In Progress';
    return t('Pending') || 'Pending';
  };

  const filtered = list.filter(m => 
    (m.issue_description || '').toLowerCase().includes(search.toLowerCase()) ||
    (m.room_number || '').toString().includes(search)
  );

  const isAdmin = hasPermission('Maintenance.Update') || hasPermission('Maintenance.Create');

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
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
              <Plus size={18} /> {t('AddRequest') || 'Add Request'}
            </button>
          )}
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-[2.5rem] shadow-sm overflow-hidden transition-colors p-8">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="text-[10px] font-black uppercase text-slate-400 tracking-widest border-b border-slate-50 dark:border-slate-700/50">
                <th className="pb-4 px-4">{t('CaseID')}</th>
                <th className="pb-4 pr-4">{t('Description')}</th>
                <th className="pb-4 pr-4">{t('Timestamp')}</th>
                <th className="pb-4 pr-4">{t('Priority')}</th>
                <th className="pb-4 pr-4 text-center">{t('Status')}</th>
                <th className="pb-4 text-right pr-4">{t('Actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 dark:divide-slate-700/30">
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
      </div>

      {/* CREATE MODAL */}
      {/* CREATE MODAL */}
      <Modal isOpen={showAdd} onClose={() => setShowAdd(false)} title={t('Add Request') || 'New Maintenance Request'} size="max-w-4xl">
        <form onSubmit={handleCreate} className="space-y-8 px-1">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Request Identity */}
            <div className="space-y-6">
              <label className="text-[11px] font-black uppercase text-slate-400 tracking-widest ml-1 flex items-center gap-2">
                <Home size={12} className="text-blue-500" /> Originating Unit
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
                <Activity size={12} className="text-blue-500" /> Urgency Level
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
              <PenTool size={12} className="text-blue-500" /> Issue Specifications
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
                    placeholder={t('IssueTitle') || 'Summary of the problem...'}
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
                  placeholder={t('IssueDescription') || 'Detailed description of the issue...'}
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
              {saving ? 'Transmitting Request...' : (t('Create') || 'Deploy Request')}
            </button>
          </div>
        </form>
      </Modal>

    </div>
  );
}
