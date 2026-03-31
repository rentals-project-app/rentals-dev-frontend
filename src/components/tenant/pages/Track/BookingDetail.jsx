import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Clock, CheckCircle2, XCircle, ChevronLeft, MapPin,
  Calendar, CreditCard, User, Building, ArrowRight,
  AlertCircle, Download, Share2, Shield
} from 'lucide-react';
import config from '../../../../config/config';
import { useNotification } from '../../../../context/NotificationContext';
import { useLanguage } from '../../../../i18n/LanguageContext';
import { formatDateDDMMYY } from '../../../../utils/dateUtils';

export default function BookingDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { notify } = useNotification();
  const { language } = useLanguage();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBooking = async () => {
      try {
        setLoading(true);
        const res = await fetch(`${config.API_BASE_URL}/bookings/${id}`, {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        });
        const data = await res.json();
        if (res.ok) {
          setBooking(data.item);
        } else {
          notify(data.message || 'Failed to fetch booking details', 'error');
          navigate('/tenant/track');
        }
      } catch (err) {
        console.error(err);
        notify('Connection error', 'error');
      } finally {
        setLoading(false);
      }
    };
    fetchBooking();
  }, [id, navigate, notify]);

  const getStatusInfo = (status) => {
    switch (status?.toLowerCase()) {
      case 'confirmed': return {
        label: 'Confirmed',
        icon: CheckCircle2,
        bg: 'from-emerald-500 to-teal-600',
        cardBg: 'bg-emerald-50 dark:bg-emerald-500/10',
        text: 'text-emerald-600 dark:text-emerald-400',
        border: 'border-emerald-200/60 dark:border-emerald-500/20',
        subText: 'Your booking has been approved. You can check in on the scheduled date.'
      };
      case 'checked_in': return {
        label: 'Active',
        icon: CheckCircle2,
        bg: 'from-blue-500 to-indigo-600',
        cardBg: 'bg-blue-50 dark:bg-blue-500/10',
        text: 'text-blue-600 dark:text-blue-400',
        border: 'border-blue-200/60 dark:border-blue-500/20',
        subText: 'You are currently checked in to this room.'
      };
      case 'pending': return {
        label: 'Pending Review',
        icon: Clock,
        bg: 'from-amber-500 to-orange-600',
        cardBg: 'bg-amber-50 dark:bg-amber-500/10',
        text: 'text-amber-600 dark:text-amber-400',
        border: 'border-amber-200/60 dark:border-amber-500/20',
        subText: 'Our staff are reviewing your payment and booking request.'
      };
      case 'cancelled':
      case 'rejected': return {
        label: 'Cancelled',
        icon: XCircle,
        bg: 'from-rose-500 to-red-600',
        cardBg: 'bg-rose-50 dark:bg-rose-500/10',
        text: 'text-rose-600 dark:text-rose-400',
        border: 'border-rose-200/60 dark:border-rose-500/20',
        subText: 'This booking request was cancelled or rejected.'
      };
      default: return {
        label: 'Unknown',
        icon: Clock,
        bg: 'from-slate-500 to-slate-600',
        cardBg: 'bg-slate-50 dark:bg-slate-500/10',
        text: 'text-slate-600 dark:text-slate-400',
        border: 'border-slate-200/60 dark:border-slate-500/20',
        subText: 'Status information unavailable.'
      };
    }
  };

  if (loading) return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 dark:bg-[#020617]">
      <div className="relative">
        <div className="w-12 h-12 border-[3px] border-blue-200 dark:border-blue-800 rounded-full" />
        <div className="absolute inset-0 w-12 h-12 border-[3px] border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
      <p className="mt-4 text-slate-400 dark:text-slate-500 font-semibold text-xs uppercase tracking-widest">Syncing Status...</p>
    </div>
  );

  if (!booking) return null;

  const status = getStatusInfo(booking.status);
  const StatusIcon = status.icon;

  const timeline = [
    { title: 'Booking Requested', date: booking.created_at, completed: true },
    { title: 'Payment Submitted', date: booking.created_at, completed: true },
    { title: 'Admin Review', date: null, completed: booking.status !== 'pending' && booking.status !== 'cancelled' },
    { title: 'Ready to Check-in', date: null, completed: booking.status === 'confirmed' || booking.status === 'checked_in' },
    { title: 'Stay Started', date: null, completed: booking.status === 'checked_in' }
  ];

  return (
    <div className="bg-slate-50 dark:bg-[#020617] min-h-screen pb-8">
      {/* Header Image */}
      <div className="relative h-52 overflow-hidden">
        <img
          src={booking.image ? `${config.IMAGE_BASE_URL}/${booking.image}` : `https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&q=80&w=800`}
          alt="Room"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />
        <div className="absolute top-0 left-0 w-full p-5 flex justify-between items-center">
          <button onClick={() => navigate(-1)} className="w-11 h-11 bg-white/15 backdrop-blur-xl rounded-xl flex items-center justify-center text-white border border-white/20 hover:bg-white/25 transition-all">
            <ChevronLeft size={22} />
          </button>
          <button className="w-11 h-11 bg-white/15 backdrop-blur-xl rounded-xl flex items-center justify-center text-white border border-white/20 hover:bg-white/25 transition-all">
            <Share2 size={18} />
          </button>
        </div>
        <div className="absolute bottom-6 left-5 text-white">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/60 mb-1">REQ #{booking.id}</p>
          <h1 className="text-3xl font-black uppercase tracking-tight">Room {booking.room_number}</h1>
        </div>
      </div>

      <div className="p-6 space-y-6 -mt-6 relative z-10 max-w-5xl mx-auto">
        {/* Status Card */}
        <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl shadow-premium-xl border border-slate-100 dark:border-slate-700/50 animate-fade-in-up stagger-1">
          <div className="flex items-center gap-4 mb-4">
            <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${status.bg} flex items-center justify-center text-white shadow-lg`}>
              <StatusIcon size={24} />
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-0.5">Current Status</p>
              <h2 className={`text-xl font-black tracking-tight ${status.text}`}>{status.label}</h2>
            </div>
          </div>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400 leading-relaxed italic">
            "{status.subText}"
          </p>
        </div>

        {/* Timeline */}
        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-premium border border-slate-100 dark:border-slate-700/50 animate-fade-in-up stagger-2">
          <h3 className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-6">Booking Timeline</h3>
          <div className="space-y-6 relative">
            <div className="absolute left-[11px] top-2 bottom-2 w-0.5 bg-slate-100 dark:bg-slate-700/50" />
            {timeline.map((step, i) => (
              <div key={i} className="flex gap-5 relative">
                <div className={`w-6 h-6 rounded-full border-4 z-10 flex-shrink-0 transition-all duration-500 ${
                  step.completed
                    ? 'bg-blue-600 border-blue-100 dark:border-blue-900/30 shadow-lg shadow-blue-500/20'
                    : 'bg-slate-200 dark:bg-slate-700 border-slate-50 dark:border-slate-800'
                }`}>
                  {step.completed && <CheckCircle2 size={12} className="text-white mx-auto mt-0.5" />}
                </div>
                <div className="pt-0.5">
                  <h4 className={`text-sm font-bold tracking-tight ${step.completed ? 'text-slate-800 dark:text-white' : 'text-slate-300 dark:text-slate-600'}`}>{step.title}</h4>
                  {step.date && <p className="text-[10px] font-medium text-slate-400 mt-0.5">{formatDateDDMMYY(step.date, language)}</p>}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Summary Grid */}
        <div className="grid grid-cols-2 gap-3 animate-fade-in-up stagger-3">
          <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-100 dark:border-slate-700/50 shadow-premium">
            <div className="w-10 h-10 bg-blue-50 dark:bg-blue-500/10 rounded-xl flex items-center justify-center text-blue-500 mb-3">
              <Calendar size={18} />
            </div>
            <p className="text-[9px] font-bold uppercase tracking-widest text-slate-400 mb-1">Check-in</p>
            <p className="text-sm font-bold text-slate-800 dark:text-slate-200">{formatDateDDMMYY(booking.check_in_date, language)}</p>
          </div>
          <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-100 dark:border-slate-700/50 shadow-premium">
            <div className="w-10 h-10 bg-emerald-50 dark:bg-emerald-500/10 rounded-xl flex items-center justify-center text-emerald-500 mb-3">
              <CreditCard size={18} />
            </div>
            <p className="text-[9px] font-bold uppercase tracking-widest text-slate-400 mb-1">Total Paid</p>
            <p className="text-sm font-black text-slate-800 dark:text-white">${Number(booking.total_price).toLocaleString()}</p>
          </div>
          <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-100 dark:border-slate-700/50 shadow-premium col-span-2 flex items-center gap-4">
            <div className="w-12 h-12 bg-slate-50 dark:bg-slate-900/50 rounded-xl flex items-center justify-center text-slate-400 border border-slate-100 dark:border-slate-700/50">
              <Building size={22} />
            </div>
            <div>
              <p className="text-[9px] font-bold uppercase tracking-widest text-slate-400 mb-0.5">Location</p>
              <p className="text-sm font-bold text-slate-800 dark:text-slate-200">{booking.building_name || 'Generic Property'}</p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-3 animate-fade-in-up stagger-4">
          <button className="w-full bg-slate-800 dark:bg-slate-700 text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-2 shadow-premium-lg active:scale-[0.98] transition-all text-sm hover:bg-slate-700 dark:hover:bg-slate-600">
            <Download size={18} /> Download Receipt
          </button>
          {booking.status === 'confirmed' && (
            <button className="w-full bg-gradient-to-r from-blue-600 to-blue-500 text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-2 shadow-xl shadow-blue-500/25 active:scale-[0.98] transition-all text-sm hover:shadow-2xl hover:shadow-blue-500/30">
              <Shield size={18} /> Generate Digital Key <ArrowRight size={16} />
            </button>
          )}
        </div>

        {/* Help Tip */}
        <div className="bg-blue-50 dark:bg-blue-500/5 p-5 rounded-2xl border border-blue-100 dark:border-blue-500/10 flex gap-4 animate-fade-in-up stagger-5">
          <div className="w-10 h-10 bg-blue-100 dark:bg-blue-500/10 rounded-xl flex items-center justify-center text-blue-600 flex-shrink-0">
            <AlertCircle size={18} />
          </div>
          <p className="text-xs font-semibold text-blue-800 dark:text-blue-300 leading-relaxed pt-2">
            Need help? Your rental manager is available for questions regarding this booking. Tap "Support" in settings.
          </p>
        </div>
      </div>
    </div>
  );
}
