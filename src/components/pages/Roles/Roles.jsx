import { useEffect, useState } from 'react';
import { ShieldCheck, Pencil, Trash2, Search, Plus, UserPlus } from 'lucide-react';
import Modal from '../../ui/Modal/Modal';
import { useLanguage } from '../../../i18n/LanguageContext';
import { useNotification } from '../../../context/NotificationContext';
import { useUser } from '../../../context/UserContext';
import config from '../../../config/config';

const API = `${config.API_BASE_URL}/roles`;

const inputCls = 'w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-sm text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/40 transition';

const Field = ({ label, required, children, ...props }) => (
  <div>
    <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
      {label} {required && '*'}
    </label>
    {children || <input required={required} className={inputCls} {...props} />}
  </div>
);

const FormActions = ({ saving, text, cancel }) => (
  <div className="flex justify-end gap-2 pt-4 border-t border-slate-100 dark:border-slate-700 mt-2">
    <button type="button" onClick={cancel} className="px-4 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition">Cancel</button>
    <button type="submit" disabled={saving} className="px-4 py-2 text-sm rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-medium shadow-sm transition">{saving ? 'Saving...' : text}</button>
  </div>
);

const Avatar = ({ name = '?', url, size = 'w-7 h-7', text = 'text-[10px]' }) => {
  const AVATAR_COLORS = ['bg-blue-500', 'bg-violet-500', 'bg-emerald-500', 'bg-amber-500', 'bg-rose-500', 'bg-cyan-500'];
  const imageUrl = url ? `${config.IMAGE_BASE_URL}/${url}` : null;
  
  if (imageUrl) return <img src={imageUrl} alt={name} className={`${size} rounded-full object-cover flex-shrink-0 border border-slate-200`} />;
  
  return (
    <div className={`${size} rounded-full ${AVATAR_COLORS[name.charCodeAt(0) % AVATAR_COLORS.length] || 'bg-slate-500'} flex items-center justify-center text-white ${text} font-bold flex-shrink-0`}>
      {name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
    </div>
  );
};

export default function Roles() {
  const { t } = useLanguage();
  const { notify } = useNotification();
  const { hasPermission } = useUser();
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(null); // 'add' | 'edit' | 'delete' | 'users'
  const [form, setForm] = useState({ name: '' });
  const [activeRole, setActiveRole] = useState(null);
  const [delMember, setDelMember] = useState(null);
  const [saving, setSaving] = useState(false);

  // Assignment states
  const [availableUsers, setAvailableUsers] = useState([]);
  const [selectedUsers, setSelectedUsers] = useState([]); // New state for multi-select
  const [showPicker, setShowPicker] = useState(false);
  const [pickerSearch, setPickerSearch] = useState('');

  const toggleSelect = (id) => {
    setSelectedUsers(prev => prev.includes(id) ? prev.filter(u => u !== id) : [...prev, id]);
  };

  const bulkAssign = async () => {
    if (selectedUsers.length === 0) return;
    setSaving(true);
    try {
      const token = localStorage.getItem('token');
      for (const userId of selectedUsers) {
        await fetch(`${API}/${activeRole.id}/assign`, {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}` 
          },
          body: JSON.stringify({ user_id: userId })
        });
      }
      notify(`${selectedUsers.length} users assigned`);
      const updatedRolesRes = await fetch(API, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const updatedRoles = (await updatedRolesRes.json()).list || [];
      setRoles(updatedRoles);
      setActiveRole(updatedRoles.find(r => r.id === activeRole.id));
      fetchAvailableUsers(activeRole.id, token);
      setShowPicker(false);
      setSelectedUsers([]);
    } catch (err) { notify(err.message, 'error'); } finally { setSaving(false); }
  };

  const fetchRoles = async () => {
    try { 
      setLoading(true); 
      const token = localStorage.getItem('token');
      const res = await fetch(API, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      setRoles(data.list || []); 
    }
    catch { setError('Failed to load roles.'); }
    finally { setLoading(false); }
  };
  
  useEffect(() => { fetchRoles(); }, []);

  const fetchAvailableUsers = async (roleId, token = localStorage.getItem('token')) => {
    try { 
      const res = await fetch(`${API}/${roleId}/available-users`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      setAvailableUsers(data.list || []);
    } catch (err) { console.error(err); }
  };

  const openAppModal = (type, role = null) => {
    setActiveRole(role); 
    setModal(type);
    setShowPicker(false);
    if (type !== 'users') setForm(role ? { name: role.name } : { name: '' });
    else if (role) fetchAvailableUsers(role.id);
  };

  const close = () => { setModal(null); setShowPicker(false); };

  const handleSave = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      const isAdd = modal === 'add';
      const url = isAdd ? API : `${API}/${activeRole.id}`;
      const token = localStorage.getItem('token');
      const res = await fetch(url, {
        method: isAdd ? 'POST' : 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify(form)
      });
      if (!res.ok) throw new Error((await res.json()).message || 'Error');
      notify(t(isAdd ? 'RoleCreated' : 'RoleUpdated'));
      close(); fetchRoles();
    } catch (err) { notify(err.message, 'error'); } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API}/${activeRole.id}`, { 
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` } 
      });
      if (!res.ok) throw new Error((await res.json()).message || 'Role is in use and cannot be deleted.');
      notify(t('RoleDeleted')); close(); fetchRoles();
    } catch (err) { notify(err.message, 'error'); }
  };

  const unassignUser = async () => {
    if (!delMember) return;
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API}/${activeRole.id}/unassign`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify({ user_id: delMember.id })
      });
      if (!res.ok) throw new Error('Unassignment failed');
      notify(t('UserUnassigned'));
      const updatedRolesRes = await fetch(API, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const updatedRoles = (await updatedRolesRes.json()).list || [];
      setRoles(updatedRoles);
      setActiveRole(updatedRoles.find(r => r.id === activeRole.id));
      fetchAvailableUsers(activeRole.id, token);
      setDelMember(null);
    } catch (err) { notify(err.message, 'error'); }
  };

  const filtered = roles.filter(r => r.name.toLowerCase().includes(search.toLowerCase()));
  const filteredAvailable = availableUsers.filter(u => u.name.toLowerCase().includes(pickerSearch.toLowerCase()));

  return (
    <div className="space-y-5">
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 p-5">
        <div className="flex justify-between items-center gap-3">
          <div><h2 className="text-lg font-semibold text-slate-800 dark:text-white">{t('RolesTitle')}</h2><p className="text-sm text-slate-500 mt-0.5">{t('RolesSubtitle')}</p></div>
          {hasPermission('Roles.Create') && (
            <button onClick={() => openAppModal('add')} className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-xl shadow-sm"><Plus size={16} />{t('AddRole')}</button>
          )}
        </div>
        <div className="mt-4 relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder={t('SearchPlaceholder')} className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-sm text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/40" />
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
        {loading || error || !filtered.length ? (
          <div className="p-10 text-center text-slate-400 text-sm">{loading ? t('LoadingRoles') : error || t('NoRolesFound')}</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-slate-100 dark:border-slate-700 text-slate-500 dark:text-slate-400 bg-slate-50/60 dark:bg-slate-800 text-left">
                <tr>
                  <th className="py-3 px-6 font-medium">{t('RoleName')}</th>
                  <th className="py-3 px-6 font-medium">{t('AssignedUsers')}</th>
                  <th className="py-3 px-6 font-medium text-right">{t('ActionsCol')}</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(r => (
                  <tr key={r.id} className="border-b border-slate-50 dark:border-slate-700/50 hover:bg-slate-50 dark:hover:bg-slate-700/40 transition-colors">
                    <td className="py-4 px-6">
                      <button 
                        onClick={() => openAppModal('users', r)}
                        className="flex items-center gap-3 group text-left transition-all hover:translate-x-1"
                      >
                        <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center text-blue-600 dark:text-blue-400 group-hover:scale-110 transition-transform">
                          <ShieldCheck size={18} />
                        </div>
                        <span className="font-semibold text-slate-700 dark:text-slate-200 uppercase tracking-wider group-hover:text-blue-600 dark:group-hover:text-blue-400">
                          {r.name}
                        </span>
                      </button>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex -space-x-2 overflow-hidden items-center">
                        {(r.users || []).slice(0, 3).map((u, i) => (
                          <Avatar key={i} name={u.name} url={u.avatar_url} />
                        ))}
                        {(r.users || []).length > 3 && (
                          <div className="flex items-center justify-center w-7 h-7 rounded-full bg-slate-100 dark:bg-slate-700 border border-white dark:border-slate-800 text-[10px] font-bold text-slate-500 dark:text-slate-400">
                            +{(r.users || []).length - 3}
                          </div>
                        )}
                        {(!r.users || r.users.length === 0) && (
                          <span className="text-xs text-slate-400 italic font-light">{t('NoUsersAssigned')}</span>
                        )}
                      </div>
                    </td>
                    <td className="py-4 px-6 text-right text-slate-400">
                      <div className="inline-flex gap-2">
                        {hasPermission('Roles.Update') && (
                          <button onClick={() => openAppModal('users', r)} title={t('AssignedUsers')} className="p-2 rounded-lg text-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-900/30 transition-colors"><UserPlus size={16} /></button>
                        )}
                        {hasPermission('Roles.Update') && (
                          <button onClick={() => openAppModal('edit', r)} title={t('EditRole')} className="p-2 rounded-lg text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/30 transition-colors"><Pencil size={16} /></button>
                        )}
                        {hasPermission('Roles.Remove') && (
                          <button onClick={() => openAppModal('delete', r)} title={t('Delete')} className="p-2 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/30 transition-colors"><Trash2 size={16} /></button>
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

      {/* View/Manage Users Modal */}
      <Modal 
        isOpen={modal === 'users'} 
        onClose={close} 
        title={`${activeRole?.name} - ${t('AssignedUsers')}`}
      >
        <div className="space-y-4 pr-1">
          <div className="flex justify-between items-center bg-slate-50 dark:bg-slate-900/40 p-3 rounded-2xl border border-dashed border-slate-200 dark:border-slate-700">
            <span className="text-sm font-semibold text-slate-600 dark:text-slate-400">{activeRole?.users?.length || 0} Members</span>
            {!showPicker && (
              <button 
                onClick={() => setShowPicker(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-bold rounded-xl shadow-sm transition-all"
              >
                <UserPlus size={14} /> {t('AddMember').toUpperCase()}
              </button>
            )}
          </div>

          {showPicker ? (
            <div className="space-y-3 p-3 bg-blue-50/30 dark:bg-blue-900/10 rounded-2xl animate-in slide-in-from-top-2 duration-200">
              <div className="relative">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input 
                  autoFocus
                  value={pickerSearch} 
                  onChange={e => setPickerSearch(e.target.value)} 
                  placeholder={t('FindUserToAdd')} 
                  className="w-full pl-9 pr-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 text-xs focus:ring-4 focus:ring-blue-500/10 outline-none" 
                />
              </div>
              <div className="max-h-48 overflow-y-auto custom-scrollbar space-y-1 my-2">
                {filteredAvailable.length > 0 ? filteredAvailable.map((u, i) => (
                  <div 
                    key={i} 
                    onClick={() => toggleSelect(u.id)}
                    className={`w-full flex items-center justify-between p-2 rounded-xl border transition-colors cursor-pointer group ${selectedUsers.includes(u.id) ? 'bg-blue-50 border-blue-200 dark:bg-blue-900/20 dark:border-blue-800' : 'hover:bg-white dark:hover:bg-slate-700 border-transparent'}`}
                  >
                    <div className="flex items-center gap-3">
                      <Avatar name={u.name} url={u.avatar_url} size="w-8 h-8" text="text-xs" />
                      <div className="text-left">
                        <div className="text-xs font-semibold text-slate-700 dark:text-slate-200 truncate max-w-[150px]">{u.name}</div>
                        <div className="text-[10px] text-slate-400">{u.email}</div>
                      </div>
                    </div>
                    <div className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${selectedUsers.includes(u.id) ? 'bg-blue-600 border-blue-600' : 'border-slate-300 group-hover:border-blue-400'}`}>
                      {selectedUsers.includes(u.id) && <Plus size={12} className="text-white" />}
                    </div>
                  </div>
                )) : (
                  <div className="text-center py-5 text-[11px] text-slate-400 italic">No available users found</div>
                )}
              </div>
              
              <div className="flex gap-2 pt-2 border-t border-blue-100 dark:border-blue-900/30">
                <button 
                  onClick={() => { setShowPicker(false); setSelectedUsers([]); }} 
                  className="flex-1 py-2 text-[11px] font-bold text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 transition-colors uppercase tracking-wider"
                >
                  {t('Cancel')}
                </button>
                <button 
                  onClick={bulkAssign}
                  disabled={selectedUsers.length === 0 || saving}
                  className="flex-[2] py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-[11px] font-bold rounded-xl shadow-sm transition-all uppercase tracking-wider"
                >
                  {saving ? 'Assigning...' : `${t('Create')} ${selectedUsers.length || ''}`}
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-1 max-h-[50vh] overflow-y-auto custom-scrollbar">
              {activeRole?.users?.length > 0 ? (
                activeRole.users.map((u, i) => (
                  <div key={i} className="flex items-center justify-between p-2.5 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors group">
                    <div className="flex items-center gap-4">
                      <Avatar name={u.name} url={u.avatar_url} size="w-10 h-10" text="text-sm" />
                      <div>
                        <div className="text-sm font-semibold text-slate-700 dark:text-slate-200">{u.name}</div>
                        <div className="text-[10px] text-slate-400 uppercase tracking-tight">{t('ActiveUser')}</div>
                      </div>
                    </div>
                    <button 
                      onClick={() => setDelMember(u)}
                      className="p-2 text-slate-300 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))
              ) : (
                <div className="text-center py-10">
                  <div className="w-16 h-16 rounded-full bg-slate-50 dark:bg-slate-800/50 flex items-center justify-center mx-auto mb-4">
                    <ShieldCheck size={32} className="text-slate-300 dark:text-slate-600" />
                  </div>
                  <p className="text-sm text-slate-400">{t('NoUsersAssigned')}</p>
                </div>
              )}
            </div>
          )}
        </div>
      </Modal>

      <Modal isOpen={modal === 'add' || modal === 'edit'} onClose={close} title={modal === 'add' ? t('AddRole') : t('EditRole')}>
        <form onSubmit={handleSave} className="space-y-4 px-1">
          <Field label={t('RoleName')} required value={form.name} onChange={e=>setForm({name:e.target.value})} placeholder="ADMIN, MANAGER, etc." />
          <FormActions saving={saving} cancel={close} text={modal==='add'?t('AddRole'):t('SaveChanges')} />
        </form>
      </Modal>

      <Modal isOpen={modal === 'delete'} onClose={close} title={t('DeleteRole')}>
        <div className="text-center">
          <div className="w-12 h-12 rounded-full bg-rose-100 dark:bg-rose-900/30 flex items-center justify-center mx-auto mb-3"><Trash2 size={22} className="text-rose-600 dark:text-rose-400" /></div>
          <p className="text-sm text-slate-500 mb-5">{t('DeleteRoleConfirm')}</p>
          <div className="flex gap-2 justify-center">
            <button onClick={close} className="px-4 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700">{t('Cancel')}</button>
            <button onClick={handleDelete} className="px-4 py-2 text-sm rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-medium shadow-sm">{t('Delete')}</button>
          </div>
        </div>
      </Modal>

      {/* Member Removal Confirmation Modal */}
      <Modal 
        isOpen={!!delMember} 
        onClose={() => setDelMember(null)} 
        title={t('DeleteMember')}
      >
        <div className="text-center p-2">
          <div className="w-16 h-16 rounded-full bg-rose-50 dark:bg-rose-900/30 flex items-center justify-center mx-auto mb-4 text-rose-600 dark:text-rose-400">
            <Trash2 size={32} />
          </div>
          <h3 className="text-lg font-black text-slate-800 dark:text-white mb-2">{t('DeleteMember')}</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-8 leading-relaxed">
            {t('DeleteMemberConfirm')}
          </p>
          <div className="flex gap-3">
            <button 
              onClick={() => setDelMember(null)}
              className="flex-1 py-4 bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 font-black rounded-2xl transition-all"
            >
              {t('Cancel')}
            </button>
            <button 
              onClick={unassignUser}
              className="flex-1 py-4 bg-rose-600 hover:bg-rose-700 text-white font-black rounded-2xl shadow-xl shadow-rose-600/20 active:scale-95 transition-all"
            >
              {t('Delete')}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
