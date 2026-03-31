import { useState, useEffect } from 'react';
import { FileText, Download, Eye, Search, Filter, Plus, Edit2, Trash2, Calendar, User, Home, DollarSign } from 'lucide-react';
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

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to terminate this tenancy? The room will be set back to available.')) return;
    try {
      const res = await fetch(`${config.API_BASE_URL}/tenancies/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) {
        notify('Tenancy terminated', 'success');
        fetchData();
      }
    } catch (err) {
      console.error(err);
      notify('Termination failed', 'error');
    }
  };

  const filteredList = list.filter(c => 
    c.tenant_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.room_number?.toString().includes(searchTerm) ||
    c.building_name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-20 print:hidden">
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
                <Plus size={20} /> {t('StartNewLease') || 'Start Lease'}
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
              <tr className="text-slate-400 dark:text-slate-500 border-b border-slate-50 dark:border-slate-700/50 uppercase tracking-widest text-[10px] font-black">
                <th className="pb-5 px-4">{t('ContractID')}</th>
                <th className="pb-5 px-4">{t('ResidentParty')}</th>
                <th className="pb-5 px-4">{t('PropertyAsset')}</th>
                <th className="pb-5 px-4">{t('Timeline')}</th>
                <th className="pb-5 px-4">{t('Financials')}</th>
                <th className="pb-5 px-4">{t('Status')}</th>
                <th className="pb-5 px-4 text-right">{t('Actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 dark:divide-slate-700/30">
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
                    <div className="font-black text-slate-800 dark:text-slate-200 text-lg tracking-tighter leading-none mb-1">
                      ${Number(c.deposit).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </div>
                    <div className="text-[10px] font-black text-emerald-500 uppercase tracking-widest leading-none">Security Deposit</div>
                  </td>
                  <td className="py-6 px-4"><StatusBadge status={c.status} /></td>
                  <td className="py-6 px-4 text-right">
                    <div className="flex items-center justify-end gap-2 group-hover:translate-x-0 translate-x-4 opacity-0 group-hover:opacity-100 transition-all">
                      <button 
                        onClick={() => handleOpenEdit(c)}
                        className="p-3 bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 rounded-2xl hover:bg-amber-100 dark:hover:bg-amber-500/20 transition-colors shadow-sm" title="Edit Terms"
                      >
                        <Edit2 size={18} />
                      </button>
                      <button 
                        onClick={() => handleDelete(c.id)}
                        className="p-3 bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 rounded-2xl hover:bg-rose-100 dark:hover:bg-rose-500/20 transition-colors shadow-sm" title="Terminate"
                      >
                        <Trash2 size={18} />
                      </button>
                      <button 
                        onClick={() => handleDownload(c)}
                        className="p-3 bg-slate-900 text-white rounded-2xl hover:bg-slate-800 transition-colors shadow-xl shadow-black/10" title="Download Archive"
                      >
                        <Download size={18} />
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
        title={isEditMode ? 'Modify Lease Terms' : 'Register New Tenancy'}
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest flex items-center gap-1.5"><Home size={12}/> Property Asset</label>
              <select 
                required
                disabled={isEditMode}
                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-700 rounded-xl px-4 py-3 text-sm font-bold text-slate-800 dark:text-slate-200 outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all disabled:opacity-50"
                value={formData.room_id}
                onChange={e => setFormData({ ...formData, room_id: e.target.value })}
              >
                <option value="">Select Room</option>
                {rooms.map(r => (
                  <option key={r.id} value={r.id}>RM {r.room_number} - {r.building_name}</option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest flex items-center gap-1.5"><User size={12}/> Primary Resident</label>
              <select 
                required
                disabled={isEditMode}
                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-700 rounded-xl px-4 py-3 text-sm font-bold text-slate-800 dark:text-slate-200 outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all disabled:opacity-50"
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

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest flex items-center gap-1.5"><Calendar size={12}/> Effective Date</label>
              <input 
                type="date"
                required
                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-700 rounded-xl px-4 py-3 text-sm font-bold text-slate-800 dark:text-slate-200 outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
                value={formData.start_date}
                onChange={e => setFormData({ ...formData, start_date: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest flex items-center gap-1.5"><Calendar size={12}/> Re-evaluation Date</label>
              <input 
                type="date"
                required
                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-700 rounded-xl px-4 py-3 text-sm font-bold text-slate-800 dark:text-slate-200 outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
                value={formData.end_date}
                onChange={e => setFormData({ ...formData, end_date: e.target.value })}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest flex items-center gap-1.5"><DollarSign size={12}/> Security Collateral</label>
              <input 
                type="number"
                step="0.01"
                required
                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-700 rounded-xl px-4 py-3 text-sm font-bold text-slate-800 dark:text-slate-200 outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
                value={formData.deposit}
                onChange={e => setFormData({ ...formData, deposit: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest flex items-center gap-1.5">Current Standing</label>
              <select 
                required
                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-700 rounded-xl px-4 py-3 text-sm font-bold text-slate-800 dark:text-slate-200 outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
                value={formData.status}
                onChange={e => setFormData({ ...formData, status: e.target.value })}
              >
                <option value="active">Active</option>
                <option value="expired">Expired</option>
                <option value="terminated">Terminated</option>
              </select>
            </div>
          </div>

          <div className="pt-4">
            <button 
              type="submit"
              disabled={submitting}
              className="w-full bg-slate-900 hover:bg-slate-800 text-white font-black uppercase tracking-widest py-4 rounded-2xl shadow-xl shadow-black/10 transition-all active:scale-[0.98] disabled:opacity-50"
            >
              {submitting ? 'Archiving Terms...' : (isEditMode ? 'Commit Modifications' : 'Execute Agreement')}
            </button>
          </div>
        </form>
      </Modal>

      {/* Printable Contract Template */}
      {printableData && (
        <div className="hidden print:block p-12 bg-white text-slate-900 font-serif leading-relaxed h-full min-h-screen">
          <div className="flex justify-between items-start border-b-2 border-slate-900 pb-8 mb-12">
            <div>
              <h1 className="text-4xl font-black tracking-tighter uppercase mb-1 underline decoration-4 decoration-blue-600">Lease Agreement</h1>
              <p className="text-sm font-bold tracking-widest uppercase text-slate-500">Official Digital Record • #LC-{printableData.id.toString().padStart(4, '0')}</p>
            </div>
            <div className="text-right">
              <div className="text-2xl font-black leading-none mb-1">RENTALS-DEV</div>
              <div className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Premium Property Management</div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-12 mb-12">
            <div>
              <h2 className="text-xs font-black uppercase tracking-[0.2em] text-slate-400 mb-4">Resident Party</h2>
              <div className="text-xl font-black mb-1">{printableData.tenant_name}</div>
              <div className="text-sm text-slate-600 font-medium">{printableData.tenant_email}</div>
              <div className="text-sm text-slate-600 font-medium">{printableData.tenant_phone}</div>
            </div>
            <div>
              <h2 className="text-xs font-black uppercase tracking-[0.2em] text-slate-400 mb-4">Property Description</h2>
              <div className="text-xl font-black mb-1 leading-none uppercase tracking-tighter text-blue-800">Room {printableData.room_number}</div>
              <div className="text-sm text-slate-600 font-bold uppercase">{printableData.building_name}</div>
              <div className="text-xs text-slate-500 italic mt-2">Designated residential unit within the property assets.</div>
            </div>
          </div>

          <div className="bg-slate-50 p-8 rounded-3xl mb-12 border border-slate-100">
            <h2 className="text-xs font-black uppercase tracking-[0.2em] text-slate-400 mb-6">Agreement Particulars</h2>
            <div className="grid grid-cols-3 gap-8 text-left">
              <div>
                <div className="text-[10px] font-bold uppercase text-slate-400 mb-1">Commencement Date</div>
                <div className="font-black text-lg">{formatDateShortYear(printableData.start_date, language)}</div>
              </div>
              <div>
                <div className="text-[10px] font-bold uppercase text-slate-400 mb-1">Expiration Date</div>
                <div className="font-black text-lg">{formatDateShortYear(printableData.end_date, language)}</div>
              </div>
              <div>
                <div className="text-[10px] font-bold uppercase text-slate-400 mb-1">Security Collateral</div>
                <div className="font-black text-lg text-emerald-600">${Number(printableData.deposit).toLocaleString(undefined, { minimumFractionDigits: 2 })}</div>
              </div>
            </div>
          </div>

          <div className="space-y-6 mb-20 text-sm font-medium text-slate-700 leading-relaxed italic text-left">
            <p>1. This agreement confirms the occupation of the specified premises by the resident party under the terms established by the property management.</p>
            <p>2. The resident agrees to maintain the property in its current condition and adhere to all building regulations and safety protocols.</p>
            <p>3. This digital document serves as a verified archive of the lease arrangement stored within the digital management system.</p>
          </div>

          <div className="grid grid-cols-2 gap-24 pt-12 text-left">
            <div className="border-t border-slate-300 pt-4">
              <div className="text-[10px] font-black uppercase tracking-widest text-slate-400">Authorized Signature (Management)</div>
              <div className="mt-8 font-serif text-3xl italic text-slate-300 opacity-50">Authorized Digital Seal</div>
            </div>
            <div className="border-t border-slate-300 pt-4">
              <div className="text-[10px] font-black uppercase tracking-widest text-slate-400">Resident Signature</div>
              <div className="mt-8 h-8"></div>
            </div>
          </div>

          <div className="mt-20 pt-10 text-[9px] font-bold text-slate-300 uppercase tracking-widest text-center">
            Electronically Generated Document • No Physical Signature Required for Archival Purposes
          </div>
        </div>
      )}
    </div>
  );
}
