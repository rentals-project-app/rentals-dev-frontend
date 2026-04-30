import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { UserPlus, Pencil, Trash2, Eye, Search, Building, User, Users, Mail, Phone, MapPin, Landmark, Hash, QrCode, ShieldCheck, CreditCard, Activity } from 'lucide-react';
import Modal from '../../ui/Modal/Modal';
import Pagination from '../../ui/Pagination/Pagination';
import { useLanguage } from '../../../i18n/LanguageContext';
import { useNotification } from '../../../context/NotificationContext';
import { useUser } from '../../../context/UserContext';
import config from '../../../config/config';

const API = `${config.API_BASE_URL}/owners`;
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
    inactive: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400',
  };
  return <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${map[status] || 'bg-slate-100 text-slate-500'}`}>{status}</span>;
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

const FormActions = ({ saving, text, cancel }) => {
  const { t } = useLanguage();
  return (
    <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-700">
      <button 
        type="button" 
        onClick={cancel} 
        className="px-6 py-3 text-sm font-bold rounded-2xl text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors"
      >
        {t('Cancel')}
      </button>
      <button 
        type="submit" 
        disabled={saving} 
        className="px-10 py-3 text-sm rounded-2xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-black shadow-xl shadow-blue-600/20 active:scale-95 transition-all"
      >
        {saving ? (t('Saving') || 'Saving...') : text}
      </button>
    </div>
  )
};

const BLANK_OWNER = { company_name: '', contact_name: '', phone: '', email: '', address: '', bank_name: '', bank_account_number: '', bank_account_name: '', bank_qr_code: null, status: 'active' };

export default function Owners() {
  const { t } = useLanguage();
  const { hasPermission } = useUser();
  const [owners, setOwners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(BLANK_OWNER);
  const [activeOwner, setActiveOwner] = useState(null);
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

  const fetchData = async (p = page) => {
    try {
      setLoading(true);
      const res = await fetch(`${API}?page=${p}&limit=${pagination.limit}&search=${search}`, { headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` } });
      const data = await res.json();
      if (res.ok) {
        setOwners(data.list || []);
        setPagination({
          total: data.total,
          totalPages: data.totalPages,
          limit: data.limit
        });
      }
    } catch {
      notify(t('FailedToLoadUsers') || "Failed to load owners", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (page !== 1) setPage(1);
    else fetchData(1);
  }, [search]);

  useEffect(() => { fetchData(page); }, [page]);

  const openAppModal = (type, user = null) => {
    setActiveOwner(user); 
    setModal(type);
    if (!user) {
      setForm({ ...BLANK_OWNER });
    } else {
      setForm({ ...BLANK_OWNER, ...user });
    }
  };
  const close = () => setModal(null);

  const handleSave = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      const isAdd = modal === 'add';
      const url = isAdd ? API : `${API}/${activeOwner.id}`;
      const formData = new FormData();
      Object.keys(form).forEach(key => {
        if (form[key] !== null && form[key] !== undefined) {
          formData.append(key, form[key]);
        }
      });

      const options = {
        method: isAdd ? 'POST' : 'PUT',
        headers: { 
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: formData
      };

      const res = await fetch(url, options);
      if (!res.ok) throw new Error((await res.json()).message || 'Error');

      notify(isAdd ? t('OwnerCreatedSuccess') : t('OwnerUpdatedSuccess'), 'success');
      close(); fetchData();
    } catch (err) { notify(err.message, 'error'); } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    try {
      await fetch(`${API}/${activeOwner.id}`, { method: 'DELETE', headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` } });
      notify(t('OwnerRemoved') || "Owner removed", 'warning');
      close(); fetchData();
    } catch { notify(t('FailedToDeleteUser') || 'Failed to delete owner', 'error'); }
  };

  const filtered = owners.filter(u => `${u.contact_name} ${u.company_name} ${u.email} ${u.phone}`.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-5">
      {/* ── Stat Cards ────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Total Owners */}
        <div className="group relative bg-gradient-to-br from-sky-400 via-blue-500 to-indigo-600 rounded-2xl p-5 overflow-hidden transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl cursor-default h-full flex items-center gap-4"
             style={{ boxShadow: '0 8px 32px -4px rgba(59,130,246,0.35)' }}>
          <div className="absolute -top-4 -right-4 w-24 h-24 rounded-full bg-white/10 transition-transform duration-500 group-hover:scale-125" />
          <div className="relative z-10 w-12 h-12 rounded-xl bg-white/20 backdrop-blur-sm border border-white/30 flex items-center justify-center text-white shadow-lg flex-shrink-0 animate-[bounce_3s_infinite]">
            <Users size={24} strokeWidth={2} />
          </div>
          <div className="relative z-10">
            <p className="text-[10px] font-black text-white/70 uppercase tracking-widest mb-0.5">{t('TotalOwners') || 'Total Owners'}</p>
            <p className="text-2xl font-black text-white tracking-tight drop-shadow-sm">{pagination.total}</p>
          </div>
        </div>

        {/* Active Owners */}
        <div className="group relative bg-gradient-to-br from-emerald-400 via-emerald-500 to-teal-600 rounded-2xl p-5 overflow-hidden transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl cursor-default h-full flex items-center gap-4"
             style={{ boxShadow: '0 8px 32px -4px rgba(16,185,129,0.35)' }}>
          <div className="absolute -top-4 -right-4 w-24 h-24 rounded-full bg-white/10 transition-transform duration-500 group-hover:scale-125" />
          <div className="relative z-10 w-12 h-12 rounded-xl bg-white/20 backdrop-blur-sm border border-white/30 flex items-center justify-center text-white shadow-lg flex-shrink-0 animate-[bounce_3s_infinite]">
            <ShieldCheck size={24} strokeWidth={2} />
          </div>
          <div className="relative z-10">
            <p className="text-[10px] font-black text-white/70 uppercase tracking-widest mb-0.5">{t('StatusActive')}</p>
            <p className="text-2xl font-black text-white tracking-tight drop-shadow-sm">{owners.filter(o => o.status === 'active').length}</p>
          </div>
        </div>

        {/* Inactive Owners */}
        <div className="group relative bg-gradient-to-br from-amber-400 via-orange-500 to-rose-600 rounded-2xl p-5 overflow-hidden transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl cursor-default h-full flex items-center gap-4"
             style={{ boxShadow: '0 8px 32px -4px rgba(245,158,11,0.35)' }}>
          <div className="absolute -top-4 -right-4 w-24 h-24 rounded-full bg-white/10 transition-transform duration-500 group-hover:scale-125" />
          <div className="relative z-10 w-12 h-12 rounded-xl bg-white/20 backdrop-blur-sm border border-white/30 flex items-center justify-center text-white shadow-lg flex-shrink-0 animate-[bounce_3s_infinite]">
            <Activity size={24} strokeWidth={2} />
          </div>
          <div className="relative z-10">
            <p className="text-[10px] font-black text-white/70 uppercase tracking-widest mb-0.5">{t('StatusInactive')}</p>
            <p className="text-2xl font-black text-white tracking-tight drop-shadow-sm">{owners.filter(o => o.status === 'inactive').length}</p>
          </div>
        </div>
      </div>
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 p-5">
        <div className="flex justify-between items-center gap-3">
          <div>
            <h2 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2"><Building size={20} className="text-blue-600"/> {t('PropertyOwners')}</h2>
            <p className="text-sm text-slate-500 mt-1">{t('OwnersSubtitle') || "Manage property owner profiles."}</p>
          </div>
          {hasPermission('Users.Create') && (
            <button onClick={() => openAppModal('add')} className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-xl shadow-sm"><UserPlus size={16} />{t('AddOwner')}</button>
          )}
        </div>
        <div className="mt-5 relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder={t('SearchOwners')} className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700/50 text-sm text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/40" />
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
        {loading || !filtered.length ? (
          <div className="p-10 text-center text-slate-400 text-sm">{loading ? t('LoadingOwners') : t('NoOwnersFound')}</div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-blue-600 dark:bg-blue-700 text-white text-left uppercase tracking-[0.2em] text-[10px] font-black shadow-lg">
                    <th className="py-5 px-6 rounded-tl-3xl">{t('OwnerContact')}</th>
                    <th className="py-5 pr-4 text-blue-50">{t('PhoneEmail')}</th>
                    <th className="py-5 pr-4 text-blue-50">{t('AddressCompany')}</th>
                    <th className="py-5 pr-4 text-blue-50">{t('Status')}</th>
                    <th className="py-5 px-6 text-right rounded-tr-3xl text-blue-50">{t('ActionsCol')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y-2 divide-slate-100 dark:divide-slate-800/50">
                  {filtered.map(u => (
                    <tr key={u.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/40 transition-colors group">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <Avatar name={u.contact_name} />
                          <div>
                            <p className="font-semibold text-slate-800 dark:text-slate-100">{u.contact_name}</p>
                            <span className="text-[10px] bg-amber-50 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400 px-1.5 py-0.5 rounded uppercase font-bold mt-0.5 inline-block">OWNER</span>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <p className="text-slate-700 dark:text-slate-300 font-medium">{u.phone || '–'}</p>
                        <p className="text-xs text-slate-400">{u.email}</p>
                      </td>
                      <td className="py-3 px-4 text-slate-500 dark:text-slate-400 max-w-[200px]">
                        <p className="font-medium text-slate-700 dark:text-slate-300">{u.company_name || '–'}</p>
                        <p className="text-xs truncate">{u.address}</p>
                      </td>
                      <td className="py-3 px-4"><StatusBadge status={u.status} /></td>
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex gap-1">
                          <button onClick={() => openAppModal('view', u)} className="p-1.5 rounded-lg text-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-900/30"><Eye size={15} /></button>
                          {hasPermission('Users.Update') && <button onClick={() => openAppModal('edit', u)} className="p-1.5 rounded-lg text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/30"><Pencil size={15} /></button>}
                          {hasPermission('Users.Remove') && <button onClick={() => openAppModal('delete', u)} className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/30"><Trash2 size={15} /></button>}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <Pagination 
              currentPage={page}
              totalPages={pagination.totalPages}
              onPageChange={setPage}
            />
          </>
        )}
      </div>

      {modal === 'view' && activeOwner && (
        <Modal isOpen={true} onClose={close} title={t('ViewProfile')} size="max-w-4xl">
          <div className="space-y-8 px-1">
            <div className="flex flex-col md:flex-row md:items-center gap-6 p-6 bg-slate-50 dark:bg-slate-900/50 rounded-[2rem] border border-slate-100 dark:border-slate-700">
              <Avatar name={activeOwner.contact_name} size="w-20 h-20" text="text-2xl" />
              <div className="flex-1">
                <div className="flex items-center gap-3">
                  <h3 className="text-2xl font-black text-slate-800 dark:text-white">{activeOwner.contact_name}</h3>
                  <StatusBadge status={activeOwner.status} />
                </div>
                <div className="flex flex-wrap items-center gap-x-6 gap-y-2 mt-2">
                  <p className="text-sm font-bold text-slate-500 flex items-center gap-2"><Mail size={14} className="text-blue-500" /> {activeOwner.email}</p>
                  <p className="text-sm font-bold text-slate-500 flex items-center gap-2"><Phone size={14} className="text-blue-500" /> {activeOwner.phone || '–'}</p>
                  <p className="text-sm font-bold text-slate-500 flex items-center gap-2"><Building size={14} className="text-blue-500" /> {activeOwner.company_name || '–'}</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Profile Details */}
              <div className="space-y-6">
                <div>
                  <h4 className="text-[11px] font-black uppercase text-slate-400 tracking-widest mb-4 flex items-center gap-2">
                    <MapPin size={12} className="text-blue-500" /> {t('AddressDetails') || 'Address Details'}
                  </h4>
                  <div className="p-5 bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm min-h-[100px]">
                    <p className="text-sm font-bold text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
                      {activeOwner.address || 'No address specified.'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Banking Info */}
              <div className="space-y-6">
                <h4 className="text-[11px] font-black uppercase text-slate-400 tracking-widest mb-4 flex items-center gap-2">
                  <Landmark size={12} className="text-blue-500" /> {t('BankingInfo')}
                </h4>
                <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm divide-y divide-slate-50 dark:divide-slate-700/50">
                  <div className="p-4 flex justify-between items-center group">
                    <span className="text-xs font-bold text-slate-400">Bank Name</span>
                    <span className="text-sm font-black text-slate-800 dark:text-white uppercase tracking-tight">{activeOwner.bank_name || '–'}</span>
                  </div>
                  <div className="p-4 flex justify-between items-center bg-slate-50/30 dark:bg-slate-900/20 group">
                    <span className="text-xs font-bold text-slate-400">Account Name</span>
                    <span className="text-sm font-black text-slate-800 dark:text-white tracking-tight">{activeOwner.bank_account_name || '–'}</span>
                  </div>
                  <div className="p-4 flex justify-between items-center group">
                    <span className="text-xs font-bold text-slate-400">Account Number</span>
                    <span className="text-sm font-black text-blue-600 dark:text-blue-400 tracking-tighter">{activeOwner.bank_account_number || '–'}</span>
                  </div>
                </div>

                {activeOwner.bank_qr_code && (
                  <div className="mt-6">
                    <div className="bg-white p-3 rounded-[2rem] border-2 border-slate-50 dark:border-slate-700 inline-block shadow-2xl transition-transform hover:scale-105 cursor-zoom-in" onClick={() => window.open(`${config.IMAGE_BASE_URL}/${activeOwner.bank_qr_code}`)}>
                      <img 
                        src={`${config.IMAGE_BASE_URL}/${activeOwner.bank_qr_code}`} 
                        alt="Bank QR" 
                        className="max-w-[160px] h-auto rounded-2xl"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </Modal>
      )}

      {(modal === 'add' || modal === 'edit') && (
        <Modal 
          isOpen={true} 
          onClose={close} 
          title={modal === 'add' ? t('AddOwner') : t('EditOwner')}
          size="max-w-4xl"
        >
          <form onSubmit={handleSave} className="space-y-8 px-1">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
              {/* Identity & Contact */}
              <div className="space-y-6">
                <label className="text-[11px] font-black uppercase text-slate-400 tracking-widest ml-1 flex items-center gap-2">
                  <User size={12} className="text-blue-500" /> Identity & Contact
                </label>
                
                <div className="space-y-4">
                  <div className="relative group">
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors">
                      <User size={18} />
                    </div>
                    <input
                      required
                      placeholder={t('FullName') || "Contact Full Name"}
                      value={form.contact_name}
                      onChange={e => setForm(f => ({ ...f, contact_name: e.target.value }))}
                      className="w-full bg-slate-50/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-2xl pl-12 pr-4 py-3.5 text-sm text-slate-800 dark:text-slate-200 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-bold placeholder:font-medium"
                    />
                  </div>

                  <div className="relative group">
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors">
                      <Building size={18} />
                    </div>
                    <input
                      placeholder="Company Name (Optional)"
                      value={form.company_name}
                      onChange={e => setForm(f => ({ ...f, company_name: e.target.value }))}
                      className="w-full bg-slate-50/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-2xl pl-12 pr-4 py-3.5 text-sm text-slate-800 dark:text-slate-200 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-bold placeholder:font-medium"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="relative group">
                      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors">
                        <Phone size={18} />
                      </div>
                      <input
                        placeholder={t('Phone')}
                        value={form.phone}
                        onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                        className="w-full bg-slate-50/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-2xl pl-12 pr-4 py-3.5 text-sm text-slate-800 dark:text-slate-200 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-bold"
                      />
                    </div>
                    <div className="relative group">
                      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors">
                        <Mail size={18} />
                      </div>
                      <input
                        type="email"
                        placeholder={t('Email')}
                        value={form.email}
                        onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                        className="w-full bg-slate-50/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-2xl pl-12 pr-4 py-3.5 text-sm text-slate-800 dark:text-slate-200 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-bold"
                      />
                    </div>
                  </div>

                  <div className="relative group">
                    <div className="absolute left-4 top-4 text-slate-400 group-focus-within:text-blue-500 transition-colors">
                      <MapPin size={18} />
                    </div>
                    <textarea 
                      rows={2} 
                      value={form.address} 
                      onChange={e=>setForm(f=>({...f,address:e.target.value}))} 
                      placeholder={t('AddressPlaceholder') || "Full Address..."}
                      className="w-full bg-slate-50/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-2xl pl-12 pr-4 py-3.5 text-sm text-slate-800 dark:text-slate-200 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-bold placeholder:font-medium"
                    />
                  </div>

                  <div className="relative group">
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors pointer-events-none">
                      <Activity size={18} />
                    </div>
                    <select
                      value={form.status}
                      onChange={e => setForm(f => ({ ...f, status: e.target.value }))}
                      className="w-full bg-slate-50/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-2xl pl-12 pr-4 py-3.5 text-sm text-slate-800 dark:text-slate-200 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-bold appearance-none cursor-pointer"
                    >
                      <option value="active">{t('StatusActive')}</option>
                      <option value="inactive">{t('StatusInactive')}</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Banking & QR */}
              <div className="space-y-6">
                <label className="text-[11px] font-black uppercase text-slate-400 tracking-widest ml-1 flex items-center gap-2">
                  <Landmark size={12} className="text-blue-500" /> Banking & Payout
                </label>

                <div className="space-y-4">
                  <div className="relative group">
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors">
                      <Landmark size={18} />
                    </div>
                    <input
                      placeholder="Bank Name (e.g. ABA Bank)"
                      value={form.bank_name}
                      onChange={e => setForm(f => ({ ...f, bank_name: e.target.value }))}
                      className="w-full bg-slate-50/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-2xl pl-12 pr-4 py-3.5 text-sm text-slate-800 dark:text-slate-200 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-bold"
                    />
                  </div>

                  <div className="relative group">
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors">
                      <User size={18} />
                    </div>
                    <input
                      placeholder="Account Name"
                      value={form.bank_account_name}
                      onChange={e => setForm(f => ({ ...f, bank_account_name: e.target.value }))}
                      className="w-full bg-slate-50/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-2xl pl-12 pr-4 py-3.5 text-sm text-slate-800 dark:text-slate-200 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-bold"
                    />
                  </div>

                  <div className="relative group">
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors text-blue-500">
                      <Hash size={18} />
                    </div>
                    <input
                      placeholder="Account Number"
                      value={form.bank_account_number}
                      onChange={e => setForm(f => ({ ...f, bank_account_number: e.target.value }))}
                      className="w-full bg-slate-50/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-2xl pl-12 pr-4 py-3.5 text-sm text-slate-800 dark:text-slate-200 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-bold tracking-widest"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[11px] font-black uppercase text-slate-400 tracking-widest ml-1 flex items-center gap-2">
                      <QrCode size={12} className="text-blue-500" /> Bank QR Code
                    </label>
                    <div className="flex items-center gap-4">
                      <input 
                        type="file" 
                        accept="image/*"
                        onChange={e => setForm(f => ({...f, bank_qr_code: e.target.files[0]}))}
                        className="w-full bg-slate-50/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-2xl px-4 py-2.5 text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-black file:bg-blue-600 file:text-white hover:file:bg-blue-700 transition-all cursor-pointer"
                      />
                      {form.bank_qr_code && typeof form.bank_qr_code === 'string' && (
                        <img src={`${config.IMAGE_BASE_URL}/${form.bank_qr_code}`} alt="Preview" className="w-12 h-12 rounded-xl object-cover border-2 border-blue-500 shadow-lg" />
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <FormActions saving={saving} cancel={close} text={modal==='add'? (t('AddOwner') || 'Create Owner') : t('SaveChanges')} />
          </form>
        </Modal>
      )}

      {modal === 'delete' && (
        <Modal isOpen={true} onClose={close} title={t('RemoveOwner')}>
          <div className="text-center p-2">
            <div className="w-20 h-20 rounded-full bg-rose-50 dark:bg-rose-900/30 flex items-center justify-center mx-auto mb-6 text-rose-600 dark:text-rose-400 border-4 border-white dark:border-slate-800 shadow-xl">
              <Trash2 size={40} />
            </div>
            <h3 className="text-xl font-black text-slate-800 dark:text-white mb-2">{t('RemoveOwner')}</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-8 leading-relaxed max-w-[280px] mx-auto font-medium">
              Are you sure you want to remove this property owner? This will permanently delete their profile and banking information.
            </p>
            <div className="flex gap-3">
              <button 
                onClick={close} 
                className="flex-1 py-4 text-sm font-black rounded-2xl bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 transition-all"
              >
                {t('Cancel')}
              </button>
              <button 
                onClick={handleDelete} 
                className="flex-[1.5] py-4 text-sm font-black rounded-2xl bg-rose-600 hover:bg-rose-700 text-white shadow-xl shadow-rose-600/20 active:scale-95 transition-all"
              >
                {t('RemoveOwner')}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
