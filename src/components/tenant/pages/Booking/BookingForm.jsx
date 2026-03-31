import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Calendar, Users, DollarSign, ArrowRight, ChevronLeft, User, Mail, Phone, Shield } from 'lucide-react';
import { useLanguage } from '../../../../i18n/LanguageContext';
import { useUser } from '../../../../context/UserContext';
import config from '../../../../config/config';

export default function BookingForm() {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useLanguage();
  const { currentUser } = useUser();
  const roomFromState = location.state?.room;

  const [room, setRoom] = useState(roomFromState || null);
  const [loading, setLoading] = useState(!roomFromState);

  const [formData, setFormData] = useState({
    check_in_date: new Date().toISOString().split('T')[0],
    check_out_date: '',
    guests: 1,
    guest_name: currentUser?.name || '',
    guest_email: currentUser?.email || '',
    guest_phone: currentUser?.phone || '',
  });

  useEffect(() => {
    if (roomFromState) {
      setRoom(roomFromState);
      setLoading(false);
      return;
    }
    const fetchRoom = async () => {
      try {
        setLoading(true);
        const res = await fetch(`${config.API_BASE_URL}/rooms`, {
          headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
        });
        if (res.ok) {
          const data = await res.json();
          const available = (data.list || []).filter(r => r.status?.toLowerCase() === 'available');
          if (available.length > 0) {
            setRoom({
              id: available[0].id,
              room_number: available[0].room_number,
              price: available[0].rent_price,
              deposit: available[0].deposit,
              floor: available[0].floor,
              type: available[0].type,
              building_name: available[0].building_name,
              image: available[0].image
            });
          } else {
            navigate('/tenant/scan');
          }
        }
      } catch (err) {
        console.error(err);
        navigate('/tenant/scan');
      } finally {
        setLoading(false);
      }
    };
    fetchRoom();
  }, [roomFromState, navigate]);

  useEffect(() => {
    if (currentUser) {
      setFormData(f => ({
        ...f,
        guest_name: f.guest_name || currentUser.name || '',
        guest_email: f.guest_email || currentUser.email || '',
        guest_phone: f.guest_phone || currentUser.phone || '',
      }));
    }
  }, [currentUser]);

  if (loading) return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-slate-50 dark:bg-[#020617]">
      <div className="relative">
        <div className="w-10 h-10 border-[3px] border-blue-200 dark:border-blue-800 rounded-full" />
        <div className="absolute inset-0 w-10 h-10 border-[3px] border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
      <p className="text-slate-400 dark:text-slate-500 text-xs font-semibold animate-pulse">Loading booking form...</p>
    </div>
  );

  if (!room) return null;

  const rentAmount = Number(room.price) || 0;
  const depositAmount = Number(room.deposit) || rentAmount;
  const totalDue = rentAmount + depositAmount;

  const handleProceed = () => {
    navigate('/tenant/payment/new', {
      state: {
        bookingData: {
          room_id: room.id,
          room_number: room.room_number,
          floor: room.floor,
          check_in_date: formData.check_in_date,
          check_out_date: formData.check_out_date,
          guests: formData.guests,
          guest_name: formData.guest_name,
          guest_email: formData.guest_email,
          guest_phone: formData.guest_phone,
          total_price: totalDue,
          rent_amount: rentAmount,
          deposit_amount: depositAmount
        }
      }
    });
  };

  const inputClass = "w-full px-4 py-3 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700/50 rounded-xl outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-800 dark:text-slate-200 font-semibold text-sm transition-all placeholder:text-slate-300 dark:placeholder:text-slate-600";

  return (
    <div className="max-w-5xl mx-auto min-h-screen p-5 lg:p-8 pb-10">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6 animate-fade-in-down">
        <button onClick={() => navigate(-1)} className="w-10 h-10 bg-white dark:bg-slate-800 rounded-xl flex items-center justify-center text-slate-600 dark:text-slate-300 shadow-premium border border-slate-100 dark:border-slate-700/50 hover:text-blue-500 transition-colors">
          <ChevronLeft size={18} />
        </button>
        <div>
          <h1 className="text-xl font-black text-slate-800 dark:text-white tracking-tight">{t('BookRoom')} {room.room_number}</h1>
          <p className="text-slate-400 dark:text-slate-500 text-xs font-medium">{room.building_name || 'Property'}</p>
        </div>
      </div>

      {/* Dates & Guests */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-premium border border-slate-100 dark:border-slate-700/50 p-5 space-y-5 animate-fade-in-up stagger-1">
        <h3 className="text-xs font-bold text-slate-800 dark:text-white uppercase tracking-widest flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-blue-50 dark:bg-blue-500/10 flex items-center justify-center">
            <Calendar size={12} className="text-blue-500" />
          </div>
          {t('BookingDates') || 'Booking Dates'}
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Check-in Date */}
          <div className="space-y-2">
            <label className="text-[10px] font-bold uppercase text-slate-400 dark:text-slate-500 tracking-widest ml-1">{t('CheckInDate')}</label>
            <input
              type="date"
              required
              value={formData.check_in_date}
              onChange={e => setFormData({ ...formData, check_in_date: e.target.value })}
              className={inputClass}
            />
          </div>

          {/* Check-out Date */}
          <div className="space-y-2">
            <label className="text-[10px] font-bold uppercase text-slate-400 dark:text-slate-500 tracking-widest ml-1">{t('CheckOut') || 'Check-out Date'}</label>
            <input
              type="date"
              required
              value={formData.check_out_date}
              onChange={e => setFormData({ ...formData, check_out_date: e.target.value })}
              className={inputClass}
            />
          </div>
        </div>

        {/* Guest Count */}
        <div className="space-y-2">
          <label className="text-[10px] font-bold uppercase text-slate-400 dark:text-slate-500 tracking-widest ml-1 flex items-center gap-2">
            <Users size={12} className="text-violet-500" />
            {t('NumberOfGuests')}
          </label>
          <div className="grid grid-cols-4 gap-2">
            {[1, 2, 3, 4].map(num => (
              <button
                key={num}
                type="button"
                onClick={() => setFormData({ ...formData, guests: num })}
                className={`py-3 rounded-xl text-sm font-bold border-2 transition-all duration-200 ${
                  formData.guests === num
                    ? 'bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-500/20'
                    : 'bg-slate-50 dark:bg-slate-900/50 border-slate-200 dark:border-slate-700 text-slate-500 hover:border-blue-300 dark:hover:border-blue-700'
                }`}
              >
                {num}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Guest Info */}
      <div className="mt-5 bg-white dark:bg-slate-800 rounded-2xl shadow-premium border border-slate-100 dark:border-slate-700/50 p-5 space-y-4 animate-fade-in-up stagger-2">
        <h3 className="text-xs font-bold text-slate-800 dark:text-white uppercase tracking-widest flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-violet-50 dark:bg-violet-500/10 flex items-center justify-center">
            <User size={12} className="text-violet-500" />
          </div>
          {t('GuestInfo') || 'Guest Information'}
        </h3>

        {/* Guest Name */}
        <div className="space-y-2">
          <label className="text-[10px] font-bold uppercase text-slate-400 dark:text-slate-500 tracking-widest ml-1">{t('FullName') || 'Full Name'}</label>
          <div className="relative">
            <User size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              required
              value={formData.guest_name}
              onChange={e => setFormData({ ...formData, guest_name: e.target.value })}
              placeholder="John Doe"
              className={`${inputClass} pl-10`}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Email */}
          <div className="space-y-2">
            <label className="text-[10px] font-bold uppercase text-slate-400 dark:text-slate-500 tracking-widest ml-1">{t('Email') || 'Email'}</label>
            <div className="relative">
              <Mail size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="email"
                value={formData.guest_email}
                onChange={e => setFormData({ ...formData, guest_email: e.target.value })}
                placeholder="john@example.com"
                className={`${inputClass} pl-10`}
              />
            </div>
          </div>

          {/* Phone */}
          <div className="space-y-2">
            <label className="text-[10px] font-bold uppercase text-slate-400 dark:text-slate-500 tracking-widest ml-1">{t('Phone') || 'Phone'}</label>
            <div className="relative">
              <Phone size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="tel"
                value={formData.guest_phone}
                onChange={e => setFormData({ ...formData, guest_phone: e.target.value })}
                placeholder="+855 12 345 678"
                className={`${inputClass} pl-10`}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Payment Summary */}
      <div className="mt-5 bg-white dark:bg-slate-800 rounded-2xl shadow-premium border border-slate-100 dark:border-slate-700/50 p-5 overflow-hidden relative animate-fade-in-up stagger-3">
        <div className="absolute top-0 right-0 w-28 h-28 bg-emerald-50 dark:bg-emerald-500/5 rounded-bl-[80px] -z-0" />
        <h3 className="font-bold text-slate-800 dark:text-white flex items-center gap-2 mb-5 text-sm relative z-10">
          <div className="w-7 h-7 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 flex items-center justify-center">
            <DollarSign size={14} className="text-emerald-500" />
          </div>
          {t('PaymentSummary')}
        </h3>

        <div className="space-y-3 relative z-10">
          <div className="flex justify-between items-center text-sm">
            <span className="text-slate-500 dark:text-slate-400 font-medium">{t('FirstMonthRent')}</span>
            <span className="text-slate-800 dark:text-white font-bold">${rentAmount.toLocaleString()}</span>
          </div>
          <div className="flex justify-between items-center text-sm">
            <span className="text-slate-500 dark:text-slate-400 font-medium">{t('SecurityDeposit')}</span>
            <span className="text-slate-800 dark:text-white font-bold">${depositAmount.toLocaleString()}</span>
          </div>
          <div className="pt-4 border-t border-slate-100 dark:border-slate-700/50 flex justify-between items-center">
            <span className="font-bold text-slate-800 dark:text-white text-sm">{t('TotalDueToday')}</span>
            <span className="text-3xl font-black text-blue-600 dark:text-blue-400 tracking-tight">${totalDue.toLocaleString()}</span>
          </div>
        </div>
      </div>

      {/* Security Badge */}
      <div className="flex items-center gap-2 mt-4 px-1 animate-fade-in-up stagger-4">
        <Shield size={12} className="text-emerald-500" />
        <p className="text-[10px] text-slate-400 font-medium">Secure booking with full refund policy</p>
      </div>

      {/* Submit */}
      <button
        onClick={handleProceed}
        className="mt-4 w-full bg-gradient-to-r from-blue-600 to-blue-500 text-white font-bold py-4 rounded-2xl shadow-xl shadow-blue-500/25 active:scale-[0.98] flex items-center justify-center gap-2 text-sm hover:shadow-2xl hover:shadow-blue-500/30 transition-all animate-fade-in-up stagger-5"
      >
        <span>{t('ProceedToPayment')}</span> <ArrowRight size={18} />
      </button>
    </div>
  );
}
