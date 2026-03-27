import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { 
  Clock, CheckCircle2, XCircle, ChevronLeft, MapPin, 
  Calendar, CreditCard, User, Building, ArrowRight,
  AlertCircle, Download, Share2
} from 'lucide-react';
import config from '../../../../config/config';
import { useNotification } from '../../../../context/NotificationContext';

export default function BookingDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { notify } = useNotification();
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
      case 'confirmed': return { label: 'Confirmed', icon: <CheckCircle2 size={24} />, color: 'emerald', bg: 'bg-emerald-500', text: 'text-emerald-500', subText: 'Your booking has been approved. You can check in on the scheduled date.' };
      case 'checked_in': return { label: 'Active', icon: <CheckCircle2 size={24} />, color: 'blue', bg: 'bg-blue-500', text: 'text-blue-500', subText: 'You are currently checked in to this room.' };
      case 'pending': return { label: 'Pending Review', icon: <Clock size={24} />, color: 'amber', bg: 'bg-amber-500', text: 'text-amber-500', subText: 'Our staff are reviewing your payment and booking request.' };
      case 'cancelled':
      case 'rejected': return { label: 'Cancelled', icon: <XCircle size={24} />, color: 'rose', bg: 'bg-rose-500', text: 'text-rose-500', subText: 'This booking request was cancelled or rejected.' };
      default: return { label: 'Unknown', icon: <Clock size={24} />, color: 'slate', bg: 'bg-slate-500', text: 'text-slate-500', subText: 'Status information unavailable.' };
    }
  };

  if (loading) return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-900">
      <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      <p className="mt-4 text-slate-500 font-bold uppercase tracking-widest text-[10px]">Syncing Status...</p>
    </div>
  );

  if (!booking) return null;

  const status = getStatusInfo(booking.status);

  const timeline = [
    { title: 'Booking Requested', date: booking.created_at, completed: true },
    { title: 'Payment Submitted', date: booking.created_at, completed: true },
    { title: 'Admin Review', date: null, completed: booking.status !== 'pending' && booking.status !== 'cancelled' },
    { title: 'Ready to Check-in', date: null, completed: booking.status === 'confirmed' || booking.status === 'checked_in' },
    { title: 'Stay Started', date: null, completed: booking.status === 'checked_in' }
  ];

  return (
    <div className="bg-slate-50 dark:bg-slate-900 min-h-screen transition-colors pb-20">
      {/* Header */}
      <div className="relative h-48 bg-slate-800">
        <img 
          src={booking.image ? `${config.IMAGE_BASE_URL}/${booking.image}` : `https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&q=80&w=800`}
          alt="Room"
          className="w-full h-full object-cover opacity-60"
        />
        <div className="absolute top-0 left-0 w-full p-4 flex justify-between items-center bg-gradient-to-b from-black/60 to-transparent">
          <button onClick={() => navigate(-1)} className="w-10 h-10 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center text-white border border-white/30">
            <ChevronLeft size={24} />
          </button>
          <div className="flex gap-2">
            <button className="w-10 h-10 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center text-white border border-white/30">
                <Share2 size={18} />
            </button>
          </div>
        </div>
        <div className="absolute bottom-6 left-6 text-white">
          <p className="text-[10px] font-black uppercase tracking-[0.2em] opacity-80 mb-1">REQ #{booking.id}</p>
          <h1 className="text-3xl font-black uppercase tracking-tight">Room {booking.room_number}</h1>
        </div>
      </div>

      <div className="p-5 space-y-6 -mt-6 relative z-10">
        {/* Status Card */}
        <div className="bg-white dark:bg-slate-800 p-6 rounded-[2.5rem] shadow-xl shadow-slate-200/50 dark:shadow-none border border-slate-100 dark:border-slate-700 transition-colors">
          <div className="flex items-center gap-4 mb-4">
            <div className={`p-4 rounded-3xl ${status.bg} text-white shadow-lg`}>
              {status.icon}
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-0.5">Current Status</p>
              <h2 className={`text-xl font-black uppercase tracking-tight ${status.text}`}>{status.label}</h2>
            </div>
          </div>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400 leading-relaxed italic">
            "{status.subText}"
          </p>
        </div>

        {/* Timeline */}
        <div className="bg-white dark:bg-slate-800 p-8 rounded-[2.5rem] shadow-sm border border-slate-100 dark:border-slate-700 transition-colors">
          <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-8">Booking Timeline</h3>
          <div className="space-y-8 relative">
            <div className="absolute left-[11px] top-2 bottom-2 w-0.5 bg-slate-100 dark:bg-slate-700"></div>
            {timeline.map((step, i) => (
              <div key={i} className="flex gap-6 relative">
                <div className={`w-6 h-6 rounded-full border-4 dark:border-slate-800 z-10 flex-shrink-0 transition-all duration-500 ${step.completed ? 'bg-blue-600 border-blue-100 dark:border-blue-900/30' : 'bg-slate-200 dark:bg-slate-700 border-slate-50 dark:border-slate-800'}`}>
                  {step.completed && <CheckCircle2 size={12} className="text-white mx-auto mt-0.5" />}
                </div>
                <div>
                  <h4 className={`text-sm font-black uppercase tracking-tight ${step.completed ? 'text-slate-800 dark:text-white' : 'text-slate-300 dark:text-slate-600'}`}>{step.title}</h4>
                  {step.date && <p className="text-[10px] font-bold text-slate-400 mt-0.5">{new Date(step.date).toLocaleDateString()}</p>}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Summary Grid */}
        <div className="grid grid-cols-2 gap-4">
            <div className="bg-white dark:bg-slate-800 p-5 rounded-3xl border border-slate-100 dark:border-slate-700">
                <Calendar className="text-blue-600 mb-3" size={20} />
                <p className="text-[8px] font-black uppercase tracking-widest text-slate-400 mb-1">Check-in</p>
                <p className="text-sm font-bold text-slate-800 dark:text-slate-200">{new Date(booking.check_in_date).toLocaleDateString()}</p>
            </div>
            <div className="bg-white dark:bg-slate-800 p-5 rounded-3xl border border-slate-100 dark:border-slate-700">
                <CreditCard className="text-emerald-500 mb-3" size={20} />
                <p className="text-[8px] font-black uppercase tracking-widest text-slate-400 mb-1">Total Paid</p>
                <p className="text-sm font-black text-slate-800 dark:text-white">${Number(booking.total_price).toLocaleString()}</p>
            </div>
            <div className="bg-white dark:bg-slate-800 p-5 rounded-3xl border border-slate-100 dark:border-slate-700 col-span-2 flex items-center gap-4">
                <div className="w-12 h-12 bg-slate-50 dark:bg-slate-900 rounded-2xl flex items-center justify-center text-slate-400">
                    <Building size={24} />
                </div>
                <div>
                    <p className="text-[8px] font-black uppercase tracking-widest text-slate-400 mb-0.5">Location</p>
                    <p className="text-sm font-bold text-slate-800 dark:text-slate-200">{booking.building_name || 'Generic Property'}</p>
                </div>
            </div>
        </div>

        {/* Action Buttons */}
        <div className="pt-4 space-y-3">
            <button className="w-full bg-slate-800 dark:bg-slate-700 text-white font-black uppercase tracking-widest py-5 rounded-3xl flex items-center justify-center gap-3 shadow-xl active:scale-95 transition-all">
                <Download size={20} /> Download Receipt
            </button>
            {booking.status === 'confirmed' && (
                <button className="w-full bg-blue-600 text-white font-black uppercase tracking-widest py-5 rounded-3xl flex items-center justify-center gap-3 shadow-xl shadow-blue-500/20 active:scale-95 transition-all">
                    Generate Digital Key <ArrowRight size={20} />
                </button>
            )}
        </div>

        {/* Help Tip */}
        <div className="bg-blue-50 dark:bg-blue-500/5 p-6 rounded-[2rem] border border-blue-100 dark:border-blue-500/10 flex gap-4">
            <div className="text-blue-600">
                <AlertCircle size={24} />
            </div>
            <p className="text-xs font-bold text-blue-800 dark:text-blue-300 leading-relaxed">
                Need help? Your rental manager is available for questions regarding this booking. Tap "Support" in settings.
            </p>
        </div>
      </div>
    </div>
  );
}
