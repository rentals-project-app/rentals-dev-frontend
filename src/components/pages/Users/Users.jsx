import { useEffect, useState } from 'react';
import { UserPlus, Pencil, Trash2, Eye, EyeOff, Search, IdCard } from 'lucide-react';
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

const inputCls = 'w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-sm text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/40 transition';
const Field = ({ label, required, hint, children, ...props }) => (
  <div>
    <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
      {label} {required && '*'} {hint && <span className="text-slate-400">{hint}</span>}
    </label>
    {children || <input required={required} className={inputCls} {...props} />}
  </div>
);

const FormActions = ({ saving, text, cancel, color="blue" }) => (
  <div className="flex justify-end gap-2 pt-4 border-t border-slate-100 dark:border-slate-700 mt-2">
    <button type="button" onClick={cancel} className="px-4 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition">Cancel</button>
    <button type="submit" disabled={saving} className={`px-4 py-2 text-sm rounded-xl bg-${color}-600 hover:bg-${color}-700 disabled:opacity-60 text-white font-medium shadow-sm transition`}>{saving ? 'Saving...' : text}</button>
  </div>
);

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
    catch { notify('Failed to delete user.', 'error'); }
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
                          <button onClick={() => openAppModal('profile', u)} title={t('EditProfile')} className="p-1.5 rounded-lg text-amber-500 hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-900/30 transition"><IdCard size={15} /></button>
                        )}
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

      <Modal isOpen={modal === 'view'} onClose={close} title={t('ViewProfile')}>
        {activeUser && (
          <div className="space-y-6 max-h-[70vh] overflow-y-auto px-1">
            <div className="flex items-center gap-4 border-b border-slate-100 dark:border-slate-700 pb-4">
              <Avatar name={activeUser.name} url={activeUser.avatar_url ? `${config.IMAGE_BASE_URL}/${activeUser.avatar_url}` : null} size="w-16 h-16" text="text-xl" />
              <div>
                <h3 className="text-lg font-bold text-slate-800 dark:text-white">{activeUser.name}</h3>
                <p className="text-sm text-slate-500">{activeUser.email}</p>
                <div className="flex gap-2 mt-1.5 items-center">
                  <StatusBadge status={activeUser.status} />
                  {(activeUser.roles ? activeUser.roles.split(',') : []).map(rId => {
                    const r = rolesList.find(rl => rl.id == rId);
                    return r ? <span key={rId} className="text-[10px] bg-blue-100 text-blue-600 dark:bg-blue-900/40 dark:text-blue-400 px-1.5 py-0.5 rounded shadow-sm uppercase font-bold">{r.name}</span> : null;
                  })}
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-y-4 gap-x-6 text-sm">
              {[ ['Phone', activeUser.phone], ['IdCard', activeUser.id_card], ['Gender', activeUser.gender ? t(`Gender${activeUser.gender.charAt(0).toUpperCase() + activeUser.gender.slice(1)}`) : ''], ['DateOfBirth', activeUser.date_of_birth ? formatDateDDMMYY(activeUser.date_of_birth, language) : ''] ].map(([l, v]) => (
                <div key={l}><p className="text-slate-400 text-xs mb-1">{t(l)}</p><p className="font-medium dark:text-slate-200">{v || '–'}</p></div>
              ))}
              <div className="col-span-2"><p className="text-slate-400 text-xs mb-1">{t('Address')}</p><p className="font-medium dark:text-slate-200 whitespace-pre-wrap">{activeUser.address || '–'}</p></div>
              <div className="col-span-2"><p className="text-slate-400 text-xs mb-1">{t('EmergencyContact')}</p><p className="font-medium dark:text-slate-200">{activeUser.emergency_contact || '–'}</p></div>
            </div>
          </div>
        )}
      </Modal>

      <Modal isOpen={modal === 'add' || modal === 'edit'} onClose={close} title={modal === 'add' ? t('AddNewUser') : t('EditUser')}>
        <form onSubmit={e => handleSave(e, false)} className="space-y-4 px-1">
          <div className="grid grid-cols-2 gap-4">
            <Field label={t('FullName')} required value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))} placeholder="John Doe" />
            <Field label={t('Email')} required type="email" value={form.email} onChange={e=>setForm(f=>({...f,email:e.target.value}))} placeholder="john@example.com" />
            {modal === 'add' && (
              <Field label={t('Password')} required={modal==='add'} hint={modal==='add'?'':t('PasswordHint')}>
                <div className="relative">
                  <input required={modal==='add'} type={showPw?'text':'password'} value={form.password} onChange={e=>setForm(f=>({...f,password:e.target.value}))} className={`${inputCls} pr-10`} placeholder="••••••••" />
                  <button type="button" onClick={()=>setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">{showPw?<EyeOff size={15}/>:<Eye size={15}/>}</button>
                </div>
              </Field>
            )}
            <Field label={t('Phone')} value={form.phone} onChange={e=>setForm(f=>({...f,phone:e.target.value}))} placeholder="555-0100" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Field label={t('Status')}>
              <select value={form.status} onChange={e=>setForm(f=>({...f,status:e.target.value}))} className={inputCls}><option value="active">{t('StatusActive')}</option><option value="inactive">{t('StatusInactive')}</option><option value="banned">{t('StatusBanned')}</option></select>
            </Field>
            <div>
              <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">{t('AssignRoles')}</label>
              <div className="flex flex-wrap gap-2">
                {rolesList.map(role => (
                  <label key={role.id} className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border cursor-pointer transition-all ${form.roles.includes(role.id) ? 'bg-blue-50 border-blue-200 text-blue-600 dark:bg-blue-900/20 dark:border-blue-800 dark:text-blue-400' : 'bg-slate-50 border-slate-100 text-slate-500 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-400'}`}>
                    <input type="checkbox" className="hidden" checked={form.roles.includes(role.id)} onChange={e => {
                      const roles = e.target.checked ? [...form.roles, role.id] : form.roles.filter(id => id !== role.id);
                      setForm(f => ({ ...f, roles }));
                    }} />
                    <span className="text-xs font-semibold uppercase">{role.name}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
          <FormActions saving={saving} cancel={close} text={modal==='add'?t('CreateUser'):t('SaveChanges')} />
        </form>
      </Modal>

      <Modal isOpen={modal === 'profile'} onClose={close} title={t('EditProfile')}>
        <form onSubmit={e => handleSave(e, true)} className="space-y-4 px-1">
          <div className="flex items-center gap-4 py-2 mb-2">
            <Avatar name={activeUser?.name} url={form.preview_url || (activeUser?.avatar_url ? `${config.IMAGE_BASE_URL}/${activeUser.avatar_url}` : null)} size="w-16 h-16" text="text-xl" />
            <div>
              <label className="inline-block text-sm font-medium text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-700 px-3 py-1.5 rounded-lg cursor-pointer hover:bg-slate-200 dark:hover:bg-slate-600 transition">
                Upload Avatar
                <input type="file" accept="image/*" className="hidden" onChange={e => {
                  const file = e.target.files[0];
                  if (file) {
                    if (form.preview_url) URL.revokeObjectURL(form.preview_url);
                    setForm(f => ({ ...f, avatar: file, preview_url: URL.createObjectURL(file) }));
                  }
                }} />
              </label>
              <p className="text-xs text-slate-400 mt-1">JPG, PNG or WEBP (Max 5MB)</p>
            </div>
          </div>

          <Field label={t('Address')}><textarea value={form.address} onChange={e=>setForm(f=>({...f,address:e.target.value}))} className={inputCls} rows={2} placeholder="123 Main St" /></Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label={t('IdCard')} value={form.id_card} onChange={e=>setForm(f=>({...f,id_card:e.target.value}))} placeholder="ID12345678" />
            <Field label={t('DateOfBirth')} type="date" value={form.date_of_birth} onChange={e=>setForm(f=>({...f,date_of_birth:e.target.value}))} />
            <Field label={t('Gender')}>
              <select value={form.gender} onChange={e=>setForm(f=>({...f,gender:e.target.value}))} className={inputCls}><option value="male">{t('GenderMale')}</option><option value="female">{t('GenderFemale')}</option><option value="other">{t('GenderOther')}</option></select>
            </Field>
            <Field label={t('EmergencyContact')} value={form.emergency_contact} onChange={e=>setForm(f=>({...f,emergency_contact:e.target.value}))} placeholder="555-0999" />
          </div>
          <FormActions saving={saving} cancel={close} text={t('SaveChanges')} color="amber" />
        </form>
      </Modal>

      <Modal isOpen={modal === 'delete'} onClose={close} title={t('DeleteUser')}>
        <div className="text-center">
          <div className="w-12 h-12 rounded-full bg-rose-100 dark:bg-rose-900/30 flex items-center justify-center mx-auto mb-3"><Trash2 size={22} className="text-rose-600 dark:text-rose-400" /></div>
          <p className="text-sm text-slate-500 mb-5">{t('DeleteUserConfirm')}</p>
          <div className="flex gap-2 justify-center">
            <button onClick={close} className="px-4 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700">Cancel</button>
            <button onClick={handleDelete} className="px-4 py-2 text-sm rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-medium shadow-sm">{t('Delete')}</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
