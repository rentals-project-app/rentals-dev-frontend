import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, CheckCircle2, XCircle, ChevronRight, Inbox, QrCode, RefreshCw, History, ArrowUpRight } from 'lucide-react';
import config from '../../../../config/config';
import { useNotification } from '../../../../context/NotificationContext';
import { useLanguage } from '../../../../i18n/LanguageContext';
import { formatDateDDMMYY } from '../../../../utils/dateUtils';
import ConfirmModal from '../../../../components/ui/Modal/ConfirmModal';

export default function BookingTracking() {
  const navigate = useNavigate();
  const { language } = useLanguage();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);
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

  const handleCancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      const res = await fetch(`${config.API_BASE_URL}/bookings/${cancelTarget}/status`, {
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
    } finally {
      setCancelling(false);
      setCancelTarget(null);
    }
  };

  const getStatusConfig = (status) => {
    switch (status?.toLowerCase()) {
      case 'confirmed': return {
        icon: CheckCircle2,
        bg: 'bg-emerald-50 dark:bg-emerald-500/10',
        text: 'text-emerald-600 dark:text-emerald-400',
        border: 'border-emerald-200/60 dark:border-emerald-500/20',
        dot: 'bg-emerald-500',
        label: 'Confirmed'
      };
      case 'checked_in': return {
        icon: CheckCircle2,
        bg: 'bg-blue-50 dark:bg-blue-500/10',
        text: 'text-blue-600 dark:text-blue-400',
        border: 'border-blue-200/60 dark:border-blue-500/20',
        dot: 'bg-blue-500',
        label: 'Checked In'
      };
      case 'pending': return {
        icon: Clock,
        bg: 'bg-amber-50 dark:bg-amber-500/10',
        text: 'text-amber-600 dark:text-amber-400',
        border: 'border-amber-200/60 dark:border-amber-500/20',
        dot: 'bg-amber-500',
        label: 'Pending'
      };
      case 'cancelled':
      case 'rejected': return {
        icon: XCircle,
        bg: 'bg-rose-50 dark:bg-rose-500/10',
        text: 'text-rose-600 dark:text-rose-400',
        border: 'border-rose-200/60 dark:border-rose-500/20',
        dot: 'bg-rose-500',
        label: status === 'cancelled' ? 'Cancelled' : 'Rejected'
      };
      default: return {
        icon: Clock,
        bg: 'bg-slate-50 dark:bg-slate-500/10',
        text: 'text-slate-600 dark:text-slate-400',
        border: 'border-slate-200/60 dark:border-slate-500/20',
        dot: 'bg-slate-400',
        label: 'Unknown'
      };
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <div className="relative">
          <div className="w-10 h-10 border-[3px] border-blue-200 dark:border-blue-800 rounded-full" />
          <div className="absolute inset-0 w-10 h-10 border-[3px] border-blue-600 border-t-transparent rounded-full animate-spin" />
        </div>
        <p className="text-slate-400 dark:text-slate-500 text-xs font-semibold animate-pulse">Loading bookings...</p>
      </div>
    );
  }

  return (
    <>
      <div className="max-w-5xl mx-auto min-h-screen p-5 lg:p-8 pb-10">
        {/* Header */}
        <div className="flex items-center justify-between mb-6 animate-fade-in-down">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-lg shadow-amber-500/20">
                <History size={16} className="text-white" />
              </div>
              <h1 className="text-xl font-black text-slate-800 dark:text-white tracking-tight">Booking History</h1>
            </div>
            <p className="text-slate-400 dark:text-slate-500 text-xs font-medium ml-10">Track your booking requests</p>
          </div>
          <button
            onClick={() => fetchBookings(false)}
            disabled={refreshing}
            className={`p-2.5 rounded-xl bg-white dark:bg-slate-800 shadow-premium border border-slate-100 dark:border-slate-700/50 text-slate-500 hover:text-blue-500 active:scale-90 transition-all ${refreshing ? 'animate-spin' : ''}`}
          >
            <RefreshCw size={16} />
          </button>
        </div>

        {bookings.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700/50 shadow-premium animate-fade-in-up">
            <div className="w-20 h-20 bg-slate-50 dark:bg-slate-900 rounded-2xl flex items-center justify-center text-slate-300 dark:text-slate-600 mb-4">
              <Inbox size={36} />
            </div>
            <h2 className="text-base font-bold text-slate-800 dark:text-white mb-1">No Bookings Found</h2>
            <p className="text-slate-400 dark:text-slate-500 max-w-xs mx-auto text-sm">You haven't made any bookings yet. Start by exploring our available rooms.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {bookings.map((booking, index) => {
              const statusConfig = getStatusConfig(booking.status);
              const StatusIcon = statusConfig.icon;

              return (
                <div
                  key={booking.id}
                  className={`group bg-white dark:bg-slate-800 rounded-2xl shadow-premium border border-slate-100 dark:border-slate-700/50 p-4 hover:shadow-premium-lg transition-all duration-300 animate-fade-in-up stagger-${Math.min(index + 1, 6)}`}
                >
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-slate-50 dark:bg-slate-900 rounded-xl overflow-hidden flex-shrink-0 border border-slate-100 dark:border-slate-700/50">
                        {booking.image ? (
                          <img src={`${config.IMAGE_BASE_URL}/${booking.image}`} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-slate-300 dark:text-slate-600">
                            <QrCode size={20} />
                          </div>
                        )}
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">REQ #{booking.id}</span>
                          <div className={`w-1.5 h-1.5 rounded-full ${statusConfig.dot}`} />
                        </div>
                        <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">Room {booking.room_number || 'N/A'}</h3>
                        <p className="text-[11px] text-slate-400 dark:text-slate-500 font-medium">{booking.building_name || 'Property'}</p>
                      </div>
                    </div>
                    <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border ${statusConfig.bg} ${statusConfig.border} flex-shrink-0`}>
                      <StatusIcon size={12} className={statusConfig.text} />
                      <span className={`text-[10px] font-bold ${statusConfig.text}`}>{statusConfig.label}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 mb-3">
                    <div className="bg-slate-50 dark:bg-slate-900/50 p-3 rounded-xl border border-slate-100 dark:border-slate-700/50">
                      <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mb-1">Check-in</p>
                      <p className="text-sm font-bold text-slate-700 dark:text-slate-200">{formatDateDDMMYY(booking.check_in_date, language)}</p>
                    </div>
                    <div className="bg-slate-50 dark:bg-slate-900/50 p-3 rounded-xl border border-slate-100 dark:border-slate-700/50">
                      <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mb-1">Amount</p>
                      <p className="text-sm font-black text-blue-600 dark:text-blue-400">${Number(booking.total_price).toLocaleString()}</p>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    {booking.status?.toLowerCase() === 'pending' && (
                      <button
                        onClick={() => setCancelTarget(booking.id)}
                        className="flex-1 py-2.5 bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 font-semibold text-xs rounded-xl border border-rose-200/60 dark:border-rose-500/20 active:scale-95 hover:bg-rose-100 dark:hover:bg-rose-500/20 transition-all"
                      >
                        Cancel Request
                      </button>
                    )}
                    <button
                      onClick={() => navigate(`/tenant/track/${booking.id}`)}
                      className="flex-1 py-2.5 bg-slate-50 dark:bg-slate-900/50 text-slate-600 dark:text-slate-300 font-semibold text-xs rounded-xl border border-slate-200/60 dark:border-slate-700/50 active:scale-95 hover:bg-slate-100 dark:hover:bg-slate-700/50 flex items-center justify-center gap-1.5 transition-all"
                    >
                      View Progress
                      <ArrowUpRight size={13} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <ConfirmModal
        isOpen={!!cancelTarget}
        onClose={() => setCancelTarget(null)}
        onConfirm={handleCancel}
        title="Cancel Booking?"
        message="Are you sure you want to cancel this booking request? This action cannot be undone."
        confirmText="Cancel Booking"
        cancelText="Keep Booking"
        variant="danger"
        loading={cancelling}
      />
    </>
  );
}
