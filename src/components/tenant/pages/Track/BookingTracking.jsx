import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, CheckCircle2, XCircle, ChevronRight, Inbox, QrCode, Calendar, RefreshCw } from 'lucide-react';
import config from '../../../../config/config';
import { useNotification } from '../../../../context/NotificationContext';

export default function BookingTracking() {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { notify } = useNotification();

  const fetchBookings = async (showLoading = true) => {
    try {
      if (showLoading) setLoading(true);
      else setRefreshing(true);

      const res = await fetch(`${config.API_BASE_URL}/bookings/my/list`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const data = await res.json();
      if (res.ok) {
        setBookings(data.items || data.list || []);
      } else {
        notify(data.message || 'Failed to fetch bookings', 'error');
      }
    } catch (err) {
      console.error(err);
      notify('Connection error', 'error');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleCancel = async (bookingId) => {
    if (!window.confirm('Are you sure you want to cancel this booking request?')) return;

    try {
        const res = await fetch(`${config.API_BASE_URL}/bookings/${bookingId}/status`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify({ status: 'cancelled' })
        });

        if (res.ok) {
            notify('Booking request cancelled', 'success');
            fetchBookings(false);
        } else {
            const data = await res.json();
            notify(data.message || 'Failed to cancel booking', 'error');
        }
    } catch (err) {
        console.error(err);
        notify('Connection error', 'error');
    }
  };

  const getStatusIcon = (status) => {
    switch (status?.toLowerCase()) {
      case 'confirmed': return <CheckCircle2 className="text-emerald-500" size={18} />;
      case 'checked_in': return <CheckCircle2 className="text-blue-500" size={18} />;
      case 'pending': return <Clock className="text-amber-500" size={18} />;
      case 'cancelled':
      case 'rejected': return <XCircle className="text-rose-500" size={18} />;
      default: return <Clock className="text-slate-400" size={18} />;
    }
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'confirmed': return 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-100 dark:border-emerald-500/20';
      case 'checked_in': return 'bg-blue-50 dark:bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-100 dark:border-blue-500/20';
      case 'pending': return 'bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-100 dark:border-amber-500/20';
      case 'cancelled':
      case 'rejected': return 'bg-rose-50 dark:bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-100 dark:border-rose-500/20';
      default: return 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700';
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-slate-500 dark:text-slate-400 font-medium animate-pulse">Loading tracking data...</p>
      </div>
    );
  }

  return (
    <div className="bg-slate-50 dark:bg-slate-900 min-h-screen p-5 transition-colors pb-20">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-black text-slate-800 dark:text-white uppercase tracking-tight">Booking History</h1>
        <button 
            onClick={() => fetchBookings(false)} 
            disabled={refreshing}
            className={`p-2 rounded-xl bg-white dark:bg-slate-800 shadow-sm border border-slate-100 dark:border-slate-700 text-slate-500 transition-all active:scale-90 ${refreshing ? 'animate-spin' : ''}`}
        >
          <RefreshCw size={20} />
        </button>
      </div>

      {bookings.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center bg-white dark:bg-slate-800 rounded-3xl border border-slate-100 dark:border-slate-700">
            <div className="w-20 h-20 bg-slate-100 dark:bg-slate-900 rounded-full flex items-center justify-center text-slate-300 dark:text-slate-600 mb-4">
                <Inbox size={40} />
            </div>
            <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-2">No Bookings Found</h2>
            <p className="text-slate-500 dark:text-slate-400 max-w-xs mx-auto text-sm font-medium">You haven't made any bookings yet. Start by exploring our available rooms.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map(booking => (
            <div key={booking.id} className="bg-white dark:bg-slate-800 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-700 p-5 relative overflow-hidden group transition-all">
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-4">
                    <div className="w-14 h-14 bg-slate-100 dark:bg-slate-700 rounded-2xl overflow-hidden flex-shrink-0">
                        {booking.image ? (
                            <img src={`${config.IMAGE_BASE_URL}/${booking.image}`} alt="" className="w-full h-full object-cover" />
                        ) : (
                            <div className="w-full h-full flex items-center justify-center text-slate-300">
                                <QrCode size={24} />
                            </div>
                        )}
                    </div>
                    <div>
                        <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mb-1">REQ #{booking.id}</p>
                        <h3 className="text-lg font-black text-slate-800 dark:text-slate-200 uppercase tracking-tighter leading-none">Room {booking.room_number || 'N/A'}</h3>
                        <p className="text-[10px] text-slate-400 font-bold mt-1 uppercase tracking-widest">{booking.building_name || 'Property'}</p>
                    </div>
                </div>
                <div className={`px-2 py-1 rounded-lg border text-[8px] font-black uppercase tracking-widest flex items-center gap-1.5 ${getStatusColor(booking.status)}`}>
                  {getStatusIcon(booking.status)}
                  {booking.status || 'Pending'}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-y-3 gap-x-4 text-sm mb-4 bg-slate-50 dark:bg-slate-900/50 p-4 rounded-2xl border border-slate-100 dark:border-slate-700/50">
                <div>
                  <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mb-0.5">Check-in</p>
                  <p className="font-bold text-slate-700 dark:text-slate-200">{new Date(booking.check_in_date).toLocaleDateString()}</p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mb-0.5">Amount</p>
                  <p className="font-black text-blue-600 dark:text-blue-400">${Number(booking.total_price).toLocaleString()}</p>
                </div>
              </div>

              <div className="flex gap-2">
                {booking.status?.toLowerCase() === 'pending' && (
                    <button 
                        onClick={() => handleCancel(booking.id)}
                        className="flex-1 py-3 bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 font-black text-[10px] uppercase tracking-widest rounded-2xl border border-rose-100 dark:border-rose-500/20 active:scale-95 transition-all"
                    >
                        Cancel Request
                    </button>
                )}
                <button 
                    onClick={() => navigate(`/tenant/track/${booking.id}`)}
                    className="flex-1 py-3 bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 font-black text-[10px] uppercase tracking-widest rounded-2xl border border-slate-200 dark:border-slate-600 active:scale-95 transition-all flex items-center justify-center gap-1"
                >
                    <span>View Progress</span>
                    <ChevronRight size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
