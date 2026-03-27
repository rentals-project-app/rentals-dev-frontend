import { useEffect, useState } from 'react';
import { Pencil, Trash2, Search, FileText } from 'lucide-react';
import Modal from '../../ui/Modal/Modal';
import { useLanguage } from '../../../i18n/LanguageContext';
import { useNotification } from '../../../context/NotificationContext';
import config from '../../../config/config';

const API = `${config.API_BASE_URL}/user-profiles`;
const USERS_API = `${config.API_BASE_URL}/users`;

const BLANK = { 
  user_id: '', 
  address: '', 
  id_card: '', 
  emergency_contact: '', 
  gender: 'other', 
  date_of_birth: '' 
};

export default function UserProfiles() {
  const { t } = useLanguage();
  const { notify } = useNotification();

  const [profiles, setProfiles] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  const [modal, setModal] = useState(null); // null | 'add' | 'edit'
  const [form, setForm] = useState(BLANK);
  const [editId, setEditId] = useState(null);

  const [delId, setDelId] = useState(null);
  const [saving, setSaving] = useState(false);

  const fetchProfiles = async () => {
    try {
      setLoading(true);
      const res = await fetch(API);
      const data = await res.json();
      setProfiles(data.list ?? []);
    } catch {
      setError(t('LoadingError') || 'Failed to load profiles.');
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await fetch(USERS_API);
      const data = await res.json();
      setUsers(data.list ?? []);
    } catch (err) {
      console.error('Failed to load users for dropdown', err);
    }
  };

  useEffect(() => { 
    fetchProfiles(); 
    fetchUsers();
  }, []);

  const openAdd = () => {
    setForm(BLANK); setEditId(null); setModal('add');
  };

  const openEdit = profile => {
    setForm({ 
      user_id: profile.user_id, 
      address: profile.address || '', 
      id_card: profile.id_card || '', 
      emergency_contact: profile.emergency_contact || '', 
      gender: profile.gender || 'other', 
      date_of_birth: profile.date_of_birth ? profile.date_of_birth.split('T')[0] : '' 
    });
    setEditId(profile.id); setModal('edit');
  };

  const closeModal = () => setModal(null);

  const handleSave = async e => {
    e.preventDefault();
    setSaving(true);
    try {
      const method = modal === 'add' ? 'POST' : 'PUT';
      const url    = modal === 'add' ? API : `${API}/${editId}`;
      const body   = { ...form };

      const res  = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message ?? 'Error');

      notify(modal === 'add' ? t('ProfileCreated') : t('ProfileUpdated'), 'success');
      closeModal();
      fetchProfiles();
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      const res = await fetch(`${API}/${delId}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Delete failed');
      notify(t('ProfileDeleted'), 'success');
      setDelId(null);
      fetchProfiles();
    } catch (err) {
      notify(err.message || 'Failed to delete profile.', 'error');
    }
  };


  const filtered = profiles.filter(p =>
    p.user_name?.toLowerCase().includes(search.toLowerCase()) ||
    p.id_card?.toLowerCase().includes(search.toLowerCase())
  );

  const inputCls = 'w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-sm text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/40 transition';
  const labelCls = 'block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1';

  return (
    <div className="space-y-5">

      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 p-5 transition-colors">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-800 dark:text-white">{t('UserProfilesTitle')}</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">{t('UserProfilesSubtitle')}</p>
          </div>
          <button
            onClick={openAdd}
            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-xl transition-colors shadow-sm"
          >
            <FileText size={16} />
            {t('AddProfile')}
          </button>
        </div>

        <div className="mt-4 relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder={t('ProfileSearchPlaceholder')}
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-sm text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/40 transition"
          />
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden transition-colors">
        {loading ? (
          <div className="p-10 text-center text-slate-400 dark:text-slate-500 text-sm">{t('LoadingProfiles')}</div>
        ) : error ? (
          <div className="p-10 text-center text-rose-500 text-sm">{error}</div>
        ) : filtered.length === 0 ? (
          <div className="p-10 text-center text-slate-400 dark:text-slate-500 text-sm">{t('NoProfilesFound')}</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-700 text-slate-500 dark:text-slate-400 text-left bg-slate-50/60 dark:bg-slate-800">
                  <th className="py-3 px-5 font-medium">{t('UserCol')}</th>
                  <th className="py-3 px-3 font-medium">{t('IdCard')}</th>
                  <th className="py-3 px-3 font-medium">{t('Gender')}</th>
                  <th className="py-3 px-3 font-medium">{t('EmergencyContact')}</th>
                  <th className="py-3 px-3 font-medium text-right">{t('ActionsCol')}</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(p => (
                  <tr key={p.id} className="border-b border-slate-50 dark:border-slate-700/50 hover:bg-slate-50 dark:hover:bg-slate-700/40 transition-colors">
                    <td className="py-3 px-5">
                      <p className="font-semibold text-slate-800 dark:text-slate-100">{p.user_name || `User ID: ${p.user_id}`}</p>
                      <p className="text-xs text-slate-400 dark:text-slate-500">{p.user_email || ''}</p>
                    </td>
                    <td className="py-3 px-3 text-slate-500 dark:text-slate-400">{p.id_card || '–'}</td>
                    <td className="py-3 px-3 text-slate-500 dark:text-slate-400 capitalize">
                      {p.gender === 'male' ? t('GenderMale') : p.gender === 'female' ? t('GenderFemale') : t('GenderOther')}
                    </td>
                    <td className="py-3 px-3 text-slate-500 dark:text-slate-400">{p.emergency_contact || '–'}</td>
                    <td className="py-3 px-3 text-right">
                      <div className="inline-flex gap-1">
                        <button onClick={() => openEdit(p)} title={t('EditProfile')} className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 transition">
                          <Pencil size={15} />
                        </button>
                        <button onClick={() => setDelId(p.id)} title={t('Delete')} className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/30 transition">
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!loading && !error && (
          <div className="px-5 py-3 border-t border-slate-100 dark:border-slate-700 text-xs text-slate-400 dark:text-slate-500">
             {filtered.length} {t('UserProfiles').toLowerCase()}
          </div>
        )}
      </div>

      <Modal
        isOpen={!!modal}
        onClose={closeModal}
        title={modal === 'add' ? t('AddNewProfile') : t('EditProfile')}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className={labelCls}>{t('LinkedUser')} *</label>
            <select
              required
              value={form.user_id}
              onChange={e => setForm(f => ({ ...f, user_id: e.target.value }))}
              className={inputCls}
            >
              <option value="">-- {t('SelectUser')} --</option>
              {users.map(u => (
                <option key={u.id} value={u.id}>{u.name} ({u.email})</option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelCls}>{t('Address')}</label>
            <textarea
              value={form.address}
              onChange={e => setForm(f => ({ ...f, address: e.target.value }))}
              className={inputCls}
              rows={2}
              placeholder="123 Main St, City"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>{t('IdCard')}</label>
              <input
                value={form.id_card}
                onChange={e => setForm(f => ({ ...f, id_card: e.target.value }))}
                className={inputCls}
                placeholder="ID12345678"
              />
            </div>
            <div>
              <label className={labelCls}>{t('DateOfBirth')}</label>
              <input
                type="date"
                value={form.date_of_birth}
                onChange={e => setForm(f => ({ ...f, date_of_birth: e.target.value }))}
                className={inputCls}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>{t('Gender')}</label>
              <select
                value={form.gender}
                onChange={e => setForm(f => ({ ...f, gender: e.target.value }))}
                className={inputCls}
              >
                <option value="male">{t('GenderMale')}</option>
                <option value="female">{t('GenderFemale')}</option>
                <option value="other">{t('GenderOther')}</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>{t('EmergencyContact')}</label>
              <input
                value={form.emergency_contact}
                onChange={e => setForm(f => ({ ...f, emergency_contact: e.target.value }))}
                className={inputCls}
                placeholder="555-0999"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={closeModal}
              className="px-4 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition"
            >
              {t('Cancel')}
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 text-sm rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-medium transition shadow-sm"
            >
              {saving ? t('Saving') : t('SaveChanges')}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={!!delId}
        onClose={() => setDelId(null)}
        title={t('DeleteProfile')}
      >
        <div className="text-center">
          <div className="w-12 h-12 rounded-full bg-rose-100 dark:bg-rose-900/30 flex items-center justify-center mx-auto mb-3">
            <Trash2 size={22} className="text-rose-600 dark:text-rose-400" />
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-5">{t('DeleteProfileConfirm')}</p>
          <div className="flex gap-2 justify-center">
            <button
              onClick={() => setDelId(null)}
              className="px-4 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition"
            >
              {t('Cancel')}
            </button>
            <button
              onClick={handleDelete}
              className="px-4 py-2 text-sm rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-medium transition shadow-sm"
            >
              {t('Delete')}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
