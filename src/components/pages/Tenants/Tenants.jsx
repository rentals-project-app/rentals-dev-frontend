import { useState, useEffect } from 'react';
import { UserPlus, Calendar, CreditCard, Trash2, User } from 'lucide-react';
import StatusBadge from '../../ui/StatusBadge/StatusBadge';
import Modal from '../../ui/Modal/Modal';
import config from '../../../config/config';
import { useLanguage } from '../../../i18n/LanguageContext';
import { useNotification } from '../../../context/NotificationContext';
import { useUser } from '../../../context/UserContext';


function Avatar({ name }) {
  const initials = name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || '?';
  const colors = ['bg-blue-400 dark:bg-blue-600', 'bg-violet-400 dark:bg-violet-600', 'bg-emerald-400 dark:bg-emerald-600', 'bg-amber-400 dark:bg-amber-600', 'bg-rose-400 dark:bg-rose-600'];
  const color = colors[name?.charCodeAt(0) % colors.length || 0];
  return (
    <div className={`w-10 h-10 rounded-2xl ${color} flex items-center justify-center text-white text-sm font-black shadow-lg shadow-black/10`}>
      {initials}
    </div>
  );
}

const emptyForm = { tenant_id: '', room_id: '', start_date: '', end_date: '', deposit: '' };

