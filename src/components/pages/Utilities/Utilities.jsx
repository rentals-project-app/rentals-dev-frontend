import { useState, useEffect } from 'react';
import { 
  Droplets, 
  Zap, 
  Calendar, 
  Search, 
  Save, 
  RefreshCw, 
  Building2, 
  ArrowLeft,
  ChevronRight,
  Activity,
  ShieldAlert,
  ShieldCheck,
  TrendingUp,
  Settings2,
  Filter,
  CheckCircle2,
  Trash2
} from 'lucide-react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import config from '../../../config/config';
import { useLanguage } from '../../../i18n/LanguageContext';
import { useNotification } from '../../../context/NotificationContext';
import { useUser } from '../../../context/UserContext';
import Modal from '../../ui/Modal/Modal';

export default function Utilities() {
  const { t } = useLanguage();
  const { notify } = useNotification();
  const { hasPermission } = useUser();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [rooms, setRooms] = useState([]);
  const [buildings, setBuildings] = useState([]);
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());
  const [rates, setRates] = useState({ water: 0, electricity: 0 });
  const [readings, setReadings] = useState({});
  const [ratesModal, setRatesModal] = useState(false);
  const [filterBuilding, setFilterBuilding] = useState('All');
  const [searchTerm, setSearchTerm] = useState(searchParams.get('room_number') || '');

  const fetchData = async () => {
    try {
      setLoading(true);
      const headers = { 'Authorization': `Bearer ${localStorage.getItem('token')}` };
      
      const [roomsRes, buildingsRes, ratesRes, utilRes] = await Promise.all([
        fetch(`${config.API_BASE_URL}/rooms?limit=1000`, { headers }),
        fetch(`${config.API_BASE_URL}/buildings`, { headers }),
        fetch(`${config.API_BASE_URL}/utilities/rates`, { headers }),
        fetch(`${config.API_BASE_URL}/utilities?month=${month}&year=${year}`, { headers })
      ]);

      if (!roomsRes.ok || !buildingsRes.ok || !ratesRes.ok || !utilRes.ok) 
        throw new Error('Sync failed');

      const roomsData = await roomsRes.json();
      const buildingsData = await buildingsRes.json();
      const ratesData = await ratesRes.json();
      const utilData = await utilRes.json();

      const roomList = roomsData.list || [];
      setRooms(roomList);
      setBuildings(buildingsData.list || []);
      
      const rateMap = {};
      (ratesData.rates || []).forEach(r => { rateMap[r.type] = parseFloat(r.price_per_unit); });
      setRates({ water: rateMap.water || 0.5, electricity: rateMap.electricity || 0.25 });

      // Initialize readings
      const initialReadings = {};
      roomList.forEach(r => {
        initialReadings[r.id] = { 
          water_previous: 0, water_current: 0, 
          electricity_previous: 0, electricity_current: 0 
        };
      });

      (utilData.list || []).forEach(item => {
        initialReadings[item.room_id] = {
          water_previous: parseFloat(item.water_previous) || 0,
          water_current: parseFloat(item.water_current) || 0,
          electricity_previous: parseFloat(item.electricity_previous) || 0,
          electricity_current: parseFloat(item.electricity_current) || 0
        };
      });

      setReadings(initialReadings);
    } catch (err) {
      console.error(err);
      notify(t('RegistrySyncError') || 'Failed to load utility registry', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [month, year]);

  const handleUpdateReading = (roomId, field, val) => {
    setReadings(prev => ({
      ...prev,
      [roomId]: { ...prev[roomId], [field]: val === '' ? '' : parseFloat(val) || 0 }
    }));
  };

  const handleSaveAll = async () => {
    try {
      setSaving(true);
      const items = Object.keys(readings).map(roomId => ({
        room_id: parseInt(roomId),
        month,
        year,
        ...readings[roomId]
      })).filter(item => 
        item.water_current > 0 || item.electricity_current > 0 || 
        item.water_previous > 0 || item.electricity_previous > 0
      );

      if (items.length === 0) {
        notify('No readings to save', 'warning');
        return;
      }

      const res = await fetch(`${config.API_BASE_URL}/utilities/bulk`, {
        method: 'POST',
        headers: { 
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ items })
      });

      if (res.ok) {
        notify(t('RegistrySyncSuccess') || 'Registry successfully synchronized', 'success');
      } else {
        const err = await res.json();
        notify(err.message || 'Save failed', 'error');
      }
    } catch (err) {
      console.error(err);
      notify('Network error', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveSingle = async (roomId) => {
    try {
      setSaving(true);
      const r = readings[roomId];
      const res = await fetch(`${config.API_BASE_URL}/utilities/bulk`, {
        method: 'POST',
        headers: { 
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ 
          items: [{ room_id: parseInt(roomId), month, year, ...r }] 
        })
      });
      if (res.ok) notify(`Unit ${rooms.find(rm => rm.id === parseInt(roomId))?.room_number} synchronized`);
      else notify('Failed to save unit reading', 'error');
    } catch (err) { console.error(err); }
    finally { setSaving(false); }
  };

  const handleDeleteSingle = async (roomId) => {
    if (!window.confirm('Clear all readings for this unit in this month?')) return;
    try {
      setSaving(true);
      const res = await fetch(`${config.API_BASE_URL}/utilities/bulk`, {
        method: 'POST',
        headers: { 
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ 
          items: [{ 
            room_id: parseInt(roomId), month, year, 
            water_previous: 0, water_current: 0, 
            electricity_previous: 0, electricity_current: 0 
          }] 
        })
      });
      if (res.ok) {
        setReadings(prev => ({
          ...prev,
          [roomId]: { water_previous: 0, water_current: 0, electricity_previous: 0, electricity_current: 0 }
        }));
        notify('Unit readings cleared');
      }
    } catch (err) { console.error(err); }
    finally { setSaving(false); }
  };

  const handleSaveRates = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const res = await fetch(`${config.API_BASE_URL}/utilities/rates`, {
        method: 'PUT',
        headers: { 
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ 
          rates: [
            { type: 'water', price_per_unit: rates.water },
            { type: 'electricity', price_per_unit: rates.electricity }
          ]
        })
      });
      if (res.ok) {
        notify('Utility rates updated');
        setRatesModal(false);
      }
    } catch (err) { console.error(err); }
    finally { setSaving(false); }
  };

  const filteredRooms = rooms.filter(room => {
    const matchesSearch = room.room_number?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesBuilding = filterBuilding === 'All' || room.building_name === filterBuilding;
    return matchesSearch && matchesBuilding;
  });

  const totals = filteredRooms.reduce((acc, room) => {
    const r = readings[room.id] || {};
    acc.water += Math.max(0, (r.water_current || 0) - (r.water_previous || 0));
    acc.elec += Math.max(0, (r.electricity_current || 0) - (r.electricity_previous || 0));
    return acc;
  }, { water: 0, elec: 0 });

  return (
    <div className="max-w-[1600px] mx-auto p-4 md:p-8 space-y-8">
      {/* ── Header ── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2.5 bg-blue-600 rounded-2xl shadow-lg shadow-blue-600/20 text-white">
              <Activity size={24} />
            </div>
            <h1 className="text-3xl font-black text-slate-800 dark:text-white tracking-tight">{t('UtilityRegistry')}</h1>
          </div>
          <p className="text-slate-500 dark:text-slate-400 font-medium">{t('UtilityRegistrySubtitle')}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button 
            onClick={() => setRatesModal(true)}
            className="flex items-center gap-2 px-5 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl font-bold text-sm text-slate-600 dark:text-slate-200 hover:border-blue-500 transition-all shadow-sm"
          >
            <Settings2 size={18} /> {t('RatesConfig')}
          </button>
          
          <div className="h-10 w-px bg-slate-200 dark:bg-slate-700 mx-2 hidden md:block" />

          <button 
            onClick={fetchData}
            className="p-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-slate-600 dark:text-slate-200 hover:text-blue-500 transition-all shadow-sm"
          >
            <RefreshCw size={20} className={loading ? 'animate-spin' : ''} />
          </button>

          <button 
            onClick={handleSaveAll}
            disabled={saving || loading}
            className="flex items-center justify-center gap-3 px-10 py-3.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-[1.25rem] font-black text-sm tracking-wide shadow-2xl shadow-blue-500/30 hover:shadow-blue-500/50 hover:-translate-y-0.5 active:translate-y-0 active:scale-95 transition-all disabled:opacity-50 disabled:translate-y-0"
          >
            <Save size={18} className="drop-shadow-sm" /> 
            {saving ? (
              <div className="flex items-center gap-2">
                <RefreshCw size={14} className="animate-spin" />
                <span>{t('Processing')}</span>
              </div>
            ) : t('SaveRegistry')}
          </button>
        </div>
      </div>

      {/* ── Stats & Controls Line ── */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Date Filter */}
        <div className="lg:col-span-1 bg-white dark:bg-slate-800 p-5 rounded-3xl border border-slate-100 dark:border-slate-700 shadow-sm flex flex-col justify-center">
            <div className="flex items-center gap-3 text-blue-500 mb-4">
               <Calendar size={18} />
               <h3 className="text-xs font-black uppercase tracking-widest">{t('ReportingMonth')}</h3>
            </div>
            <div className="grid grid-cols-2 gap-3">
               <select 
                 value={month}
                 onChange={e => setMonth(parseInt(e.target.value))}
                 className="bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-700 p-3 rounded-xl text-sm font-bold outline-none focus:border-blue-500"
               >
                  {Array.from({length:12}, (_,i)=>i+1).map(m => (
                    <option key={m} value={m}>{t(`MonthName${m}`)}</option>
                  ))}
               </select>
               <input 
                 type="number"
                 value={year}
                 onChange={e => setYear(parseInt(e.target.value))}
                 className="bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-700 p-3 rounded-xl text-sm font-bold outline-none focus:border-blue-500"
               />
            </div>
        </div>

        {/* Global Stats */}
        <div className="lg:col-span-3 bg-gradient-to-br from-indigo-600 via-blue-600 to-blue-700 rounded-3xl p-8 shadow-2xl relative overflow-hidden flex items-center border border-white/10 group">
            {/* Animated background highlights */}
            <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full translate-x-24 -translate-y-24 blur-[80px] pointer-events-none transition-transform duration-1000 group-hover:scale-110" />
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-indigo-400/10 rounded-full -translate-x-10 translate-y-10 blur-[60px] pointer-events-none" />
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-10 w-full relative z-10">
               <div className="flex items-center gap-5 border-r border-white/10 last:border-0 pr-6">
                  <div className="w-14 h-14 bg-white/10 backdrop-blur-md text-white rounded-2xl flex items-center justify-center shadow-inner animate-[bounce_3s_infinite]">
                     <TrendingUp size={28} />
                  </div>
                  <div>
                     <p className="text-[10px] font-black text-white/60 uppercase tracking-[0.2em] mb-1">{t('TotalConsumption')}</p>
                     <p className="text-2xl font-black text-white tracking-tight">{(totals.water + totals.elec).toFixed(2)} <span className="text-xs text-white/50 font-bold ml-1">units</span></p>
                  </div>
               </div>
               
               <div className="flex items-center gap-5 border-r border-white/10 last:border-0 pr-6">
                  <div className="w-14 h-14 bg-amber-400/20 backdrop-blur-md text-amber-300 rounded-2xl flex items-center justify-center shadow-inner animate-[bounce_3s_infinite]">
                     <Zap size={28} />
                  </div>
                  <div>
                     <p className="text-[10px] font-black text-white/60 uppercase tracking-[0.2em] mb-1">{t('ElectricPower')}</p>
                     <p className="text-2xl font-black text-white tracking-tight">{totals.elec.toFixed(2)} <span className="text-xs text-white/50 font-bold ml-1">kWh</span></p>
                  </div>
               </div>

               <div className="flex items-center gap-5 last:border-0">
                  <div className="w-14 h-14 bg-cyan-400/20 backdrop-blur-md text-cyan-300 rounded-2xl flex items-center justify-center shadow-inner animate-[bounce_3s_infinite]">
                     <Droplets size={28} />
                  </div>
                  <div>
                     <p className="text-[10px] font-black text-white/60 uppercase tracking-[0.2em] mb-1">{t('WaterSupply')}</p>
                     <p className="text-2xl font-black text-white tracking-tight">{totals.water.toFixed(2)} <span className="text-xs text-white/50 font-bold ml-1">m³</span></p>
                  </div>
               </div>
            </div>
        </div>
      </div>

      {/* ── Registry Table ── */}
      <div className="bg-white dark:bg-slate-800 rounded-[2.5rem] shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
        {/* Table Header/Filter */}
        <div className="p-6 border-b border-slate-100 dark:border-slate-700 flex flex-col sm:flex-row gap-4 items-center justify-between">
          <div className="flex items-center gap-4 w-full sm:w-auto">
             <div className="relative w-full sm:w-72 group">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" size={18} />
                <input 
                  type="text"
                  placeholder={t('Search') || "Search Rooms Name..."}
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-700 rounded-2xl text-sm font-bold focus:ring-4 focus:ring-blue-500/5 outline-none transition-all"
                />
             </div>
             <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-700 p-1.5 rounded-2xl">
                {['All'].map(b => (
                   <button
                     key={b}
                     onClick={() => setFilterBuilding(b)}
                     className={`px-4 py-1.5 rounded-xl text-xs font-black transition-all ${
                       filterBuilding === b 
                       ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' 
                       : 'text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-800'
                     }`}
                   >
                     {t(b)}
                   </button>
                ))}
                {buildings.map(b => (
                   <button
                     key={b.name}
                     onClick={() => setFilterBuilding(b.name)}
                     className={`px-4 py-1.5 rounded-xl text-xs font-black transition-all ${
                       filterBuilding === b.name 
                       ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' 
                       : 'text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-800'
                     }`}
                   >
                     {b.name}
                   </button>
                ))}
             </div>
          </div>
          
          <div className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest">
             <div className="w-2 h-2 rounded-full bg-emerald-500" /> {t('AutoSyncEnabled')}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 dark:bg-slate-900/30">
                <th className="p-6 text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100 dark:border-slate-700">{t('RoomsName') || 'Rooms Name'}</th>
                <th className="p-6 text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100 dark:border-slate-700">{t('ElectricityReading')}</th>
                <th className="p-6 text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100 dark:border-slate-700">{t('WaterReading')}</th>
                <th className="p-6 text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100 dark:border-slate-700 text-right">{t('ComputedUsage')}</th>
                <th className="p-6 text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100 dark:border-slate-700 text-right">{t('ActionsCol') || 'Actions'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 dark:divide-slate-700/50">
              {filteredRooms.map(room => {
                const r = readings[room.id] || {};
                const elecUsage = Math.max(0, (r.electricity_current || 0) - (r.electricity_previous || 0));
                const waterUsage = Math.max(0, (r.water_current || 0) - (r.water_previous || 0));
                
                return (
                  <tr key={room.id} className="group hover:bg-slate-50/50 dark:hover:bg-white/[0.01] transition-all">
                    <td className="p-6">
                      <div className="flex items-center gap-3">
                        <div>
                          <p className="text-sm font-black text-slate-800 dark:text-white leading-tight">{room.room_custom_name || room.name || `Room ${room.room_number}`}</p>
                          <p className="text-[10px] text-slate-400 font-bold uppercase">{room.building_name} • {room.type}</p>
                        </div>
                      </div>
                    </td>
                    
                    <td className="p-6">
                       <div className="flex items-center gap-3">
                          <div className="space-y-1">
                             <p className="text-[9px] text-slate-400 font-bold ml-1 uppercase">{t('PreviousReadingShort')}</p>
                             <input 
                               type="number" step="0.01"
                               value={r.electricity_previous}
                               onChange={e => handleUpdateReading(room.id, 'electricity_previous', e.target.value)}
                               className="w-24 bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-700 px-3 py-2 rounded-xl text-xs font-bold outline-none"
                             />
                          </div>
                          <div className="space-y-1">
                             <p className="text-[9px] text-blue-500 font-black ml-1 uppercase">{t('CurrentReadingShort')}</p>
                             <input 
                               type="number" step="0.01"
                               value={r.electricity_current}
                               onChange={e => handleUpdateReading(room.id, 'electricity_current', e.target.value)}
                               className="w-24 bg-blue-50 dark:bg-blue-900/10 border border-blue-200 dark:border-blue-700 px-3 py-2 rounded-xl text-xs font-black outline-none focus:ring-4 focus:ring-blue-500/5"
                             />
                          </div>
                          <div className={`px-2 py-1 rounded-lg text-[10px] font-black ${elecUsage > 100 ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-500'}`}>
                             {elecUsage.toFixed(1)}
                          </div>
                       </div>
                    </td>

                    <td className="p-6">
                       <div className="flex items-center gap-3">
                          <div className="space-y-1">
                             <p className="text-[9px] text-slate-400 font-bold ml-1 uppercase">{t('PreviousReadingShort')}</p>
                             <input 
                               type="number" step="0.01"
                               value={r.water_previous}
                               onChange={e => handleUpdateReading(room.id, 'water_previous', e.target.value)}
                               className="w-24 bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-700 px-3 py-2 rounded-xl text-xs font-bold outline-none"
                             />
                          </div>
                          <div className="space-y-1">
                             <p className="text-[9px] text-emerald-500 font-black ml-1 uppercase">{t('CurrentReadingShort')}</p>
                             <input 
                               type="number" step="0.01"
                               value={r.water_current}
                               onChange={e => handleUpdateReading(room.id, 'water_current', e.target.value)}
                               className="w-24 bg-emerald-50 dark:bg-emerald-900/10 border border-emerald-200 dark:border-emerald-700 px-3 py-2 rounded-xl text-xs font-black outline-none focus:ring-4 focus:ring-emerald-500/5"
                             />
                          </div>
                          <div className="px-2 py-1 bg-slate-100 text-slate-500 rounded-lg text-[10px] font-black">
                             {waterUsage.toFixed(1)}
                          </div>
                       </div>
                    </td>

                    <td className="p-6 text-right">
                       <div className="flex flex-col items-end">
                          <p className="text-sm font-black text-slate-800 dark:text-white">${((elecUsage * rates.electricity) + (waterUsage * rates.water)).toFixed(2)}</p>
                          <p className="text-[9px] text-slate-400 font-bold uppercase tracking-tighter">{t('EstimatedCharges')}</p>
                       </div>
                    </td>

                    <td className="p-6 text-right">
                       <div className="flex justify-end gap-2">
                          <button 
                            onClick={() => handleSaveSingle(room.id)}
                            disabled={saving}
                            className="p-2 bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white rounded-lg transition-all shadow-sm"
                            title={t('Save')}
                          >
                             <Save size={14} />
                          </button>
                          <button 
                            onClick={() => handleDeleteSingle(room.id)}
                            disabled={saving}
                            className="p-2 bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white rounded-lg transition-all shadow-sm"
                            title={t('Delete')}
                          >
                             <Trash2 size={14} />
                          </button>
                       </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        
        {filteredRooms.length === 0 && (
          <div className="p-20 text-center">
            <div className="w-16 h-16 bg-slate-100 dark:bg-slate-900 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-400">
               <ShieldAlert size={32} />
            </div>
            <h3 className="text-lg font-black text-slate-800 dark:text-white mb-1">No matches found</h3>
            <p className="text-sm text-slate-500">Try adjusting your filters or search term</p>
          </div>
        )}
      </div>

      {/* ── Rates Modal ── */}
      <Modal
        isOpen={ratesModal}
        onClose={() => setRatesModal(false)}
        title={t('UnitPriceConfig')}
      >
        <form onSubmit={handleSaveRates} className="p-2 space-y-6">
           <p className="text-xs text-slate-500 mb-6">{t('RatesConfigSubtitle')}</p>
           
           <div className="space-y-4">
              <div className="p-5 bg-blue-50/50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-800/30 rounded-2xl">
                 <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                       <Zap size={18} className="text-blue-500" />
                       <span className="text-sm font-black text-slate-800 dark:text-white uppercase tracking-widest">{t('ElectricPower')}</span>
                    </div>
                    <span className="text-xs text-slate-400 font-bold">USD / kWh</span>
                 </div>
                 <input 
                   type="number" step="0.001"
                   value={rates.electricity}
                   onChange={e => setRates({ ...rates, electricity: parseFloat(e.target.value) || 0 })}
                   className="w-full bg-white dark:bg-slate-800 border border-blue-200 dark:border-blue-700 p-3.5 rounded-2xl text-lg font-black outline-none focus:ring-4 focus:ring-blue-500/10"
                 />
              </div>

              <div className="p-5 bg-emerald-50/50 dark:bg-emerald-900/10 border border-emerald-100 dark:border-emerald-800/30 rounded-2xl">
                 <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                       <Droplets size={18} className="text-emerald-500" />
                       <span className="text-sm font-black text-slate-800 dark:text-white uppercase tracking-widest">{t('WaterSupply')}</span>
                    </div>
                    <span className="text-xs text-slate-400 font-bold">USD / m³</span>
                 </div>
                 <input 
                   type="number" step="0.001"
                   value={rates.water}
                   onChange={e => setRates({ ...rates, water: parseFloat(e.target.value) || 0 })}
                   className="w-full bg-white dark:bg-slate-800 border border-emerald-200 dark:border-emerald-700 p-3.5 rounded-2xl text-lg font-black outline-none focus:ring-4 focus:ring-emerald-500/10"
                 />
              </div>
           </div>

           <div className="flex gap-3 pt-4">
              <button 
                type="button" 
                onClick={() => setRatesModal(false)}
                className="flex-1 py-4 bg-slate-100 dark:bg-slate-800 text-slate-500 font-black rounded-2xl text-xs uppercase tracking-widest hover:bg-slate-200 transition-all"
              >
                {t('Cancel')}
              </button>
              <button 
                type="submit"
                disabled={saving}
                className="flex-2 py-4 bg-slate-900 text-white font-black rounded-2xl shadow-xl hover:bg-black transition-all active:scale-95 text-xs uppercase tracking-widest disabled:opacity-50"
              >
                {saving ? t('Saving') : t('Update')}
              </button>
           </div>
        </form>
      </Modal>

      {/* ── Footer ── */}
      <div className="flex items-center justify-center gap-6 py-10 opacity-30">
          <div className="flex items-center gap-2">
             <ShieldCheck size={14} />
             <span className="text-[10px] font-black uppercase tracking-[0.2em]">Validated System</span>
          </div>
          <div className="w-1 h-1 bg-slate-400 rounded-full" />
          <div className="flex items-center gap-2">
             <CheckCircle2 size={14} />
             <span className="text-[10px] font-black uppercase tracking-[0.2em]">Auto-Sync Status</span>
          </div>
      </div>
    </div>
  );
}
