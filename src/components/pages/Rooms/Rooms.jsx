import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { QrCode, Download, DoorOpen, Plus, Pencil, Trash2, Image as ImageIcon, X, Eye } from 'lucide-react';
import StatusBadge from '../../ui/StatusBadge/StatusBadge';
import Modal from '../../ui/Modal/Modal';
import config from '../../../config/config';
import { useLanguage } from '../../../i18n/LanguageContext';
import { useNotification } from '../../../context/NotificationContext';
import { useUser } from '../../../context/UserContext';

const emptyForm = { building_id: '', room_number: '', rent_price: '', status: 'available' };

export default function Rooms() {
  const { t } = useLanguage();
  const { notify } = useNotification();
  const { hasPermission } = useUser();
  const [data, setData] = useState([]);
  const [buildings, setBuildings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [qrModal, setQrModal] = useState(null);
  const [editModal, setEditModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [delItem, setDelItem] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [filter, setFilter] = useState('All');
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const headers = { 'Authorization': `Bearer ${token}` };
      const [roomsRes, buildingsRes] = await Promise.all([
        fetch(`${config.API_BASE_URL}/rooms`, { headers }),
        fetch(`${config.API_BASE_URL}/buildings`, { headers })
      ]);
      
      const roomsData = await roomsRes.json();
      const buildingsData = await buildingsRes.json();
      
      if (roomsRes.ok) setData(roomsData.list || []);
      if (buildingsRes.ok) setBuildings(buildingsData.list || []);
    } catch (err) {
      console.error('Error fetching data:', err);
      notify(t('ErrorLoadingData') || 'Failed to sync room inventory', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openAdd = () => {
    setEditing(null);
    setForm(emptyForm);
    setSelectedFile(null);
    setPreviewUrl(null);
    setEditModal(true);
  };

  const openEdit = (room) => {
    setEditing(room.id);
    setForm({
      building_id: room.building_id,
      room_number: room.room_number,
      rent_price: room.rent_price,
      status: room.status,
      image: room.image
    });
    setSelectedFile(null);
    setPreviewUrl(room.image ? `${config.IMAGE_BASE_URL}/${room.image}` : null);
    setEditModal(true);
  };

  const handleDelete = async () => {
    if (!delItem) return;
    try {
      const res = await fetch(`${config.API_BASE_URL}/rooms/${delItem.id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) {
        fetchData();
        notify(t('RoomDeleted'));
        setDelItem(null);
      }
    } catch (err) { console.error(err); notify('Error deleting room', 'error'); }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const removeImage = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    setForm(f => ({ ...f, image: null }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const method = editing ? 'PUT' : 'POST';
    const url = editing ? `${config.API_BASE_URL}/rooms/${editing}` : `${config.API_BASE_URL}/rooms`;
    
    const formData = new FormData();
    Object.keys(form).forEach(key => {
        if (form[key] !== null && form[key] !== undefined) {
            formData.append(key, form[key]);
        }
    });
    if (selectedFile) {
      formData.append('image', selectedFile);
    }

    try {
      const res = await fetch(url, {
        method,
        headers: { 
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: formData
      });
      if (res.ok) {
        setEditModal(false);
        fetchData();
        notify(editing ? t('RoomUpdated') : t('RoomCreated'));
      } else {
          const err = await res.json();
          notify(err.message || 'Error', 'error');
      }
    } catch (err) { console.error(err); notify('Connection failed', 'error'); }
  };

  const filteredData = data.filter(r => filter === 'All' || r.status.toLowerCase() === filter.toLowerCase());

  const generateQR = (room) => {
    setQrModal(room);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 p-5 transition-colors">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h2 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
              <DoorOpen size={24} className="text-blue-600" /> {t('Rooms')}
            </h2>
            <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">{t('TotalRoomsDesc') || 'Manage room inventory and access.'}</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex bg-slate-50 dark:bg-slate-900 p-1 rounded-xl">
              {['All', 'Available', 'Occupied', 'Maintenance'].map(f => (
                <button 
                  key={f} 
                  onClick={() => setFilter(f)}
                  className={`text-xs px-4 py-2 rounded-lg font-bold transition-all ${filter === f ? 'bg-white dark:bg-slate-800 text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'}`}
                >
                  {f === 'All' ? t('OverallOccupancy') : t(`Status${f}`)}
                </button>
              ))}
            </div>
              {hasPermission('Rooms.Create') && (
                <button
                  onClick={openAdd}
                  className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold px-5 py-2.5 rounded-xl transition-all shadow-lg shadow-blue-600/20 active:scale-95"
                >
                  <Plus size={18} /> {t('AddRoom')}
                </button>
              )}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-700 text-slate-500 dark:text-slate-400 text-left">
                <th className="py-4 px-4 font-bold uppercase tracking-wider text-[10px]">{t('RoomNumber')}</th>
                <th className="py-4 pr-4 font-bold uppercase tracking-wider text-[10px]">{t('Buildings')}</th>
                <th className="py-4 pr-4 font-bold uppercase tracking-wider text-[10px]">{t('Amount')} / mo</th>
                <th className="py-4 font-bold uppercase tracking-wider text-[10px]">{t('Status')}</th>
                <th className="py-4 font-bold uppercase tracking-wider text-[10px] text-right">{t('Actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 dark:divide-slate-700/50">
              {loading ? (
                <tr><td colSpan="5" className="py-10 text-center text-slate-400 font-medium">{t('Loading')}</td></tr>
              ) : filteredData.length === 0 ? (
                <tr><td colSpan="5" className="py-10 text-center text-slate-400 font-medium">{t('NoData')}</td></tr>
              ) : filteredData.map((room) => (
                <tr key={room.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors group">
                  <td className="py-5 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 overflow-hidden flex-shrink-0">
                        {room.image ? (
                          <img src={`${config.IMAGE_BASE_URL}/${room.image}`} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-slate-400">
                            <ImageIcon size={18} />
                          </div>
                        )}
                      </div>
                      <Link to={`/rooms/${room.id}`} className="font-black text-slate-800 dark:text-slate-200 text-base hover:text-blue-600 transition-colors">
                        {room.room_number}
                      </Link>
                    </div>
                  </td>
                  <td className="py-5 pr-4">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-blue-500" />
                      <span className="font-semibold text-slate-600 dark:text-slate-400">{room.building_name}</span>
                    </div>
                  </td>
                  <td className="py-5 pr-4 font-black text-slate-800 dark:text-slate-200">${room.rent_price}</td>
                  <td className="py-5"><StatusBadge status={room.status} /></td>
                  <td className="py-5 text-right">
                    <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Link 
                        to={`/rooms/${room.id}`}
                        className="p-2 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-xl hover:bg-blue-100 transition-colors shadow-sm"
                        title={t('Detail') || 'Detail'}
                      >
                        <Eye size={16} />
                      </Link>
                      <button 
                        onClick={() => generateQR(room)}
                        className="p-2 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-xl hover:bg-blue-100 transition-colors shadow-sm"
                        title="Get QR"
                      >
                        <QrCode size={16} />
                      </button>
                      {hasPermission('Rooms.Update') && (
                        <button 
                          onClick={() => openEdit(room)}
                          className="p-2 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 rounded-xl hover:bg-emerald-100 transition-colors shadow-sm"
                          title={t('Edit')}
                        >
                          <Pencil size={16} />
                        </button>
                      )}
                      {hasPermission('Rooms.Remove') && (
                        <button 
                          onClick={() => setDelItem(room)}
                          className="p-2 bg-rose-50 dark:bg-rose-900/20 text-rose-600 dark:text-rose-400 rounded-xl hover:bg-rose-100 transition-colors shadow-sm"
                          title={t('Delete')}
                        >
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
      </div>

      {/* Edit Modal */}
      <Modal isOpen={editModal} onClose={() => setEditModal(false)} title={editing ? t('EditRoom') : t('AddNewRoom')}>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest ml-1">{t('Buildings')}</label>
            <select
              required
              value={form.building_id}
              onChange={e => setForm(f => ({ ...f, building_id: e.target.value }))}
              className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl px-4 py-3.5 text-sm text-slate-800 dark:text-slate-200 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-bold"
            >
              <option value="">{t('Buildings')}...</option>
              {buildings.map(b => (
                <option key={b.id} value={b.id}>{b.name}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest ml-1">{t('RoomNumber')}</label>
              <input
                required
                placeholder="e.g. 101"
                value={form.room_number}
                onChange={e => setForm(f => ({ ...f, room_number: e.target.value }))}
                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl px-4 py-3.5 text-sm text-slate-800 dark:text-slate-200 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-bold"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest ml-1">{t('Amount')} / mo</label>
              <input
                required
                type="number"
                placeholder="Monthly price"
                value={form.rent_price}
                onChange={e => setForm(f => ({ ...f, rent_price: e.target.value }))}
                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl px-4 py-3.5 text-sm text-slate-800 dark:text-slate-200 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-bold"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest ml-1">{t('Status')}</label>
            <div className="flex gap-2">
              {['available', 'occupied', 'maintenance'].map(s => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setForm(f => ({ ...f, status: s }))}
                  className={`flex-1 py-3 rounded-xl border font-bold text-xs uppercase tracking-wider transition-all ${form.status === s ? 'bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-500/20' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-500 hover:border-blue-400'}`}
                >
                  {s.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest ml-1">{t('RoomImage') || 'Room Image'}</label>
            <div className="relative group">
              {previewUrl ? (
                <div className="relative w-full h-40 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 shadow-sm transition-all group-hover:border-blue-400">
                  <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
                  <button 
                    type="button" 
                    onClick={removeImage}
                    className="absolute top-2 right-2 p-1.5 bg-rose-600 text-white rounded-lg shadow-lg hover:bg-rose-700 transition-all transform hover:scale-110"
                  >
                    <X size={14} />
                  </button>
                </div>
              ) : (
                <label className="flex flex-col items-center justify-center w-full h-40 rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/50 hover:bg-slate-100 dark:hover:bg-slate-900 hover:border-blue-400 transition-all cursor-pointer group">
                  <div className="p-3 rounded-xl bg-white dark:bg-slate-800 shadow-sm border border-slate-100 dark:border-slate-700 text-slate-400 group-hover:text-blue-500 group-hover:scale-110 transition-all mb-3">
                    <ImageIcon size={24} />
                  </div>
                  <span className="text-xs font-bold text-slate-500 dark:text-slate-400 group-hover:text-slate-700 dark:group-hover:text-slate-200 transition-all">
                    {t('UploadImage') || 'Upload Room Photo'}
                  </span>
                  <input type="file" className="hidden" accept="image/*" onChange={handleFileChange} />
                </label>
              )}
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <button type="button" onClick={() => setEditModal(false)}
              className="px-6 py-3 rounded-xl text-sm font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors">
              {t('Cancel')}
            </button>
            <button type="submit"
              className="px-8 py-3 rounded-xl bg-blue-600 text-white text-sm font-black hover:bg-blue-700 shadow-xl shadow-blue-600/20 active:scale-95 transition-all">
              {editing ? t('Update') : t('Create')}
            </button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={!!qrModal} onClose={() => setQrModal(null)} title="Room Access QR Code">
        {qrModal && (
          <div className="flex flex-col items-center p-6 text-center">
            <h3 className="text-2xl font-black text-slate-800 dark:text-white mb-1">Room {qrModal.room_number}</h3>
            <p className="text-slate-500 dark:text-slate-400 text-sm font-medium mb-8 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-blue-500" /> {qrModal.building_name}
            </p>
            
            <div className="p-6 border-2 border-slate-100 dark:border-slate-700 rounded-[2.5rem] bg-white dark:bg-slate-50 shadow-2xl mb-8 relative group cursor-pointer transition-transform hover:scale-105">
              <img 
                src={`https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=TENANT_APP_ROOM_${qrModal.id}`} 
                alt="Room QR" 
                className="w-[180px] h-[180px]"
              />
              <div className="absolute -top-1 -left-1 w-12 h-12 border-t-8 border-l-8 border-blue-600 rounded-tl-[2rem]" />
              <div className="absolute -top-1 -right-1 w-12 h-12 border-t-8 border-r-8 border-blue-600 rounded-tr-[2rem]" />
              <div className="absolute -bottom-1 -left-1 w-12 h-12 border-b-8 border-l-8 border-blue-600 rounded-bl-[2rem]" />
              <div className="absolute -bottom-1 -right-1 w-12 h-12 border-b-8 border-r-8 border-blue-600 rounded-br-[2rem]" />
            </div>

            <p className="text-xs text-slate-400 dark:text-slate-500 mb-8 max-w-[280px] font-medium leading-relaxed">
              Tenants can scan this premium QR code to securely view property details, check availability, or proceed with booking.
            </p>

            <button className="w-full bg-slate-950 text-white font-black py-4 rounded-2xl shadow-2xl hover:bg-slate-800 transition-all flex items-center justify-center gap-3 active:scale-[0.98]">
              <Download size={20} className="text-blue-400" /> Download High-Res QR
            </button>
          </div>
        )}
      </Modal>
      <Modal 
        isOpen={!!delItem} 
        onClose={() => setDelItem(null)} 
        title={t('DeleteRoom')}
      >
        <div className="text-center p-2">
          <div className="w-16 h-16 rounded-full bg-rose-50 dark:bg-rose-900/30 flex items-center justify-center mx-auto mb-4 text-rose-600 dark:text-rose-400">
            <Trash2 size={32} />
          </div>
          <h3 className="text-lg font-black text-slate-800 dark:text-white mb-2">{t('DeleteRoom')}</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-8 leading-relaxed">
            {t('DeleteRoomConfirm')}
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