export default function Tenants() {
  const { t } = useLanguage();
  const { notify } = useNotification();
  const { hasPermission } = useUser();
  const [list, setList] = useState([]);
  const [users, setUsers] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [delItem, setDelItem] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const fetchData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const headers = { 'Authorization': `Bearer ${token}` };
      const [tenRes, userRes, roomRes] = await Promise.all([
        fetch(`${config.API_BASE_URL}/tenancies`, { headers }),
        fetch(`${config.API_BASE_URL}/users`, { headers }),
        fetch(`${config.API_BASE_URL}/rooms`, { headers })
      ]);
      
      const tenData = await tenRes.json();
      const userData = await userRes.json();
      const roomData = await roomRes.json();
      
      if (tenRes.ok) setList(tenData.list || []);
      if (userRes.ok) setUsers(userData.list || []);
      if (roomRes.ok) setRooms((roomData.list || []).filter(r => r.status === 'available'));
    } catch (err) {
      console.error(err);
      notify(t('ErrorLoadingData') || 'Error loading data', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${config.API_BASE_URL}/tenancies`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(form)
      });
      if (res.ok) {
        setModalOpen(false);
        fetchData();
        notify(t('TenancyCreated'));
      } else {
        const err = await res.json();
        notify(err.message || 'Error', 'error');
      }
    } catch (err) { 
      console.error(err); 
      notify('Connection error', 'error');
    }
  };

  const handleDelete = async () => {
    if (!delItem) return;
    try {
      const res = await fetch(`${config.API_BASE_URL}/tenancies/${delItem.id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) {
        fetchData();
        notify(t('TenancyDeleted'));
        setDelItem(null);
      }
    } catch (err) { 
        console.error(err); 
        notify('Error ending tenancy', 'error');
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 p-6 transition-colors font-sans">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-black text-slate-800 dark:text-white flex items-center gap-2 tracking-tight uppercase">
              <User size={28} className="text-blue-600" /> {t('ActiveTenants')}
            </h2>
            <p className="text-slate-500 dark:text-slate-400 text-sm mt-1 font-medium">{t('TenantsSubtitle')}</p>
          </div>
          {hasPermission('Tenants.Create') && (
            <button
                onClick={() => { setForm(emptyForm); setModalOpen(true); }}
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-black px-6 py-3 rounded-2xl transition-all shadow-xl shadow-blue-600/20 active:scale-95"
              >
                <UserPlus size={18} /> {t('AddTenancy')}
              </button>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-700 text-slate-400 dark:text-slate-500 text-left">
                <th className="py-4 pr-4 font-bold uppercase tracking-widest text-[10px]">{t('ResidentInfo') || 'Resident Info'}</th>
                <th className="py-4 pr-4 font-bold uppercase tracking-widest text-[10px]">{t('Room') || 'Room'} / {t('Buildings')}</th>
                <th className="py-4 pr-4 font-bold uppercase tracking-widest text-[10px]">{t('LeasePeriod') || 'Lease Period'}</th>
                <th className="py-4 pr-4 font-bold uppercase tracking-widest text-[10px]">{t('Amount')}</th>
                <th className="py-4 font-bold uppercase tracking-widest text-[10px]">{t('Status')}</th>
                <th className="py-4 font-bold uppercase tracking-widest text-[10px] text-right">{t('Actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 dark:divide-slate-700/30">
              {loading ? (
                <tr><td colSpan="6" className="py-12 text-center text-slate-400 font-bold italic tracking-wide">{t('Loading')}</td></tr>
              ) : list.length === 0 ? (
                <tr><td colSpan="6" className="py-12 text-center text-slate-400 font-bold italic tracking-wide">{t('NoData')}</td></tr>
              ) : list.map(t_item => (
                <tr key={t_item.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-700/20 transition-colors group">
                  <td className="py-5 pr-4">
                    <div className="flex items-center gap-4">
                      <Avatar name={t_item.tenant_name} />
                      <div>
                        <div className="font-black text-slate-800 dark:text-slate-200 text-base leading-tight mb-0.5">{t_item.tenant_name}</div>
                        <div className="text-[11px] font-bold text-slate-400 dark:text-slate-500 bg-slate-100 dark:bg-slate-900 px-2 py-0.5 rounded flex items-center gap-1.5 w-fit">
                          {t_item.tenant_phone || 'NO PHONE'}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="py-5 pr-4">
                    <div className="flex flex-col">
                      <span className="font-black text-blue-600 dark:text-blue-400 text-base">RM {t_item.room_number}</span>
                      <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-tight">{t_item.building_name}</span>
                    </div>
                  </td>
                  <td className="py-5 pr-4">
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300 font-black text-xs">
                        <Calendar size={12} className="text-blue-500" />
                        {new Date(t_item.start_date).toLocaleDateString('en-GB')} - {new Date(t_item.end_date).toLocaleDateString('en-GB')}
                      </div>
                    </div>
                  </td>
                  <td className="py-5 pr-4">
                    <div className="flex items-center gap-1.5 font-black text-slate-800 dark:text-slate-200">
                      <CreditCard size={14} className="text-emerald-500" />
                      ${t_item.deposit || '0.00'}
                    </div>
                  </td>
                  <td className="py-5 pr-4"><StatusBadge status={t_item.status} /></td>
                  <td className="py-5 text-right">
                    {hasPermission('Tenants.Remove') && (
                      <button 
                        onClick={() => setDelItem(t_item)}
                        className="p-2.5 bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 rounded-2xl hover:bg-rose-100 dark:hover:bg-rose-500/20 transition-all opacity-0 group-hover:opacity-100 active:scale-90"
                        title={t('Delete')}
                      >
                        <Trash2 size={18} />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={t('AddTenancy')}>
        <form onSubmit={handleSubmit} className="space-y-6 px-1">
          <div className="grid gap-6">
            <div className="space-y-2">
              <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest ml-1">{t('SelectUser')}</label>
              <select
                required
                value={form.tenant_id}
                onChange={e => setForm(f => ({ ...f, tenant_id: e.target.value }))}
                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl px-4 py-4 text-sm text-slate-800 dark:text-slate-200 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-black"
              >
                <option value="">{t('SelectManager')}...</option>
                {users.map(u => (
                  <option key={u.id} value={u.id}>{u.name} ({u.email})</option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest ml-1">{t('Rooms')}</label>
              <select
                required
                value={form.room_id}
                onChange={e => setForm(f => ({ ...f, room_id: e.target.value }))}
                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl px-4 py-4 text-sm text-slate-800 dark:text-slate-200 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-black"
              >
                <option value="">{t('NoData')}...</option>
                {rooms.map(r => (
                  <option key={r.id} value={r.id}>{r.building_name} - RM {r.room_number}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest ml-1 text-blue-500">{t('LeasePeriod')} (Start)</label>
              <input
                type="date"
                required
                value={form.start_date}
                onChange={e => setForm(f => ({ ...f, start_date: e.target.value }))}
                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl px-4 py-4 text-sm text-slate-800 dark:text-slate-200 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-black"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest ml-1 text-rose-500">{t('LeasePeriod')} (End)</label>
              <input
                type="date"
                required
                value={form.end_date}
                onChange={e => setForm(f => ({ ...f, end_date: e.target.value }))}
                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl px-4 py-4 text-sm text-slate-800 dark:text-slate-200 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-black"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest ml-1">{t('Amount')} ($)</label>
            <input
              type="number"
              required
              placeholder="0.00"
              value={form.deposit}
              onChange={e => setForm(f => ({ ...f, deposit: e.target.value }))}
              className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl px-4 py-4 text-sm text-slate-800 dark:text-slate-200 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-black text-emerald-500"
            />
          </div>

          <div className="flex justify-end gap-3 pt-6 border-t border-slate-100 dark:border-slate-700/50">
            <button type="button" onClick={() => setModalOpen(false)}
              className="px-6 py-4 rounded-2xl text-sm font-black text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition-colors">
              {t('Cancel')}
            </button>
            <button type="submit"
              className="px-8 py-4 rounded-2xl bg-blue-600 text-white text-sm font-black hover:bg-blue-700 shadow-2xl shadow-blue-600/20 active:scale-95 transition-all">
              {t('Create')}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal 
        isOpen={!!delItem} 
        onClose={() => setDelItem(null)} 
        title={t('DeleteTenancy')}
      >
        <div className="text-center p-2">
          <div className="w-16 h-16 rounded-full bg-rose-50 dark:bg-rose-900/30 flex items-center justify-center mx-auto mb-4 text-rose-600 dark:text-rose-400">
            <Trash2 size={32} />
          </div>
          <h3 className="text-lg font-black text-slate-800 dark:text-white mb-2">{t('DeleteTenancy')}</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-8 leading-relaxed">
            {t('DeleteTenancyConfirm')}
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
