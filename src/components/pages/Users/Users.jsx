import { useEffect, useState } from 'react';
import { UserPlus, Pencil, Trash2, Eye, EyeOff, Search, IdCard, User, Mail, Lock, Phone, ShieldCheck, Activity, Calendar, MapPin, HeartPulse, UserCircle } from 'lucide-react';
import Modal from '../../ui/Modal/Modal';
import { useLanguage } from '../../../i18n/LanguageContext';
import { formatDateDDMMYY } from '../../../utils/dateUtils';
import { useNotification } from '../../../context/NotificationContext';
import { useUser } from '../../../context/UserContext';
import config from '../../../config/config';

const API = `${config.API_BASE_URL}/users`;
const ROLE_API = `${config.API_BASE_URL}/roles`;
const PROFILE_API = `${config.API_BASE_URL}/user-profiles/user`;
const AVATAR_COLORS = ['bg-blue-500', 'bg-violet-500', 'bg-emerald-500', 'bg-amber-500', 'bg-rose-500', 'bg-cyan-500'];

const Avatar = ({ name = '?', url, size = 'w-9 h-9', text = 'text-sm' }) => {
  if (url) return <img src={url} alt={name} className={`${size} rounded-full object-cover flex-shrink-0 border border-slate-200`} />;
  return (
    <div className={`${size} rounded-full ${AVATAR_COLORS[name.charCodeAt(0) % AVATAR_COLORS.length] || 'bg-slate-500'} flex items-center justify-center text-white ${text} font-semibold flex-shrink-0`}>
      {name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
    </div>
  );
};

const StatusBadge = ({ status }) => {
  const map = {
    active: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400',
    banned: 'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-400',
  };
  return <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${map[status] || 'bg-slate-100 text-slate-500 dark:bg-slate-700 dark:text-slate-400'}`}>{status}</span>;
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

export default function Users() {
  const { t, language } = useLanguage();
  const { hasPermission } = useUser();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(null); // 'add' | 'edit' | 'view' | 'profile' | 'delete'
  const [rolesList, setRolesList] = useState([]);
  const [form, setForm] = useState(BLANK_USER);
  const [activeUser, setActiveUser] = useState(null);
  const [showPw, setShowPw] = useState(false);
  const [saving, setSaving] = useState(false);
  const { notify } = useNotification();

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await fetch(API, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      const data = await res.json();
      setUsers(data.list || []);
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
  useEffect(() => { fetchUsers(); fetchRoles(); }, []);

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

  return (
    <div className="space-y-5">


      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 p-5">
        <div className="flex justify-between items-center gap-3">
          <div><h2 className="text-lg font-semibold text-slate-800 dark:text-white">{t('UsersTitle')}</h2><p className="text-sm text-slate-500 mt-0.5">{t('UsersSubtitle')}</p></div>
            {hasPermission('Users.Create') && (
              <button onClick={() => openAppModal('add')} className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-xl shadow-sm"><UserPlus size={16} />{t('AddUser')}</button>
            )}
        </div>
        <div className="mt-4 relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder={t('UserSearchPlaceholder')} className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-sm text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/40" />
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
        {loading || error || !filtered.length ? (
          <div className="p-10 text-center text-slate-400 text-sm">{loading ? t('LoadingUsers') : error || t('NoUsersFound')}</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-slate-100 dark:border-slate-700 text-slate-500 dark:text-slate-400 bg-slate-50/60 dark:bg-slate-800 text-left">
                <tr>{['UserCol','Phone','IdCard','Gender','Status'].map(k => <th key={k} className="py-3 px-3 font-medium">{t(k)}</th>)}<th className="py-3 px-3 font-medium text-right">{t('ActionsCol')}</th></tr>
              </thead>
              <tbody>
                {filtered.map(u => (
                  <tr key={u.id} className="border-b border-slate-50 dark:border-slate-700/50 hover:bg-slate-50 dark:hover:bg-slate-700/40">
                    <td className="py-3 px-3"><div className="flex items-center gap-3">
                      <Avatar name={u.name} url={u.avatar_url ? `${config.IMAGE_BASE_URL}/${u.avatar_url}` : null} />
                      <div>
                        <p className="font-semibold text-slate-800 dark:text-slate-100">{u.name}</p>
                        <div className="flex flex-wrap gap-1 mt-0.5">
                          <p className="text-xs text-slate-400 mr-1">{u.email}</p>
                          {(u.roles ? u.roles.split(',') : []).map(rId => {
                            const r = rolesList.find(rl => rl.id == rId);
                            return r ? <span key={rId} className="text-[10px] bg-blue-50 text-blue-500 dark:bg-blue-900/30 dark:text-blue-400 px-1 rounded uppercase font-bold">{r.name}</span> : null;
                          })}
                        </div>
                      </div>
                    </div></td>
                    <td className="py-3 px-3 text-slate-500 dark:text-slate-400">{u.phone || '–'}</td>
                    <td className="py-3 px-3 text-slate-500 dark:text-slate-400">{u.id_card || '–'}</td>
                    <td className="py-3 px-3 text-slate-500 dark:text-slate-400 capitalize">{u.gender ? t(`Gender${u.gender.charAt(0).toUpperCase() + u.gender.slice(1)}`) : '–'}</td>
                    <td className="py-3 px-3"><StatusBadge status={u.status} /></td>
                    <td className="py-3 px-3 text-right text-slate-400">
                      <div className="inline-flex gap-1">
                        <button onClick={() => openAppModal('view', u)} title={t('ViewProfile')} className="p-1.5 rounded-lg text-emerald-500 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/30 transition"><Eye size={15} /></button>

                        {hasPermission('Users.Update') && (
                          <button onClick={() => openAppModal('edit', u)} title={t('EditUser')} className="p-1.5 rounded-lg text-blue-500 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 transition"><Pencil size={15} /></button>
                        )}
                        {hasPermission('Users.Remove') && (
                          <button onClick={() => openAppModal('delete', u)} title={t('Delete')} className="p-1.5 rounded-lg text-rose-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/30 transition"><Trash2 size={15} /></button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal isOpen={modal === 'view'} onClose={close} title={t('ViewProfile')} size="max-w-4xl">
        {activeUser && (
          <div className="space-y-8 px-1">
            <div className="flex flex-col md:flex-row md:items-center gap-6 p-6 bg-slate-50 dark:bg-slate-900/50 rounded-[2rem] border border-slate-100 dark:border-slate-700">
              <Avatar name={activeUser.name} url={activeUser.avatar_url ? `${config.IMAGE_BASE_URL}/${activeUser.avatar_url}` : null} size="w-20 h-20" text="text-2xl" />
              <div className="flex-1">
                <div className="flex items-center gap-3">
                  <h3 className="text-2xl font-black text-slate-800 dark:text-white">{activeUser.name}</h3>
                  <StatusBadge status={activeUser.status} />
                </div>
                <p className="text-sm font-bold text-slate-500 mt-1 flex items-center gap-2"><Mail size={14} className="text-blue-500" /> {activeUser.email}</p>
                <div className="flex flex-wrap gap-2 mt-3">
                  {(activeUser.roles ? activeUser.roles.split(',') : []).map(rId => {
                    const r = rolesList.find(rl => rl.id == rId);
                    return r ? <span key={rId} className="text-[10px] bg-blue-100 text-blue-600 dark:bg-blue-900/40 dark:text-blue-400 px-2 py-1 rounded-lg uppercase font-black tracking-wider">{r.name}</span> : null;
                  })}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Core Info */}
              <div className="space-y-6">
                <h4 className="text-[11px] font-black uppercase text-slate-400 tracking-widest flex items-center gap-2">
                  <User size={12} className="text-blue-500" /> Personal Details
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[ 
                    ['Phone', activeUser.phone, Phone], 
                    ['IdCard', activeUser.id_card, IdCard], 
                    ['Gender', activeUser.gender ? t(`Gender${activeUser.gender.charAt(0).toUpperCase() + activeUser.gender.slice(1)}`) : '', UserCircle], 
                    ['DateOfBirth', activeUser.date_of_birth ? formatDateDDMMYY(activeUser.date_of_birth, language) : '', Calendar] 
                  ].map(([l, v, Icon]) => (
                    <div key={l} className="p-4 bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700">
                      <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1.5 flex items-center gap-1.5"><Icon size={10} /> {t(l)}</p>
                      <p className="text-sm font-black text-slate-800 dark:text-slate-200">{v || '–'}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Extended Info */}
              <div className="space-y-6">
                 <h4 className="text-[11px] font-black uppercase text-slate-400 tracking-widest flex items-center gap-2">
                  <HeartPulse size={12} className="text-rose-500" /> Additional Context
                </h4>
                <div className="space-y-4">
                  <div className="p-4 bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700">
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1.5 flex items-center gap-1.5"><MapPin size={10} /> {t('Address')}</p>
                    <p className="text-sm font-bold text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">{activeUser.address || '–'}</p>
                  </div>
                  <div className="p-4 bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700">
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1.5 flex items-center gap-1.5"><Phone size={10} /> {t('EmergencyContact')}</p>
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
                <User size={12} className="text-blue-500" /> Account Security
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
                <ShieldCheck size={12} className="text-blue-500" /> Access & Roles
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
