import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ChevronLeft, Clock, CheckCircle2, AlertCircle, MapPin, Calendar, Info, Box, Sparkles } from 'lucide-react';
import config from '../../../../config/config';
import { useNotification } from '../../../../context/NotificationContext';
import { useLanguage } from '../../../../i18n/LanguageContext';
import { formatDateDDMMYY, formatDateTime } from '../../../../utils/dateUtils';

export default function TrackDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { notify } = useNotification();
  const { language } = useLanguage();
  const [booking, setBooking] = useState(null);
  const [tracks, setTracks] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const headers = { 'Authorization': `Bearer ${token}` };

      const [bookRes, trackRes] = await Promise.all([
        fetch(`${config.API_BASE_URL}/bookings/${id}`, { headers }),
        fetch(`${config.API_BASE_URL}/trackings/booking/${id}`, { headers })
      ]);

      const bookData = await bookRes.json();
      const trackData = await trackRes.json();

      if (bookRes.ok) setBooking(bookData.item);
      if (trackRes.ok) setTracks(trackData.list || []);

    } catch (err) {
      console.error(err);
      notify('Failed to load tracking details', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [id]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <div className="relative">
          <div className="w-10 h-10 border-[3px] border-blue-200 dark:border-blue-800 rounded-full" />
          <div className="absolute inset-0 w-10 h-10 border-[3px] border-blue-600 border-t-transparent rounded-full animate-spin" />
        </div>
        <p className="text-slate-400 dark:text-slate-500 text-xs font-semibold animate-pulse">Fetching progress...</p>
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="p-10 text-center min-h-screen flex flex-col items-center justify-center gap-4">
        <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-2xl flex items-center justify-center text-slate-300 dark:text-slate-600">
          <Box size={36} />
        </div>
        <h2 className="text-xl font-bold text-slate-800 dark:text-white">Booking Not Found</h2>
        <button onClick={() => navigate('/tenant/track')} className="text-blue-600 font-bold text-sm hover:underline">Go Back</button>
      </div>
    );
  }

  return (
    <div className="bg-slate-50 dark:bg-[#020617] min-h-screen pb-8">
      {/* Header */}
      <div className="sticky top-0 z-10">
        <div className="glass dark:glass-dark shadow-premium">
            <div className="max-w-5xl mx-auto flex items-center gap-4 p-5">
            <button onClick={() => navigate(-1)} className="p-2 -ml-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-all">
              <ChevronLeft size={22} />
            </button>
            <div className="flex-1">
              <h1 className="text-lg font-black text-slate-800 dark:text-white tracking-tight">Track Progress</h1>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">Request #{id}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto p-6 space-y-6">
        {/* Entity Card */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 border border-slate-100 dark:border-slate-700/50 flex gap-4 shadow-premium animate-fade-in-up stagger-1">
          <div className="w-20 h-20 bg-slate-50 dark:bg-slate-900 rounded-xl overflow-hidden flex-shrink-0 border border-slate-100 dark:border-slate-700/50">
            {booking.image ? (
              <img src={`${config.IMAGE_BASE_URL}/${booking.image}`} alt="" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-slate-300 dark:text-slate-600">
                <Box size={28} />
              </div>
            )}
          </div>
          <div className="flex-1">
            <h2 className="text-lg font-black text-slate-800 dark:text-white tracking-tight">Room {booking.room_number}</h2>
            <div className="flex items-center gap-1.5 text-slate-400 font-medium text-xs mt-1 mb-2">
              <MapPin size={11} /> {booking.building_name}
            </div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 text-[10px] font-bold rounded-lg border border-blue-200/60 dark:border-blue-500/20">
                {booking.status}
              </span>
              <div className="flex items-center gap-1 text-[11px] text-slate-400 font-medium">
                <Calendar size={11} /> {formatDateDDMMYY(booking.check_in_date, language)}
              </div>
            </div>
          </div>
        </div>

        {/* Timeline */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-100 dark:border-slate-700/50 shadow-premium relative overflow-hidden animate-fade-in-up stagger-2">
          <h3 className="text-xs font-bold text-slate-800 dark:text-white uppercase tracking-widest mb-6 flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-blue-50 dark:bg-blue-500/10 flex items-center justify-center">
              <Clock size={14} className="text-blue-500" />
            </div>
            Journey History
          </h3>

          <div className="space-y-0 relative">
            <div className="absolute left-[11px] top-2 bottom-2 w-0.5 bg-slate-100 dark:bg-slate-700/50" />

            {tracks.length === 0 ? (
              <div className="pl-10 pb-4 text-slate-400 text-sm font-medium italic">No tracking history yet.</div>
            ) : tracks.map((track, i) => (
              <div key={track.id} className="relative pl-10 pb-8 last:pb-0 group">
                <div className={`absolute left-0 top-1 w-6 h-6 rounded-full border-4 border-white dark:border-slate-800 flex items-center justify-center z-10 transition-all duration-500 ${
                  i === tracks.length - 1
                    ? 'bg-blue-600 scale-110 shadow-lg shadow-blue-500/30'
                    : 'bg-slate-200 dark:bg-slate-700'
                }`}>
                  {i === tracks.length - 1 ? (
                    <CheckCircle2 size={10} className="text-white" />
                  ) : (
                    <div className="w-1.5 h-1.5 bg-white dark:bg-slate-400 rounded-full" />
                  )}
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <h4 className={`text-sm font-bold tracking-tight ${i === tracks.length - 1 ? 'text-blue-600 dark:text-blue-400' : 'text-slate-700 dark:text-slate-300'}`}>
                      {track.status}
                    </h4>
                    <span className="text-[10px] font-medium text-slate-400 tabular-nums">
                      {formatDateTime(track.created_at, language)}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-medium leading-relaxed">
                    {track.notes}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Help Tip */}
        <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl p-5 text-white flex gap-4 shadow-xl shadow-blue-500/20 animate-fade-in-up stagger-3">
          <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center flex-shrink-0">
            <Info size={20} />
          </div>
          <div>
            <h4 className="font-bold text-sm mb-1">What's Next?</h4>
            <p className="text-xs text-blue-100 font-medium leading-relaxed">
              Once your booking is confirmed, you'll receive a notification and a contract will be generated for your review.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
