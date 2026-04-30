import { CalendarCheck, Search, Filter, MoreVertical, Check, X, User, Plus, Clock, Trash2, DoorOpen, Building2, Mail, Phone, Users, CalendarDays, Wallet } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useState, useEffect } from 'react';
import config from '../../../config/config';
import { useLanguage } from '../../../i18n/LanguageContext';
import { formatDateDDMMYY } from '../../../utils/dateUtils';
import { useNotification } from '../../../context/NotificationContext';
import { useUser } from '../../../context/UserContext';
import Modal from '../../ui/Modal/Modal';
import Pagination from '../../ui/Pagination/Pagination';

export default function Bookings() {
  const { t, language } = useLanguage();
  const { notify } = useNotification();
  const { hasPermission } = useUser();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [delItem, setDelItem] = useState(null);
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

  const [isTimelineOpen, setIsTimelineOpen] = useState(false);
  const [timelineBooking, setTimelineBooking] = useState(null);
  const [timelineHistory, setTimelineHistory] = useState([]);
  const [loadingTimeline, setLoadingTimeline] = useState(false);

  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    total: 0,
    totalPages: 1,
    limit: 5
  });

  const fetchData = async (p = page) => {
    try {
      setLoading(true);
      const res = await fetch(`${config.API_BASE_URL}/bookings?page=${p}&limit=${pagination.limit}`, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) {
        const result = await res.json();
        setData(result.list || []);
        setPagination({
          total: result.total,
          totalPages: result.totalPages,
          limit: result.limit
        });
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
    fetchData(page);
    fetchRooms();
  }, [page]);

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

  const handleDeleteBooking = async () => {
    if (!delItem) return;
    try {
      const res = await fetch(`${config.API_BASE_URL}/bookings/${delItem.id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) {
        notify(t('BookingDeleted') || 'Booking deleted.');
        fetchData();
        setDelItem(null);
      } else {
        notify(t('DeleteFailed') || 'Failed to delete booking', 'error');
      }
    } catch (err) { console.error(err); notify(t('DeleteFailed') || 'Failed to delete booking', 'error'); }
  };

  const openTimeline = async (booking) => {
    setTimelineBooking(booking);
    setIsTimelineOpen(true);
    setTimelineHistory([]);
    setLoadingTimeline(true);
    try {
      const res = await fetch(`${config.API_BASE_URL}/trackings/booking/${booking.id}`, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) {
        const result = await res.json();
        setTimelineHistory(result.list || []);
      }
    } catch (err) { console.error(err); }
    finally { setLoadingTimeline(false); }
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
    <div className="space-y-6 w-full pb-10">
      {/* ── Stat Cards ────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* Total Bookings */}
        <div className="group relative bg-gradient-to-br from-sky-400 via-blue-500 to-indigo-600 rounded-3xl p-6 overflow-hidden transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl cursor-default"
             style={{ boxShadow: '0 8px 32px -4px rgba(59,130,246,0.35)' }}>
          <div className="absolute -top-6 -right-6 w-32 h-32 rounded-full bg-white/10 transition-transform duration-500 group-hover:scale-125" />
          <div className="absolute -bottom-8 -left-4 w-36 h-36 rounded-full bg-white/5" />
          <div className="relative z-10 flex items-center gap-5">
            <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-sm border border-white/30 flex items-center justify-center text-white shadow-lg flex-shrink-0 animate-[bounce_3s_infinite]">
              <CalendarCheck size={28} strokeWidth={2} />
            </div>
            <div>
              <p className="text-[10px] font-black text-white/70 uppercase tracking-widest mb-1">{t('TotalBookings') || 'Total Bookings'}</p>
              <p className="text-3xl font-black text-white tracking-tight drop-shadow-sm">{pagination.total}</p>
            </div>
          </div>
        </div>

        {/* Pending */}
        <div className="group relative bg-gradient-to-br from-amber-400 via-orange-500 to-amber-600 rounded-3xl p-6 overflow-hidden transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl cursor-default"
             style={{ boxShadow: '0 8px 32px -4px rgba(245,158,11,0.35)' }}>
          <div className="absolute -top-6 -right-6 w-32 h-32 rounded-full bg-white/10 transition-transform duration-500 group-hover:scale-125" />
          <div className="absolute -bottom-8 -left-4 w-36 h-36 rounded-full bg-white/5" />
          <div className="relative z-10 flex items-center gap-5">
            <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-sm border border-white/30 flex items-center justify-center text-white shadow-lg flex-shrink-0 animate-[bounce_3s_infinite]">
              <Clock size={28} strokeWidth={2} />
            </div>
            <div>
              <p className="text-[10px] font-black text-white/70 uppercase tracking-widest mb-1">{t('StatusPending') || 'Pending'}</p>
              <p className="text-3xl font-black text-white tracking-tight drop-shadow-sm">{data.filter(b => b.status === 'pending').length}</p>
            </div>
          </div>
        </div>

        {/* Confirmed */}
        <div className="group relative bg-gradient-to-br from-emerald-400 via-emerald-500 to-teal-600 rounded-3xl p-6 overflow-hidden transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl cursor-default"
             style={{ boxShadow: '0 8px 32px -4px rgba(16,185,129,0.35)' }}>
          <div className="absolute -top-6 -right-6 w-32 h-32 rounded-full bg-white/10 transition-transform duration-500 group-hover:scale-125" />
          <div className="absolute -bottom-8 -left-4 w-36 h-36 rounded-full bg-white/5" />
          <div className="relative z-10 flex items-center gap-5">
            <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-sm border border-white/30 flex items-center justify-center text-white shadow-lg flex-shrink-0 animate-[bounce_3s_infinite]">
              <Check size={28} strokeWidth={2} />
            </div>
            <div>
              <p className="text-[10px] font-black text-white/70 uppercase tracking-widest mb-1">{t('StatusConfirmed') || 'Confirmed'}</p>
              <p className="text-3xl font-black text-white tracking-tight drop-shadow-sm">{data.filter(b => b.status === 'confirmed' || b.status === 'checked_in').length}</p>
            </div>
          </div>
        </div>

        {/* Cancelled */}
        <div className="group relative bg-gradient-to-br from-rose-500 via-pink-600 to-purple-700 rounded-3xl p-6 overflow-hidden transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl cursor-default"
             style={{ boxShadow: '0 8px 32px -4px rgba(244,63,94,0.35)' }}>
          <div className="absolute -top-6 -right-6 w-32 h-32 rounded-full bg-white/10 transition-transform duration-500 group-hover:scale-125" />
          <div className="absolute -bottom-8 -left-4 w-36 h-36 rounded-full bg-white/5" />
          <div className="relative z-10 flex items-center gap-5">
            <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-sm border border-white/30 flex items-center justify-center text-white shadow-lg flex-shrink-0 animate-[bounce_3s_infinite]">
              <X size={28} strokeWidth={2} />
            </div>
            <div>
              <p className="text-[10px] font-black text-white/70 uppercase tracking-widest mb-1">{t('StatusCancelled') || 'Cancelled'}</p>
              <p className="text-3xl font-black text-white tracking-tight drop-shadow-sm">{data.filter(b => b.status === 'cancelled').length}</p>
            </div>
          </div>
        </div>
      </div>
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
        size="max-w-4xl"
      >
        <form onSubmit={handleAddBooking} className="space-y-8 px-1">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
            {/* Guest Information */}
            <div className="space-y-6">
              <label className="text-[11px] font-black uppercase text-slate-400 tracking-widest ml-1 flex items-center gap-2">
                <User size={12} className="text-blue-500" /> {t('GuestDetails')}
              </label>
              
              <div className="space-y-4">
                <div className="relative group">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors pointer-events-none">
                    <User size={18} />
                  </div>
                  <input 
                    type="text" 
                    required
                    placeholder={t('FullName')}
                    className="w-full bg-slate-50/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-2xl pl-12 pr-4 py-3.5 text-sm text-slate-800 dark:text-slate-200 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-bold placeholder:font-medium"
                    value={formData.guest_name}
                    onChange={(e) => setFormData({...formData, guest_name: e.target.value})}
                  />
                </div>

                <div className="relative group">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors pointer-events-none">
                    <Mail size={18} />
                  </div>
                  <input 
                    type="email" 
                    placeholder={t('Email')}
                    className="w-full bg-slate-50/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-2xl pl-12 pr-4 py-3.5 text-sm text-slate-800 dark:text-slate-200 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-bold placeholder:font-medium"
                    value={formData.guest_email}
                    onChange={(e) => setFormData({...formData, guest_email: e.target.value})}
                  />
                </div>

                <div className="relative group">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors pointer-events-none">
                    <Phone size={18} />
                  </div>
                  <input 
                    type="tel" 
                    placeholder={t('Phone')}
                    className="w-full bg-slate-50/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-2xl pl-12 pr-4 py-3.5 text-sm text-slate-800 dark:text-slate-200 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-bold placeholder:font-medium"
                    value={formData.guest_phone}
                    onChange={(e) => setFormData({...formData, guest_phone: e.target.value})}
                  />
                </div>
              </div>
            </div>

            {/* Reservation Details */}
            <div className="space-y-6">
              <label className="text-[11px] font-black uppercase text-slate-400 tracking-widest ml-1 flex items-center gap-2">
                <DoorOpen size={12} className="text-blue-500" /> {t('StayInformation')}
              </label>

              <div className="space-y-4">
                <div className="relative group">
                   <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors pointer-events-none">
                    <Building2 size={18} />
                  </div>
                  <select 
                    required
                    className="w-full bg-slate-50/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-2xl pl-12 pr-4 py-3.5 text-sm text-slate-800 dark:text-slate-200 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-bold appearance-none cursor-pointer"
                    value={formData.room_id}
                    onChange={(e) => setFormData({...formData, room_id: e.target.value})}
                  >
                    <option value="">{t('SelectRoom') || 'Select Room'}...</option>
                    {rooms.map(room => (
                      <option key={room.id} value={room.id}>RM {room.room_number} - {room.building_name}</option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Check-in</label>
                    <div className="relative group">
                      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-500 pointer-events-none">
                        <CalendarDays size={16} />
                      </div>
                      <input 
                        type="date" 
                        required
                        className="w-full bg-slate-50/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-2xl pl-12 pr-4 py-3 text-sm text-slate-800 dark:text-slate-200 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-black"
                        value={formData.check_in_date}
                        onChange={(e) => setFormData({...formData, check_in_date: e.target.value})}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Check-out</label>
                    <div className="relative group">
                      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-rose-500 pointer-events-none">
                        <Clock size={16} />
                      </div>
                      <input 
                        type="date" 
                        required
                        className="w-full bg-slate-50/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-2xl pl-12 pr-4 py-3 text-sm text-slate-800 dark:text-slate-200 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-black"
                        value={formData.check_out_date}
                        onChange={(e) => setFormData({...formData, check_out_date: e.target.value})}
                      />
                    </div>
                  </div>
                </div>

                <div className="relative group">
                   <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors pointer-events-none">
                    <Users size={18} />
                  </div>
                  <input 
                    type="number" 
                    min="1"
                    placeholder={t('Guests') || "Number of Guests"}
                    className="w-full bg-slate-50/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-2xl pl-12 pr-4 py-3.5 text-sm text-slate-800 dark:text-slate-200 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-bold"
                    value={formData.guests}
                    onChange={(e) => setFormData({...formData, guests: e.target.value})}
                  />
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
              className="flex-[2] py-4 bg-blue-600 hover:bg-blue-700 text-white font-black uppercase tracking-widest rounded-2xl shadow-xl shadow-blue-500/20 transition-all active:scale-[0.98]"
            >
              {t('CreateBooking') || 'Create Reservation'}
            </button>
          </div>
        </form>
      </Modal>

      <div className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-3xl shadow-sm overflow-hidden transition-colors">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="bg-blue-600 dark:bg-blue-700 text-white text-left uppercase tracking-[0.2em] text-[10px] font-black shadow-lg">
                <th className="px-6 py-5 rounded-tl-3xl">ID / {t('Rooms')}</th>
                <th className="px-6 py-5 text-blue-50">{t('FullName')}</th>
                <th className="px-6 py-5 text-blue-50">{t('CheckInDate')}</th>
                <th className="px-6 py-5 text-blue-50">{t('Guests')}</th>
                <th className="px-6 py-5 text-blue-50">{t('Status')}</th>
                <th className="px-6 py-5 text-right rounded-tr-3xl text-blue-50">{t('Actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y-2 divide-slate-100 dark:divide-slate-800/50">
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
                        onClick={() => openTimeline(booking)} 
                        className="p-1 bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 hover:bg-blue-100 rounded-md transition-all shadow-sm active:scale-90" 
                        title={t('ViewTimeline')}
                      >
                        <Clock size={14} />
                      </button>
                      {booking.status === 'pending' && hasPermission('Booking.Update') && (
                        <>
                          <button onClick={() => handleStatusChange(booking.id, 'Confirmed')} className="p-1 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-100 rounded-md transition-all shadow-sm active:scale-90" title={t('Confirm')}>
                            <Check size={14} />
                          </button>
                          <button onClick={() => handleStatusChange(booking.id, 'Cancelled')} className="p-1 bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 hover:bg-rose-100 rounded-md transition-all shadow-sm active:scale-90" title={t('Cancel')}>
                            <X size={14} />
                          </button>
                        </>
                      )}
                      {booking.status === 'confirmed' && hasPermission('Booking.Update') && (
                        <button onClick={() => handleStatusChange(booking.id, 'Checked-in')} className="px-3 py-1.5 bg-blue-600 text-white text-[9px] font-black uppercase tracking-widest rounded-lg hover:bg-blue-700 shadow-sm shadow-blue-500/20 transition-all active:scale-95">
                          {t('CheckIn')}
                        </button>
                      )}
                      {hasPermission('Booking.Remove') && (
                         <button onClick={() => setDelItem(booking)} className="p-1 bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 hover:bg-rose-100 rounded-md transition-all shadow-sm active:scale-90" title={t('Delete') || 'Delete'}>
                           <Trash2 size={14} />
                         </button>
                      )}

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
        
        <Pagination 
          currentPage={page}
          totalPages={pagination.totalPages}
          onPageChange={setPage}
        />
      </div>

      {/* Delete Confirmation Modal */}
      <Modal isOpen={!!delItem} onClose={() => setDelItem(null)} title={t('DeleteBooking') || 'Delete Booking'}>
        <div className="text-center p-2">
          <div className="w-20 h-20 rounded-full bg-rose-50 dark:bg-rose-900/30 flex items-center justify-center mx-auto mb-6 text-rose-600 dark:text-rose-400 border-4 border-white dark:border-slate-800 shadow-xl">
            <Trash2 size={40} />
          </div>
          <h3 className="text-xl font-black text-slate-800 dark:text-white mb-2">{t('DeleteBooking') || 'Delete Booking'}</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-8 leading-relaxed max-w-[280px] mx-auto font-medium">
            {t('DeleteBookingConfirm') || 'Are you sure you want to delete this booking? This action cannot be undone.'}
          </p>
          <div className="flex gap-3">
            <button onClick={() => setDelItem(null)}
              className="flex-1 py-4 bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 font-black rounded-2xl transition-all">
              {t('Cancel')}
            </button>
            <button onClick={handleDeleteBooking}
              className="flex-[1.5] py-4 bg-rose-600 hover:bg-rose-700 text-white font-black rounded-2xl shadow-xl shadow-rose-600/20 active:scale-95 transition-all">
              {t('Delete')}
            </button>
          </div>
        </div>
      </Modal>

      {/* Timeline Modal */}
      <Modal 
        isOpen={isTimelineOpen} 
        onClose={() => setIsTimelineOpen(false)} 
        title={t('BookingTimeline') || 'Booking Status History'}
        size="max-w-md"
      >
        <div className="p-1">
          {timelineBooking && (
            <div className="mb-8 p-4 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-slate-100 dark:border-slate-700">
               <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold">
                    {timelineBooking.guest_name?.charAt(0)}
                  </div>
                  <div>
                    <p className="font-black text-slate-800 dark:text-white leading-none">{timelineBooking.guest_name}</p>
                    <p className="text-[10px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-widest mt-1">RM {timelineBooking.room_number}</p>
                  </div>
               </div>
            </div>
          )}

          <div className="relative pl-6 space-y-6 before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-100 dark:before:bg-slate-800">
            {loadingTimeline ? (
              <div className="py-10 text-center text-slate-400 font-bold italic">{t('Loading')}...</div>
            ) : timelineHistory.length === 0 ? (
              <div className="py-10 text-center text-slate-400 font-bold italic">{t('NoHistoryFound') || 'No tracking records found'}</div>
            ) : timelineHistory.map((item, idx) => (
              <div key={item.id} className="relative group">
                <div className={`absolute -left-[19px] top-1.5 w-3 h-3 rounded-full border-2 border-white dark:border-slate-800 z-10 transition-transform group-hover:scale-125 ${
                   item.status === 'pending' ? 'bg-amber-500' :
                   item.status === 'confirmed' ? 'bg-emerald-500' :
                   item.status === 'checked_in' ? 'bg-blue-600' :
                   item.status === 'cancelled' ? 'bg-rose-500' : 'bg-slate-400'
                }`} />
                
                <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm group-hover:shadow-md transition-all">
                  <div className="flex items-center justify-between mb-2">
                    <span className={`text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-md ${
                      item.status === 'pending' ? 'bg-amber-50 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400' :
                      item.status === 'confirmed' ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400' :
                      item.status === 'checked_in' ? 'bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400' :
                      'bg-slate-50 text-slate-600 dark:bg-slate-900/30 dark:text-slate-400'
                    }`}>
                      {item.status.replace('_', ' ')}
                    </span>
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter">
                      {new Date(item.created_at).toLocaleString()}
                    </span>
                  </div>
                  {item.notes && (
                    <p className="text-sm font-bold text-slate-600 dark:text-slate-300 leading-relaxed italic">
                      "{item.notes}"
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>

          <button 
            onClick={() => setIsTimelineOpen(false)}
            className="w-full mt-8 py-4 bg-slate-900 text-white font-black uppercase tracking-widest rounded-2xl hover:bg-slate-800 transition-all active:scale-[0.98]"
          >
            {t('Close')}
          </button>
        </div>
      </Modal>

    </div>
  );
}
