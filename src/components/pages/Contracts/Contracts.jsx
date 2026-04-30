import { useState, useEffect } from 'react';
import { FileText, Download, Eye, Search, Filter, Plus, Edit2, Trash2, Calendar, User, Home, DollarSign, Building2, Clock, Activity, ShieldAlert, CalendarDays, Wallet } from 'lucide-react';
import StatusBadge from '../../ui/StatusBadge/StatusBadge';
import config from '../../../config/config';
import { useLanguage } from '../../../i18n/LanguageContext';
import { formatDateDDMMYY, formatDateShortYear } from '../../../utils/dateUtils';
import { useNotification } from '../../../context/NotificationContext';
import Modal from '../../ui/Modal/Modal';

export default function Contracts() {
  const { t, language } = useLanguage();
  const { notify } = useNotification();
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [rooms, setRooms] = useState([]);
  const [users, setUsers] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [delItem, setDelItem] = useState(null);
  
  const [formData, setFormData] = useState({
    room_id: '',
    tenant_id: '',
    start_date: '',
    end_date: '',
    deposit: 0,
    status: 'active'
  });

  const [printableData, setPrintableData] = useState(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${config.API_BASE_URL}/tenancies`, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      const data = await res.json();
      if (res.ok) setList(data.list || []);
    } catch (err) { 
      console.error(err); 
      notify(t('ErrorLoadingData') || 'Failed to sync contract archive', 'error');
    }
    finally { setLoading(false); }
  };

  const fetchRoomsAndUsers = async () => {
    try {
      const [roomsRes, usersRes] = await Promise.all([
        fetch(`${config.API_BASE_URL}/rooms`, { headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` } }),
        fetch(`${config.API_BASE_URL}/users`, { headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` } })
      ]);
      const roomsData = await roomsRes.json();
      const usersData = await usersRes.json();
      
      setRooms((roomsData.list || []).filter(r => r.status === 'available' || (isEditMode && r.id === formData.room_id)));
      setUsers(usersData.list || []);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (isModalOpen) {
      fetchRoomsAndUsers();
    }
  }, [isModalOpen]);

  const handleOpenCreate = () => {
    setIsEditMode(false);
    setEditingId(null);
    setFormData({
      room_id: '',
      tenant_id: '',
      start_date: new Date().toISOString().split('T')[0],
      end_date: '',
      deposit: 0,
      status: 'active'
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (contract) => {
    setIsEditMode(true);
    setEditingId(contract.id);
    setFormData({
      room_id: contract.room_id,
      tenant_id: contract.tenant_id,
      start_date: contract.start_date.split('T')[0],
      end_date: contract.end_date.split('T')[0],
      deposit: contract.deposit,
      status: contract.status || 'active'
    });
    setIsModalOpen(true);
  };

  const handleDownload = (contract) => {
    setPrintableData(contract);
    setTimeout(() => {
      window.print();
    }, 100);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      const url = isEditMode 
        ? `${config.API_BASE_URL}/tenancies/${editingId}`
        : `${config.API_BASE_URL}/tenancies`;
      const method = isEditMode ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(formData)
      });

      if (res.ok) {
        notify(isEditMode ? 'Lease updated successfully' : 'New lease started successfully', 'success');
        setIsModalOpen(false);
        fetchData();
      } else {
        const data = await res.json();
        notify(data.message || 'Action failed', 'error');
      }
    } catch (err) {
      console.error(err);
      notify('Connection error', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!delItem) return;
    const id = delItem;
    try {
      const res = await fetch(`${config.API_BASE_URL}/tenancies/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) {
        notify(t('TenancyTerminated'), 'success');
        setDelItem(null);
        fetchData();
      }
    } catch (err) {
      console.error(err);
      notify(t('TerminationFailed'), 'error');
    }
  };

  const filteredList = list.filter(c => 
    c.tenant_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.room_number?.toString().includes(searchTerm) ||
    c.building_name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <>
      <div className="space-y-6 w-full pb-20 print:hidden">
      {/* ── Stat Cards ────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* Total Contracts */}
        <div className="group relative bg-gradient-to-br from-sky-400 via-blue-500 to-indigo-600 rounded-3xl p-6 overflow-hidden transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl cursor-default"
             style={{ boxShadow: '0 8px 32px -4px rgba(59,130,246,0.35)' }}>
          <div className="absolute -top-6 -right-6 w-32 h-32 rounded-full bg-white/10 transition-transform duration-500 group-hover:scale-125" />
          <div className="absolute -bottom-8 -left-4 w-36 h-36 rounded-full bg-white/5" />
          <div className="relative z-10 flex items-center gap-5">
            <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-sm border border-white/30 flex items-center justify-center text-white shadow-lg flex-shrink-0 animate-[bounce_3s_infinite]">
              <FileText size={28} strokeWidth={2} />
            </div>
            <div>
              <p className="text-[10px] font-black text-white/70 uppercase tracking-widest mb-1">{t('TotalContracts') || 'Total Leases'}</p>
              <p className="text-3xl font-black text-white tracking-tight drop-shadow-sm">{list.length}</p>
            </div>
          </div>
        </div>

        {/* Active */}
        <div className="group relative bg-gradient-to-br from-emerald-400 via-emerald-500 to-teal-600 rounded-3xl p-6 overflow-hidden transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl cursor-default"
             style={{ boxShadow: '0 8px 32px -4px rgba(16,185,129,0.35)' }}>
          <div className="absolute -top-6 -right-6 w-32 h-32 rounded-full bg-white/10 transition-transform duration-500 group-hover:scale-125" />
          <div className="absolute -bottom-8 -left-4 w-36 h-36 rounded-full bg-white/5" />
          <div className="relative z-10 flex items-center gap-5">
            <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-sm border border-white/30 flex items-center justify-center text-white shadow-lg flex-shrink-0 animate-[bounce_3s_infinite]">
              <Activity size={28} strokeWidth={2} />
            </div>
            <div>
              <p className="text-[10px] font-black text-white/70 uppercase tracking-widest mb-1">{t('StatusActive')}</p>
              <p className="text-3xl font-black text-white tracking-tight drop-shadow-sm">{list.filter(c => c.status === 'active').length}</p>
            </div>
          </div>
        </div>

        {/* Expired */}
        <div className="group relative bg-gradient-to-br from-amber-400 via-orange-500 to-rose-600 rounded-3xl p-6 overflow-hidden transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl cursor-default"
             style={{ boxShadow: '0 8px 32px -4px rgba(245,158,11,0.35)' }}>
          <div className="absolute -top-6 -right-6 w-32 h-32 rounded-full bg-white/10 transition-transform duration-500 group-hover:scale-125" />
          <div className="absolute -bottom-8 -left-4 w-36 h-36 rounded-full bg-white/5" />
          <div className="relative z-10 flex items-center gap-5">
            <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-sm border border-white/30 flex items-center justify-center text-white shadow-lg flex-shrink-0 animate-[bounce_3s_infinite]">
              <Clock size={28} strokeWidth={2} />
            </div>
            <div>
              <p className="text-[10px] font-black text-white/70 uppercase tracking-widest mb-1">{t('StatusExpired')}</p>
              <p className="text-3xl font-black text-white tracking-tight drop-shadow-sm">{list.filter(c => c.status === 'expired').length}</p>
            </div>
          </div>
        </div>

        {/* Terminated */}
        <div className="group relative bg-gradient-to-br from-rose-500 via-pink-600 to-purple-700 rounded-3xl p-6 overflow-hidden transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl cursor-default"
             style={{ boxShadow: '0 8px 32px -4px rgba(244,63,94,0.35)' }}>
          <div className="absolute -top-6 -right-6 w-32 h-32 rounded-full bg-white/10 transition-transform duration-500 group-hover:scale-125" />
          <div className="absolute -bottom-8 -left-4 w-36 h-36 rounded-full bg-white/5" />
          <div className="relative z-10 flex items-center gap-5">
            <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-sm border border-white/30 flex items-center justify-center text-white shadow-lg flex-shrink-0 animate-[bounce_3s_infinite]">
              <ShieldAlert size={28} strokeWidth={2} />
            </div>
            <div>
              <p className="text-[10px] font-black text-white/70 uppercase tracking-widest mb-1">{t('StatusTerminated')}</p>
              <p className="text-3xl font-black text-white tracking-tight drop-shadow-sm">{list.filter(c => c.status === 'terminated').length}</p>
            </div>
          </div>
        </div>
      </div>
      <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-xl shadow-slate-200/50 dark:shadow-none border border-slate-100 dark:border-slate-700 p-8 transition-all">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
          <div>
            <h2 className="text-3xl font-black text-slate-800 dark:text-white flex items-center gap-3 tracking-tight uppercase">
              <FileText size={32} className="text-blue-600" /> {t('LeaseArchive')}
            </h2>
            <p className="text-slate-500 dark:text-slate-400 text-sm mt-1 font-bold uppercase tracking-widest leading-none">{t('DigitalContractRepo')}</p>
          </div>
          
          <div className="flex items-center gap-3">
            <button 
                onClick={handleOpenCreate}
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-3.5 rounded-2xl text-sm font-black uppercase tracking-widest transition-all shadow-lg shadow-blue-500/20 active:scale-95 whitespace-nowrap"
            >
                <Plus size={20} /> {t('StartNewLease')}
            </button>
            <div className="relative group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600 transition-colors" size={18} />
              <input 
                type="text"
                placeholder={t('SearchPlaceholder')}
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="pl-11 pr-4 py-3.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl text-sm font-bold w-64 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all dark:text-white"
              />
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="bg-blue-600 dark:bg-blue-700 text-white text-left uppercase tracking-[0.2em] text-[10px] font-black shadow-lg">
                <th className="py-5 px-6 rounded-tl-3xl">{t('ContractID')}</th>
                <th className="py-5 px-4 text-blue-50">{t('ResidentParty')}</th>
                <th className="py-5 px-4 text-blue-50">{t('PropertyAsset')}</th>
                <th className="py-5 px-4 text-blue-50">{t('Timeline')}</th>
                <th className="py-5 px-4 text-blue-50">{t('Financials')}</th>
                <th className="py-5 px-4 text-blue-50">{t('Status')}</th>
                <th className="py-5 px-6 text-right rounded-tr-3xl text-blue-50">{t('Actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y-2 divide-slate-100 dark:divide-slate-800/50">
              {loading ? (
                <tr><td colSpan="7" className="py-20 text-center text-slate-400 font-black italic text-lg tracking-tighter">{t('Loading')}</td></tr>
              ) : filteredList.length === 0 ? (
                <tr><td colSpan="7" className="py-20 text-center text-slate-400 font-black italic text-lg tracking-tighter">{t('NoData')}</td></tr>
              ) : filteredList.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-700/20 transition-all group">
                  <td className="py-6 px-4">
                    <span className="font-mono text-xs text-slate-400 bg-slate-100 dark:bg-slate-900 px-2 py-1 rounded-lg">#LC-{c.id.toString().padStart(4, '0')}</span>
                  </td>
                  <td className="py-6 px-4">
                    <div className="font-black text-slate-800 dark:text-slate-200 text-base leading-none mb-1">{c.tenant_name}</div>
                    <div className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">{c.tenant_email}</div>
                  </td>
                  <td className="py-6 px-4">
                    <div className="font-black text-blue-600 dark:text-blue-400 uppercase tracking-tighter text-base leading-none mb-1">ROOM {c.room_number}</div>
                    <div className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">{c.building_name}</div>
                  </td>
                  <td className="py-6 px-4 font-black text-slate-700 dark:text-slate-300 text-xs uppercase tracking-tight">
                    {formatDateDDMMYY(c.start_date, language)}
                    <span className="text-slate-300 dark:text-slate-600 mx-2">→</span>
                    {formatDateDDMMYY(c.end_date, language)}
                  </td>
                  <td className="py-6 px-4">
                    <div className="font-black text-blue-600 dark:text-blue-400 text-lg tracking-tighter leading-none mb-1">
                      ${Number(Number(c.rent_price || 0) + Number(c.deposit || 0)).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </div>
                    <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest leading-none mt-1">
                      {t('TotalInitial')}
                    </div>
                    <div className="text-[9px] font-medium text-slate-400 mt-0.5">
                      ({t('RentShort')}: ${Number(c.rent_price || 0).toLocaleString()} + {t('DepositShort')}: ${Number(c.deposit || 0).toLocaleString()})
                    </div>
                  </td>
                  <td className="py-6 px-4"><StatusBadge status={c.status} /></td>
                  <td className="py-6 px-4 text-right">
                    <div className="flex items-center justify-end gap-1.5 group-hover:translate-x-0 translate-x-4 opacity-0 group-hover:opacity-100 transition-all">
                      <button 
                        onClick={() => handleOpenEdit(c)}
                        className="p-1.5 bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 rounded-md hover:bg-amber-100 dark:hover:bg-amber-500/20 transition-colors" title="Edit Terms"
                      >
                        <Edit2 size={14} />
                      </button>
                      <button 
                        onClick={() => setDelItem(c.id)}
                        className="p-1.5 bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 rounded-md hover:bg-rose-100 dark:hover:bg-rose-500/20 transition-colors" title="Terminate"
                      >
                        <Trash2 size={14} />
                      </button>
                      <button 
                        onClick={() => handleDownload(c)}
                        className="p-1.5 bg-slate-900 text-white rounded-md hover:bg-slate-800 transition-colors" title="Download Archive"
                      >
                        <Download size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title={isEditMode ? t('ModifyLeaseTerms') || 'Modify Lease Terms' : t('RegisterNewTenancy') || 'Register New Tenancy'}
        size="max-w-4xl"
      >
        <form onSubmit={handleSubmit} className="space-y-8 px-1">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
            {/* Property & Tenant */}
            <div className="space-y-6">
              <label className="text-[11px] font-black uppercase text-slate-400 tracking-widest ml-1 flex items-center gap-2">
                <Building2 size={12} className="text-blue-500" /> Contract Parties
              </label>
              
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Property Asset</label>
                  <div className="relative group">
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors pointer-events-none">
                      <Home size={18} />
                    </div>
                    <select 
                      required
                      disabled={isEditMode}
                      className="w-full bg-slate-50/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-2xl pl-12 pr-4 py-3.5 text-sm text-slate-800 dark:text-slate-200 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-bold appearance-none cursor-pointer disabled:opacity-50"
                      value={formData.room_id}
                      onChange={e => setFormData({ ...formData, room_id: e.target.value })}
                    >
                      <option value="">Select Room</option>
                      {rooms.map(r => (
                        <option key={r.id} value={r.id}>RM {r.room_number} - {r.building_name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Primary Resident</label>
                  <div className="relative group">
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors pointer-events-none">
                      <User size={18} />
                    </div>
                    <select 
                      required
                      disabled={isEditMode}
                      className="w-full bg-slate-50/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-2xl pl-12 pr-4 py-3.5 text-sm text-slate-800 dark:text-slate-200 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-bold appearance-none cursor-pointer disabled:opacity-50"
                      value={formData.tenant_id}
                      onChange={e => setFormData({ ...formData, tenant_id: e.target.value })}
                    >
                      <option value="">Select Tenant</option>
                      {users.map(u => (
                        <option key={u.id} value={u.id}>{u.name} ({u.email})</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            </div>

            {/* Terms & Financials */}
            <div className="space-y-6">
              <label className="text-[11px] font-black uppercase text-slate-400 tracking-widest ml-1 flex items-center gap-2">
                <CalendarDays size={12} className="text-blue-500" /> Lease & Standing
              </label>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Effective Date</label>
                    <div className="relative group">
                      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-500 pointer-events-none">
                        <Calendar size={16} />
                      </div>
                      <input 
                        type="date"
                        required
                        className="w-full bg-slate-50/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-2xl pl-12 pr-4 py-3 text-sm text-slate-800 dark:text-slate-200 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-black"
                        value={formData.start_date}
                        onChange={e => setFormData({ ...formData, start_date: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Expiry Date</label>
                    <div className="relative group">
                      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-rose-500 pointer-events-none">
                        <Clock size={16} />
                      </div>
                      <input 
                        type="date"
                        required
                        className="w-full bg-slate-50/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-2xl pl-12 pr-4 py-3 text-sm text-slate-800 dark:text-slate-200 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-black"
                        value={formData.end_date}
                        onChange={e => setFormData({ ...formData, end_date: e.target.value })}
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Collateral</label>
                    <div className="relative group">
                      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-emerald-500 pointer-events-none">
                        <DollarSign size={18} />
                      </div>
                      <input 
                        type="number"
                        step="0.01"
                        required
                        className="w-full bg-slate-50/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-2xl pl-12 pr-4 py-3.5 text-sm text-slate-800 dark:text-slate-200 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-black"
                        value={formData.deposit}
                        onChange={e => setFormData({ ...formData, deposit: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Standing</label>
                    <div className="relative group">
                      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-500 pointer-events-none">
                        <Activity size={18} />
                      </div>
                      <select 
                        required
                        className="w-full bg-slate-50/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-2xl pl-12 pr-4 py-3.5 text-sm text-slate-800 dark:text-slate-200 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-bold appearance-none cursor-pointer"
                        value={formData.status}
                        onChange={e => setFormData({ ...formData, status: e.target.value })}
                      >
                        <option value="active">Active</option>
                        <option value="expired">Expired</option>
                        <option value="terminated">Terminated</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-700 flex gap-4">
             <button 
              type="button" 
              onClick={() => setIsModalOpen(false)}
              className="flex-1 py-4 text-sm font-black rounded-2xl bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 transition-all font-bold"
            >
              {t('Cancel')}
            </button>
            <button 
              type="submit"
              disabled={submitting}
              className="flex-[2] py-4 bg-slate-900 dark:bg-blue-600 dark:hover:bg-blue-700 hover:bg-slate-800 text-white font-black uppercase tracking-widest rounded-2xl shadow-xl shadow-black/10 transition-all active:scale-[0.98] disabled:opacity-50"
            >
              {submitting ? 'Processing...' : (isEditMode ? 'Commit Terms' : 'Execute Agreement')}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal isOpen={!!delItem} onClose={() => setDelItem(null)} title={t('TerminateLease') || 'Terminate Lease'}>
        <div className="text-center p-2">
          <div className="w-20 h-20 rounded-full bg-rose-50 dark:bg-rose-900/30 flex items-center justify-center mx-auto mb-6 text-rose-600 dark:text-rose-400 border-4 border-white dark:border-slate-800 shadow-xl">
            <ShieldAlert size={40} />
          </div>
          <h3 className="text-xl font-black text-slate-800 dark:text-white mb-2">{t('TerminateLease') || 'Terminate Lease'}</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-8 leading-relaxed max-w-[280px] mx-auto font-medium">
            Are you sure you want to terminate this tenancy? This action will set the room back to available immediately.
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
              {t('Terminate')}
            </button>
          </div>
        </div>
      </Modal>

      </div>

      {/* Printable Contract Template */}
      <style type="text/css" media="print">
        {`@page { margin: 0; }`}
      </style>
      {printableData && (
        <div className="hidden print:block bg-white text-slate-950 font-serif leading-relaxed mx-auto" style={{ width: '210mm', minHeight: '297mm', padding: '12mm' }}>
          
          <div className="text-center mb-4 border-b-4 border-slate-900 pb-2">
            <h1 className="text-2xl font-black mb-2 tracking-wide">កិច្ចសន្យាជួលផ្ទះល្វែង / បន្ទប់</h1>
            <h2 className="text-xl font-bold uppercase tracking-widest text-slate-700">Residential Lease Agreement</h2>
            <div className="mt-4 inline-block px-4 py-1 border border-slate-300 rounded-sm">
                <p className="text-[10px] font-bold tracking-widest uppercase text-slate-500">Contract Ref: LC-{printableData.id.toString().padStart(4, '0')}</p>
            </div>
          </div>

          <div className="space-y-4 text-sm">
            {/* Parties */}
            <div className="space-y-1.5">
                <h3 className="font-bold underline decoration-2 underline-offset-4 text-[13px] uppercase">១. ភាគីនៃកិច្ចសន្យា (Parties to the Agreement)</h3>
                
                <div className="grid grid-cols-2 gap-4 pl-4">
                    <div className="border p-2 rounded-sm border-slate-300 bg-slate-50">
                        <h4 className="font-bold mb-1 uppercase text-[8px] tracking-widest text-slate-500">ភាគីក (Party A - Landlord)</h4>
                        <p className="font-bold text-sm leading-none mb-0.5">RENTALS-DEV MANAGEMENT</p>
                        <p className="italic text-slate-600 text-[9px]">Premium Property Management Co.</p>
                        <p className="text-[9px] mt-1 leading-tight">Tel: 023 999 888<br/>Email: management@rentals.dev</p>
                    </div>
                    <div className="border p-2 rounded-sm border-slate-300">
                        <h4 className="font-bold mb-1 uppercase text-[8px] tracking-widest text-slate-500">ភាគីខ (Party B - Tenant)</h4>
                        <p className="font-bold text-sm leading-none mb-0.5">{printableData.tenant_name}</p>
                        <p className="italic text-slate-600 text-[9px]">Resident / Lessee</p>
                        <p className="text-[9px] mt-1 leading-tight">Tel: {printableData.tenant_phone || 'N/A'}<br/>Email: {printableData.tenant_email || 'N/A'}</p>
                    </div>
                </div>
            </div>

            {/* Property */}
            <div>
                <h3 className="font-bold underline decoration-2 underline-offset-4 text-base uppercase mb-3">២. គោលដៅជួល (Property Description)</h3>
                <p className="pl-4 leading-relaxed">
                    ភាគី(ក) យល់ព្រមឲ្យភាគី(ខ) ជួលបន្ទប់លេខ <span className="font-bold font-sans">RM {printableData.room_number}</span> 
                    ស្ថិតនៅអគារ <span className="font-bold">"{printableData.building_name}"</span> ដើម្បីប្រើប្រាស់ជាកន្លែងស្នាក់នៅ។
                    <br/><span className="italic text-slate-600 text-xs mt-1 block">Party A agrees to lease Room {printableData.room_number} located in building "{printableData.building_name}" to Party B for residential purposes.</span>
                </p>
            </div>

            {/* Terms & Financials */}
            <div>
                <h3 className="font-bold underline decoration-2 underline-offset-4 text-base uppercase mb-3">៣. រយៈពេលចាប់ផ្តើម និងតម្លៃ (Term & Payment)</h3>
                <ul className="pl-4 space-y-3 list-disc list-inside">
                    <li>
                        <strong>រយៈពេលជួល (Lease Term):</strong> ចាប់ពីថ្ងៃទី (From) {formatDateShortYear(printableData.start_date, language)} 
                        ដល់ថ្ងៃទី (To) {formatDateShortYear(printableData.end_date, language)}។
                    </li>
                    <li>
                        <strong>តម្លៃជួលប្រចាំខែ (Monthly Rent):</strong> <span className="font-bold text-blue-700">${Number(printableData.rent_price || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span> / ខែ (per month)។
                        <br/><span className="italic text-slate-600 text-xs ml-5">Party B agrees to pay a monthly rent of ${Number(printableData.rent_price || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}.</span>
                    </li>
                    <li>
                        <strong>ប្រាក់កក់ (Security Deposit):</strong> ភាគី(ខ) ត្រូវកក់ប្រាក់ចំនួន <span className="font-bold text-emerald-700">${Number(printableData.deposit).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span> ជាមុន។
                        <br/><span className="italic text-slate-600 text-xs ml-5">Party B agrees to pay a security deposit of ${Number(printableData.deposit).toLocaleString(undefined, { minimumFractionDigits: 2 })}.</span>
                    </li>
                    <li className="pt-2 mt-2 border-t border-slate-200 border-dashed">
                        <strong>សរុបទឹកប្រាក់ត្រូវបង់ដំបូង (Total Initial Payment):</strong> <span className="font-bold text-rose-600 text-base">${Number(Number(printableData.rent_price || 0) + Number(printableData.deposit || 0)).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                        <br/><span className="italic text-slate-600 text-xs ml-5">Total amount to be paid upon signing (First month rent + Security deposit).</span>
                    </li>
                </ul>
            </div>

            {/* Terms */}
            <div>
                <h3 className="font-bold underline decoration-2 underline-offset-4 text-base uppercase mb-3">៤. លក្ខខណ្ឌផ្សេងៗ (Terms and Conditions)</h3>
                <div className="pl-4 space-y-4">
                    <div>
                        <p>១. អ្នកជួលមិនត្រូវប្រើប្រាស់ទីតាំងនេះសម្រាប់សកម្មភាពខុសច្បាប់ឡើយ។</p>
                        <p className="italic text-slate-600 text-xs">1. The tenant shall not use the premises for any illegal activities.</p>
                    </div>
                    <div>
                        <p>២. ការថែទាំធម្មតា និងការសម្អាតបន្ទប់គឺជាការទទួលខុសត្រូវរបស់អ្នកជួល។</p>
                        <p className="italic text-slate-600 text-xs">2. Regular maintenance and room cleaning are the responsibility of the tenant.</p>
                    </div>
                    <div>
                        <p>៣. កិច្ចសន្យានេះត្រូវបានធ្វើឡើងជាទម្រង់ឌីជីថល និងមានសុពលភាពច្បាប់នៅពេលភាគីទាំងសងខាងបានចុះហត្ថលេខា។</p>
                        <p className="italic text-slate-600 text-xs">3. This contract is executed digitally and is legally binding upon signature by both parties.</p>
                    </div>
                </div>
            </div>

          </div>

          {/* Signatures */}
          <div className="mt-8 pt-4 border-t-2 border-slate-900 grid grid-cols-2 gap-12 text-center break-inside-avoid">
            <div>
                <p className="font-bold mb-1">ភាគីក / Party A (Landlord)</p>
                <div className="h-16 flex items-end justify-center border-b border-dashed border-slate-400 mx-8">
                    <span className="font-serif text-3xl italic text-slate-300 opacity-50 block mb-2 uppercase">Official Seal</span>
                </div>
                <p className="mt-2 font-bold text-xs">RENTALS-DEV MANAGEMENT</p>
                <p className="text-[10px] text-slate-500 uppercase mt-1">Date: .......................................</p>
            </div>
            <div>
                <p className="font-bold mb-1">ភាគីខ / Party B (Tenant)</p>
                <div className="h-16 flex items-end justify-center border-b border-dashed border-slate-400 mx-8">
                </div>
                <p className="mt-4 font-bold text-xs uppercase">{printableData.tenant_name}</p>
                <p className="text-[10px] text-slate-500 uppercase mt-1">Date: .......................................</p>
            </div>
          </div>

          <div className="mt-6 text-center">
            <p className="text-[9px] text-slate-400 uppercase tracking-widest">
                Print generated on {new Date().toLocaleDateString()} • Electronically verified
            </p>
          </div>
        </div>
      )}
    </>
  );
}
