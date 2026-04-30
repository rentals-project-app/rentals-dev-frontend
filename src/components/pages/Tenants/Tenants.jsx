import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { UserPlus, Calendar, CreditCard, Trash2, User, Phone, MapPin, DollarSign, Building2, Clock, Shield, DoorOpen, CalendarDays, Wallet } from 'lucide-react';
import StatusBadge from '../../ui/StatusBadge/StatusBadge';
import Modal from '../../ui/Modal/Modal';
import Pagination from '../../ui/Pagination/Pagination';
import config from '../../../config/config';
import { useLanguage } from '../../../i18n/LanguageContext';
import { formatDateDDMMYY } from '../../../utils/dateUtils';
import { useNotification } from '../../../context/NotificationContext';
import { useUser } from '../../../context/UserContext';

function Avatar({ name, size = 'md' }) {
  const initials = name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || '?';
  const colors = ['from-blue-500 to-indigo-600', 'from-violet-500 to-purple-600', 'from-emerald-500 to-teal-600', 'from-amber-500 to-orange-600', 'from-rose-500 to-pink-600'];
  const color = colors[name?.charCodeAt(0) % colors.length || 0];
  const sizeClass = size === 'lg' ? 'w-14 h-14 text-lg' : 'w-10 h-10 text-sm';
  return (
    <div className={`${sizeClass} rounded-2xl bg-gradient-to-br ${color} flex items-center justify-center text-white font-black shadow-lg`}>
      {initials}
    </div>
  );
}

const emptyForm = { tenant_id: '', room_id: '', start_date: '', end_date: '', deposit: '' };

