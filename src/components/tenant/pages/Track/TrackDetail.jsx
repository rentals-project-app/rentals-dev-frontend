import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ChevronLeft, Clock, CheckCircle2, AlertCircle, MapPin, Calendar, Info, Box } from 'lucide-react';
import config from '../../../../config/config';
import { useNotification } from '../../../../context/NotificationContext';

export default function TrackDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { notify } = useNotification();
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
        <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-slate-500 dark:text-slate-400 font-medium">Fetching progress...</p>
      </div>
    );
  }

  if (!booking) {
    return (
        <div className="p-10 text-center">
            <h2 className="text-xl font-bold text-slate-800 dark:text-white">Booking Not Found</h2>
            <button onClick={() => navigate('/tenant/track')} className="mt-4 text-blue-600 font-bold">Go Back</button>
        </div>
    );
  }

  return (
    <div className="bg-slate-50 dark:bg-slate-900 min-h-screen transition-colors pb-20">
      {/* Header */}
      <div className="bg-white dark:bg-slate-800 border-b border-slate-100 dark:border-slate-700 p-5 sticky top-0 z-10">
        <div className="max-w-xl mx-auto flex items-center gap-4">
          <button onClick={() => navigate(-1)} className="p-2 -ml-2 text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-xl transition-all">
            <ChevronLeft size={24} />
          </button>
          <div className="flex-1">
            <h1 className="text-lg font-black text-slate-800 dark:text-white uppercase tracking-tight leading-none">Track Progress</h1>
            <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mt-1">Request #{id}</p>
          </div>
        </div>
      </div>

      <div className="max-w-xl mx-auto p-5 space-y-6">
        {/* Entity Card */}
        <div className="bg-white dark:bg-slate-800 rounded-3xl p-5 border border-slate-100 dark:border-slate-700 flex gap-5 shadow-sm">
            <div className="w-20 h-20 bg-slate-100 dark:bg-slate-900 rounded-2xl overflow-hidden flex-shrink-0">
                {booking.image ? (
                    <img src={`${config.IMAGE_BASE_URL}/${booking.image}`} alt="" className="w-full h-full object-cover" />
                ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-300">
                        <Box size={32} />
                    </div>
                )}
            </div>
            <div className="flex-1">
                <h2 className="text-xl font-black text-slate-800 dark:text-white uppercase tracking-tighter">Room {booking.room_number}</h2>
                <div className="flex items-center gap-1.5 text-slate-400 font-bold text-[10px] uppercase tracking-widest mt-1 mb-3">
                    <MapPin size={10} strokeWidth={3} /> {booking.building_name}
                </div>
                <div className="flex items-center gap-2">
                    <span className="px-3 py-1 bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 text-[9px] font-black uppercase tracking-widest rounded-lg border border-blue-100 dark:border-blue-500/20">
                        {booking.status}
                    </span>
                    <div className="flex items-center gap-1 text-[10px] text-slate-500 font-bold">
                        <Calendar size={12} /> {new Date(booking.check_in_date).toLocaleDateString()}
                    </div>
                </div>
            </div>
        </div>

        {/* Timeline */}
        <div className="bg-white dark:bg-slate-800 rounded-3xl p-8 border border-slate-100 dark:border-slate-700 shadow-sm relative overflow-hidden">
            <h3 className="text-sm font-black text-slate-800 dark:text-white uppercase tracking-widest mb-8 flex items-center gap-2">
                <Clock size={16} className="text-blue-600" /> Journey History
            </h3>

            <div className="space-y-0 relative">
                {/* Vertical Line */}
                <div className="absolute left-[11px] top-2 bottom-2 w-0.5 bg-slate-100 dark:bg-slate-700"></div>

                {tracks.length === 0 ? (
                    <div className="pl-10 pb-8 text-slate-400 font-medium italic">No tracking history yet.</div>
                ) : tracks.map((track, i) => (
                    <div key={track.id} className="relative pl-10 pb-10 last:pb-0 group">
                        {/* Dot */}
                        <div className={`absolute left-0 top-1 w-6 h-6 rounded-full border-4 border-white dark:border-slate-800 flex items-center justify-center z-10 transition-all ${
                            i === tracks.length - 1 ? 'bg-blue-600 scale-125 shadow-lg shadow-blue-500/30' : 'bg-slate-200 dark:bg-slate-700'
                        }`}>
                            {i === tracks.length - 1 ? (
                                <CheckCircle2 size={10} className="text-white" />
                            ) : (
                                <div className="w-1.5 h-1.5 bg-white dark:bg-slate-400 rounded-full"></div>
                            )}
                        </div>

                        <div>
                            <div className="flex items-center justify-between mb-1">
                                <h4 className={`text-sm font-black uppercase tracking-tight ${i === tracks.length - 1 ? 'text-blue-600 dark:text-blue-400' : 'text-slate-700 dark:text-slate-300'}`}>
                                    {track.status}
                                </h4>
                                <span className="text-[9px] font-bold text-slate-400 tabular-nums">
                                    {new Date(track.created_at).toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                </span>
                            </div>
                            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium leading-relaxed leading-tight">
                                {track.notes}
                            </p>
                        </div>
                    </div>
                ))}
            </div>
        </div>

        {/* Help Tip */}
        <div className="bg-blue-600 rounded-3xl p-6 text-white flex gap-4 shadow-xl shadow-blue-600/20">
            <Info size={24} className="flex-shrink-0" />
            <div>
                <h4 className="font-black uppercase tracking-tight text-sm mb-1">What's Next?</h4>
                <p className="text-xs text-blue-100 font-medium leading-relaxed">
                    Once your booking is confirmed, you'll receive a notification and a contract will be generated for your review.
                </p>
            </div>
        </div>
      </div>
    </div>
  );
}
