import { CalendarCheck, Search, Filter, MoreVertical, Check, X, User, Plus, Clock } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useState, useEffect } from 'react';
import config from '../../../config/config';
import { useLanguage } from '../../../i18n/LanguageContext';
import { formatDateDDMMYY } from '../../../utils/dateUtils';
import { useNotification } from '../../../context/NotificationContext';
import { useUser } from '../../../context/UserContext';
import Modal from '../../ui/Modal/Modal';

export default function Bookings() {
  const { t, language } = useLanguage();
  const { notify } = useNotification();
  const { hasPermission } = useUser();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [rooms, setRooms] = useState([]);
  const [formData, setFormData] = useState({
    room_id: '',
    guest_name: '',
    guest_email: '',
    guest_phone: '',
    check_in_date: '',
    check_out_date: '',
    guests: 1,
    total_price: 0
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${config.API_BASE_URL}/bookings`, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) {
        const result = await res.json();
        setData(result.list || []);
      }
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const fetchRooms = async () => {
    try {
      const res = await fetch(`${config.API_BASE_URL}/rooms`, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) {
        const result = await res.json();
        setRooms(result.list || []);
      }
    } catch (err) { console.error(err); }
  };

  useEffect(() => {
    fetchData();
    fetchRooms();
  }, []);

  // Auto-open booking form when navigated from RoomDetail with room_id
  useEffect(() => {
    const preselectedRoomId = searchParams.get('room_id');
    if (preselectedRoomId) {
      setFormData(f => ({ ...f, room_id: preselectedRoomId }));
      setIsModalOpen(true);
    }
  }, [searchParams]);

  const handleAddBooking = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${config.API_BASE_URL}/bookings`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        notify(t('BookingCreated') || 'Booking Created');
        setIsModalOpen(false);
        setFormData({ room_id: '', guest_name: '', guest_email: '', guest_phone: '', check_in_date: '', check_out_date: '', guests: 1, total_price: 0 });
        // Clear query params
        navigate('/bookings', { replace: true });
        fetchData();
      }
    } catch (err) { console.error(err); notify(t('FailedToCreateBooking'), 'error'); }
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      const res = await fetch(`${config.API_BASE_URL}/bookings/${id}/status`, {
        method: 'PATCH',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ status: newStatus.toLowerCase().replace('-', '_') })
      });
      
      if (res.ok) {
        fetchData();
        if (newStatus === 'Confirmed') notify(t('BookingConfirmed'));
        if (newStatus === 'Cancelled') notify(t('BookingCancelled'), 'warning');
        if (newStatus === 'Checked-in') notify(t('BookingCheckedIn'));
      }
    } catch (err) { console.error(err); notify(t('UpdateFailed'), 'error'); }
  };

  const getStatusBadge = (status) => {
    const s = status.toLowerCase();
    switch(s) {
      case 'confirmed': case 'checked_in': return 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/20';
      case 'pending': return 'bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-500/20';
      case 'cancelled': return 'bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400 border-red-200 dark:border-red-500/20';
      default: return 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700';
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 px-2">
        <div>
          <h1 className="text-2xl font-black text-slate-800 dark:text-white flex items-center gap-2 tracking-tight uppercase">
            <CalendarCheck size={28} className="text-blue-600" /> {t('Bookings')}
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1 font-medium">{t('BookingsSubtitle')}</p>
        </div>
        <div className="flex items-center gap-3">
          {hasPermission('Booking.Create') && (
            <button 
                onClick={() => setIsModalOpen(true)}
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl text-sm font-bold transition-all shadow-lg shadow-blue-500/20 active:scale-95"
              >
                <Plus size={18} /> {t('AddBooking') || 'Add Booking'}
              </button>
          )}
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input type="text" placeholder={t('SearchPlaceholder')} className="pl-9 pr-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 text-sm font-bold text-slate-800 dark:text-slate-200 transition-all placeholder-slate-400" />
          </div>
          <button className="flex items-center gap-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-4 py-2 rounded-xl text-sm font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors shadow-sm">
            <Filter size={16} /> {t('Filter') || 'Filter'}
          </button>
        </div>
      </div>

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title={t('AddBooking') || 'Add New Booking'}
      >
        <form onSubmit={handleAddBooking} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-black uppercase text-slate-400 tracking-widest">{t('Room') || 'Room'}</label>
              <select 
                required
                className="w-full bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-700 rounded-xl px-4 py-3 text-sm font-bold text-slate-800 dark:text-slate-200 outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
                value={formData.room_id}
                onChange={(e) => setFormData({...formData, room_id: e.target.value})}
              >
                <option value="">{t('SelectRoom') || 'Select Room'}</option>
                {rooms.map(room => (
                  <option key={room.id} value={room.id}>RM {room.room_number} - {room.building_name}</option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-black uppercase text-slate-400 tracking-widest">{t('CheckIn') || 'Check-in'}</label>
              <input 
                type="date" 
                required
                className="w-full bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-700 rounded-xl px-4 py-3 text-sm font-bold text-slate-800 dark:text-slate-200 outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
                value={formData.check_in_date}
                onChange={(e) => setFormData({...formData, check_in_date: e.target.value})}
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-black uppercase text-slate-400 tracking-widest">{t('CheckOut') || 'Check-out'}</label>
              <input 
                type="date" 
                required
                className="w-full bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-700 rounded-xl px-4 py-3 text-sm font-bold text-slate-800 dark:text-slate-200 outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
                value={formData.check_out_date}
                onChange={(e) => setFormData({...formData, check_out_date: e.target.value})}
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-black uppercase text-slate-400 tracking-widest">{t('Guests') || 'Guests'}</label>
              <input 
                type="number" 
                min="1"
                className="w-full bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-700 rounded-xl px-4 py-3 text-sm font-bold text-slate-800 dark:text-slate-200 outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
                value={formData.guests}
                onChange={(e) => setFormData({...formData, guests: e.target.value})}
              />
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-xs font-black uppercase text-slate-400 tracking-widest">{t('FullName') || 'Guest Full Name'}</label>
            <input 
              type="text" 
              required
              placeholder="John Doe"
              className="w-full bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-700 rounded-xl px-4 py-3 text-sm font-bold text-slate-800 dark:text-slate-200 outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
              value={formData.guest_name}
              onChange={(e) => setFormData({...formData, guest_name: e.target.value})}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-black uppercase text-slate-400 tracking-widest">{t('Email') || 'Email'}</label>
              <input 
                type="email" 
                className="w-full bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-700 rounded-xl px-4 py-3 text-sm font-bold text-slate-800 dark:text-slate-200 outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
                value={formData.guest_email}
                onChange={(e) => setFormData({...formData, guest_email: e.target.value})}
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-black uppercase text-slate-400 tracking-widest">{t('Phone') || 'Phone'}</label>
              <input 
                type="tel" 
                className="w-full bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-700 rounded-xl px-4 py-3 text-sm font-bold text-slate-800 dark:text-slate-200 outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
                value={formData.guest_phone}
                onChange={(e) => setFormData({...formData, guest_phone: e.target.value})}
              />
            </div>
          </div>
          <div className="pt-4">
            <button 
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black uppercase tracking-widest py-4 rounded-2xl shadow-lg shadow-blue-500/20 transition-all active:scale-[0.98]"
            >
              {t('CreateBooking') || 'Create Reservation'}
            </button>
          </div>
        </form>
      </Modal>

      <div className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-3xl shadow-sm overflow-hidden transition-colors">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50/50 dark:bg-slate-900/50 border-b border-slate-100 dark:border-slate-700 text-slate-400 dark:text-slate-500 uppercase tracking-widest text-[10px] font-black">
              <tr>
                <th className="px-6 py-5">ID / {t('Rooms')}</th>
                <th className="px-6 py-5">{t('FullName')}</th>
                <th className="px-6 py-5">{t('CheckInDate')}</th>
                <th className="px-6 py-5">{t('Guests')}</th>
                <th className="px-6 py-5">{t('Status')}</th>
                <th className="px-6 py-5 text-right">{t('Actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 dark:divide-slate-700/30">
              {data.map(booking => (
                <tr key={booking.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-700/20 transition-all group">
                   <td className="px-6 py-6 transition-all">
                    <p className="font-black text-slate-800 dark:text-slate-200 text-base leading-none mb-1">#{booking.id}</p>
                    <p className="text-[10px] font-black text-blue-600 uppercase tracking-tighter">RM {booking.room || t('NA')}</p>
                  </td>
                  <td className="px-6 py-6 font-black text-slate-800 dark:text-slate-200 text-base">
                    {booking.guest_name || booking.user_name || t('Guest')}
                  </td>
                  <td className="px-6 py-6 text-slate-500 dark:text-slate-400 font-bold">
                    {formatDateDDMMYY(booking.check_in_date, language)}
                  </td>
                  <td className="px-6 py-6 text-slate-500 dark:text-slate-400 font-bold">
                    {booking.guests} {t('Person') || 'Person'}
                  </td>
                  <td className="px-6 py-6">
                    <span className={`px-2.5 py-1.5 rounded-xl border text-[10px] font-black uppercase tracking-widest ${getStatusBadge(booking.status)}`}>
                      {booking.status}
                    </span>
                  </td>
                  <td className="px-6 py-6 text-right space-x-2">
                    <div className="flex justify-end items-center gap-2">
                      <button 
                        onClick={() => navigate(`/track/${booking.id}`)} 
                        className="p-2 bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 hover:bg-blue-100 rounded-xl transition-all shadow-sm active:scale-90" 
                        title={t('ViewTimeline')}
                      >
                        <Clock size={18} />
                      </button>
                      {booking.status === 'pending' && hasPermission('Booking.Update') && (
                        <>
                          <button onClick={() => handleStatusChange(booking.id, 'Confirmed')} className="p-2 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-100 rounded-xl transition-all shadow-sm active:scale-90" title={t('Confirm')}>
                            <Check size={18} />
                          </button>
                          <button onClick={() => handleStatusChange(booking.id, 'Cancelled')} className="p-2 bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 hover:bg-rose-100 rounded-xl transition-all shadow-sm active:scale-90" title={t('Cancel')}>
                            <X size={18} />
                          </button>
                        </>
                      )}
                      {booking.status === 'confirmed' && hasPermission('Booking.Update') && (
                        <button onClick={() => handleStatusChange(booking.id, 'Checked-in')} className="px-4 py-2 bg-blue-600 text-white text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-blue-700 shadow-lg shadow-blue-500/20 transition-all active:scale-95">
                          {t('CheckIn')}
                        </button>
                      )}
                      <button className="p-2.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-xl transition-colors">
                        <MoreVertical size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {data.length === 0 && (
            <div className="p-12 text-center text-slate-400 font-bold italic tracking-wide">{t('NoData')}</div>
          )}
        </div>
      </div>
    </div>
  );
}
