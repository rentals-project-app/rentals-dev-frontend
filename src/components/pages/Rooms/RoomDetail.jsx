import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { 
  ChevronLeft, 
  MapPin, 
  DoorOpen, 
  Users, 
  Calendar, 
  Mail, 
  Phone, 
  ArrowRight,
  ShieldCheck,
  Zap,
  CreditCard,
  Image as ImageIcon,
  CalendarPlus
} from 'lucide-react';
import StatusBadge from '../../ui/StatusBadge/StatusBadge';
import config from '../../../config/config';
import { useLanguage } from '../../../i18n/LanguageContext';
import { formatDateDDMMYY } from '../../../utils/dateUtils';
import { useNotification } from '../../../context/NotificationContext';

export default function RoomDetail() {
  const { id } = useParams();
  const { t, language } = useLanguage();
  const { notify } = useNotification();
  const navigate = useNavigate();
  const [room, setRoom] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRoom = async () => {
      try {
        setLoading(true);
        const res = await fetch(`${config.API_BASE_URL}/rooms/${id}`, {
          headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
        });
        const data = await res.json();
        if (res.ok) {
          setRoom(data.item);
        } else {
          notify(data.message || 'Error fetching room', 'error');
        }
      } catch (err) {
        console.error(err);
        notify('Connection failed', 'error');
      } finally {
        setLoading(false);
      }
    };
    fetchRoom();
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!room) {
    return (
      <div className="text-center py-20 bg-white dark:bg-slate-800 rounded-3xl border border-slate-100 dark:border-slate-700 shadow-sm">
        <div className="w-20 h-20 bg-rose-50 dark:bg-rose-900/20 text-rose-600 dark:text-rose-400 rounded-full flex items-center justify-center mx-auto mb-4">
            <DoorOpen size={40} />
        </div>
        <h2 className="text-2xl font-black text-slate-800 dark:text-white mb-2">Room Not Found</h2>
        <p className="text-slate-500 dark:text-slate-400 mb-8 max-w-sm mx-auto">The room you're looking for might have been removed or the ID is incorrect.</p>
        <Link to="/rooms" className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold px-8 py-3 rounded-2xl transition-all shadow-lg shadow-blue-600/20 active:scale-95">
          <ChevronLeft size={20} /> Back to Rooms
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-10">
      {/* Header Navigation */}
      <div className="flex items-center justify-between">
        <Link to="/rooms" className="flex items-center gap-2 text-slate-500 hover:text-blue-600 font-bold transition-colors group">
          <div className="p-2 bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-100 dark:border-slate-700 group-hover:bg-blue-50 dark:group-hover:bg-blue-900/20 group-hover:border-blue-200">
            <ChevronLeft size={20} />
          </div>
          {t('BackToRooms') || 'Back to Room List'}
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Room Overview */}
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white dark:bg-slate-800 rounded-3xl overflow-hidden shadow-sm border border-slate-100 dark:border-slate-700 transition-colors">
            {/* Room Image Hero */}
            <div className="relative h-[300px] md:h-[400px] bg-slate-900">
              {room.image ? (
                <img 
                  src={`${config.IMAGE_BASE_URL}/${room.image}`} 
                  alt={room.room_number} 
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-slate-500 gap-4">
                  <ImageIcon size={64} className="opacity-20" />
                  <p className="text-sm font-bold uppercase tracking-widest opacity-40">No Room Image Available</p>
                </div>
              )}
              <div className="absolute top-6 left-6">
                <StatusBadge status={room.status} />
              </div>
              <div className="absolute bottom-0 left-0 w-full p-8 bg-gradient-to-t from-slate-950/90 to-transparent">
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <h1 className="text-4xl font-black text-white mb-2">Room {room.room_number}</h1>
                    <p className="text-blue-400 font-black text-xl">${room.rent_price} <span className="text-sm font-medium text-slate-400 uppercase tracking-widest ml-1">Per Month</span></p>
                  </div>
                  {room.status === 'available' && (
                    <button
                      onClick={() => navigate(`/bookings?room_id=${room.id}&room_number=${room.room_number}`)}
                      className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-black px-6 py-3 rounded-2xl shadow-xl shadow-blue-600/30 transition-all active:scale-95 text-sm uppercase tracking-wider flex-shrink-0"
                    >
                      <CalendarPlus size={18} /> Book Now
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Room Core Stats */}
            <div className="p-8 grid grid-cols-2 md:grid-cols-3 gap-6">
              <div className="space-y-1">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Building</p>
                <div className="flex items-center gap-2 text-slate-800 dark:text-slate-200 font-black">
                  <MapPin size={16} className="text-blue-500" />
                  <span>{room.building_name}</span>
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Type</p>
                <div className="flex items-center gap-2 text-slate-800 dark:text-slate-200 font-black">
                  <ShieldCheck size={16} className="text-emerald-500" />
                  <span>Standard Room</span>
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Created At</p>
                <div className="flex items-center gap-2 text-slate-800 dark:text-slate-200 font-black">
                  <Calendar size={16} className="text-violet-500" />
                  <span>{formatDateDDMMYY(room.created_at, language)}</span>
                </div>
              </div>
            </div>

            <div className="px-8 pb-8">
                <div className="bg-slate-50 dark:bg-slate-900/50 p-6 rounded-2xl border border-slate-100 dark:border-slate-700/50">
                    <h3 className="text-sm font-black text-slate-800 dark:text-white mb-4 flex items-center gap-2">
                        <Zap size={18} className="text-orange-500" /> Room Amenities & Features
                    </h3>
                    <div className="flex flex-wrap gap-2">
                        {['High-speed Wi-Fi', 'Private Bathroom', 'Air Conditioning', 'Study Desk', 'Built-in Wardrobe'].map(item => (
                            <span key={item} className="px-3 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-400 shadow-sm">
                                {item}
                            </span>
                        ))}
                    </div>
                </div>
            </div>
          </div>
        </div>

        {/* Right Column: Tenant & Action Pane */}
        <div className="space-y-8">
          {/* Current Tenants Card */}
          <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 shadow-sm border border-slate-100 dark:border-slate-700 transition-colors">
            <h2 className="text-lg font-black text-slate-800 dark:text-white mb-6 flex items-center gap-2">
              <Users size={22} className="text-blue-600" /> {t('CurrentTenants') || 'Current Occupants'}
            </h2>

            {room.current_tenants?.length > 0 ? (
              <div className="space-y-4">
                {room.current_tenants.map(tenant => (
                  <div key={tenant.id} className="p-4 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-700 rounded-2xl relative overflow-hidden group">
                     <div className="absolute top-0 right-0 w-16 h-16 bg-blue-500/5 rounded-bl-full group-hover:bg-blue-500/10 transition-colors" />
                     <h4 className="font-black text-slate-800 dark:text-white mb-3 text-base">{tenant.user_name}</h4>
                     <div className="space-y-2">
                        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-bold">
                            <Mail size={14} className="text-blue-500" /> {tenant.user_email}
                        </div>
                        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-bold">
                            <Phone size={14} className="text-blue-500" /> {tenant.user_phone || 'No phone provided'}
                        </div>
                     </div>
                     <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center">
                        <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">Active Since {formatDateDDMMYY(tenant.start_date, language)}</span>
                        <Link to={`/tenants/${tenant.id}`} className="p-1.5 bg-white dark:bg-slate-800 text-slate-400 hover:text-blue-600 border border-slate-100 dark:border-slate-700 rounded-lg shadow-sm transition-all">
                            <ArrowRight size={14} />
                        </Link>
                     </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-10 px-4">
                <div className="w-16 h-16 bg-slate-50 dark:bg-slate-900 text-slate-300 dark:text-slate-700 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Users size={32} />
                </div>
                <p className="text-slate-400 dark:text-slate-500 text-sm font-bold uppercase tracking-widest">{t('NoActiveTenants') || 'No Active Tenants'}</p>
                {room.status === 'available' && (
                    <button className="mt-6 w-full py-4 bg-blue-600 hover:bg-blue-700 text-white font-black rounded-2xl shadow-xl shadow-blue-600/20 transition-all flex items-center justify-center gap-3 active:scale-95 text-sm uppercase tracking-widest">
                        Assign New Tenant
                    </button>
                )}
              </div>
            )}
          </div>

          {/* Quick Actions Card */}
          <div className="bg-slate-950 rounded-3xl p-6 shadow-2xl shadow-slate-950/20 text-white">
            <h2 className="text-lg font-black mb-6 flex items-center gap-2 text-blue-400">
               <Zap size={22} /> Quick Management
            </h2>
            <div className="space-y-3">
               {room.status === 'available' && (
                 <button
                   onClick={() => navigate(`/bookings?room_id=${room.id}&room_number=${room.room_number}`)}
                   className="w-full text-left p-4 bg-blue-600/20 hover:bg-blue-600/30 border border-blue-500/30 rounded-2xl font-bold text-sm transition-all flex justify-between items-center group text-blue-400"
                 >
                     <span className="flex items-center gap-2"><CalendarPlus size={16} /> Book This Room</span>
                     <ArrowRight size={18} className="text-blue-500 group-hover:translate-x-1 transition-all" />
                 </button>
               )}
               <button className="w-full text-left p-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl font-bold text-sm transition-all flex justify-between items-center group">
                    <span>Manage Maintenance</span>
                    <ArrowRight size={18} className="text-blue-500 group-hover:translate-x-1 transition-all" />
               </button>
               <button className="w-full text-left p-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl font-bold text-sm transition-all flex justify-between items-center group">
                    <span>View Payment History</span>
                    <CreditCard size={18} className="text-blue-500 group-hover:translate-x-1 transition-all" />
               </button>
               <button className="w-full text-left p-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl font-bold text-sm transition-all flex justify-between items-center group">
                    <span>Audit Room Logs</span>
                    <ShieldCheck size={18} className="text-blue-500 group-hover:translate-x-1 transition-all" />
               </button>
            </div>
            <div className="mt-8 pt-8 border-t border-white/5">
                <p className="text-[10px] text-white/30 font-bold uppercase tracking-[0.2em] mb-4 text-center">Room Intelligence System</p>
                <div className="flex justify-center gap-3">
                    <div className="w-1.5 h-1.5 rounded-full bg-blue-500 shadow-lg shadow-blue-500/50" />
                    <div className="w-1.5 h-1.5 rounded-full bg-blue-500/30" />
                    <div className="w-1.5 h-1.5 rounded-full bg-blue-500/30" />
                </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
