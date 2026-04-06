import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { QrCode, ScanLine, Search, MapPin, DollarSign, DoorOpen, Sparkles } from 'lucide-react';
import { useLanguage } from '../../../../i18n/LanguageContext';
import config from '../../../../config/config';

export default function QRScan() {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [showScanner, setShowScanner] = useState(false);
  const [buildingFilter, setBuildingFilter] = useState(null);

  const fetchRooms = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${config.API_BASE_URL}/rooms`, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) {
        const data = await res.json();
        setRooms(data.list || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchRooms(); }, []);

  const simulateScan = async () => {
    setIsScanning(true);
    try {
      // Logic for simulation: 70% chance room, 30% chance building
      const isBuilding = Math.random() > 0.7;
      
      setTimeout(() => {
        setIsScanning(false);
        setShowScanner(false);
        
        if (isBuilding) {
          // Find a building with a QR code in the rooms list
          const buildingWithQR = rooms.find(r => r.building_qr_code)?.building_qr_code;
          if (buildingWithQR) {
            setBuildingFilter(buildingWithQR);
            setSearch(''); // Clear search when scan building
          }
        } else {
          const available = rooms.filter(r => r.status?.toLowerCase() === 'available');
          const roomId = available.length > 0 ? available[0].id : (rooms[0]?.id || 1);
          navigate(`/tenant/room/${roomId}`);
        }
      }, 1500);
    } catch (err) {
      setIsScanning(false);
      setShowScanner(false);
    }
  };

  const getStatusConfig = (status) => {
    switch (status?.toLowerCase()) {
      case 'available': return {
        bg: 'bg-emerald-50 dark:bg-emerald-500/10',
        text: 'text-emerald-600 dark:text-emerald-400',
        border: 'border-emerald-200/60 dark:border-emerald-500/20',
        dot: 'bg-emerald-500'
      };
      case 'booked': return {
        bg: 'bg-slate-50 dark:bg-slate-500/10',
        text: 'text-slate-600 dark:text-slate-400',
        border: 'border-slate-200/60 dark:border-slate-500/20',
        dot: 'bg-slate-400',
        label: 'Unavailable'
      };
      case 'occupied': return {
        bg: 'bg-rose-50 dark:bg-rose-500/10',
        text: 'text-rose-600 dark:text-rose-400',
        border: 'border-rose-200/60 dark:border-rose-500/20',
        dot: 'bg-rose-500'
      };
      case 'maintenance': return {
        bg: 'bg-amber-50 dark:bg-amber-500/10',
        text: 'text-amber-600 dark:text-amber-400',
        border: 'border-amber-200/60 dark:border-amber-500/20',
        dot: 'bg-amber-500'
      };
      default: return {
        bg: 'bg-slate-50 dark:bg-slate-500/10',
        text: 'text-slate-600 dark:text-slate-400',
        border: 'border-slate-200/60 dark:border-slate-500/20',
        dot: 'bg-slate-400'
      };
    }
  };

  const filtered = rooms.filter(r => {
    const matchesSearch = !search ||
      r.room_number?.toLowerCase().includes(search.toLowerCase()) ||
      r.building_name?.toLowerCase().includes(search.toLowerCase());
    
    const matchesBuilding = !buildingFilter || r.building_qr_code === buildingFilter;
    
    return matchesSearch && matchesBuilding;
  });

  return (
    <div className="max-w-5xl mx-auto min-h-screen pb-10">
      {/* Hero Header */}
      <div className="relative bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 pt-10 pb-18 px-6 overflow-hidden">
        <div className="absolute top-0 right-0 w-40 h-40 bg-white/5 rounded-full -translate-y-1/3 translate-x-1/4 blur-2xl" />
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-indigo-400/10 rounded-full translate-y-1/3 -translate-x-1/4 blur-2xl" />
        <div className="relative z-10 animate-fade-in-down">
          <h1 className="text-2xl font-black text-white tracking-tight mb-1">{t('BrowseRooms')}</h1>
          <p className="text-blue-200/80 text-sm">{t('FindAndBook')}</p>
        </div>
      </div>

      {/* Scan Button Card */}
      <div className="relative -mt-10 px-5 animate-fade-in-up stagger-1">
        <button
          onClick={() => setShowScanner(true)}
          className="w-full bg-white dark:bg-slate-800 rounded-2xl shadow-premium-xl border border-slate-100 dark:border-slate-700/50 p-4 flex items-center gap-4 active:scale-[0.98] hover:shadow-premium-xl transition-all group"
        >
          <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white flex-shrink-0 shadow-lg shadow-blue-500/20 group-hover:scale-110 transition-transform duration-300">
            <QrCode size={24} />
          </div>
          <div className="text-left flex-1">
            <p className="text-sm font-bold text-slate-800 dark:text-white mb-0.5">{t('ScanQRCode')}</p>
            <p className="text-xs text-slate-400 dark:text-slate-500 font-medium">{t('ScanQRDesc')}</p>
          </div>
          <ScanLine size={20} className="text-blue-500 group-hover:translate-x-1 transition-transform" />
        </button>
      </div>

      {/* Scanner Modal */}
      {showScanner && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-6 animate-fade-in">
          <div className="bg-white dark:bg-slate-800 rounded-3xl p-7 max-w-sm w-full text-center shadow-2xl animate-scale-in">
            <div className="relative mb-5 mx-auto w-48 h-48">
              <div className="w-full h-full border-[3px] border-slate-200 dark:border-slate-700 rounded-2xl flex items-center justify-center relative overflow-hidden bg-white dark:bg-slate-900">
                {isScanning ? (
                  <>
                    <div className="absolute top-0 w-full h-1 bg-gradient-to-r from-blue-400 via-blue-500 to-blue-400 shadow-[0_0_20px_4px_rgba(59,130,246,0.5)] animate-[scan_2s_ease-in-out_infinite]" />
                    <div className="absolute inset-0 bg-blue-50/30 dark:bg-blue-500/5" />
                  </>
                ) : (
                  <div className="absolute inset-4 border-2 border-dashed border-blue-200 dark:border-slate-600 rounded-xl" />
                )}
                <QrCode size={48} className={`transition-all duration-500 ${isScanning ? 'text-blue-500 scale-110' : 'text-slate-300 dark:text-slate-600'}`} />
              </div>
              {/* Corner Markers */}
              <div className="absolute -top-1.5 -left-1.5 w-6 h-6 border-t-[3px] border-l-[3px] border-blue-500 rounded-tl-lg" />
              <div className="absolute -top-1.5 -right-1.5 w-6 h-6 border-t-[3px] border-r-[3px] border-blue-500 rounded-tr-lg" />
              <div className="absolute -bottom-1.5 -left-1.5 w-6 h-6 border-b-[3px] border-l-[3px] border-blue-500 rounded-bl-lg" />
              <div className="absolute -bottom-1.5 -right-1.5 w-6 h-6 border-b-[3px] border-r-[3px] border-blue-500 rounded-br-lg" />
            </div>

            <h3 className="text-base font-bold text-slate-800 dark:text-white mb-1">{t('ScanQRCode')}</h3>
            <p className="text-xs text-slate-400 dark:text-slate-500 mb-5">{t('PointCamera')}</p>

            <div className="space-y-2.5">
              <button
                onClick={simulateScan}
                disabled={isScanning}
                className="w-full bg-gradient-to-r from-blue-600 to-blue-500 text-white font-bold py-3 rounded-xl shadow-lg shadow-blue-500/25 active:scale-95 flex items-center justify-center gap-2 disabled:opacity-70 text-sm transition-all"
              >
                <ScanLine size={16} />
                {isScanning ? t('Scanning') : t('SimulateScan')}
              </button>
              <button
                onClick={() => { setShowScanner(false); setIsScanning(false); }}
                className="w-full bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 font-semibold py-3 rounded-xl text-sm hover:bg-slate-200 dark:hover:bg-slate-600 transition-all"
              >
                {t('Cancel')}
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Search */}
      <div className="px-5 mt-5 animate-fade-in-up stagger-2">
        <div className="relative">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder={t('SearchRooms')}
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-11 pr-4 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/50 rounded-xl text-sm text-slate-800 dark:text-slate-200 outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 shadow-premium transition-all placeholder:text-slate-300 dark:placeholder:text-slate-600"
          />
        </div>
      </div>

      {/* Active Filter */}
      {buildingFilter && (
        <div className="px-5 mt-4 animate-fade-in">
          <div className="bg-blue-50 dark:bg-blue-500/10 border border-blue-100 dark:border-blue-500/20 rounded-xl p-3 flex items-center justify-between">
            <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400">
              <Sparkles size={16} />
              <span className="text-xs font-bold uppercase tracking-wider">
                Showing rooms for building: {rooms.find(r => r.building_qr_code === buildingFilter)?.building_name || buildingFilter}
              </span>
            </div>
            <button 
              onClick={() => setBuildingFilter(null)}
              className="text-[10px] font-black text-blue-600 dark:text-blue-400 hover:underline uppercase tracking-widest"
            >
              Clear Filter
            </button>
          </div>
        </div>
      )}

      {/* Rooms Grid */}
      <div className="px-5 mt-5 animate-fade-in-up stagger-3">
        {loading ? (
          <div className="py-20 text-center">
            <div className="relative w-10 h-10 mx-auto mb-3">
              <div className="absolute inset-0 border-[3px] border-blue-200 dark:border-blue-800 rounded-full" />
              <div className="absolute inset-0 border-[3px] border-blue-600 border-t-transparent rounded-full animate-spin" />
            </div>
            <p className="text-xs text-slate-400 font-semibold">{t('LoadingRooms')}</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-20 text-center">
            <div className="w-16 h-16 bg-slate-50 dark:bg-slate-800 rounded-2xl flex items-center justify-center text-slate-300 dark:text-slate-600 mx-auto mb-3">
              <DoorOpen size={28} />
            </div>
            <p className="text-sm text-slate-400 font-semibold">{t('NoRoomsFound')}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((room, index) => {
              const statusConfig = getStatusConfig(room.status);
              return (
                <button
                  key={room.id}
                  onClick={() => navigate(`/tenant/room/${room.id}`)}
                  className={`group text-left bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700/50 overflow-hidden active:scale-[0.98] hover:border-blue-200/60 dark:hover:border-blue-800/60 shadow-premium hover:shadow-premium-lg transition-all duration-300 animate-fade-in-up stagger-${Math.min(index + 3, 6)}`}
                >
                  {/* Image */}
                  <div className="relative h-32 overflow-hidden">
                    {room.image ? (
                      <img src={`${config.IMAGE_BASE_URL}/${room.image}`} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-500/10 dark:to-blue-500/5 flex items-center justify-center text-blue-300 dark:text-blue-600">
                        <DoorOpen size={28} />
                      </div>
                    )}
                    <div className="absolute top-2.5 left-2.5">
                      <div className={`flex items-center gap-1 px-2 py-1 rounded-lg border backdrop-blur-sm ${statusConfig.bg} ${statusConfig.border}`}>
                        <div className={`w-1.5 h-1.5 rounded-full ${statusConfig.dot}`} />
                        <span className={`text-[10px] font-bold capitalize ${statusConfig.text}`}>{statusConfig.label || room.status}</span>
                      </div>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-4">
                    <h3 className="font-bold text-slate-800 dark:text-white text-sm mb-1">Room {room.room_number}</h3>
                    <div className="flex items-center gap-1 text-[11px] text-slate-400 dark:text-slate-500 font-medium mb-3">
                      <MapPin size={11} /> {room.building_name || 'N/A'}
                    </div>
                    <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-700/50">
                      <span className="text-base font-black text-blue-600 dark:text-blue-400">${Number(room.rent_price || 0).toLocaleString()}<span className="text-[10px] font-medium text-slate-400">/mo</span></span>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Floor {room.floor || '—'}</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
