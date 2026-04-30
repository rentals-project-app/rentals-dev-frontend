import { useState, useEffect, useRef } from 'react';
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
  CalendarPlus,
  Heart,
  Eye,
  Activity
} from 'lucide-react';
import StatusBadge from '../../ui/StatusBadge/StatusBadge';
import Modal from '../../ui/Modal/Modal';
import config from '../../../config/config';
import { useLanguage } from '../../../i18n/LanguageContext';
import { formatDateDDMMYY } from '../../../utils/dateUtils';
import { useNotification } from '../../../context/NotificationContext';
import { useFavorites } from '../../../context/FavoritesContext';

export default function RoomDetail() {
  const { id } = useParams();
  const { t, language } = useLanguage();
  const { notify } = useNotification();
  const { isFavorite, toggleFavorite } = useFavorites();
  const navigate = useNavigate();
  const [room, setRoom] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [showFixModal, setShowFixModal] = useState(false);
  const [showUtilityModal, setShowUtilityModal] = useState(false);
  const [fixStep, setFixStep] = useState(1); // 1: choice, 2: assignment form
  const [isUpdating, setIsUpdating] = useState(false);
  const [users, setUsers] = useState([]);
  const [assignmentForm, setAssignmentForm] = useState({
     tenant_id: '',
     start_date: new Date().toISOString().split('T')[0],
     end_date: '',
     deposit: ''
  });
  const [utilityForm, setUtilityForm] = useState({
    month: new Date().getMonth() + 1,
    year: new Date().getFullYear(),
    water_previous: 0,
    water_current: 0,
    electricity_previous: 0,
    electricity_current: 0
  });
  const hasIncrementedView = useRef(false);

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
  }, [id, navigate, notify]);

  // Increment view once per visit
  useEffect(() => {
    if (id && !hasIncrementedView.current) {
        hasIncrementedView.current = true;
        fetch(`${config.API_BASE_URL}/rooms/${id}/view`, { 
            method: 'POST',
            headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
        }).catch(err => console.error('Failed to increment view:', err));
    }
  }, [id]);

  // Auto-switch room images
  useEffect(() => {
    if (!room || !room.images || room.images.length <= 1) return;

    const interval = setInterval(() => {
      setActiveImageIndex((prev) => (prev + 1) % room.images.length);
    }, 5000); // Switch every 5 seconds

    return () => clearInterval(interval);
  }, [room, room?.images?.length]);

  const handleFixStatus = async (newStatus) => {
    try {
      setIsUpdating(true);
      const res = await fetch(`${config.API_BASE_URL}/rooms/${id}`, {
        method: 'PUT',
        headers: { 
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ 
           ...room, // Keep existing data
           status: newStatus 
        })
      });
      
      if (res.ok) {
        const data = await res.json();
        setRoom(prev => ({ ...prev, status: newStatus }));
        notify(`Room status updated to ${newStatus}`, 'success');
        setShowFixModal(false);
      } else {
        const err = await res.json();
        notify(err.message || 'Update failed', 'error');
      }
    } catch (err) {
      console.error(err);
      notify('Connection error', 'error');
    } finally {
      setIsUpdating(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await fetch(`${config.API_BASE_URL}/users`, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) {
        const data = await res.json();
        setUsers(data.list || data || []);
      }
    } catch (err) {
      console.error('Failed to fetch users', err);
    }
  };

  const handleAssignTenant = async (e) => {
    e.preventDefault();
    if (!assignmentForm.tenant_id) return notify('Please select a tenant', 'error');
    
    try {
      setIsUpdating(true);
      const res = await fetch(`${config.API_BASE_URL}/tenancies`, {
        method: 'POST',
        headers: { 
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...assignmentForm,
          room_id: room.id,
          deposit: assignmentForm.deposit || room.deposit
        })
      });

      if (res.ok) {
        notify('Tenant assigned successfully!', 'success');
        setShowFixModal(false);
        // Reload room data to show new tenant
        window.location.reload(); 
      } else {
        const err = await res.json();
        notify(err.message || 'Failed to assign tenant', 'error');
      }
    } catch (err) {
      console.error(err);
      notify('Connection error', 'error');
    } finally {
      setIsUpdating(false);
    }
  };

  useEffect(() => {
    if (showFixModal && users.length === 0) {
      fetchUsers();
    }
    if (!showFixModal) setFixStep(1);
  }, [showFixModal]);

  const fetchLastUtility = async () => {
    try {
      const res = await fetch(`${config.API_BASE_URL}/utilities?room_id=${id}&limit=1`, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) {
        const data = await res.json();
        const last = data.list?.[0];
        if (last) {
          setUtilityForm(prev => ({
            ...prev,
            water_previous: last.water_current || 0,
            electricity_previous: last.electricity_current || 0,
            water_current: last.water_current || 0,
            electricity_current: last.electricity_current || 0
          }));
        }
      }
    } catch (err) { console.error(err); }
  };

  const handleSaveUtility = async (e) => {
    e.preventDefault();
    try {
      setIsUpdating(true);
      const res = await fetch(`${config.API_BASE_URL}/utilities/bulk`, {
        method: 'POST',
        headers: { 
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ items: [{ ...utilityForm, room_id: room.id }] })
      });
      if (res.ok) {
        notify('Utility readings saved!', 'success');
        setShowUtilityModal(false);
      } else {
        const err = await res.json();
        notify(err.message || 'Failed to save', 'error');
      }
    } catch (err) { console.error(err); notify('Connection error', 'error'); }
    finally { setIsUpdating(false); }
  };

  useEffect(() => {
    if (showUtilityModal) fetchLastUtility();
  }, [showUtilityModal]);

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
            {/* Room Image Hero & Gallery */}
            <div className="relative group/hero">
              <div className="relative h-[300px] md:h-[450px] bg-slate-900 overflow-hidden">
                {room.images && room.images.length > 0 ? (
                  <img 
                    key={`img-${activeImageIndex}`}
                    src={`${config.IMAGE_BASE_URL}/${room.images[activeImageIndex].image}`} 
                    alt={room.room_number} 
                    className="w-full h-full object-cover animate-gallery-fade"
                  />
                ) : room.cover_image ? (
                  <img 
                    key="cover"
                    src={`${config.IMAGE_BASE_URL}/${room.cover_image}`} 
                    alt={room.room_number} 
                    className="w-full h-full object-cover animate-gallery-fade"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-slate-500 gap-4">
                    <ImageIcon size={64} className="opacity-20" />
                    <p className="text-sm font-bold uppercase tracking-widest opacity-40">No Room Image Available</p>
                  </div>
                )}
                
                {/* Status Badges Overlay */}
                <div className="absolute top-6 left-6 flex flex-col gap-2">
                  <StatusBadge status={room.status} />
                  <span className="px-3 py-1.5 bg-white/10 backdrop-blur-md border border-white/20 rounded-xl text-[10px] font-black text-white uppercase tracking-widest shadow-xl flex items-center gap-2">
                    <Eye size={12} className="text-blue-400" /> {room.view_count || 0} Views
                  </span>
                  <span className="px-3 py-1.5 bg-white/10 backdrop-blur-md border border-white/20 rounded-xl text-[10px] font-black text-white uppercase tracking-widest shadow-xl">
                    {room.type === 'small' ? t('RoomTypeSingle') : 
                     room.type === 'medium' ? t('RoomTypeMedium') :
                     room.type === 'large' ? t('RoomTypeLarge') :
                     room.type === 'deluxe' ? t('RoomTypeDeluxe') :
                     room.type === 'studio' ? t('RoomTypeStudio') :
                     room.type || t('StandardRoom')}
                  </span>
                </div>

                {/* Favorite Toggle Overlay */}
                <div className="absolute top-6 right-6">
                  <button 
                    onClick={(e) => { e.preventDefault(); toggleFavorite(room.id); }}
                    className={`w-12 h-12 rounded-2xl backdrop-blur-md border border-white/20 flex items-center justify-center shadow-2xl transition-all transform active:scale-90 ${isFavorite(room.id) ? 'bg-rose-500 text-white' : 'bg-white/20 text-white hover:bg-white/40'}`}
                  >
                    <Heart size={24} fill={isFavorite(room.id) ? "currentColor" : "none"} />
                  </button>
                </div>

                {/* Bottom Info Gradient overlay */}
                <div className="absolute bottom-0 left-0 w-full p-8 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-transparent">
                  <div className="flex items-end justify-between gap-4">
                    <div>
                      <h1 className="text-4xl font-black text-white mb-2">Room {room.room_number}</h1>
                      <p className="text-blue-400 font-black text-xl">${room.rent_price} <span className="text-sm font-medium text-slate-400 uppercase tracking-widest ml-1">{t('PerMonth') || 'Per Month'}</span></p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Thumbnails Navigation */}
              {room.images && room.images.length > 1 && (
                <div className="p-4 bg-white dark:bg-slate-800 border-b border-slate-100 dark:border-slate-700 flex gap-3 overflow-x-auto no-scrollbar">
                  {room.images.map((img, idx) => (
                    <button
                      key={img.id}
                      onClick={() => setActiveImageIndex(idx)}
                      className={`relative flex-shrink-0 w-20 h-14 rounded-xl overflow-hidden border-2 transition-all ${
                        activeImageIndex === idx 
                          ? 'border-blue-600 ring-4 ring-blue-500/10 scale-105' 
                          : 'border-transparent opacity-60 hover:opacity-100 hover:scale-105'
                      }`}
                    >
                      <img src={`${config.IMAGE_BASE_URL}/${img.image}`} className="w-full h-full object-cover" alt="" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Room Core Stats */}
            <div className="p-8 grid grid-cols-2 md:grid-cols-3 gap-6">
              <div className="space-y-1 col-span-2 md:col-span-1">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Building & Location</p>
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-2 text-slate-800 dark:text-slate-200 font-black">
                    <MapPin size={16} className="text-blue-500" />
                    <span>{room.building_name}</span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-bold ml-6 mb-2">
                    {room.location ? `${room.location} • ` : ''}{room.building_address || 'Address Area'}
                  </p>
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Room Type</p>
                <div className="flex items-center gap-2 text-slate-800 dark:text-slate-200 font-black">
                  <ShieldCheck size={16} className="text-emerald-500" />
                  <span>
                    {room.type === 'small' ? t('RoomTypeSingle') : 
                     room.type === 'medium' ? t('RoomTypeMedium') :
                     room.type === 'large' ? t('RoomTypeLarge') :
                     room.type === 'deluxe' ? t('RoomTypeDeluxe') :
                     room.type === 'studio' ? t('RoomTypeStudio') :
                     room.type || t('StandardRoom')}
                  </span>
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Added Date</p>
                <div className="flex items-center gap-2 text-slate-800 dark:text-slate-200 font-black">
                  <Calendar size={16} className="text-violet-500" />
                  <span>{formatDateDDMMYY(room.created_at, language)}</span>
                </div>
              </div>
            </div>

            {/* Embedded Map for Admin */}
            <div className="px-8 pb-4">
              <div className="rounded-2xl overflow-hidden border border-slate-100 dark:border-slate-700 h-48 relative shadow-sm">
                <iframe
                  width="100%"
                  height="100%"
                  frameBorder="0"
                  src={`https://maps.google.com/maps?q=${encodeURIComponent(room.location ? `${room.location} ${room.building_address || ''}` : (room.building_address || room.building_name || 'Cambodia'))}&t=&z=14&ie=UTF8&iwloc=&output=embed`}
                  allowFullScreen
                  title="Admin Property Map"
                  className="dark:invert-[90%] dark:hue-rotate-[180deg]"
                ></iframe>
                {room.map_url && (
                  <a 
                    href={room.map_url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="absolute top-3 right-3 bg-white/90 dark:bg-slate-800/90 backdrop-blur-sm p-2 rounded-lg shadow-sm border border-slate-100 dark:border-slate-700 text-blue-600 dark:text-blue-400 hover:text-blue-700 transition"
                  >
                    <MapPin size={16} />
                  </a>
                )}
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
            </h2>            {room.status?.toLowerCase() === 'occupied' ? (
              <div className="space-y-4">
                {room.current_tenants?.length > 0 ? (
                  room.current_tenants.map(tenant => (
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
                  ))
                ) : (
                  <div className="text-center py-10 px-4">
                    <div className="w-16 h-16 bg-rose-50 dark:bg-rose-900/20 text-rose-600 dark:text-rose-400 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Users size={32} />
                    </div>
                    <p className="text-rose-600 dark:text-rose-400 text-sm font-black uppercase tracking-widest">Occupied (No Tenant Linked)</p>
                    <button 
                      onClick={() => setShowFixModal(true)}
                      className="mt-6 w-full py-4 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-white font-black rounded-2xl transition-all text-sm uppercase tracking-widest hover:bg-slate-200 dark:hover:bg-slate-600 active:scale-[0.98]"
                    >
                        Fix Tenant Data
                    </button>
                  </div>
                )}
              </div>
            ) : room.status?.toLowerCase() === 'available' ? (
              <div className="text-center py-10 px-4">
                <div className="w-16 h-16 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Users size={32} />
                </div>
                <p className="text-blue-600 dark:text-blue-400 text-sm font-black uppercase tracking-widest">Available for Lease</p>
                <button 
                  onClick={() => {
                    setFixStep(2);
                    setShowFixModal(true);
                  }}
                  className="mt-6 w-full py-4 bg-blue-600 hover:bg-blue-700 text-white font-black rounded-2xl shadow-xl shadow-blue-600/20 transition-all flex items-center justify-center gap-3 active:scale-95 text-sm uppercase tracking-widest"
                >
                    Assign New Tenant
                </button>
              </div>
            ) : (
              <div className="text-center py-10 px-4 opacity-50">
                <p className="text-slate-400 text-sm font-bold uppercase tracking-widest">Room In Maintenance</p>
              </div>
            )}
          </div>

          {/* Quick Actions Card */}
          <div className="bg-slate-950 rounded-3xl p-6 shadow-2xl shadow-slate-950/20 text-white">
            <h2 className="text-lg font-black mb-6 flex items-center gap-2 text-blue-400">
               <Zap size={22} /> Quick Management
            </h2>
            <div className="space-y-3">
               <button className="w-full text-left p-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl font-bold text-sm transition-all flex justify-between items-center group">
                    <span>Manage Room Status</span>
                    <ArrowRight size={18} className="text-blue-500 group-hover:translate-x-1 transition-all" />
               </button>
               <button className="w-full text-left p-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl font-bold text-sm transition-all flex justify-between items-center group">
                    <span>Manage Maintenance</span>
                    <ArrowRight size={18} className="text-blue-500 group-hover:translate-x-1 transition-all" />
               </button>
                <button 
                  onClick={() => navigate(`/utilities?room_number=${room.room_number}`)}
                  className="w-full text-left p-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl font-bold text-sm transition-all flex justify-between items-center group"
                >
                     <span>Manage Utilities</span>
                     <Activity size={18} className="text-blue-500 group-hover:translate-x-1 transition-all" />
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

      {/* Fix Data Modal */}
      <Modal 
        isOpen={showFixModal} 
        onClose={() => setShowFixModal(false)}
        title={fixStep === 1 ? "Override Room Status" : "Assign Tenant to Room"}
      >
        <div className="p-2">
          {fixStep === 1 ? (
             <>
                <p className="text-slate-500 dark:text-slate-400 text-sm mb-6">
                  The room system shows this room as <span className="font-bold text-rose-500 underline uppercase">{room.status}</span>, 
                  but no active tenants are linked. You can manually reset the status or link a tenant directly.
                </p>
                
                <div className="flex flex-col gap-3">
                   <button
                     onClick={() => handleFixStatus('available')}
                     disabled={isUpdating}
                     className="w-full flex items-center justify-between p-5 bg-emerald-50 dark:bg-emerald-900/10 border border-emerald-200 dark:border-emerald-700/30 rounded-2xl group transition-all hover:border-emerald-500"
                   >
                      <div className="text-left">
                         <p className="font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-widest text-xs mb-1">Recommended</p>
                         <p className="font-bold text-slate-800 dark:text-white">Set to AVAILABLE</p>
                         <p className="text-xs text-slate-500">Perfect if the room is empty but stuck in 'Occupied' state.</p>
                      </div>
                      <div className="w-10 h-10 bg-emerald-600 text-white rounded-full flex items-center justify-center shadow-lg group-hover:scale-110 transition-all">
                         <ShieldCheck size={20} />
                      </div>
                   </button>

                   <button
                     onClick={() => setFixStep(2)}
                     className="w-full flex items-center justify-between p-5 bg-blue-50 dark:bg-blue-900/10 border border-blue-200 dark:border-blue-700/30 rounded-2xl group transition-all hover:border-blue-500"
                   >
                      <div className="text-left">
                         <p className="font-black text-blue-600 dark:text-blue-400 uppercase tracking-widest text-xs mb-1">Manual Assignment</p>
                         <p className="font-bold text-slate-800 dark:text-white">Assign Tenants / Create Contract</p>
                         <p className="text-xs text-slate-500">Stay here and link a tenant directly to this room.</p>
                      </div>
                      <div className="w-10 h-10 bg-blue-600 text-white rounded-full flex items-center justify-center shadow-lg group-hover:scale-110 transition-all">
                         <CalendarPlus size={20} />
                      </div>
                   </button>
                </div>
             </>
          ) : (
             <form onSubmit={handleAssignTenant} className="space-y-5 animate-fade-in">
                <div>
                   <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Select Tenant</label>
                   <select 
                     value={assignmentForm.tenant_id}
                     onChange={(e) => setAssignmentForm({ ...assignmentForm, tenant_id: e.target.value })}
                     className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-3.5 rounded-2xl text-sm font-bold focus:border-blue-500 outline-none transition-all"
                     required
                   >
                      <option value="">Choose a user...</option>
                      {users.map(u => (
                        <option key={u.id} value={u.id}>{u.name} ({u.email})</option>
                      ))}
                   </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                   <div>
                      <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Start Date</label>
                      <input 
                        type="date" 
                        value={assignmentForm.start_date}
                        onChange={(e) => setAssignmentForm({ ...assignmentForm, start_date: e.target.value })}
                        className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-3.5 rounded-2xl text-sm font-bold focus:border-blue-500 outline-none"
                        required
                      />
                   </div>
                   <div>
                      <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Deposit Amount</label>
                      <input 
                        type="number" 
                        placeholder={`Default: $${room.deposit}`}
                        value={assignmentForm.deposit}
                        onChange={(e) => setAssignmentForm({ ...assignmentForm, deposit: e.target.value })}
                        className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-3.5 rounded-2xl text-sm font-bold focus:border-blue-500 outline-none"
                      />
                   </div>
                </div>

                <div className="flex gap-3 pt-4">
                   <button 
                     type="button"
                     onClick={() => setFixStep(1)}
                     className="flex-1 py-4 bg-slate-100 dark:bg-slate-800 text-slate-500 font-black rounded-2xl hover:bg-slate-200 transition-all text-xs uppercase tracking-widest"
                   >
                     Back
                   </button>
                   <button 
                     type="submit"
                     disabled={isUpdating}
                     className="flex-2 py-4 bg-blue-600 text-white font-black rounded-2xl shadow-xl shadow-blue-600/20 hover:bg-blue-700 transition-all active:scale-95 text-xs uppercase tracking-widest disabled:opacity-50"
                   >
                     {isUpdating ? 'Assigning...' : 'Link & Assign Tenant'}
                   </button>
                </div>
             </form>
          )}

          {fixStep === 1 && (
            <div className="mt-8 flex justify-end">
               <button 
                 onClick={() => setShowFixModal(false)}
                 className="px-6 py-2.5 text-slate-400 hover:text-slate-600 dark:hover:text-white font-bold text-sm transition-colors"
               >
                 Dismiss
               </button>
            </div>
          )}
        </div>
      </Modal>

      {/* Utility Modal */}
      <Modal 
        isOpen={showUtilityModal} 
        onClose={() => setShowUtilityModal(false)}
        title={`Meter Readings - ${room.room_number}`}
      >
        <form onSubmit={handleSaveUtility} className="p-2 space-y-6">
          <div className="grid grid-cols-2 gap-4">
             <div className="space-y-1.5">
               <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Reporting Month</label>
               <select 
                 value={utilityForm.month}
                 onChange={(e) => setUtilityForm({ ...utilityForm, month: e.target.value })}
                 className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-3 rounded-xl text-sm font-bold outline-none"
               >
                  {[1,2,3,4,5,6,7,8,9,10,11,12].map(m => <option key={m} value={m}>Month {m}</option>)}
               </select>
             </div>
             <div className="space-y-1.5">
               <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Year</label>
               <input 
                 type="number"
                 value={utilityForm.year}
                 onChange={(e) => setUtilityForm({ ...utilityForm, year: e.target.value })}
                 className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-3 rounded-xl text-sm font-bold outline-none"
               />
             </div>
          </div>

          <div className="space-y-4">
             <div className="p-4 bg-blue-50/50 dark:bg-blue-900/10 rounded-2xl border border-blue-100 dark:border-blue-800/30">
                <div className="flex items-center gap-2 mb-4">
                   <Zap size={16} className="text-blue-500" />
                   <h4 className="text-xs font-black text-slate-800 dark:text-white uppercase tracking-widest">Electricity Reading (kWh)</h4>
                </div>
                <div className="grid grid-cols-2 gap-4">
                   <div>
                      <p className="text-[10px] text-slate-400 font-bold mb-1 ml-1">Previous</p>
                      <input 
                        type="number" step="0.01"
                        value={utilityForm.electricity_previous}
                        onChange={(e) => setUtilityForm({ ...utilityForm, electricity_previous: e.target.value })}
                        className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3 rounded-xl text-sm font-bold outline-none"
                      />
                   </div>
                   <div>
                      <p className="text-[10px] text-blue-500 font-black mb-1 ml-1 uppercase">Current</p>
                      <input 
                        type="number" step="0.01" autoFocus
                        value={utilityForm.electricity_current}
                        onChange={(e) => setUtilityForm({ ...utilityForm, electricity_current: e.target.value })}
                        className="w-full bg-white dark:bg-slate-800 border-blue-200 dark:border-blue-700 p-3 rounded-xl text-sm font-bold outline-none focus:ring-4 focus:ring-blue-500/10"
                      />
                   </div>
                </div>
                <div className="mt-3 text-[10px] text-slate-500 font-bold flex justify-between">
                   <span>Consumption:</span>
                   <span className="text-blue-600">{(utilityForm.electricity_current - utilityForm.electricity_previous).toFixed(2)} kWh</span>
                </div>
             </div>

             <div className="p-4 bg-emerald-50/50 dark:bg-emerald-900/10 rounded-2xl border border-emerald-100 dark:border-emerald-800/30">
                <div className="flex items-center gap-2 mb-4">
                   <Activity size={16} className="text-emerald-500" />
                   <h4 className="text-xs font-black text-slate-800 dark:text-white uppercase tracking-widest">Water Reading (m³)</h4>
                </div>
                <div className="grid grid-cols-2 gap-4">
                   <div>
                      <p className="text-[10px] text-slate-400 font-bold mb-1 ml-1">Previous</p>
                      <input 
                        type="number" step="0.01"
                        value={utilityForm.water_previous}
                        onChange={(e) => setUtilityForm({ ...utilityForm, water_previous: e.target.value })}
                        className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3 rounded-xl text-sm font-bold outline-none"
                      />
                   </div>
                   <div>
                      <p className="text-[10px] text-emerald-500 font-black mb-1 ml-1 uppercase">Current</p>
                      <input 
                        type="number" step="0.01"
                        value={utilityForm.water_current}
                        onChange={(e) => setUtilityForm({ ...utilityForm, water_current: e.target.value })}
                        className="w-full bg-white dark:bg-slate-800 border-emerald-200 dark:border-emerald-700 p-3 rounded-xl text-sm font-bold outline-none focus:ring-4 focus:ring-emerald-500/10"
                      />
                   </div>
                </div>
                <div className="mt-3 text-[10px] text-slate-500 font-bold flex justify-between">
                   <span>Consumption:</span>
                   <span className="text-emerald-600">{(utilityForm.water_current - utilityForm.water_previous).toFixed(2)} m³</span>
                </div>
             </div>
          </div>

          <div className="flex gap-3 pt-4">
             <button 
               type="button"
               onClick={() => setShowUtilityModal(false)}
               className="flex-1 py-4 bg-slate-100 dark:bg-slate-800 text-slate-500 font-black rounded-2xl hover:bg-slate-200 transition-all text-xs uppercase tracking-widest"
             >
               Cancel
             </button>
             <button 
               type="submit"
               disabled={isUpdating}
               className="flex-2 py-4 bg-slate-900 text-white font-black rounded-2xl shadow-xl hover:bg-black transition-all active:scale-95 text-xs uppercase tracking-widest disabled:opacity-50"
             >
               {isUpdating ? 'Saving...' : 'Save Readings'}
             </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
