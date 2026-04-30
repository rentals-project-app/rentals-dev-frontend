import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Plus, Pencil, Trash2, QrCode, Download, Building2, MapPin, User, Users, Activity, ImageIcon, Link as LinkIcon, ShieldCheck, DoorOpen } from 'lucide-react';
import StatusBadge from '../../ui/StatusBadge/StatusBadge';
import Modal from '../../ui/Modal/Modal';
import Pagination from '../../ui/Pagination/Pagination';
import config from '../../../config/config';
import { useLanguage } from '../../../i18n/LanguageContext';
import { useNotification } from '../../../context/NotificationContext';
import { useUser } from '../../../context/UserContext';

const emptyForm = { name: '', address: '', location: '', map_url: '', manager_id: '', owner_id: '', qr_code: '', status: 'active', image: null };

export default function Buildings() {
  const { t } = useLanguage();
  const { notify } = useNotification();
  const { hasPermission } = useUser();
  const [data, setData] = useState([]);
  const [users, setUsers] = useState([]);
  const [owners, setOwners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [delItem, setDelItem] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [qrModal, setQrModal] = useState(null);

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
      
      const [buildingsRes, usersRes, ownersRes] = await Promise.all([
        fetch(`${config.API_BASE_URL}/buildings?page=${p}&limit=${pagination.limit}&search=${search}`, { headers }),
        fetch(`${config.API_BASE_URL}/users`, { headers }),
        fetch(`${config.API_BASE_URL}/owners`, { headers })
      ]);

      if (buildingsRes.ok) {
        const result = await buildingsRes.json();
        setData(result.list || []);
        setPagination({
          total: result.total,
          totalPages: result.totalPages,
          limit: result.limit
        });
      }
      
      if (usersRes.ok && ownersRes.ok) {
        const uResult = await usersRes.json();
        const oResult = await ownersRes.json();
        
        setUsers(uResult.list || []);
        setOwners(oResult.list || []);
      }
    } catch (err) {
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Reset to page 1 if search changes
    if (page !== 1) setPage(1);
    else fetchData(1);
  }, [search]);

  useEffect(() => {
    fetchData(page);
  }, [page]);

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
      location: row.location || '',
      map_url: row.map_url || '',
      manager_id: row.manager_id || '', 
      owner_id: row.owner_id || '',
      qr_code: row.qr_code || '',
      status: row.status,
      image: null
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
      const formData = new FormData();
      Object.keys(form).forEach(key => {
        if (form[key] !== null) {
          formData.append(key, form[key]);
        }
      });

      const res = await fetch(url, {
        method,
        headers: { 
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: formData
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
    <div className="space-y-6 w-full pb-10">
      {/* ── Stat Cards ────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Total Buildings */}
        <div className="group relative bg-gradient-to-br from-sky-400 via-blue-500 to-indigo-600 rounded-2xl p-5 overflow-hidden transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl cursor-default h-full flex items-center gap-4"
             style={{ boxShadow: '0 8px 32px -4px rgba(59,130,246,0.35)' }}>
          <div className="absolute -top-4 -right-4 w-24 h-24 rounded-full bg-white/10 transition-transform duration-500 group-hover:scale-125" />
          <div className="relative z-10 w-12 h-12 rounded-xl bg-white/20 backdrop-blur-sm border border-white/30 flex items-center justify-center text-white shadow-lg flex-shrink-0 animate-[bounce_3s_infinite]">
            <Building2 size={24} strokeWidth={2} />
          </div>
          <div className="relative z-10">
            <p className="text-[10px] font-black text-white/70 uppercase tracking-widest mb-0.5">{t('TotalBuildings')}</p>
            <p className="text-2xl font-black text-white tracking-tight drop-shadow-sm">{pagination.total}</p>
          </div>
        </div>

        {/* Active Buildings */}
        <div className="group relative bg-gradient-to-br from-emerald-400 via-emerald-500 to-teal-600 rounded-2xl p-5 overflow-hidden transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl cursor-default h-full flex items-center gap-4"
             style={{ boxShadow: '0 8px 32px -4px rgba(16,185,129,0.35)' }}>
          <div className="absolute -top-4 -right-4 w-24 h-24 rounded-full bg-white/10 transition-transform duration-500 group-hover:scale-125" />
          <div className="relative z-10 w-12 h-12 rounded-xl bg-white/20 backdrop-blur-sm border border-white/30 flex items-center justify-center text-white shadow-lg flex-shrink-0 animate-[bounce_3s_infinite]">
            <ShieldCheck size={24} strokeWidth={2} />
          </div>
          <div className="relative z-10">
            <p className="text-[10px] font-black text-white/70 uppercase tracking-widest mb-0.5">{t('StatusActive')}</p>
            <p className="text-2xl font-black text-white tracking-tight drop-shadow-sm">{data.filter(b => b.status === 'active').length}</p>
          </div>
        </div>

        {/* Total Rooms Across Buildings */}
        <div className="group relative bg-gradient-to-br from-violet-500 via-purple-600 to-indigo-700 rounded-2xl p-5 overflow-hidden transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl cursor-default h-full flex items-center gap-4"
             style={{ boxShadow: '0 8px 32px -4px rgba(139,92,246,0.35)' }}>
          <div className="absolute -top-4 -right-4 w-24 h-24 rounded-full bg-white/10 transition-transform duration-500 group-hover:scale-125" />
          <div className="relative z-10 w-12 h-12 rounded-xl bg-white/20 backdrop-blur-sm border border-white/30 flex items-center justify-center text-white shadow-lg flex-shrink-0 animate-[bounce_3s_infinite]">
            <DoorOpen size={24} strokeWidth={2} />
          </div>
          <div className="relative z-10">
            <p className="text-[10px] font-black text-white/70 uppercase tracking-widest mb-0.5">{t('TotalRooms') || 'Total Rooms'}</p>
            <p className="text-2xl font-black text-white tracking-tight drop-shadow-sm">{data.reduce((acc, b) => acc + (b.total_rooms || 0), 0)}</p>
          </div>
        </div>
      </div>
      <div className="bg-white dark:bg-slate-800 rounded-[2.5rem] shadow-sm border border-slate-100 dark:border-slate-700 p-8 transition-colors">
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
            <tr className="bg-blue-600 dark:bg-blue-700 text-white text-left uppercase tracking-[0.2em] text-[10px] font-black shadow-lg">
              <th className="py-5 px-6 rounded-tl-3xl">#</th>
              <th className="py-5 pr-4 text-blue-50">{t('BuildingName') || 'Building Name'}</th>
              <th className="py-5 pr-4 text-blue-50">{t('Location') || 'Area'}</th>
              <th className="py-5 pr-4 text-blue-50">{t('Address')}</th>
              <th className="py-5 pr-4 text-blue-50">{t('PropertyOwner') || 'Owner'}</th>
              <th className="py-5 pr-4 text-blue-50">{t('Manager')}</th>
              <th className="py-5 pr-4 text-center text-blue-50">{t('Rooms')}</th>
              <th className="py-5 pr-4 text-blue-50">{t('QRCode')}</th>
              <th className="py-5 pr-4 text-blue-50">{t('Status')}</th>
              <th className="py-5 px-6 text-right rounded-tr-3xl text-blue-50">{t('ActionsCol')}</th>
            </tr>
          </thead>
          <tbody className="divide-y-2 divide-slate-100 dark:divide-slate-700/30">
            {loading ? (
              <tr><td colSpan="10" className="py-20 text-center text-slate-400 font-black italic tracking-tighter">{t('Loading')}</td></tr>
            ) : data.length === 0 ? (
              <tr><td colSpan="10" className="py-20 text-center text-slate-400 font-black italic tracking-tighter">{t('NoBuildingsFound')}</td></tr>
            ) : data.map((row, i) => (
              <tr key={row.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors group">
                <td className="py-4 pr-4 text-slate-400 dark:text-slate-500">{i + 1}</td>
                <td className="py-4 pr-4 font-bold text-slate-800 dark:text-white">
                  <div className="flex items-center gap-3">
                    {row.image ? (
                      <img src={`${config.IMAGE_BASE_URL}/${row.image}`} alt={row.name} className="w-10 h-10 rounded-lg object-cover shadow-sm bg-slate-100 dark:bg-slate-800" />
                    ) : (
                      <div className="w-10 h-10 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 font-medium pb-0.5">B</div>
                    )}
                    {row.name}
                  </div>
                </td>
                <td className="py-4 pr-4 text-slate-500 dark:text-slate-400">
                  <span className="text-xs font-bold px-2 py-1 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-md">
                    {row.location || 'N/A'}
                  </span>
                </td>
                <td className="py-4 pr-4 text-slate-500 dark:text-slate-400">{row.address || t('NoAddress')}</td>
                <td className="py-4 pr-4">
                  <span className="text-xs font-semibold px-2 py-1 bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 rounded-md">
                    {row.owner_name || t('Unassigned')}
                  </span>
                </td>
                <td className="py-4 pr-4">
                  <span className="text-xs font-semibold px-2 py-1 bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-400 rounded-md">
                    {row.manager_name || t('Unassigned')}
                  </span>
                </td>
                <td className="py-4 pr-4 text-center">
                  <span className="font-bold text-blue-600 dark:text-blue-400">{row.total_rooms || 0}</span>
                </td>
                <td className="py-4 pr-4">
                  {row.qr_code ? (
                    <button onClick={() => setQrModal(row)} className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-400 font-bold text-[10px] hover:bg-blue-50 dark:hover:bg-blue-900/30 hover:text-blue-600 transition-all">
                       <QrCode size={12} /> {row.qr_code}
                    </button>
                  ) : (
                    <span className="text-[10px] text-slate-400 font-medium italic">{t('NoQR')}</span>
                  )}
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
        
        <Pagination 
          currentPage={page}
          totalPages={pagination.totalPages}
          onPageChange={setPage}
        />
      </div>

      {/* Add/Edit Modal */}
      <Modal 
        isOpen={modalOpen} 
        onClose={() => setModalOpen(false)} 
        title={editing ? t('EditBuilding') : t('AddNewBuilding')}
        size="max-w-4xl"
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
            {/* Left Column: Basic Details */}
            <div className="space-y-5">
              <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                <Building2 size={12} className="text-blue-500" /> {t('BuildingDetails') || 'Building Details'}
              </label>
              
              <div className="space-y-4">
                <div className="relative group">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors">
                    <Building2 size={18} />
                  </div>
                  <input
                    required
                    placeholder={t('BuildingNamePlaceholder') || "Building Name"}
                    value={form.name}
                    onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                    className="w-full bg-slate-50/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-2xl pl-12 pr-4 py-3.5 text-sm text-slate-800 dark:text-slate-200 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-bold placeholder:font-medium"
                  />
                </div>

                <div className="relative group">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors">
                    <MapPin size={18} />
                  </div>
                  <input
                    placeholder={t('LocationPlaceholder') || "Area (e.g. Chroy Changvar)"}
                    value={form.location}
                    onChange={e => setForm(f => ({ ...f, location: e.target.value }))}
                    className="w-full bg-slate-50/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-2xl pl-12 pr-4 py-3.5 text-sm text-slate-800 dark:text-slate-200 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-bold placeholder:font-medium"
                  />
                </div>

                <div className="relative group">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors">
                    <MapPin size={18} />
                  </div>
                  <input
                    placeholder={t('FullAddressPlaceholder') || "Full Address"}
                    value={form.address}
                    onChange={e => setForm(f => ({ ...f, address: e.target.value }))}
                    className="w-full bg-slate-50/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-2xl pl-12 pr-4 py-3.5 text-sm text-slate-800 dark:text-slate-200 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-bold placeholder:font-medium"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                    <ImageIcon size={12} className="text-blue-500" /> {t('BuildingImage') || 'Building Image'}
                  </label>
                  <div className="relative group">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={e => setForm(f => ({ ...f, image: e.target.files[0] }))}
                      className="w-full bg-slate-50/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-2xl px-4 py-2.5 text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-black file:bg-blue-600 file:text-white hover:file:bg-blue-700 transition-all cursor-pointer"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Maps & Assignments */}
            <div className="space-y-5">
              <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                <LinkIcon size={12} className="text-blue-500" /> Connections & Manager
              </label>

              <div className="space-y-4">
                <div className="relative group">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors">
                    <LinkIcon size={18} />
                  </div>
                  <input
                    placeholder={t('MapURLPlaceholder') || "Google Maps URL"}
                    value={form.map_url}
                    onChange={e => setForm(f => ({ ...f, map_url: e.target.value }))}
                    className="w-full bg-slate-50/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-2xl pl-12 pr-4 py-3.5 text-sm text-slate-800 dark:text-slate-200 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-bold placeholder:font-medium"
                  />
                </div>

                <div className="relative group">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors">
                    <QrCode size={18} />
                  </div>
                  <input
                    placeholder={t('QRCodePlaceholder') || "QR Identifier (Auto-generated)"}
                    value={form.qr_code}
                    onChange={e => setForm(f => ({ ...f, qr_code: e.target.value }))}
                    className="w-full bg-slate-50/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-2xl pl-12 pr-4 py-3.5 text-sm text-slate-800 dark:text-slate-200 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-bold placeholder:font-medium"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <div className="relative group">
                      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors pointer-events-none">
                        <User size={18} />
                      </div>
                      <select
                        value={form.owner_id}
                        onChange={e => setForm(f => ({ ...f, owner_id: e.target.value }))}
                        className="w-full bg-slate-50/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-2xl pl-12 pr-4 py-3.5 text-sm text-slate-800 dark:text-slate-200 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-bold appearance-none cursor-pointer"
                      >
                        <option value="">{t('PropertyOwner') || 'Owner'}</option>
                        {owners.map(o => (
                          <option key={o.id} value={o.id}>{o.company_name ? `${o.contact_name} (${o.company_name})` : o.contact_name}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="relative group">
                      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors pointer-events-none">
                        <Users size={18} />
                      </div>
                      <select
                        value={form.manager_id}
                        onChange={e => setForm(f => ({ ...f, manager_id: e.target.value }))}
                        className="w-full bg-slate-50/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-2xl pl-12 pr-4 py-3.5 text-sm text-slate-800 dark:text-slate-200 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-bold appearance-none cursor-pointer"
                      >
                        <option value="">{t('Manager') || 'Manager'}</option>
                        {users.map(u => (
                          <option key={u.id} value={u.id}>{u.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                <div className="relative group">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors pointer-events-none">
                    <ShieldCheck size={18} />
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
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-700">
            <button 
              type="button" 
              onClick={() => setModalOpen(false)}
              className="px-6 py-3 rounded-2xl text-sm font-bold text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors"
            >
              {t('Cancel')}
            </button>
            <button 
              type="submit"
              className="px-10 py-3 rounded-2xl bg-blue-600 text-white text-sm font-black hover:bg-blue-700 shadow-xl shadow-blue-600/20 active:scale-95 transition-all"
            >
              {editing ? t('SaveChanges') : (t('AddBuilding') || 'Add Building')}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal isOpen={!!delItem} onClose={() => setDelItem(null)} title={t('DeleteBuilding')}>
        <div className="text-center p-2">
          <div className="w-16 h-16 rounded-full bg-rose-50 dark:bg-rose-900/30 flex items-center justify-center mx-auto mb-4 text-rose-600 dark:text-rose-400">
            <Trash2 size={32} />
          </div>
          <h3 className="text-lg font-black text-slate-800 dark:text-white mb-2">{t('DeleteBuilding')}</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-8 leading-relaxed">
            {t('DeleteBuildingConfirm')}
          </p>
          <div className="flex gap-3">
            <button onClick={() => setDelItem(null)}
              className="flex-1 py-4 bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 font-black rounded-2xl transition-all">
              {t('Cancel')}
            </button>
            <button onClick={handleDelete}
              className="flex-1 py-4 bg-rose-600 hover:bg-rose-700 text-white font-black rounded-2xl shadow-xl shadow-rose-600/20 active:scale-95 transition-all">
              {t('Delete')}
            </button>
          </div>
        </div>
      </Modal>

      {/* QR Code Modal */}
      <Modal isOpen={!!qrModal} onClose={() => setQrModal(null)} title="Building Access QR Code">
        {qrModal && (
          <div className="flex flex-col items-center p-6 text-center">
            <div className="w-16 h-16 rounded-2xl bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 dark:text-blue-400 mb-4 shadow-inner">
              <QrCode size={32} />
            </div>
            <h3 className="text-2xl font-black text-slate-800 dark:text-white mb-1">{qrModal.name}</h3>
            <p className="text-slate-500 dark:text-slate-400 text-sm font-medium mb-8">
              {qrModal.address || 'No address provided'}
            </p>
            
            <div className="p-6 border-2 border-slate-100 dark:border-slate-700 rounded-[2.5rem] bg-white dark:bg-slate-50 shadow-2xl mb-8 relative group cursor-pointer transition-transform hover:scale-105">
              <img 
                src={`https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=TENANT_APP_BUILDING_${qrModal.qr_code}`} 
                alt="Building QR" 
                className="w-[180px] h-[180px]"
              />
              <div className="absolute -top-1 -left-1 w-12 h-12 border-t-8 border-l-8 border-blue-600 rounded-tl-[2rem]" />
              <div className="absolute -top-1 -right-1 w-12 h-12 border-t-8 border-r-8 border-blue-600 rounded-tr-[2rem]" />
              <div className="absolute -bottom-1 -left-1 w-12 h-12 border-b-8 border-l-8 border-blue-600 rounded-bl-[2rem]" />
              <div className="absolute -bottom-1 -right-1 w-12 h-12 border-b-8 border-r-8 border-blue-600 rounded-br-[2rem]" />
            </div>

            <p className="text-xs text-slate-400 dark:text-slate-500 mb-8 max-w-[280px] font-medium leading-relaxed">
              Scan this QR to view all available rooms in this building.
            </p>

            <button className="w-full bg-slate-950 text-white font-black py-4 rounded-2xl shadow-2xl hover:bg-slate-800 transition-all flex items-center justify-center gap-3 active:scale-[0.98]">
              <Download size={20} className="text-blue-400" /> Download QR Code
            </button>
          </div>
        )}
          </Modal>
      </div>
    </div>
  );
}
