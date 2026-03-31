import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { MapPin, Tag, Users, CheckCircle2, ChevronLeft, QrCode, Star, Wifi, Wind, Droplets, Refrigerator, Bed, DollarSign, Hash, Building2 } from 'lucide-react';
import config from '../../../../config/config';

const roomTypeLabels = {
  small: 'Small Room',
  medium: 'Medium Room',
  large: 'Large Room',
};

const roomTypeCapacity = {
  small: 1,
  medium: 2,
  large: 4,
};

const roomTypeSize = {
  small: '18m²',
  medium: '28m²',
  large: '42m²',
};

const roomTypeAmenities = {
  small: [
    { icon: Wifi, label: 'High-speed WiFi', color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-500/10' },
    { icon: Wind, label: 'Air Conditioning', color: 'text-cyan-500', bg: 'bg-cyan-50 dark:bg-cyan-500/10' },
  ],
  medium: [
    { icon: Wifi, label: 'High-speed WiFi', color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-500/10' },
    { icon: Wind, label: 'Air Conditioning', color: 'text-cyan-500', bg: 'bg-cyan-50 dark:bg-cyan-500/10' },
    { icon: Droplets, label: 'Private Bathroom', color: 'text-violet-500', bg: 'bg-violet-50 dark:bg-violet-500/10' },
    { icon: Refrigerator, label: 'Mini Fridge', color: 'text-emerald-500', bg: 'bg-emerald-50 dark:bg-emerald-500/10' },
  ],
  large: [
    { icon: Wifi, label: 'High-speed WiFi', color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-500/10' },
    { icon: Wind, label: 'Air Conditioning', color: 'text-cyan-500', bg: 'bg-cyan-50 dark:bg-cyan-500/10' },
    { icon: Droplets, label: 'Private Bathroom', color: 'text-violet-500', bg: 'bg-violet-50 dark:bg-violet-500/10' },
    { icon: Refrigerator, label: 'Mini Fridge', color: 'text-emerald-500', bg: 'bg-emerald-50 dark:bg-emerald-500/10' },
  ],
};

export default function RoomDetails() {
  const { id } = useParams();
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
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-slate-50 dark:bg-[#020617]">
      <div className="relative">
        <div className="w-12 h-12 border-[3px] border-blue-200 dark:border-blue-800 rounded-full" />
        <div className="absolute inset-0 w-12 h-12 border-[3px] border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
      <p className="text-slate-400 dark:text-slate-500 text-sm font-semibold animate-pulse">Loading room details...</p>
    </div>
  );

  if (!room) return (
    <div className="p-10 text-center dark:bg-[#020617] min-h-screen flex flex-col items-center justify-center gap-6">
      <div className="w-24 h-24 bg-slate-100 dark:bg-slate-800 rounded-2xl flex items-center justify-center text-slate-300 dark:text-slate-600 mx-auto">
        <QrCode size={44} />
      </div>
      <div>
        <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-2">Room Not Found</h2>
        <p className="text-slate-400 dark:text-slate-500 max-w-xs mx-auto text-sm leading-relaxed">We couldn't find the room you're looking for. Try scanning the QR code again.</p>
      </div>
      <Link to="/tenant/scan" className="bg-gradient-to-r from-blue-600 to-blue-500 text-white px-8 py-3 rounded-xl font-bold shadow-lg shadow-blue-500/25 active:scale-95 transition-all text-sm">Back to Scanner</Link>
    </div>
  );

  const isAvailable = room.status?.toLowerCase() === 'available';
  const roomType = room.type?.toLowerCase() || 'medium';
  const amenities = roomTypeAmenities[roomType] || roomTypeAmenities.medium;
  const capacity = roomTypeCapacity[roomType] || 2;
  // const size = roomTypeSize[roomType] || '28m²';
  const typeLabel = roomTypeLabels[roomType] || 'Room';

  return (
    <div className="bg-slate-50 dark:bg-[#020617] min-h-screen pb-24">
      {/* Header Image */}
      <div className="relative h-72 lg:h-80 overflow-hidden">
        <img
          src={room.image ? `${config.IMAGE_BASE_URL}/${room.image}` : `https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&q=80&w=800&h=600`}
          alt="Room interior"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
        <div className="absolute top-0 left-0 w-full p-5 flex justify-between items-start">
          <Link to="/tenant/scan" className="w-11 h-11 bg-white/15 backdrop-blur-xl rounded-xl flex items-center justify-center text-white border border-white/20 hover:bg-white/25 transition-all">
            <ChevronLeft size={22} />
          </Link>
          <div className={`px-3 py-1.5 rounded-xl text-xs font-bold shadow-lg flex items-center gap-1.5 ${
            isAvailable
              ? 'bg-emerald-500/90 backdrop-blur-sm text-white'
              : 'bg-slate-500/90 backdrop-blur-sm text-white'
          }`}>
            <div className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
            {room.status}
          </div>
        </div>
        <div className="absolute bottom-6 left-5 text-white">
          <div className="flex items-center gap-2 mb-1">
            <Star size={14} className="text-amber-400 fill-amber-400" />
            <span className="text-xs font-bold text-white/80">4.8 (24 reviews)</span>
          </div>
          <h1 className="text-3xl font-black uppercase tracking-tight">Room {room.room_number}</h1>
          <p className="flex items-center gap-1.5 text-white/80 mt-1 font-medium text-sm">
            <MapPin size={14} /> {room.building_name || 'Generic Property'}
          </p>
        </div>
      </div>

      <div className="p-6 space-y-6 -mt-6 relative z-10 max-w-5xl mx-auto">
        {/* Price Card */}
        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-premium-xl border border-slate-100 dark:border-slate-700/50 flex justify-between items-center relative overflow-hidden animate-fade-in-up stagger-1">
          <div className="absolute top-0 right-0 w-36 h-36 bg-blue-50 dark:bg-blue-500/5 rounded-bl-full -z-0" />
          <div className="relative z-10">
            <p className="text-slate-400 dark:text-slate-500 text-[10px] font-bold uppercase tracking-widest mb-1">Monthly Rent</p>
            <p className="text-4xl font-black text-blue-600 dark:text-blue-400 tracking-tight">${Number(room.rent_price).toLocaleString()}</p>
            {room.deposit && (
              <p className="text-xs text-slate-400 dark:text-slate-500 font-medium mt-1">
                Deposit: <span className="text-slate-600 dark:text-slate-300 font-bold">${Number(room.deposit).toLocaleString()}</span>
              </p>
            )}
          </div>
          {isAvailable ? (
            <button
              onClick={() => navigate('/tenant/booking', { state: { room: { ...room, price: room.rent_price, deposit: room.deposit } } })}
              className="relative z-10 bg-gradient-to-r from-blue-600 to-blue-500 text-white px-8 py-4 rounded-xl font-bold uppercase tracking-wider text-xs shadow-xl shadow-blue-500/25 active:scale-95 transition-all hover:shadow-2xl hover:shadow-blue-500/30"
            >
              Book Now
            </button>
          ) : (
            <div className="relative z-10 bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400 px-8 py-4 rounded-xl font-bold uppercase tracking-wider text-xs">
              Unavailable
            </div>
          )}
        </div>

        {/* Details Grid */}
        <div className="grid grid-cols-2 gap-3 animate-fade-in-up stagger-2">
          {[
            { icon: Bed, label: 'Type', value: typeLabel, color: 'text-violet-500', bg: 'bg-violet-50 dark:bg-violet-500/10', hoverBorder: 'hover:border-violet-300/60' },
            { icon: Tag, label: 'Floor', value: `Floor ${room.floor || '—'}`, color: 'text-orange-500', bg: 'bg-orange-50 dark:bg-orange-500/10', hoverBorder: 'hover:border-orange-300/60' },
          ].map(({ icon: Icon, label, value, color, bg, hoverBorder }) => (
            <div key={label} className={`bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-100 dark:border-slate-700/50 flex items-center gap-4 transition-all duration-300 ${hoverBorder} dark:hover:border-slate-600 shadow-premium`}>
              <div className={`w-12 h-12 ${bg} rounded-xl flex items-center justify-center ${color}`}>
                <Icon size={20} />
              </div>
              <div>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{label}</p>
                <p className="font-bold text-slate-800 dark:text-slate-200">{value}</p>
              </div>
            </div>
          ))}
          <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-100 dark:border-slate-700/50 flex items-center gap-4 col-span-2 hover:border-blue-300/60 dark:hover:border-slate-600 transition-all duration-300 shadow-premium">
            <div className="w-12 h-12 bg-blue-50 dark:bg-blue-500/10 rounded-xl flex items-center justify-center text-blue-500">
              <Users size={20} />
            </div>
            <div>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Capacity</p>
              <p className="font-bold text-slate-800 dark:text-slate-200">Up to {capacity} {capacity === 1 ? 'guest' : 'guests'}</p>
            </div>
          </div>
        </div>

        {/* Building Info */}
        {room.building_address && (
          <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-100 dark:border-slate-700/50 shadow-premium flex items-center gap-4 animate-fade-in-up stagger-2">
            <div className="w-12 h-12 bg-amber-50 dark:bg-amber-500/10 rounded-xl flex items-center justify-center text-amber-500">
              <Building2 size={20} />
            </div>
            <div>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Building Address</p>
              <p className="font-bold text-slate-800 dark:text-slate-200">{room.building_address}</p>
            </div>
          </div>
        )}

        {/* QR Code */}
        {room.qr_code && (
          <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-100 dark:border-slate-700/50 shadow-premium flex items-center gap-4 animate-fade-in-up stagger-2">
            <div className="w-12 h-12 bg-slate-50 dark:bg-slate-900/50 rounded-xl flex items-center justify-center text-slate-400">
              <Hash size={20} />
            </div>
            <div>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Room QR Code</p>
              <p className="font-mono font-bold text-slate-800 dark:text-slate-200 text-sm">{room.qr_code}</p>
            </div>
          </div>
        )}

        {/* Amenities */}
        <div className="animate-fade-in-up stagger-3">
          <h3 className="text-xs font-bold text-slate-800 dark:text-white uppercase tracking-widest mb-4 flex items-center gap-2">
            <CheckCircle2 size={14} className="text-emerald-500" />
            Amenities Included
          </h3>
          <div className="grid grid-cols-2 gap-3">
            {amenities.map(({ icon: Icon, label, color, bg }) => (
              <div key={label} className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700/50 p-4 rounded-2xl flex items-center gap-3 shadow-premium hover:shadow-premium-lg transition-all duration-300 group">
                <div className={`w-10 h-10 ${bg} rounded-xl flex items-center justify-center ${color} group-hover:scale-110 transition-transform`}>
                  <Icon size={18} />
                </div>
                <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
