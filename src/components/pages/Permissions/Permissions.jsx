import { useEffect, useState } from 'react';
import { Shield, Save, Check, KeyRound, Settings2, Plus, Pencil, Trash2, CheckSquare, Square } from 'lucide-react';
import Modal from '../../ui/Modal/Modal';
import { useLanguage } from '../../../i18n/LanguageContext';
import { useNotification } from '../../../context/NotificationContext';
import { useUser } from '../../../context/UserContext';
import config from '../../../config/config';

const PERM_COLORS = {
  create: {
    bg: 'bg-emerald-50/90 dark:bg-emerald-900/30',
    border: 'border-emerald-100 border-l-4 border-l-emerald-500 dark:border-emerald-800/60 dark:border-l-emerald-500',
    text: 'text-emerald-800 dark:text-emerald-300',
    check: 'bg-emerald-600 border-emerald-600 text-white',
    badge: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300 dark:border-emerald-800/50',
  },
  update: {
    bg: 'bg-amber-50/90 dark:bg-amber-900/30',
    border: 'border-amber-100 border-l-4 border-l-amber-500 dark:border-amber-800/60 dark:border-l-amber-500',
    text: 'text-amber-800 dark:text-amber-400',
    check: 'bg-amber-500 border-amber-500 text-white',
    badge: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300 dark:border-amber-800/50',
  },
  delete: {
    bg: 'bg-rose-50/90 dark:bg-rose-900/30',
    border: 'border-rose-100 border-l-4 border-l-rose-500 dark:border-rose-800/60 dark:border-l-rose-500',
    text: 'text-rose-800 dark:text-rose-300',
    check: 'bg-rose-600 border-rose-600 text-white',
    badge: 'bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-300 dark:border-rose-800/50',
  },
  default: {
    bg: 'bg-blue-50/90 dark:bg-blue-900/30',
    border: 'border-blue-100 border-l-4 border-l-blue-500 dark:border-blue-800/60 dark:border-l-blue-500',
    text: 'text-blue-800 dark:text-blue-300',
    check: 'bg-blue-600 border-blue-600 text-white',
    badge: 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300 dark:border-blue-800/50',
  }
};

const getPermStyle = (name) => {
  const n = (name || '').toLowerCase();
  if (n.includes('create') || n.includes('add') || n.includes('post')) return PERM_COLORS.create;
  if (n.includes('update') || n.includes('edit') || n.includes('put')) return PERM_COLORS.update;
  if (n.includes('delete') || n.includes('remove') || n.includes('destroy')) return PERM_COLORS.delete;
  return PERM_COLORS.default;
};

