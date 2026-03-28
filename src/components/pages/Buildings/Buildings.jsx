import { useState, useEffect } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import StatusBadge from '../../ui/StatusBadge/StatusBadge';
import Modal from '../../ui/Modal/Modal';
import config from '../../../config/config';
import { useLanguage } from '../../../i18n/LanguageContext';
import { useNotification } from '../../../context/NotificationContext';
import { useUser } from '../../../context/UserContext';
const emptyForm = { name: '', address: '', manager_id: '', status: 'active' };

export default function Buildings() {
  const { t } = useLanguage();
  const { notify } = useNotification();
  const { hasPermission } = useUser();
  const [data, setData] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [delItem, setDelItem] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const fetchData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const headers = { 'Authorization': `Bearer ${token}` };
      
      const [buildingsRes, usersRes] = await Promise.all([
        fetch(`${config.API_BASE_URL}/buildings`, { headers }),
        fetch(`${config.API_BASE_URL}/users`, { headers })
      ]);

      if (buildingsRes.ok) {
        const result = await buildingsRes.json();
        setData(result.list || []);
      }
      
      if (usersRes.ok) {
        const result = await usersRes.json();
        setUsers(result.list || []);
      }
    } catch (err) {
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  function openAdd() {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  }
  
  function openEdit(row) {
    setEditing(row.id);
    setForm({ 
      name: row.name, 
      address: row.address, 
      manager_id: row.manager_id || '', 
      status: row.status 
    });
    setModalOpen(true);
  }
  
  async function handleDelete() {
    if (!delItem) return;
    try {
      const res = await fetch(`${config.API_BASE_URL}/buildings/${delItem.id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) {
        fetchData();
        notify(t('BuildingDeleted') || 'Building deleted.');
        setDelItem(null);
      }
    } catch (err) { 
      console.error(err); 
      notify('Failed to delete building', 'error');
    }
  }
  
  async function handleSubmit(e) {
    e.preventDefault();
    const method = editing ? 'PUT' : 'POST';
    const url = editing ? `${config.API_BASE_URL}/buildings/${editing}` : `${config.API_BASE_URL}/buildings`;
    
    try {
      const res = await fetch(url, {
        method,
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(form)
      });
      if (res.ok) {
        setModalOpen(false);
        fetchData();
        notify(editing ? t('BuildingUpdated') || 'Building updated!' : t('BuildingCreated') || 'Building created!');
      }
    } catch (err) { 
      console.error(err); 
      notify(err.message || 'Operation failed', 'error');
    }
  }

  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 p-5 transition-colors">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className="font-semibold text-slate-800 dark:text-white text-lg">{t('Buildings')}</h2>
          <p className="text-xs text-slate-500 mt-1">{t('TotalBuildings')}: {data.length}</p>
        </div>
        {hasPermission('Buildings.Create') && (
          <button
            onClick={openAdd}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-xl transition-colors shadow-sm shadow-blue-600/20"
          >
            <Plus size={16} /> {t('AddBuilding') || 'Add Building'}
          </button>
        )}
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-100 dark:border-slate-700 text-slate-500 dark:text-slate-400 text-left">
              <th className="py-3 pr-4 font-medium">#</th>
              <th className="py-3 pr-4 font-medium">{t('BuildingName') || 'Building Name'}</th>
              <th className="py-3 pr-4 font-medium">{t('Address')}</th>
              <th className="py-3 pr-4 font-medium">{t('Manager')}</th>
              <th className="py-3 pr-4 font-medium text-center">{t('Rooms')}</th>
              <th className="py-3 pr-4 font-medium">{t('Status')}</th>
              <th className="py-3 font-medium text-right">{t('ActionsCol')}</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan="7" className="py-10 text-center text-slate-400">Loading...</td></tr>
            ) : data.length === 0 ? (
              <tr><td colSpan="7" className="py-10 text-center text-slate-400">No buildings found.</td></tr>
            ) : data.map((row, i) => (
              <tr key={row.id} className="border-b border-slate-50 dark:border-slate-700/50 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
                <td className="py-4 pr-4 text-slate-400 dark:text-slate-500">{i + 1}</td>
                <td className="py-4 pr-4 font-bold text-slate-800 dark:text-slate-200">{row.name}</td>
                <td className="py-4 pr-4 text-slate-500 dark:text-slate-400">{row.address || t('NoAddress')}</td>
                <td className="py-4 pr-4">
                  <span className="text-xs font-semibold px-2 py-1 bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-400 rounded-md">
                    {row.manager_name || t('Unassigned')}
                  </span>
                </td>
                <td className="py-4 pr-4 text-center">
                  <span className="font-bold text-blue-600 dark:text-blue-400">{row.total_rooms || 0}</span>
                </td>
                <td className="py-4 pr-4"><StatusBadge status={row.status} /></td>
                <td className="py-4 text-right">
                  <div className="flex justify-end gap-1">
                    {hasPermission('Buildings.Update') && (
                      <button onClick={() => openEdit(row)} className="p-2 rounded-xl hover:bg-blue-50 dark:hover:bg-blue-900/30 text-blue-500 transition-colors">
                        <Pencil size={16} />
                      </button>
                    )}
                    {hasPermission('Buildings.Remove') && (
                      <button onClick={() => setDelItem(row)} className="p-2 rounded-xl hover:bg-red-50 dark:hover:bg-red-900/30 text-red-500 transition-colors">
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? t('EditBuilding') : t('AddNewBuilding')}>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest ml-1">{t('BuildingDetails') || 'Building Details'}</label>
            <div className="grid gap-4">
              <input
                required
                placeholder={t('BuildingNamePlaceholder') || "Building Name (e.g. Diamond Apartments)"}
                value={form.name}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl px-4 py-3.5 text-sm text-slate-800 dark:text-slate-200 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-medium"
              />
              <input
                placeholder={t('FullAddressPlaceholder') || "Full Address"}
                value={form.address}
                onChange={e => setForm(f => ({ ...f, address: e.target.value }))}
                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl px-4 py-3.5 text-sm text-slate-800 dark:text-slate-200 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-medium"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest ml-1">{t('Manager')}</label>
              <select
                value={form.manager_id}
                onChange={e => setForm(f => ({ ...f, manager_id: e.target.value }))}
                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl px-4 py-3.5 text-sm text-slate-800 dark:text-slate-200 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-medium"
              >
                <option value="">{t('SelectManager') || 'Select Manager'}</option>
                {users.map(u => (
                  <option key={u.id} value={u.id}>{u.name} ({u.email})</option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest ml-1">{t('Status')}</label>
              <select
                value={form.status}
                onChange={e => setForm(f => ({ ...f, status: e.target.value }))}
                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl px-4 py-3.5 text-sm text-slate-800 dark:text-slate-200 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-medium"
              >
                <option value="active">{t('StatusActive')}</option>
                <option value="inactive">{t('StatusInactive')}</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors">
              {t('Cancel')}
            </button>
            <button type="submit"
              className="px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 shadow-sm shadow-blue-600/20 transition-colors">
              {editing ? t('SaveChanges') : (t('AddBuilding') || 'Add Building')}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal 
        isOpen={!!delItem} 
        onClose={() => setDelItem(null)} 
        title={t('DeleteBuilding')}
      >
        <div className="text-center p-2">
          <div className="w-16 h-16 rounded-full bg-rose-50 dark:bg-rose-900/30 flex items-center justify-center mx-auto mb-4 text-rose-600 dark:text-rose-400">
            <Trash2 size={32} />
          </div>
          <h3 className="text-lg font-black text-slate-800 dark:text-white mb-2">{t('DeleteBuilding')}</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-8 leading-relaxed">
            {t('DeleteBuildingConfirm')}
          </p>
          <div className="flex gap-3">
            <button 
              onClick={() => setDelItem(null)}
              className="flex-1 py-4 bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 font-black rounded-2xl transition-all"
            >
              {t('Cancel')}
            </button>
            <button 
              onClick={handleDelete}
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