export default function Tenants() {
  const { t, language } = useLanguage();
  const { notify } = useNotification();
  const { hasPermission } = useUser();
  const [list, setList] = useState([]);
  const [users, setUsers] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [delItem, setDelItem] = useState(null);
  const [form, setForm] = useState(emptyForm);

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
      const [tenRes, userRes, roomRes] = await Promise.all([
        fetch(`${config.API_BASE_URL}/tenancies?page=${p}&limit=${pagination.limit}&search=${search}`, { headers }),
        fetch(`${config.API_BASE_URL}/users`, { headers }),
        fetch(`${config.API_BASE_URL}/rooms`, { headers })
      ]);
      
      const tenData = await tenRes.json();
      const userData = await userRes.json();
      const roomData = await roomRes.json();
      
      if (tenRes.ok) {
        setList(tenData.list || []);
        setPagination({
          total: tenData.total,
          totalPages: tenData.totalPages,
          limit: tenData.limit
        });
      }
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
    if (page !== 1) setPage(1);
    else fetchData(1);
  }, [search]);

  useEffect(() => {
    fetchData(page);
  }, [page]);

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

  const handleCheckout = async (tenancyId) => {
    try {
      const res = await fetch(`${config.API_BASE_URL}/tenancies/${tenancyId}/checkout`, {
        method: 'PATCH',
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) {
        fetchData();
        notify('Tenant checked out successfully');
      } else {
        const err = await res.json();
        notify(err.message || 'Checkout failed', 'error');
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

  const activeCount = list.filter(t => t.status === 'active').length;
  const endedCount = list.filter(t => t.status === 'ended').length;

  return (
    <div className="space-y-6 w-full pb-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-800 dark:text-white flex items-center gap-2 tracking-tight">
            <User size={28} className="text-blue-600" /> {t('ActiveTenants')}
          </h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">{t('TenantsSubtitle')}</p>
        </div>
        {hasPermission('Tenants.Create') && (
          <button
            onClick={() => { setForm(emptyForm); setModalOpen(true); }}
            className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white text-sm font-bold px-5 py-2.5 rounded-xl transition-all shadow-lg shadow-blue-500/25 active:scale-95"
          >
            <UserPlus size={18} /> {t('AddTenancy')}
          </button>
        )}
      </div>

      {/* Stats */}
      {list.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8 animate-fade-in-up stagger-1">
          
          {/* Card 1 – Total */}
          <div className="group relative bg-gradient-to-br from-sky-400 via-blue-500 to-indigo-600 rounded-2xl p-5 overflow-hidden transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl cursor-default h-full flex items-center gap-4"
               style={{ boxShadow: '0 8px 32px -4px rgba(59,130,246,0.35)' }}>
            <div className="absolute -top-4 -right-4 w-24 h-24 rounded-full bg-white/10 transition-transform duration-500 group-hover:scale-125" />
            <div className="relative z-10 w-12 h-12 rounded-xl bg-white/20 backdrop-blur-sm border border-white/30 flex items-center justify-center text-white shadow-lg animate-[bounce_3s_infinite] flex-shrink-0">
              <User size={24} strokeWidth={2} />
            </div>
            <div className="relative z-10">
              <div className="text-[10px] font-black text-white/70 uppercase tracking-widest leading-none mb-0.5">{t('Total')}</div>
              <div className="text-2xl font-black text-white tracking-tight drop-shadow-sm">{list.length}</div>
            </div>
          </div>

          {/* Card 2 – Active */}
          <div className="group relative bg-gradient-to-br from-emerald-400 via-emerald-500 to-teal-600 rounded-2xl p-5 overflow-hidden transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl cursor-default h-full flex items-center gap-4"
               style={{ boxShadow: '0 8px 32px -4px rgba(16,185,129,0.35)' }}>
            <div className="absolute -top-4 -right-4 w-24 h-24 rounded-full bg-white/10 transition-transform duration-500 group-hover:scale-125" />
            <div className="relative z-10 w-12 h-12 rounded-xl bg-white/20 backdrop-blur-sm border border-white/30 flex items-center justify-center text-white shadow-lg animate-[bounce_3s_infinite] flex-shrink-0">
              <Shield size={24} strokeWidth={2} />
            </div>
            <div className="relative z-10">
              <div className="text-[10px] font-black text-white/70 uppercase tracking-widest leading-none mb-0.5">{t('Active')}</div>
              <div className="text-2xl font-black text-white tracking-tight drop-shadow-sm">{activeCount}</div>
            </div>
          </div>

          {/* Card 3 – Ended */}
          <div className="group relative bg-gradient-to-br from-slate-400 via-slate-500 to-slate-600 rounded-2xl p-5 overflow-hidden transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl cursor-default h-full flex items-center gap-4"
               style={{ boxShadow: '0 8px 32px -4px rgba(100,116,139,0.35)' }}>
            <div className="absolute -top-4 -right-4 w-24 h-24 rounded-full bg-white/10 transition-transform duration-500 group-hover:scale-125" />
            <div className="relative z-10 w-12 h-12 rounded-xl bg-white/20 backdrop-blur-sm border border-white/30 flex items-center justify-center text-white shadow-lg animate-[bounce_3s_infinite] flex-shrink-0">
              <Clock size={24} strokeWidth={2} />
            </div>
            <div className="relative z-10">
              <div className="text-[10px] font-black text-white/70 uppercase tracking-widest leading-none mb-0.5">{t('Ended')}</div>
              <div className="text-2xl font-black text-white tracking-tight drop-shadow-sm">{endedCount}</div>
            </div>
          </div>

        </div>
      )}

      {/* Cards Grid */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <div className="relative">
            <div className="w-10 h-10 border-[3px] border-blue-200 dark:border-blue-800 rounded-full" />
            <div className="absolute inset-0 w-10 h-10 border-[3px] border-blue-600 border-t-transparent rounded-full animate-spin" />
          </div>
          <p className="text-xs text-slate-400 font-semibold">{t('Loading')}</p>
        </div>
      ) : list.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-20 h-20 bg-slate-50 dark:bg-slate-800 rounded-2xl flex items-center justify-center text-slate-300 dark:text-slate-600 mb-4">
            <User size={36} />
          </div>
          <p className="text-sm text-slate-400 font-semibold">{t('NoData')}</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {list.map((t_item, index) => {
              const totalAmount = (Number(t_item.rent_price) || 0) + (Number(t_item.deposit) || 0);
              return (
                <div
                  key={t_item.id}
                  className={`group bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700/50 overflow-hidden shadow-premium hover:shadow-premium-lg hover:-translate-y-1 hover:scale-[1.02] transition-all duration-300 animate-fade-in-up stagger-${Math.min(index + 1, 6)}`}
                >
                  {/* Card Header */}
                  <div className="p-5 flex items-start gap-4">
                    <Avatar name={t_item.tenant_name} size="lg" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <h3 className="text-base font-black text-slate-800 dark:text-white truncate">{t_item.tenant_name}</h3>
                        <StatusBadge status={t_item.status} />
                      </div>
                      <div className="flex items-center gap-3 mt-1.5">
                        <span className="flex items-center gap-1 text-[11px] text-slate-400 font-medium">
                          <Phone size={11} /> {t_item.tenant_phone || 'N/A'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Room Info */}
                  <div className="mx-5 p-3 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-slate-100 dark:border-slate-700/50 flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-50 dark:bg-blue-500/10 rounded-lg flex items-center justify-center text-blue-600 dark:text-blue-400 flex-shrink-0">
                      <Building2 size={18} />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-800 dark:text-white">RM {t_item.room_number}</p>
                      <p className="text-[10px] text-slate-400 font-medium">{t_item.building_name}</p>
                    </div>
                  </div>

                  {/* Lease Period */}
                  <div className="px-5 pt-4">
                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-medium">
                      <Clock size={12} className="text-slate-400" />
                      {formatDateDDMMYY(t_item.start_date, language)} — {formatDateDDMMYY(t_item.end_date, language)}
                    </div>
                  </div>

                  {/* Amount */}
                  <div className="px-5 pt-3 pb-4">
                    <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-700/50">
                      <div>
                        <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">{t('Total')}</p>
                        <p className="text-xl font-black text-blue-600 dark:text-blue-400">${totalAmount.toLocaleString()}</p>
                      </div>
                      <div className="text-right text-[10px] text-slate-400">
                        <p className="font-medium">${Number(t_item.rent_price || 0).toLocaleString()} <span className="text-slate-300">{t('rent') || t('Rent').toLowerCase()}</span></p>
                        <p className="font-medium">${Number(t_item.deposit || 0).toLocaleString()} <span className="text-slate-300">{t('deposit') || t('Deposit').toLowerCase()}</span></p>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="px-5 pb-4 space-y-2">
                    {t_item.status === 'active' && new Date(t_item.end_date) <= new Date() && (
                      <button 
                        onClick={() => handleCheckout(t_item.id)}
                        className="w-full flex items-center justify-center gap-2 py-2.5 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-xl text-xs font-bold hover:bg-emerald-100 dark:hover:bg-emerald-500/20 transition-all active:scale-95"
                      >
                        <DoorOpen size={14} /> {t('Checkout')}
                      </button>
                    )}
                    {hasPermission('Tenants.Remove') && (
                      <button 
                        onClick={() => setDelItem(t_item)}
                        className="w-full flex items-center justify-center gap-2 py-2.5 bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 rounded-xl text-xs font-bold hover:bg-rose-100 dark:hover:bg-rose-500/20 transition-all active:scale-95"
                      >
                        <Trash2 size={14} /> {t('Delete')}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
          
          <Pagination 
            currentPage={page}
            totalPages={pagination.totalPages}
            onPageChange={setPage}
          />
        </>
      )}

      {/* Create Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={t('AddTenancy')} size="max-w-4xl">
        <form onSubmit={handleSubmit} className="space-y-8 px-1">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
            {/* Selection Column */}
            <div className="space-y-6">
              <label className="text-[11px] font-black uppercase text-slate-400 tracking-widest ml-1 flex items-center gap-2">
                <User size={12} className="text-blue-500" /> Member & Space
              </label>
              
              <div className="space-y-4">
                <div className="space-y-2">
                  <div className="relative group">
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors pointer-events-none">
                      <User size={18} />
                    </div>
                    <select
                      required
                      value={form.tenant_id}
                      onChange={e => setForm(f => ({ ...f, tenant_id: e.target.value }))}
                      className="w-full bg-slate-50/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-2xl pl-12 pr-4 py-3.5 text-sm text-slate-800 dark:text-slate-200 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-bold appearance-none cursor-pointer"
                    >
                      <option value="">{t('SelectUser')}...</option>
                      {users.map(u => (
                        <option key={u.id} value={u.id}>{u.name} ({u.email})</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="relative group">
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors pointer-events-none">
                      <Building2 size={18} />
                    </div>
                    <select
                      required
                      value={form.room_id}
                      onChange={e => setForm(f => ({ ...f, room_id: e.target.value }))}
                      className="w-full bg-slate-50/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-2xl pl-12 pr-4 py-3.5 text-sm text-slate-800 dark:text-slate-200 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-bold appearance-none cursor-pointer"
                    >
                      <option value="">{t('SelectRoom') || 'Select Room'}...</option>
                      {rooms.map(r => (
                        <option key={r.id} value={r.id}>{r.building_name} - RM {r.room_number}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            </div>

            {/* Lease Details Column */}
            <div className="space-y-6">
              <label className="text-[11px] font-black uppercase text-slate-400 tracking-widest ml-1 flex items-center gap-2">
                <CalendarDays size={12} className="text-blue-500" /> Lease & Financials
              </label>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Start Date</label>
                    <div className="relative group">
                      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-500 transition-colors">
                        <Calendar size={16} />
                      </div>
                      <input
                        type="date"
                        required
                        value={form.start_date}
                        onChange={e => setForm(f => ({ ...f, start_date: e.target.value }))}
                        className="w-full bg-slate-50/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-2xl pl-12 pr-4 py-3 text-sm text-slate-800 dark:text-slate-200 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-black"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">End Date</label>
                    <div className="relative group">
                      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-rose-500 transition-colors">
                        <Clock size={16} />
                      </div>
                      <input
                        type="date"
                        required
                        value={form.end_date}
                        onChange={e => setForm(f => ({ ...f, end_date: e.target.value }))}
                        className="w-full bg-slate-50/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-2xl pl-12 pr-4 py-3 text-sm text-slate-800 dark:text-slate-200 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-black"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Security Deposit</label>
                  <div className="relative group">
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-emerald-500 transition-colors">
                      <DollarSign size={18} />
                    </div>
                    <input
                      type="number"
                      required
                      placeholder="0.00"
                      value={form.deposit}
                      onChange={e => setForm(f => ({ ...f, deposit: e.target.value }))}
                      className="w-full bg-slate-50/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-2xl pl-12 pr-4 py-4 text-sm text-slate-800 dark:text-slate-200 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-black placeholder:font-medium"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex gap-4 pt-4 border-t border-slate-100 dark:border-slate-700">
            <button type="button" onClick={() => setModalOpen(false)}
              className="flex-1 py-4 rounded-[2rem] text-sm font-black text-slate-500 bg-slate-50 dark:bg-slate-900 hover:bg-slate-100 transition-all">
              {t('Cancel')}
            </button>
            <button type="submit"
              className="flex-[2] py-4 rounded-[2rem] bg-blue-600 text-white text-sm font-black uppercase tracking-widest hover:bg-blue-700 shadow-xl shadow-blue-600/20 active:scale-95 transition-all">
              {t('CreateTenancy') || 'Finalize Agreement'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal isOpen={!!delItem} onClose={() => setDelItem(null)} title={t('DeleteTenancy')}>
        <div className="text-center p-2">
          <div className="w-20 h-20 rounded-full bg-rose-50 dark:bg-rose-900/30 flex items-center justify-center mx-auto mb-6 text-rose-600 dark:text-rose-400 border-4 border-white dark:border-slate-800 shadow-xl">
            <Trash2 size={40} />
          </div>
          <h3 className="text-xl font-black text-slate-800 dark:text-white mb-2">{t('DeleteTenancy')}</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-8 leading-relaxed max-w-[280px] mx-auto font-medium">
            Are you sure you want to end this tenancy? This action will remove the tenant from the room immediately.
          </p>
          <div className="flex gap-3">
            <button 
              onClick={() => setDelItem(null)}
              className="flex-1 py-4 bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold rounded-2xl transition-all"
            >
              {t('Cancel')}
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