export default function Permissions() {
  const { t } = useLanguage();
  const { notify } = useNotification();
  const { hasPermission } = useUser();
  const [roles, setRoles] = useState([]);
  const [permissions, setPermissions] = useState({});
  const [activeRole, setActiveRole] = useState(null);
  const [rolePerms, setRolePerms] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // CRUD Dictionary state
  const [manageModal, setManageModal] = useState(false);
  const [editModal, setEditModal] = useState(false);
  const [delPerm, setDelPerm] = useState(null);
  const [permForm, setPermForm] = useState({ name: '', group_name: '', web_route_key: '', is_menu_web: false });
  const [editingId, setEditingId] = useState(null);

  const fetchInitial = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const headers = { 'Authorization': `Bearer ${token}` };
      
      const [rolesRes, permsRes] = await Promise.all([
        fetch(`${config.API_BASE_URL}/roles`, { headers }),
        fetch(`${config.API_BASE_URL}/permissions`, { headers })
      ]);
      
      const rolesData = await rolesRes.json();
      const permsData = await permsRes.json();
      
      setRoles(rolesData.list || []);
      
      if (permsData.grouped && Object.keys(permsData.grouped).length > 0) {
        setPermissions(permsData.grouped);
      } else if (Array.isArray(permsData.list)) {
        const grouped = {};
        (permsData.list || []).forEach(p => {
          const mod = p.group_name || (p.name ? p.name.split('.')[0] : 'General');
          if (!grouped[mod]) grouped[mod] = [];
          grouped[mod].push(p);
        });
        setPermissions(grouped);
      }

      // If active role not selected, select first
      if (!activeRole && rolesData.list && rolesData.list.length > 0) {
        handleRoleSelect(rolesData.list[0].id);
      }
    } catch (err) {
      console.error(err);
      notify('Failed to load roles and permissions', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInitial();
  }, []);

  const handleRoleSelect = async (roleId) => {
    setActiveRole(roleId);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${config.API_BASE_URL}/permissions/role/${roleId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      // Store numeric IDs in the Set — that's what the API expects on save
      const perms = new Set((data.list || []).map(p => p.id));
      setRolePerms(perms);
    } catch (err) {
      console.error(err);
      notify('Failed to load role permissions', 'error');
    }
  };

  const togglePermission = (permId) => {
    // permId is a numeric ID
    setRolePerms(prev => {
      const next = new Set(prev);
      if (next.has(permId)) next.delete(permId);
      else next.add(permId);
      return next;
    });
  };

  const handleSave = async () => {
    if (!activeRole) return;
    try {
      setSaving(true);
      const token = localStorage.getItem('token');
      const res = await fetch(`${config.API_BASE_URL}/permissions/role/${activeRole}`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        // API expects { permission_ids: [number, ...] }
        body: JSON.stringify({ permission_ids: Array.from(rolePerms) })
      });
      
      if (!res.ok) throw new Error((await res.json()).message || 'Failed to save permissions');
      notify(t('PermissionsSaved') || 'Permissions saved successfully', 'success');
    } catch (err) {
      console.error(err);
      notify(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const activeRoleObj = roles.find(r => r.id === activeRole);

  const toggleAllInModule = (modKey, active) => {
    const modPerms = permissions[modKey] || [];
    setRolePerms(prev => {
      const next = new Set(prev);
      if (active) {
        modPerms.forEach(p => next.add(p.id));
      } else {
        modPerms.forEach(p => next.delete(p.id));
      }
      return next;
    });
  };

  const allPermIds = Object.values(permissions).flat().map(p => p.id);
  const isAllSelected = allPermIds.length > 0 && allPermIds.every(id => rolePerms.has(id));

  const toggleAll = () => {
    setRolePerms(prev => {
      const next = new Set(prev);
      if (isAllSelected) {
        allPermIds.forEach(id => next.delete(id));
      } else {
        allPermIds.forEach(id => next.add(id));
      }
      return next;
    });
  };

  if (loading) {
    return <div className="p-10 text-center text-slate-400">{t('Loading') || 'Loading permissions...'}</div>;
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 p-6">
        <div className="flex items-center justify-between mb-2">
          <div>
            <h2 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
              <KeyRound size={24} className="text-blue-600" /> {t('Permissions')}
            </h2>
            <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">{t('PermissionsSubtitle') || 'Configure role access and privileges.'}</p>
          </div>
          <div className="flex items-center gap-3">
            {hasPermission('Permissions.View') && (
              <button
                onClick={() => setManageModal(true)}
                className="flex items-center gap-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-900/50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-sm font-bold px-4 py-3 rounded-xl transition-all"
              >
                <Settings2 size={18} /> Manage Dictionary
              </button>
            )}
            {hasPermission('Roles.Update') && (
              <button
                onClick={handleSave}
                disabled={saving || !activeRole}
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-bold px-6 py-3 rounded-xl transition-all shadow-lg shadow-blue-600/20 active:scale-95"
              >
              <Save size={18} /> {saving ? t('Saving') || 'Saving...' : t('SaveChanges') || 'Save Changes'}
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-6">
        {/* Roles Horizontal List */}
        <div className="w-full">
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
            <div className="p-4 border-b border-slate-100 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/20">
              <h3 className="font-bold text-slate-700 dark:text-slate-300 text-sm uppercase tracking-wider">{t('SelectRole') || 'Select Role'}</h3>
            </div>
            <div className="p-3 flex items-center overflow-x-auto gap-3 custom-scrollbar">
              {roles.map(r => (
                <button
                  key={r.id}
                  onClick={() => handleRoleSelect(r.id)}
                  className={`flex-shrink-0 flex items-center gap-2.5 px-5 py-3 rounded-xl font-bold transition-all ${
                    activeRole === r.id 
                      ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20' 
                      : 'bg-slate-50 text-slate-600 dark:bg-slate-900/30 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 hover:text-slate-800 border border-slate-100 dark:border-slate-700/50'
                  }`}
                >
                  <Shield size={16} className={activeRole === r.id ? 'opacity-80' : 'text-slate-400'} />
                  {r.name}
                </button>
              ))}
              {roles.length === 0 && (
                <div className="p-4 w-full text-center text-xs text-slate-400 italic">No roles available</div>
              )}
            </div>
          </div>
        </div>

        {/* Permissions Matrix */}
        <div className="w-full">
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
            <div className="p-5 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center bg-slate-50/50 dark:bg-slate-900/20">
              <div>
                <h3 className="font-black text-slate-800 dark:text-white text-lg flex items-center gap-2">
                  {activeRoleObj ? activeRoleObj.name : 'Select a role'} 
                  <span className="text-xs font-medium text-slate-400 bg-white dark:bg-slate-800 px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700 tracking-wider">
                    {rolePerms.size} Active
                  </span>
                </h3>
              </div>
              {activeRole && (
                <button
                  onClick={toggleAll}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all active:scale-95 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:border-blue-300 dark:hover:border-blue-700 text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400"
                >
                  {isAllSelected ? <Square size={16} /> : <CheckSquare size={16} />}
                  {isAllSelected ? 'Deselect All' : 'Select All'}
                </button>
              )}
            </div>

            <div className="p-4 sm:p-6 grid gap-6">
              {Object.keys(permissions).length > 0 ? Object.entries(permissions).map(([modKey, perms]) => {
                const isAllSelected = perms.every(p => rolePerms.has(p.name || p.id));
                const isSomeSelected = perms.some(p => rolePerms.has(p.name || p.id)) && !isAllSelected;

                return (
                  <div key={modKey} className="border border-slate-100 dark:border-slate-700 rounded-2xl overflow-hidden shadow-sm">
                    <div className="flex items-center justify-between p-4 bg-slate-50/80 dark:bg-slate-900/50 border-b border-slate-100 dark:border-slate-700 group cursor-pointer" onClick={() => toggleAllInModule(modKey, !isAllSelected)}>
                      <h4 className="font-bold text-slate-700 dark:text-slate-200 capitalize text-sm tracking-wide">
                        {modKey} Module
                      </h4>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-black uppercase text-slate-400 mr-2 tracking-widest">{isAllSelected ? 'All Selected' : isSomeSelected ? 'Partial' : 'None'}</span>
                        <div className={`w-5 h-5 rounded-md border flex items-center justify-center transition-all ${
                            isAllSelected ? 'bg-blue-600 border-blue-600 text-white' : 
                            isSomeSelected ? 'bg-blue-100 border-blue-400 text-blue-600 dark:bg-blue-900/40 dark:border-blue-600' :
                            'border-slate-300 dark:border-slate-600 group-hover:border-blue-400 bg-white dark:bg-slate-800'
                          }`}
                        >
                          {isAllSelected && <Check size={12} strokeWidth={4} />}
                          {isSomeSelected && <div className="w-2.5 h-0.5 bg-blue-600 rounded-full" />}
                        </div>
                      </div>
                    </div>
                    <div className="p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 bg-white dark:bg-slate-800">
                      {perms.map(p => {
                        const id = p.id;  // always use numeric ID
                        const active = rolePerms.has(id);
                        const style = getPermStyle(p.name);
                        return (
                          <button
                            key={id}
                            type="button"
                            onClick={() => togglePermission(id)}
                            className={`flex items-start gap-3 p-3 rounded-xl text-left transition-all ${
                              active 
                                ? `${style.bg} ${style.border} border shadow-md hover:shadow-lg scale-[1.02] transform z-10 relative` 
                                : 'bg-white border border-slate-100 dark:bg-slate-800 dark:border-slate-700/50 hover:bg-slate-50 dark:hover:bg-slate-700/80 hover:border-slate-300 dark:hover:border-slate-600 shadow-sm'
                            }`}
                          >
                            <div className={`mt-0.5 w-4 h-4 rounded border flex items-center justify-center flex-shrink-0 transition-all ${
                                active ? style.check : 'border-slate-300 dark:border-slate-600'
                              }`}
                            >
                              {active && <Check size={10} strokeWidth={4} />}
                            </div>
                            <div>
                              <div className={`text-xs font-bold leading-tight mb-1 ${active ? style.text : 'text-slate-700 dark:text-slate-300'}`}>
                                {p.action ? `${p.action.toUpperCase()} ${modKey.toUpperCase()}` : p.description || p.name}
                              </div>
                              <div className="text-[10px] text-slate-400 dark:text-slate-500 font-bold tracking-wide">
                                <span className={`px-1.5 py-0.5 rounded border ${active ? style.badge : 'bg-slate-100 border-slate-200 text-slate-500 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-400'}`}>
                                  {p.name}
                                </span>
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              }) : (
                <div className="text-center py-10 text-slate-400 text-sm italic">{t('NoData') || 'No permissions data available.'}</div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* MANAGE DICTIONARY MODAL */}
      <Modal isOpen={manageModal} onClose={() => setManageModal(false)} title="Manage Permission Dictionary" size="max-w-6xl">
        <div className="p-1 space-y-4">
          <div className="flex justify-between items-center bg-slate-50 dark:bg-slate-900/40 p-3 rounded-xl border border-dashed border-slate-200 dark:border-slate-700">
            <span className="text-sm font-bold text-slate-600 dark:text-slate-400">All System Permissions</span>
            <button
              onClick={() => { setEditingId(null); setPermForm({ name: '', group_name: '', web_route_key: '', is_menu_web: false }); setEditModal(true); }}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-sm transition-all"
            >
              <Plus size={14} /> ADD NEW
            </button>
          </div>
          <div className="max-h-[60vh] overflow-y-auto custom-scrollbar border border-slate-100 dark:border-slate-700 rounded-xl">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 dark:bg-slate-800 text-slate-500 sticky top-0 border-b border-slate-100 dark:border-slate-700">
                <tr>
                  <th className="py-3 px-4 font-bold">Group</th>
                  <th className="py-3 px-4 font-bold">Name (Code)</th>
                  <th className="py-3 px-4 font-bold">Web Route</th>
                  <th className="py-3 px-4 font-bold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50">
                {Object.entries(permissions).flatMap(([group, perms]) => 
                  perms.map(p => {
                    const rowStyle = getPermStyle(p.name);
                    return (
                      <tr key={p.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                        <td className="py-2.5 px-4 font-medium text-slate-600 dark:text-slate-400">{p.group_name || group}</td>
                        <td className="py-2.5 px-4 font-bold text-slate-800 dark:text-slate-200">
                          <span className={`px-2 py-1 rounded-md text-xs border ${rowStyle.badge}`}>
                            {p.name}
                          </span>
                        </td>
                        <td className="py-2.5 px-4 text-xs text-slate-500 font-mono tracking-tighter">
                          {p.web_route_key ? <span className="bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-md">{p.web_route_key}</span> : '-'}
                        </td>
                        <td className="py-2.5 px-4 text-right">
                          <div className="inline-flex gap-1.5">
                            <button onClick={() => { setEditingId(p.id); setPermForm({ name: p.name, group_name: p.group_name || '', web_route_key: p.web_route_key || '', is_menu_web: !!p.is_menu_web }); setEditModal(true); }} className="p-1.5 text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-colors"><Pencil size={15} /></button>
                            <button onClick={() => setDelPerm(p)} className="p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/30 rounded-lg transition-colors"><Trash2 size={15} /></button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
                {Object.keys(permissions).length === 0 && (
                  <tr><td colSpan="4" className="py-8 text-center text-slate-400 italic">No permissions defined yet</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </Modal>

      {/* ADD/EDIT MODAL */}
      <Modal isOpen={editModal} onClose={() => setEditModal(false)} title={editingId ? 'Edit Permission' : 'Add Permission'}>
        <form onSubmit={async (e) => {
          e.preventDefault();
          setSaving(true);
          try {
            const token = localStorage.getItem('token');
            const url = `${config.API_BASE_URL}/permissions${editingId ? `/${editingId}` : ''}`;
            const res = await fetch(url, {
              method: editingId ? 'PUT' : 'POST',
              headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
              body: JSON.stringify(permForm)
            });
            if (!res.ok) throw new Error((await res.json()).message || 'Failed to save');
            notify(editingId ? 'Updated successfully' : 'Created successfully', 'success');
            setEditModal(false);
            fetchInitial(); // refresh directory
          } catch (err) { notify(err.message, 'error'); } finally { setSaving(false); }
        }} className="space-y-4 px-1">
          <div>
            <label className="block text-xs font-bold text-slate-500 mb-1">Name (Code) *</label>
            <input required value={permForm.name} onChange={e=>setPermForm(f=>({...f, name: e.target.value}))} placeholder="e.g. Users.Create" className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-sm focus:ring-2 focus:ring-blue-500/40 outline-none transition" />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-500 mb-1">Group Name</label>
            <input value={permForm.group_name} onChange={e=>setPermForm(f=>({...f, group_name: e.target.value}))} placeholder="e.g. Users" className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-sm focus:ring-2 focus:ring-blue-500/40 outline-none transition" />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-500 mb-1">Web Route Key (Optional for UI filtering)</label>
            <input value={permForm.web_route_key} onChange={e=>setPermForm(f=>({...f, web_route_key: e.target.value}))} placeholder="e.g. /users" className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-sm focus:ring-2 focus:ring-blue-500/40 outline-none transition" />
          </div>
          <div className="flex justify-end gap-2 pt-4 border-t border-slate-100 dark:border-slate-700 mt-2">
            <button type="button" onClick={() => setEditModal(false)} className="px-5 py-2.5 text-sm font-bold rounded-xl bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700">Cancel</button>
            <button type="submit" disabled={saving} className="px-5 py-2.5 text-sm font-bold rounded-xl bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50">{saving ? 'Saving...' : 'Save Record'}</button>
          </div>
        </form>
      </Modal>

      {/* DELETE MODAL */}
      <Modal isOpen={!!delPerm} onClose={() => setDelPerm(null)} title="Delete Permission">
        <div className="text-center p-2">
          <div className="w-16 h-16 rounded-full bg-rose-50 dark:bg-rose-900/30 flex items-center justify-center mx-auto mb-4 text-rose-600 dark:text-rose-400">
            <Trash2 size={32} />
          </div>
          <h3 className="text-lg font-black text-slate-800 dark:text-white mb-2">Delete Permission?</h3>
          <p className="text-sm text-slate-500 mb-8">This will remove <strong className="text-slate-700 dark:text-slate-300">{delPerm?.name}</strong> completely. Roles holding this permission will lose it immediately. This action cannot be undone.</p>
          <div className="flex gap-3">
            <button onClick={() => setDelPerm(null)} className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 font-bold rounded-xl transition-all">Cancel</button>
            <button onClick={async () => {
              setSaving(true);
              try {
                const res = await fetch(`${config.API_BASE_URL}/permissions/${delPerm.id}`, { method: 'DELETE', headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` } });
                if (!res.ok) throw new Error('Failed to delete');
                notify('Permission deleted', 'success');
                setDelPerm(null);
                fetchInitial();
              } catch (err) { notify(err.message, 'error'); } finally { setSaving(false); }
            }} disabled={saving} className="flex-1 py-3 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl transition-all disabled:opacity-50">{saving ? 'Deleting...' : 'Delete'}</button>
          </div>
        </div>
      </Modal>

    </div>
  );
}
