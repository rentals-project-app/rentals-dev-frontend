import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { MapPin, Maximize, Tag, Users, CheckCircle2, ChevronLeft, QrCode } from 'lucide-react';
import config from '../../../../config/config';

export default function RoomDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [room, setRoom] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRoom = async () => {
      try {
        setLoading(true);
        const res = await fetch(`${config.API_BASE_URL}/rooms/${id}`);
        const data = await res.json();
        if (res.ok) {
          setRoom(data.item);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchRoom();
  }, [id]);

  if (loading) return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-slate-50 dark:bg-slate-900">
        <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-slate-500 font-medium animate-pulse">Loading room details...</p>
    </div>
  );

  if (!room) return (
    <div className="p-10 text-center dark:bg-slate-900 min-h-screen flex flex-col items-center justify-center gap-6">
        <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center text-slate-300 mx-auto">
            <QrCode size={40} />
        </div>
        <div>
            <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-2">Room Not Found</h2>
            <p className="text-slate-500 max-w-xs mx-auto text-sm">We couldn't find the room you're looking for. Try scanning the QR code again.</p>
        </div>
        <Link to="/tenant/scan" className="bg-blue-600 text-white px-8 py-3 rounded-2xl font-bold shadow-lg shadow-blue-600/20 active:scale-95 transition-all">Back to Scanner</Link>
    </div>
  );

  return (
    <div className="bg-slate-50 dark:bg-slate-900 min-h-screen transition-colors pb-20">
      {/* Header Image Area */}
      <div className="relative h-64 bg-slate-800">
        <img 
          src={room.image ? `${config.IMAGE_BASE_URL}/${room.image}` : `https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&q=80&w=800&h=600`}
          alt="Room interior"
          className="w-full h-full object-cover opacity-80"
        />
        <div className="absolute top-0 left-0 w-full p-4 flex justify-between items-start bg-gradient-to-b from-black/50 to-transparent">
          <Link to="/tenant/scan" className="w-10 h-10 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center text-white border border-white/30">
            <ChevronLeft size={24} />
          </Link>
          <div className={`px-3 py-1 rounded-full text-sm font-bold shadow-lg uppercase tracking-widest ${room.status === 'Available' ? 'bg-emerald-500 text-white' : 'bg-slate-500 text-white'}`}>
            {room.status}
          </div>
        </div>
        <div className="absolute bottom-4 left-4 text-white drop-shadow-md">
          <h1 className="text-3xl font-black uppercase tracking-tight">Room {room.room_number}</h1>
          <p className="flex items-center gap-1.5 opacity-90 mt-1 font-bold">
            <MapPin size={16} /> {room.building_name || 'Generic Property'}
          </p>
        </div>
      </div>

      <div className="p-5 space-y-6">
        {/* Price & Primary Info Card */}
        <div className="bg-white dark:bg-slate-800 p-6 rounded-[2.5rem] shadow-sm border border-slate-100 dark:border-slate-700 flex justify-between items-center relative -mt-10 overflow-hidden transition-colors">
          <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50 dark:bg-blue-500/10 rounded-bl-full -z-10" />
          <div>
            <p className="text-slate-400 dark:text-slate-500 text-[10px] font-black uppercase tracking-widest mb-1">Monthly Rent</p>
            <p className="text-4xl font-black text-blue-600 dark:text-blue-400 tracking-tighter">${room.price}</p>
          </div>
          <button 
            onClick={() => navigate('/tenant/booking', { state: { room } })}
            className="bg-blue-600 text-white px-8 py-4 rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl shadow-blue-500/20 active:scale-95 transition-all"
          >
            Book Now
          </button>
        </div>

        {/* Details Grid */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white dark:bg-slate-800 p-5 rounded-3xl border border-slate-100 dark:border-slate-700 flex items-center gap-4 transition-colors hover:border-violet-500/30">
            <div className="p-3 bg-violet-50 dark:bg-violet-500/10 text-violet-600 dark:text-violet-400 rounded-2xl">
              <Maximize size={24} />
            </div>
            <div>
              <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Size</p>
              <p className="font-bold text-slate-800 dark:text-slate-200">{room.size || '30m²'}</p>
            </div>
          </div>
          <div className="bg-white dark:bg-slate-800 p-5 rounded-3xl border border-slate-100 dark:border-slate-700 flex items-center gap-4 transition-colors hover:border-orange-500/30">
            <div className="p-3 bg-orange-50 dark:bg-orange-500/10 text-orange-600 dark:text-orange-400 rounded-2xl">
              <Tag size={24} />
            </div>
            <div>
              <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Floor</p>
              <p className="font-bold text-slate-800 dark:text-slate-200">{room.floor || '2nd'}</p>
            </div>
          </div>
          <div className="bg-white dark:bg-slate-800 p-5 rounded-3xl border border-slate-100 dark:border-slate-700 flex items-center gap-4 col-span-2 transition-colors hover:border-blue-500/30">
            <div className="p-3 bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 rounded-2xl">
              <Users size={24} />
            </div>
            <div>
              <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Capacity</p>
              <p className="font-bold text-slate-800 dark:text-slate-200">Up to 2 guests</p>
            </div>
          </div>
        </div>

        {/* Amenities */}
        <div>
          <h3 className="text-lg font-black text-slate-800 dark:text-white mb-4 uppercase tracking-widest text-[10px] text-slate-400">Amenities included</h3>
          <div className="grid grid-cols-2 gap-3">
            {['High-speed WiFi', 'Air Conditioning', 'Private Bathroom', 'Mini Fridge'].map(amenity => (
              <span key={amenity} className="flex items-center gap-3 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 p-4 rounded-2xl text-sm font-bold text-slate-700 dark:text-slate-300 shadow-sm transition-colors">
                <div className="w-6 h-6 bg-emerald-50 dark:bg-emerald-500/10 rounded-lg flex items-center justify-center text-emerald-500">
                    <CheckCircle2 size={16} />
                </div>
                {amenity}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
