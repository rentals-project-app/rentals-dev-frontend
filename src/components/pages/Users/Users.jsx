import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { UserPlus, Pencil, Trash2, Eye, EyeOff, Search, IdCard, User, Users as UsersIcon, Mail, Lock, Phone, ShieldCheck, Activity, Calendar, MapPin, HeartPulse, UserCircle } from 'lucide-react';
import Modal from '../../ui/Modal/Modal';
import Pagination from '../../ui/Pagination/Pagination';
import { useLanguage } from '../../../i18n/LanguageContext';
import { formatDateDDMMYY } from '../../../utils/dateUtils';
import { useNotification } from '../../../context/NotificationContext';
import { useUser } from '../../../context/UserContext';
import config from '../../../config/config';

const API = `${config.API_BASE_URL}/users`;
const ROLE_API = `${config.API_BASE_URL}/roles`;
const PROFILE_API = `${config.API_BASE_URL}/user-profiles/user`;
const AVATAR_COLORS = [
  'from-blue-500 to-indigo-600', 
  'from-violet-500 to-purple-600', 
  'from-emerald-500 to-teal-600', 
  'from-amber-500 to-orange-600', 
  'from-rose-500 to-pink-600', 
  'from-cyan-500 to-blue-600'
];

const Avatar = ({ name = '?', url, size = 'w-9 h-9', text = 'text-sm', isOnline = false }) => {
  return (
    <div className={`relative flex-shrink-0 ${size} aspect-square rounded-full overflow-hidden`}>
      {url ? (
        <img src={url} alt={name} className="w-full h-full rounded-full object-cover border border-slate-200 dark:border-slate-700 shadow-sm" />
      ) : (
        <div className={`w-full h-full rounded-full bg-gradient-to-br ${AVATAR_COLORS[name.charCodeAt(0) % AVATAR_COLORS.length] || 'from-slate-500 to-slate-600'} flex items-center justify-center text-white ${text} font-black shadow-inner`}>
          {name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
        </div>
      )}
      {isOnline && (
        <span className="absolute bottom-0 right-0 block h-2.5 w-2.5 rounded-full bg-emerald-500 border-2 border-white dark:border-slate-800 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.8)]" />
      )}
    </div>
  );
};

const StatusBadge = ({ status }) => {
  const map = {
    active: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400 border-emerald-100 dark:border-emerald-800/50',
    banned: 'bg-rose-50 text-rose-600 dark:bg-rose-900/30 dark:text-rose-400 border-rose-100 dark:border-rose-800/50',
    inactive: 'bg-slate-100 text-slate-500 dark:bg-slate-700/50 dark:text-slate-400 border-slate-200 dark:border-slate-600',
  };
  return <span className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider border ${map[status] || map.inactive}`}>{status}</span>;
};

const inputCls = 'w-full pl-12 pr-4 py-3.5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/50 text-sm text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all font-bold placeholder:font-medium';
const Field = ({ label, icon: Icon, required, hint, children, ...props }) => (
  <div className="space-y-2">
    <label className="block text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest ml-1">
      {label} {required && '*'} {hint && <span className="text-slate-400/60 lowercase italic">({hint})</span>}
    </label>
    <div className="relative group">
      {Icon && (
        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors pointer-events-none">
          <Icon size={18} />
        </div>
      )}
      {children || <input required={required} className={inputCls} {...props} />}
    </div>
  </div>
);

const FormActions = ({ saving, text, cancel, color="blue" }) => {
  const { t } = useLanguage();
  return (
    <div className="flex justify-end gap-3 pt-6 border-t border-slate-100 dark:border-slate-700">
      <button type="button" onClick={cancel} className="px-6 py-3 text-sm font-bold rounded-2xl text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors">{t('Cancel')}</button>
      <button type="submit" disabled={saving} className={`px-10 py-3 text-sm rounded-2xl bg-${color}-600 hover:bg-${color}-700 disabled:opacity-60 text-white font-black shadow-xl shadow-${color}-600/20 active:scale-95 transition-all`}>{saving ? t('Saving') : text}</button>
    </div>
  );
};

const BLANK_USER = { name: '', email: '', password: '', phone: '', status: 'active', address: '', id_card: '', emergency_contact: '', gender: 'other', date_of_birth: '', preview_url: '', avatar: null, roles: [] };

export default function UsersPage() {
  const { t, language } = useLanguage();
  const { hasPermission } = useUser();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modal, setModal] = useState(null); // 'add' | 'edit' | 'view' | 'profile' | 'delete'
  const [rolesList, setRolesList] = useState([]);
  const [form, setForm] = useState(BLANK_USER);
  const [activeUser, setActiveUser] = useState(null);
  const [showPw, setShowPw] = useState(false);
  const [saving, setSaving] = useState(false);
  const { notify } = useNotification();

  const [page, setPage] = useState(1);
  const [searchParams] = useSearchParams();
  const search = searchParams.get('search') || '';

  const [pagination, setPagination] = useState({
    total: 0,
    totalPages: 1,
    limit: 5
  });

  const PremiumStatCard = ({ title, value, icon: Icon, gradient, glowColor, children }) => (
    <div className={`group relative ${gradient} rounded-2xl p-5 overflow-hidden transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl cursor-default h-full flex items-center gap-4`}
         style={{ boxShadow: `0 8px 32px -4px ${glowColor}` }}>
      <div className="absolute -top-4 -right-4 w-24 h-24 rounded-full bg-white/10 transition-transform duration-500 group-hover:scale-125" />
      <div className="relative z-10 w-12 h-12 rounded-xl bg-white/20 backdrop-blur-sm border border-white/30 flex items-center justify-center text-white shadow-lg flex-shrink-0 animate-[bounce_3s_infinite]">
        <Icon size={24} strokeWidth={2.5} />
      </div>
      <div className="relative z-10 flex flex-col">
        <p className="text-[10px] font-black text-white/70 uppercase tracking-widest mb-0.5">{title}</p>
        <div className="flex items-center gap-2">
          <p className="text-2xl font-black text-white tracking-tight drop-shadow-sm">{value}</p>
          {children}
        </div>
      </div>
    </div>
  );

  const fetchUsers = async (p = page) => {
    try {
      setLoading(true);
      const res = await fetch(`${API}?page=${p}&limit=${pagination.limit}&search=${search}`, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      const data = await res.json();
      setUsers(data.list || []);
      setPagination({
        total: data.total,
        totalPages: data.totalPages,
        limit: data.limit
      });
    }
    catch { setError('Failed to load users.'); }
    finally { setLoading(false); }
  };

  const fetchRoles = async () => {
    try {
      const res = await fetch(ROLE_API, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      setRolesList((await res.json()).list || []);
    }
    catch { console.error("Failed to fetch roles"); }
  };

  useEffect(() => {
    if (page !== 1) setPage(1);
    else fetchUsers(1);
  }, [search]);

  useEffect(() => { fetchUsers(page); fetchRoles(); }, [page]);

  const openAppModal = (type, user = null) => {
    setActiveUser(user); setModal(type); setShowPw(false);
    if (!user) setForm(BLANK_USER);
    else setForm({ 
      ...BLANK_USER, 
      ...user, 
      date_of_birth: user.date_of_birth?.split('T')[0] || '', 
      preview_url: '', 
      avatar: null,
      roles: user.roles ? user.roles.split(',').map(Number) : [],
    });
  };
  const close = () => {
    if (form.preview_url) URL.revokeObjectURL(form.preview_url); // Cleanup memory
    setModal(null);
  };


  const handleSave = async (e, isProfile = false) => {
    e.preventDefault(); setSaving(true);
    try {
      const isAdd = modal === 'add';
      const url = isProfile ? `${PROFILE_API}/${activeUser.id}` : (isAdd ? API : `${API}/${activeUser.id}`);
      
      let options = { method: isAdd ? 'POST' : 'PUT' };

      if (isProfile) {
        const formData = new FormData();
        Object.keys(form).forEach(k => {
          if (k !== 'preview_url' && form[k] !== null && form[k] !== undefined) {
             formData.append(k, form[k]);
          }
        });
        if (!form.date_of_birth) formData.delete('date_of_birth');
        options.headers = { 'Authorization': `Bearer ${localStorage.getItem('token')}` };
        options.body = formData;
      } else {
        const body = { ...form };
        if (!isAdd && !body.password) delete body.password;
        options.headers = { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        };
        options.body = JSON.stringify(body);
      }

      const res = await fetch(url, options);
      if (!res.ok) throw new Error((await res.json()).message || 'Error');

      notify(t(isProfile ? 'ProfileUpdated' : (isAdd ? 'UserCreated' : 'UserUpdated')), 'success');
      close(); fetchUsers();
    } catch (err) { notify(err.message, 'error'); } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    try {
      await fetch(`${API}/${activeUser.id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      notify(t('UserDeleted'), 'warning');
      close();
      fetchUsers();
    }
    catch { notify(t('FailedToDeleteUser'), 'error'); }
  };

  const filtered = users.filter(u => `${u.name} ${u.email} ${u.id_card}`.toLowerCase().includes(search.toLowerCase()));

  // Simulated Online Tracking logic
  const getOnlineStatus = (user) => {
    // In real app, this would come from a 'is_online' field or WebSocket
    // For demo, we check if last_login is within last 15 minutes
    if (!user.last_login) return { online: false, text: 'Never' };
    const diff = Date.now() - new Date(user.last_login).getTime();
    return { 
      online: diff < 15 * 60 * 1000, 
      text: diff < 60 * 1000 ? 'Just now' : `${Math.floor(diff/60000)}m ago` 
    };
  };

  return (
    <div className="space-y-6">
      {/* ── Stat Cards ────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <PremiumStatCard 
          title={t('TotalUsers')} 
          value={pagination.total} 
          icon={UsersIcon} 
          gradient="bg-gradient-to-br from-sky-400 via-blue-500 to-indigo-600" 
          glowColor="rgba(59,130,246,0.35)" 
        />

        <PremiumStatCard 
          title="Online Now" 
          value={users.filter(u => getOnlineStatus(u).online).length} 
          icon={Activity} 
          gradient="bg-gradient-to-br from-emerald-400 via-emerald-500 to-teal-600" 
          glowColor="rgba(16,185,129,0.35)"
        >
          <div className="flex -space-x-3">
            {users.filter(u => getOnlineStatus(u).online).slice(0, 3).map((u, i) => (
              <div key={u.id} className="w-8 h-8 rounded-full border-2 border-white/50 overflow-hidden shadow-sm" style={{ zIndex: 10 - i }}>
                 {u.avatar_url ? (
                   <img src={`${config.IMAGE_BASE_URL}/${u.avatar_url}`} alt={u.name} className="w-full h-full object-cover" />
                 ) : (
                   <div className={`w-full h-full flex items-center justify-center text-[10px] font-black text-white ${AVATAR_COLORS[u.name.charCodeAt(0) % AVATAR_COLORS.length]}`}>
                      {u.name.charAt(0)}
                   </div>
                 )}
              </div>
            ))}
            {users.filter(u => getOnlineStatus(u).online).length > 3 && (
              <div className="w-8 h-8 rounded-full bg-white/20 backdrop-blur-sm border-2 border-white/50 flex items-center justify-center text-[8px] font-black text-white">
                +{users.filter(u => getOnlineStatus(u).online).length - 3}
              </div>
            )}
          </div>
        </PremiumStatCard>

        <PremiumStatCard 
          title={t('StatusActive')} 
          value={users.filter(u => u.status === 'active').length} 
          icon={ShieldCheck} 
          gradient="bg-gradient-to-br from-violet-500 via-purple-600 to-indigo-700" 
          glowColor="rgba(139,92,246,0.35)" 
        />

        <PremiumStatCard 
          title="Banned" 
          value={users.filter(u => u.status === 'banned').length} 
          icon={HeartPulse} 
          gradient="bg-gradient-to-br from-orange-400 via-rose-500 to-pink-600" 
          glowColor="rgba(244,63,94,0.35)" 
        />
      </div>


      {/* ── Main Actions ────────────────────────────────────────────────── */}
      <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-700 p-6">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex-1 w-full relative">
            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input 
              value={search} 
              onChange={e => setSearch(e.target.value)} 
              placeholder={t('UserSearchPlaceholder')} 
              className="w-full pl-12 pr-6 py-3.5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 text-sm text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all font-bold" 
            />
          </div>
          <div className="flex items-center gap-3 w-full md:w-auto">
            {hasPermission('Users.Create') && (
              <button 
                onClick={() => openAppModal('add')} 
                className="flex items-center justify-center gap-2 px-6 py-3.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-black rounded-2xl shadow-xl shadow-blue-600/20 active:scale-95 transition-all w-full md:w-auto"
              >
                <UserPlus size={20} />
                {t('AddUser')}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ── Users Table ────────────────────────────────────────────────── */}
      <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
        {loading || error || !filtered.length ? (
          <div className="p-20 text-center flex flex-col items-center justify-center">
            <div className="w-20 h-20 rounded-full bg-slate-50 dark:bg-slate-700/50 flex items-center justify-center text-slate-300 dark:text-slate-600 mb-4 animate-pulse">
              <UserCircle size={48} />
            </div>
            <p className="text-slate-400 text-sm font-bold uppercase tracking-widest">{loading ? t('LoadingUsers') : error || t('NoUsersFound')}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-900/50 text-left border-b border-slate-100 dark:border-slate-700">
                  <th className="py-3 px-6 text-[10px] font-black uppercase text-slate-400 tracking-widest min-w-[320px]">{t('UserCol')}</th>
                  <th className="py-3 px-4 text-[10px] font-black uppercase text-slate-400 tracking-widest">Activity</th>
                  <th className="py-3 px-4 text-[10px] font-black uppercase text-slate-400 tracking-widest">{t('Phone')}</th>
                  <th className="py-3 px-4 text-[10px] font-black uppercase text-slate-400 tracking-widest">{t('IdCard')}</th>
                  <th className="py-3 px-4 text-[10px] font-black uppercase text-slate-400 tracking-widest">{t('Status')}</th>
                  <th className="py-3 px-6 text-right text-[10px] font-black uppercase text-slate-400 tracking-widest">{t('ActionsCol')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50">
                {filtered.map(u => {
                  const status = getOnlineStatus(u);
                  return (
                    <tr key={u.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-700/30 transition-all group">
                      <td className="py-3 px-6">
                        <div className="flex items-center gap-4">
                          <Avatar 
                            name={u.name} 
                            url={u.avatar_url ? `${config.IMAGE_BASE_URL}/${u.avatar_url}` : null} 
                            isOnline={status.online}
                            size="w-10 h-10"
                            text="text-base"
                          />
                          <div className="flex flex-col -space-y-0.5">
                            <p className="font-black text-slate-800 dark:text-slate-100 text-base">{u.name}</p>
                            <p className="text-xs font-bold text-slate-400 truncate max-w-[200px]">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <span className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded ${status.online ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400' : 'bg-slate-100 text-slate-400 dark:bg-slate-700'}`}>
                            {status.online ? 'Online' : 'Offline'}
                          </span>
                          <span className="text-[10px] font-bold text-slate-400">{status.text}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-xs font-bold text-slate-500 dark:text-slate-400">{u.phone || '–'}</td>
                      <td className="py-3 px-4 text-xs font-bold text-slate-500 dark:text-slate-400">{u.id_card || '–'}</td>
                      <td className="py-3 px-4"><StatusBadge status={u.status} /></td>
                      <td className="py-3 px-6 text-right">
                        <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button onClick={() => openAppModal('view', u)} title={t('ViewProfile')} className="p-2 rounded-xl text-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-900/30 transition-all active:scale-90"><Eye size={16} /></button>
                          {hasPermission('Users.Update') && (
                            <button onClick={() => openAppModal('edit', u)} title={t('EditUser')} className="p-2 rounded-xl text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/30 transition-all active:scale-90"><Pencil size={16} /></button>
                          )}
                          {hasPermission('Users.Remove') && (
                            <button onClick={() => openAppModal('delete', u)} title={t('Delete')} className="p-2 rounded-xl text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/30 transition-all active:scale-90"><Trash2 size={16} /></button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        
        <Pagination 
          currentPage={page}
          totalPages={pagination.totalPages}
          onPageChange={setPage}
        />
      </div>

      <Modal isOpen={modal === 'view'} onClose={close} title={t('ViewProfile')} size="max-w-4xl">
        {activeUser && (
          <div className="space-y-5 px-1">
            <div className="flex flex-col md:flex-row md:items-center gap-5 p-5 bg-slate-50 dark:bg-slate-900/50 rounded-[2rem] border border-slate-100 dark:border-slate-700">
              <Avatar 
                name={activeUser.name} 
                url={activeUser.avatar_url ? `${config.IMAGE_BASE_URL}/${activeUser.avatar_url}` : null} 
                size="w-20 h-20" text="text-2xl"
                isOnline={getOnlineStatus(activeUser).online}
              />
              <div className="flex-1">
                <div className="flex items-center gap-3">
                  <h3 className="text-2xl font-black text-slate-800 dark:text-white tracking-tight">{activeUser.name}</h3>
                  <StatusBadge status={activeUser.status} />
                </div>
                <div className="flex flex-wrap items-center gap-4 mt-1.5">
                  <p className="text-xs font-bold text-slate-500 flex items-center gap-2"><Mail size={14} className="text-blue-500" /> {activeUser.email}</p>
                  <p className="text-xs font-bold text-emerald-500 flex items-center gap-2"><Activity size={14} /> Last Seen: {getOnlineStatus(activeUser).text}</p>
                </div>
                <div className="flex flex-wrap gap-2 mt-3">
                  {(activeUser.roles ? (typeof activeUser.roles === 'string' ? activeUser.roles.split(',') : activeUser.roles) : []).map(rId => {
                    const r = rolesList.find(rl => rl.id == rId);
                    return r ? <span key={rId} className="text-[9px] bg-blue-100 text-blue-600 dark:bg-blue-900/40 dark:text-blue-400 px-2.5 py-0.5 rounded-lg uppercase font-black tracking-widest border border-blue-200 dark:border-blue-800/50 shadow-sm">{r.name}</span> : null;
                  })}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Core Info */}
              <div className="space-y-4">
                <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-widest flex items-center gap-2 ml-1">
                  <User size={12} className="text-blue-500" /> {t('PersonalDetails')}
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[ 
                    ['Phone', activeUser.phone, Phone], 
                    ['IdCard', activeUser.id_card, IdCard], 
                    ['Gender', activeUser.gender ? t(`Gender${activeUser.gender.charAt(0).toUpperCase() + activeUser.gender.slice(1)}`) : '', UserCircle], 
                    ['DateOfBirth', activeUser.date_of_birth ? formatDateDDMMYY(activeUser.date_of_birth, language) : '', Calendar] 
                  ].map(([l, v, Icon]) => (
                    <div key={l} className="p-4 bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm">
                      <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1 flex items-center gap-1.5"><Icon size={11} className="text-slate-400" /> {t(l)}</p>
                      <p className="text-sm font-black text-slate-800 dark:text-slate-200">{v || '–'}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Extended Info */}
              <div className="space-y-4">
                 <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-widest flex items-center gap-2 ml-1">
                  <HeartPulse size={12} className="text-rose-500" /> {t('AdditionalContext')}
                </h4>
                <div className="space-y-3">
                  <div className="p-4 bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm">
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1 flex items-center gap-1.5"><MapPin size={11} className="text-slate-400" /> {t('Address')}</p>
                    <p className="text-xs font-bold text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">{activeUser.address || '–'}</p>
                  </div>
                  <div className="p-4 bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm">
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1 flex items-center gap-1.5"><Phone size={11} className="text-slate-400" /> {t('EmergencyContact')}</p>
                    <p className="text-sm font-bold text-slate-600 dark:text-slate-300">{activeUser.emergency_contact || '–'}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </Modal>

      <Modal isOpen={modal === 'add' || modal === 'edit'} onClose={close} title={modal === 'add' ? t('AddNewUser') : t('EditUser')} size="max-w-4xl">
        <form onSubmit={e => handleSave(e, false)} className="space-y-8 px-1">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
            {/* Identity Column */}
            <div className="space-y-6">
              <label className="text-[11px] font-black uppercase text-slate-400 tracking-widest ml-1 flex items-center gap-2">
                <User size={12} className="text-blue-500" /> {t('AccountSecurity')}
              </label>
              
              <div className="space-y-4">
                <Field label={t('FullName')} icon={User} required value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))} placeholder={t('EnterFullName')} />
                <Field label={t('Email')} icon={Mail} required type="email" value={form.email} onChange={e=>setForm(f=>({...f,email:e.target.value}))} placeholder={t('ExampleEmail')} />
                
                {modal === 'add' && (
                  <Field label={t('Password')} icon={Lock} required={modal==='add'} hint={modal==='add'?'':t('PasswordHint')}>
                    <div className="relative group">
                      <input required={modal==='add'} type={showPw?'text':'password'} value={form.password} onChange={e=>setForm(f=>({...f,password:e.target.value}))} className={`${inputCls} pr-12`} placeholder="••••••••" />
                      <button type="button" onClick={()=>setShowPw(!showPw)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-blue-500 transition-colors">{showPw?<EyeOff size={18}/>:<Eye size={18}/>}</button>
                    </div>
                  </Field>
                )}
                
                <Field label={t('Phone')} icon={Phone} value={form.phone} onChange={e=>setForm(f=>({...f,phone:e.target.value}))} placeholder="555-0100" />
              </div>
            </div>

            {/* Profile Column */}
            <div className="space-y-6">
              <label className="text-[11px] font-black uppercase text-slate-400 tracking-widest ml-1 flex items-center gap-2">
                <ShieldCheck size={12} className="text-blue-500" /> {t('AccessAndRoles')}
              </label>

              <div className="space-y-4">
                <Field label={t('Status')} icon={Activity}>
                  <select value={form.status} onChange={e=>setForm(f=>({...f,status:e.target.value}))} className={`${inputCls} appearance-none cursor-pointer`}><option value="active">{t('StatusActive')}</option><option value="inactive">{t('StatusInactive')}</option><option value="banned">{t('StatusBanned')}</option></select>
                </Field>
                
                <div className="space-y-3">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{t('AssignRoles')}</label>
                  <div className="flex flex-wrap gap-2">
                    {rolesList.map(role => (
                      <label key={role.id} className={`flex items-center gap-2 px-3 py-2 rounded-xl border-2 cursor-pointer transition-all ${form.roles.includes(role.id) ? 'bg-blue-50 border-blue-600 text-blue-600 dark:bg-blue-900/20 dark:border-blue-500 dark:text-blue-400' : 'bg-slate-50 border-slate-100 text-slate-500 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-400'}`}>
                        <input type="checkbox" className="hidden" checked={form.roles.includes(role.id)} onChange={e => {
                          const roles = e.target.checked ? [...form.roles, role.id] : form.roles.filter(id => id !== role.id);
                          setForm(f => ({ ...f, roles }));
                        }} />
                        <ShieldCheck size={14} className={form.roles.includes(role.id) ? 'text-blue-600' : 'text-slate-300'} />
                        <span className="text-xs font-black uppercase tracking-wider">{role.name}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-2">
                   <Field label={t('Gender')} icon={UserCircle}>
                    <select value={form.gender} onChange={e=>setForm(f=>({...f,gender:e.target.value}))} className={`${inputCls} appearance-none cursor-pointer`}><option value="male">Male</option><option value="female">Female</option><option value="other">Other</option></select>
                  </Field>
                  <Field label={t('DOB')} icon={Calendar} type="date" value={form.date_of_birth} onChange={e=>setForm(f=>({...f,date_of_birth:e.target.value}))} />
                </div>
              </div>
            </div>
          </div>
          <FormActions saving={saving} cancel={close} text={modal==='add'?t('CreateUser'):t('SaveChanges')} />
        </form>
      </Modal>

      <Modal isOpen={modal === 'delete'} onClose={close} title={t('DeleteUser')}>
        <div className="text-center p-2">
          <div className="w-20 h-20 rounded-full bg-rose-50 dark:bg-rose-900/30 flex items-center justify-center mx-auto mb-6 text-rose-600 dark:text-rose-400 border-4 border-white dark:border-slate-800 shadow-xl">
            <Trash2 size={40} />
          </div>
          <h3 className="text-xl font-black text-slate-800 dark:text-white mb-2">{t('DeleteUser')}</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-8 leading-relaxed max-w-[280px] mx-auto font-medium">
            {t('DeleteUserConfirm')}
          </p>
          <div className="flex gap-3">
            <button 
              onClick={close} 
              className="flex-1 py-4 bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold rounded-2xl transition-all"
            >
              Cancel
            </button>
            <button 
              onClick={handleDelete} 
              className="flex-[1.5] py-4 bg-rose-600 hover:bg-rose-700 text-white font-black rounded-2xl shadow-xl shadow-rose-600/20 active:scale-95 transition-all"
            >
              {t('Delete')}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
