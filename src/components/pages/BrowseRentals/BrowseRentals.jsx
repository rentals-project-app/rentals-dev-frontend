import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Search, MapPin, Bed, Eye, Heart, ChevronRight,
  X, Star, Zap, Shield, Home, Clock, Users, Award, Building,
  LayoutGrid, List, SlidersHorizontal, Sparkles
} from 'lucide-react';
import { useLanguage } from '../../../i18n/LanguageContext';
import { useNotification } from '../../../context/NotificationContext';
import { useFavorites } from '../../../context/FavoritesContext';
import { useUser } from '../../../context/UserContext';
import { useTheme } from '../../../context/ThemeContext';
import config from '../../../config/config';
import PublicHeader from '../../ui/Header/PublicHeader';
import ChatBot from '../../ui/ChatBot/ChatBot';
import '../../../App.css';

export default function BrowseRentals() {
  const { t } = useLanguage();
  const { notify } = useNotification();
  const { isFavorite, toggleFavorite } = useFavorites();
  const { currentUser } = useUser();
  const { theme } = useTheme();
  const navigate = useNavigate();
  
  const [listings, setListings] = useState([]);
  const [buildings, setBuildings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('grid');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedLocation, setSelectedLocation] = useState('');
  const [selectedType, setSelectedType] = useState('');
  const [selectedBeds, setSelectedBeds] = useState('');
  const [priceRange, setPriceRange] = useState([0, 10000]);
  const [showFilters, setShowFilters] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState('');
  const [sortBy, setSortBy] = useState('newest');

  const fetchListings = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const headers = token ? { 'Authorization': `Bearer ${token}` } : {};
      const [roomsRes, buildingsRes] = await Promise.all([
        fetch(`${config.API_BASE_URL}/rooms?limit=1000`, { headers }).catch(() => ({ ok: false })),
        fetch(`${config.API_BASE_URL}/buildings`, { headers }).catch(() => ({ ok: false }))
      ]);
      if (roomsRes.ok) {
        const d = await roomsRes.json();
        setListings(d.list || []);
      }
      if (buildingsRes.ok) {
        const d = await buildingsRes.json();
        setBuildings(d.list || []);
      }
    } catch (err) {
      notify(t('ErrorLoadingData') || 'Failed to load rental listings', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchListings(); }, []);

  let filteredListings = listings.filter(room => {
    const matchesSearch = !searchTerm || 
      room.room_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      room.building_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      room.location?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesLocation = !selectedLocation || room.location === selectedLocation;
    const matchesType = !selectedType || room.type === selectedType;
    const matchesPrice = room.rent_price >= priceRange[0] && room.rent_price <= priceRange[1];
    const matchesStatus = !selectedStatus || room.status?.toLowerCase() === selectedStatus.toLowerCase();
    return matchesSearch && matchesLocation && matchesType && matchesPrice && matchesStatus;
  });

  filteredListings = [...filteredListings].sort((a, b) => {
    switch(sortBy) {
      case 'price_low': return (a.rent_price || 0) - (b.rent_price || 0);
      case 'price_high': return (b.rent_price || 0) - (a.rent_price || 0);
      case 'popular': return (b.view_count || 0) - (a.view_count || 0);
      case 'newest': default: return new Date(b.created_at || 0) - new Date(a.created_at || 0);
    }
  });

  const handleToggleFavorite = (roomId) => {
    toggleFavorite(roomId);
    notify('Added to favorites', 'success');
  };

  // Removed handleBookingClick as booking feature is disabled

  const clearFilters = () => {
    setSearchTerm(''); setSelectedLocation(''); setSelectedType('');
    setSelectedBeds(''); setPriceRange([0, 10000]); setSelectedStatus('');
  };

  const uniqueLocations = [...new Set(listings.map(r => r.location))].filter(Boolean);

  // Shared select class — works in both themes
  const selectClass = [
    'w-full px-4 py-2.5 rounded-xl outline-none transition-all font-medium appearance-none',
    'bg-black/5 dark:bg-white/5',
    'border border-black/10 dark:border-white/10',
    'text-slate-800 dark:text-white',
    'focus:ring-2 focus:ring-blue-500/30',
  ].join(' ');

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-blue-50/30 to-slate-100 dark:bg-none dark:!bg-[#060b18] text-slate-800 dark:text-white relative overflow-x-hidden transition-colors duration-300" style={{ fontFamily: "'Inter', sans-serif" }}>

      {/* ── Background Orbs (both modes) ── */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        {/* Light mode orbs — soft pastels */}
        <div className="absolute top-[-10%] left-[10%] w-[600px] h-[600px] rounded-full bg-blue-200/60 dark:bg-blue-600/20 blur-[150px] animate-pulse" style={{ animationDuration: '7s' }} />
        <div className="absolute top-[40%] right-[-5%] w-[450px] h-[450px] rounded-full bg-violet-200/50 dark:bg-violet-600/15 blur-[130px] animate-pulse" style={{ animationDuration: '10s' }} />
        <div className="absolute bottom-[-10%] left-[30%] w-[550px] h-[550px] rounded-full bg-emerald-200/40 dark:bg-emerald-500/10 blur-[140px] animate-pulse" style={{ animationDuration: '8s' }} />
        {/* Subtle grid */}
        <div className="absolute inset-0 opacity-[0.03] dark:opacity-[0.025]"
          style={{ backgroundImage: 'linear-gradient(#64748b 1px, transparent 1px), linear-gradient(90deg, #64748b 1px, transparent 1px)', backgroundSize: '50px 50px' }} />
      </div>

      <div className="relative z-10">
        <PublicHeader showFilterBtn={true} onFilterClick={() => setSidebarOpen(!sidebarOpen)} />

        {/* ── Hero ── */}
        <section className="relative pt-24 pb-36 px-5 text-center">
          <div className="max-w-7xl mx-auto px-6">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-6
              border border-blue-300/60 dark:border-blue-400/30
              bg-blue-100/80 dark:bg-blue-500/10
              text-blue-600 dark:text-blue-300
              text-xs font-bold uppercase tracking-widest backdrop-blur-md">
              <Sparkles size={12} className="animate-pulse" />
              {t('PremiumListings') || 'Premium Rental Listings — Cambodia'}
            </div>
            <h1 className="text-3xl md:text-4xl font-black tracking-tight leading-snug mb-5 bg-clip-text text-transparent"
              style={{
                backgroundImage: theme === 'dark'
                  ? 'linear-gradient(135deg, #ffffff 30%, #60a5fa, #a78bfa, #34d399)'
                  : 'linear-gradient(135deg, #0f172a 20%, #2563eb, #7c3aed, #059669)'
              }}>
              {t('FindPerfectHome') || 'Find Your Perfect Home.'}
            </h1>
            <p className="text-slate-500 dark:text-white/50 text-lg max-w-xl mx-auto mb-8 leading-relaxed">
              {t('DiscoverVetted') || 'Discover vetted rental properties across Cambodia — transparent pricing, flexible leases, and easy online booking.'}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <Link to="/register"
                className="flex items-center gap-2 px-8 py-3.5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-2xl shadow-lg shadow-blue-500/30 hover:shadow-blue-500/50 transition-all active:scale-95">
                {t('ListYourProperty') || 'List Your Property'} <ChevronRight size={16} />
              </Link>
              <button
                onClick={() => document.getElementById('listings')?.scrollIntoView({ behavior: 'smooth' })}
                className="px-8 py-3.5 border border-slate-300 dark:border-white/10 bg-white/60 dark:bg-white/5 hover:bg-white dark:hover:bg-white/10 text-slate-700 dark:text-white font-semibold rounded-2xl backdrop-blur-md transition-all">
                {t('BrowseAllListings') || 'Browse All Listings'}
              </button>
            </div>
          </div>
        </section>

        {/* ── Glass Search Card ── */}
        <section className="relative z-20 mx-4 md:mx-8 -mt-20 mb-10">
          <div className="rounded-3xl p-6 md:p-8
            border border-black/[0.06] dark:border-white/10
            bg-white/70 dark:bg-white/[0.04]
            backdrop-blur-2xl
            shadow-[0_20px_60px_rgba(0,0,0,0.08)] dark:shadow-[0_30px_80px_rgba(0,0,0,0.4)]">

            {/* Main Search Row */}
            <div className="flex flex-col lg:flex-row gap-4 items-end mb-5">
              <div className="flex-1 relative">
                <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-white/40" />
                <input
                  type="text"
                  placeholder={t('SearchRentalsPlaceholder') || "Search building, room number, or location..."}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-11 pr-4 py-3.5 rounded-2xl text-sm outline-none transition
                    bg-black/[0.04] dark:bg-white/5
                    border border-black/[0.08] dark:border-white/10
                    text-slate-800 dark:text-white
                    placeholder-slate-400 dark:placeholder-white/30
                    focus:border-blue-400 dark:focus:border-blue-500/50
                    focus:ring-2 focus:ring-blue-400/20 dark:focus:ring-blue-500/20"
                />
              </div>
              <button className="px-8 py-3.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold text-sm rounded-2xl shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 hover:-translate-y-0.5 transition-all active:scale-95 flex-shrink-0">
                {t('Search') || 'Search'}
              </button>
            </div>

            {/* Quick Price Chips */}
            <div className="flex flex-wrap gap-2 mb-5">
              {[
                { label: 'Under $300', action: () => { setPriceRange([0, 300]); setSortBy('price_low'); } },
                { label: '$300 – $600', action: () => setPriceRange([300, 600]) },
                { label: '$600 – $1000', action: () => setPriceRange([600, 1000]) },
                { label: 'Available Now', action: () => setSelectedStatus('available') },
              ].map(chip => (
                <button key={chip.label} onClick={chip.action}
                  className="px-4 py-1.5 rounded-full text-xs font-medium transition-all
                    bg-slate-100 dark:bg-white/5
                    border border-slate-200 dark:border-white/10
                    text-slate-500 dark:text-white/60
                    hover:bg-white dark:hover:bg-white/10
                    hover:border-slate-300 dark:hover:border-white/25
                    hover:text-slate-800 dark:hover:text-white">
                  {chip.label}
                </button>
              ))}
            </div>

            {/* Advanced toggle */}
            <button onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 text-sm font-medium transition-colors text-slate-400 dark:text-white/50 hover:text-slate-700 dark:hover:text-white">
              <SlidersHorizontal size={14} />
              {showFilters ? t('HideFilters') || 'Hide Filters' : t('AdvancedFilters') || 'Advanced Filters'}
              {showFilters && <X size={12} />}
            </button>

            {/* Advanced Filters */}
            {showFilters && (
              <div className="mt-6 pt-6 border-t border-black/[0.06] dark:border-white/5 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-widest mb-2 text-slate-400 dark:text-white/40">{t('Locations') || 'Location'}</label>
                  <select value={selectedLocation} onChange={(e) => setSelectedLocation(e.target.value)} className={selectClass}>
                    <option value="">{t('AllAreas') || 'All Areas'}</option>
                    {uniqueLocations.map(loc => <option key={loc} value={loc}>{loc}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-widest mb-2 text-slate-400 dark:text-white/40">{t('Type') || 'Type'}</label>
                  <select value={selectedType} onChange={(e) => setSelectedType(e.target.value)} className={selectClass}>
                    <option value="">{t('AllTypes') || 'All Types'}</option>
                    <option value="small">{t('RoomTypeSingle') || 'Single Room'}</option>
                    <option value="medium">{t('RoomTypeMedium') || 'Medium Room'}</option>
                    <option value="large">{t('RoomTypeLarge') || 'Large Room'}</option>
                    <option value="deluxe">{t('RoomTypeDeluxe') || 'Deluxe'}</option>
                    <option value="studio">{t('RoomTypeStudio') || 'Studio'}</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-widest mb-2 text-slate-400 dark:text-white/40">{t('MaxPrice') || 'Max Price'}: ${priceRange[1]}</label>
                  <input type="range" min="0" max="10000" value={priceRange[1]}
                    onChange={(e) => setPriceRange([priceRange[0], parseInt(e.target.value)])}
                    className="w-full accent-blue-500 cursor-pointer mt-3" />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-widest mb-2 text-slate-400 dark:text-white/40">{t('BedroomsCount') || 'Bedrooms'}</label>
                  <select value={selectedBeds} onChange={(e) => setSelectedBeds(e.target.value)} className={selectClass}>
                    <option value="">{t('AnyBedrooms') || 'Any'}</option>
                    <option value="1">1 Bed</option>
                    <option value="2">2 Beds</option>
                    <option value="3">3 Beds</option>
                    <option value="4+">4+ Beds</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-widest mb-2 text-slate-400 dark:text-white/40">{t('Status') || 'Status'}</label>
                  <select value={selectedStatus} onChange={(e) => setSelectedStatus(e.target.value)} className={selectClass}>
                    <option value="">{t('AllStatus') || 'All Status'}</option>
                    <option value="available">{t('StatusAvailable') || 'Available'}</option>
                    <option value="occupied">{t('StatusOccupied') || 'Occupied'}</option>
                    <option value="maintenance">{t('StatusMaintenance') || 'Maintenance'}</option>
                  </select>
                </div>
                <div className="col-span-full">
                  <button onClick={clearFilters} className="text-xs text-slate-400 dark:text-white/30 hover:text-slate-600 dark:hover:text-white/60 transition-colors">
                    {t('ClearAllFilters') || 'Clear all filters'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* ── Listings ── */}
        <section id="listings" className="max-w-full mx-auto px-4 sm:px-8 lg:px-12 py-6">
          {/* Controls */}
          <div className="mb-6 flex items-center justify-between flex-wrap gap-4">
            <div>
              <h2 className="text-xl font-black text-slate-800 dark:text-white mb-0.5">{t('FeaturedListings') || 'Featured Listings'}</h2>
              <p className="text-sm text-slate-400 dark:text-white/40">
                {t('Showing') || 'Showing'} <span className="font-semibold text-slate-700 dark:text-white">{filteredListings.length}</span> {t('Properties') || 'properties'}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex gap-1 p-1 rounded-xl border border-slate-200 dark:border-white/10 bg-white/60 dark:bg-white/5 backdrop-blur">
                <button onClick={() => setViewMode('grid')}
                  className={`p-2 rounded-lg transition-all ${viewMode === 'grid' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-400 dark:text-white/40 hover:text-slate-700 dark:hover:text-white'}`}>
                  <LayoutGrid size={16} />
                </button>
                <button onClick={() => setViewMode('list')}
                  className={`p-2 rounded-lg transition-all ${viewMode === 'list' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-400 dark:text-white/40 hover:text-slate-700 dark:hover:text-white'}`}>
                  <List size={16} />
                </button>
              </div>
              <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}
                className="px-4 py-2 text-sm font-medium outline-none rounded-xl transition appearance-none
                  bg-white/60 dark:bg-white/5
                  border border-slate-200 dark:border-white/10
                  text-slate-700 dark:text-white
                  focus:border-blue-400 dark:focus:border-blue-500/50 backdrop-blur">
                <option value="newest">{t('NewestFirst') || 'Newest First'}</option>
                <option value="price_low">{t('PriceLowHigh') || 'Price: Low → High'}</option>
                <option value="price_high">{t('PriceHighLow') || 'Price: High → Low'}</option>
                <option value="popular">{t('MostPopular') || 'Most Popular'}</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-32 gap-5">
              <div className="w-14 h-14 relative">
                <div className="absolute inset-0 rounded-full border-4 border-blue-200 dark:border-blue-600/30" />
                <div className="absolute inset-0 rounded-full border-4 border-t-blue-500 animate-spin" />
              </div>
              <p className="text-slate-400 dark:text-white/40 text-sm font-medium">{t('LoadingPremium') || 'Loading premium listings...'}</p>
            </div>
          ) : filteredListings.length === 0 ? (
            <div className="text-center py-24 rounded-3xl border
              border-slate-200 dark:border-white/5
              bg-white/60 dark:bg-white/[0.02]
              backdrop-blur-xl shadow-sm">
              <Home size={48} className="text-slate-300 dark:text-white/10 mx-auto mb-5" />
              <p className="text-slate-400 dark:text-white/40 text-lg mb-5 font-medium">{t('NoMatchCriteria') || 'No properties match your criteria'}</p>
              <button onClick={clearFilters}
                className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl transition">
                {t('ResetFilters') || 'Reset Filters'}
              </button>
            </div>
          ) : (
            <>
              {viewMode === 'grid' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 3xl:grid-cols-6 gap-6">
                  {filteredListings.map(room => (
                    <GlassPropertyCard key={room.id} room={room} isFavorite={isFavorite} handleToggleFavorite={handleToggleFavorite} theme={theme} />
                  ))}
                </div>
              )}
              {viewMode === 'list' && (
                <div className="space-y-4">
                  {filteredListings.map(room => (
                    <GlassPropertyListItem key={room.id} room={room} isFavorite={isFavorite} handleToggleFavorite={handleToggleFavorite} />
                  ))}
                </div>
              )}
            </>
          )}
        </section>

        {/* ── Stats Strip ── */}
        {filteredListings.length > 0 && (
          <section className="mt-12 mx-4 md:mx-8 pb-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: t('ActiveListings') || 'Active Listings', value: filteredListings.length, color: 'from-blue-500 to-blue-600' },
                { label: t('AvailableNow') || 'Available Now', value: filteredListings.filter(r => r.status?.toLowerCase() === 'available').length, color: 'from-emerald-500 to-emerald-600' },
                { label: t('AvgPrice') || 'Avg. Price', value: `$${Math.round(filteredListings.reduce((s, r) => s + (r.rent_price || 0), 0) / filteredListings.length)}`, color: 'from-violet-500 to-violet-600' },
                { label: t('Locations') || 'Locations', value: [...new Set(filteredListings.map(r => r.building_name))].length, color: 'from-amber-500 to-orange-500' },
              ].map(stat => (
                <div key={stat.label} className="rounded-2xl p-5 text-center
                  border border-slate-200 dark:border-white/5
                  bg-white/70 dark:bg-white/[0.03]
                  backdrop-blur-xl shadow-sm dark:shadow-none">
                  <p className={`text-3xl font-black bg-gradient-to-r ${stat.color} bg-clip-text text-transparent mb-1`}>{stat.value}</p>
                  <p className="text-slate-400 dark:text-white/40 text-xs font-medium">{stat.label}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ── CTA Banner ── */}
        {filteredListings.length > 0 && (
          <section className="relative overflow-hidden py-20 mt-12 px-5">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-600 via-indigo-700 to-violet-700" />
            <div className="absolute inset-0 pointer-events-none">
              <div className="absolute top-0 right-0 w-60 h-60 bg-white/5 rounded-full translate-x-1/2 -translate-y-1/2" />
              <div className="absolute bottom-0 left-0 w-80 h-80 bg-white/5 rounded-full -translate-x-1/2 translate-y-1/2" />
            </div>
            <div className="relative max-w-4xl mx-auto text-center text-white z-10">
              <Award size={40} className="mx-auto mb-5 text-amber-300" />
              <h2 className="text-3xl md:text-4xl font-black mb-4 tracking-tight">{t('DontSeeLookingFor') || "Don't See What You're Looking For?"}</h2>
              <p className="text-blue-100 text-lg mb-8 max-w-xl mx-auto">
                {t('GetEarlyAccess') || 'Get early access to new listings plus personalized recommendations from our team.'}
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link to="/register"
                  className="px-8 py-3.5 bg-white text-blue-700 font-black rounded-2xl hover:shadow-2xl hover:-translate-y-0.5 transition-all">
                  {t('ListMyProperty') || 'List My Property'}
                </Link>
                <button className="px-8 py-3.5 bg-white/15 backdrop-blur border border-white/30 hover:bg-white/25 font-bold rounded-2xl transition-all">
                  {t('GetAlerts') || 'Get Alerts'}
                </button>
              </div>
            </div>
          </section>
        )}
      </div>
      <ChatBot />
    </div>
  );
}

// ── Glass Property Card ──
function GlassPropertyCard({ room, isFavorite, handleToggleFavorite, theme }) {
  const { t } = useLanguage();
  const isFav = isFavorite(room.id);
  const isAvailable = room.status?.toLowerCase() === 'available';
  const navigate = useNavigate();

  const statusConfig = isAvailable
    ? { cls: 'bg-emerald-100 dark:bg-emerald-500/20 border-emerald-300 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-300', icon: <Zap size={11} />, label: t('StatusAvailable') }
    : room.status?.toLowerCase() === 'occupied'
    ? { cls: 'bg-rose-100 dark:bg-rose-500/20 border-rose-300 dark:border-rose-500/30 text-rose-700 dark:text-rose-300', icon: <Shield size={11} />, label: t('StatusOccupied') }
    : { cls: 'bg-amber-100 dark:bg-amber-500/20 border-amber-300 dark:border-amber-500/30 text-amber-700 dark:text-amber-300', icon: <Clock size={11} />, label: t('StatusMaintenance') };

  return (
    <div
      onClick={() => navigate(`/room/${room.id}`)}
      className="group relative rounded-3xl overflow-hidden cursor-pointer transition-all duration-300 hover:-translate-y-1.5 flex flex-col h-full
        border border-slate-200 dark:border-white/10
        bg-white/80 dark:bg-white/[0.04]
        backdrop-blur-xl
        shadow-[0_4px_20px_rgba(0,0,0,0.06)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.3)]
        hover:shadow-[0_12px_40px_rgba(0,0,0,0.12)] dark:hover:shadow-[0_20px_60px_rgba(0,0,0,0.5)]
        hover:border-slate-300 dark:hover:border-white/20"
    >
      {/* Hover shimmer */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-500/0 to-violet-500/0 group-hover:from-blue-500/[0.03] group-hover:to-violet-500/[0.03] dark:group-hover:from-blue-500/[0.05] dark:group-hover:to-violet-500/[0.05] transition-all duration-500 pointer-events-none z-0" />

      {/* Image */}
      <div className="relative h-56 overflow-hidden flex-shrink-0">
        {room.cover_image ? (
          <img
            src={`${config.IMAGE_BASE_URL}/${room.cover_image}`}
            alt={room.room_number}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-slate-100 to-blue-50 dark:from-slate-800 dark:to-slate-900 flex items-center justify-center">
            <Home size={40} className="text-slate-300 dark:text-white/10" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />

        {/* Status badge */}
        <div className={`absolute top-3 left-3 flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-bold backdrop-blur-md ${statusConfig.cls}`}>
          {statusConfig.icon} {statusConfig.label}
        </div>

        {/* Stats */}
        <div className="absolute top-3 right-3 flex flex-col gap-1.5">
          <div className="flex items-center gap-1.5 bg-black/40 backdrop-blur text-white px-2.5 py-1 rounded-xl text-[10px] font-bold">
            <Eye size={10} /> {room.view_count || 0}
          </div>
          <div className="flex items-center gap-1.5 bg-black/40 backdrop-blur text-amber-300 px-2.5 py-1 rounded-xl text-[10px] font-bold">
            <Star size={10} className="fill-amber-300" /> 4.8
          </div>
        </div>

        {/* Favorite */}
        <button
          onClick={(e) => { e.stopPropagation(); handleToggleFavorite(room.id); }}
          className="absolute bottom-3 right-3 p-2.5 bg-white/80 dark:bg-black/40 hover:bg-white dark:hover:bg-black/60 backdrop-blur rounded-full border border-white/60 dark:border-white/10 transition-all hover:scale-110 shadow-sm">
          <Heart size={16} className={isFav ? 'fill-red-500 text-red-500' : 'text-slate-500 dark:text-white/60'} />
        </button>
      </div>

      {/* Content */}
      <div className="relative z-10 p-5 flex flex-col flex-1">
        <h3 className="font-bold text-base text-slate-800 dark:text-white mb-1 line-clamp-1">
          {room.building_name || 'Premium Room ' + room.room_number}
        </h3>
        <p className="text-slate-400 dark:text-white/40 text-xs flex items-center gap-1 mb-0.5">
          <MapPin size={11} /> {room.location || 'Cambodia'} · Room {room.room_number}
        </p>
        <p className="text-[10px] text-blue-600 dark:text-blue-400/80 font-bold uppercase tracking-wider flex items-center gap-1 mb-4">
          <Building size={9} /> {room.owner_company || room.owner_name || 'Management'}
        </p>

        {/* Price */}
        <div className="mb-4 pb-4 border-b border-slate-100 dark:border-white/5">
          <p className="text-2xl font-black">
            <span className="bg-gradient-to-r from-blue-500 to-emerald-500 dark:from-blue-400 dark:to-emerald-400 bg-clip-text text-transparent">${room.rent_price || 0}</span>
            <span className="text-slate-400 dark:text-white/30 text-sm font-normal">{t('PerMonth') || '/mo'}</span>
          </p>
          <p className="text-slate-400 dark:text-white/25 text-xs mt-0.5">{t('DepositAmount') || 'Deposit'}: ${room.deposit || 0}</p>
        </div>

        {/* Specs */}
        <div className="grid grid-cols-2 gap-2 mb-4">
          <div className="flex items-center gap-2 text-xs px-3 py-2 rounded-xl
            text-slate-600 dark:text-white/50
            bg-slate-50 dark:bg-white/[0.04]
            border border-slate-100 dark:border-white/5">
            <Bed size={12} className="text-blue-500 dark:text-blue-400 flex-shrink-0" />
            Floor {room.floor || 'N/A'}
          </div>
          <div className="flex items-center gap-2 text-xs px-3 py-2 rounded-xl capitalize
            text-slate-600 dark:text-white/50
            bg-slate-50 dark:bg-white/[0.04]
            border border-slate-100 dark:border-white/5">
            <Home size={12} className="text-emerald-500 dark:text-emerald-400 flex-shrink-0" />
            {room.type === 'small' ? t('RoomTypeSingle') :
             room.type === 'medium' ? t('RoomTypeMedium') :
             room.type === 'large' ? t('RoomTypeLarge') :
             room.type === 'deluxe' ? t('RoomTypeDeluxe') :
             room.type === 'studio' ? t('RoomTypeStudio') : room.type || '—'}
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2 mt-auto">
          <div className="flex-1 flex items-center justify-center gap-1.5 py-2.5 text-sm font-bold rounded-2xl transition-all
            bg-blue-600 hover:bg-blue-500 text-white
            shadow-md shadow-blue-500/20 group-hover:shadow-blue-500/30">
            {t('ViewDetails') || 'View Details'} <ChevronRight size={14} />
          </div>
          {room.map_url && (
            <a href={room.map_url} target="_blank" rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="px-3 py-2.5 rounded-2xl transition flex items-center justify-center
                bg-slate-100 dark:bg-white/5
                border border-slate-200 dark:border-white/10
                text-slate-500 dark:text-white/50
                hover:bg-slate-200 dark:hover:bg-white/10
                hover:text-slate-700 dark:hover:text-white">
              <MapPin size={16} />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Glass Property List Item ──
function GlassPropertyListItem({ room, isFavorite, handleToggleFavorite }) {
  const { t } = useLanguage();
  const isFav = isFavorite(room.id);
  const isAvailable = room.status?.toLowerCase() === 'available';
  const navigate = useNavigate();

  return (
    <div
      onClick={() => navigate(`/room/${room.id}`)}
      className="group relative rounded-3xl overflow-hidden cursor-pointer transition-all duration-300 hover:-translate-y-0.5 flex gap-0 sm:gap-4
        border border-slate-200 dark:border-white/10
        bg-white/80 dark:bg-white/[0.04]
        backdrop-blur-xl
        shadow-[0_4px_16px_rgba(0,0,0,0.05)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.25)]
        hover:shadow-[0_8px_30px_rgba(0,0,0,0.1)] dark:hover:shadow-[0_12px_40px_rgba(0,0,0,0.4)]
        hover:border-slate-300 dark:hover:border-white/20"
    >
      {/* Image */}
      <div className="w-44 sm:w-52 flex-shrink-0 relative overflow-hidden rounded-l-3xl">
        {room.cover_image ? (
          <img
            src={`${config.IMAGE_BASE_URL}/${room.cover_image}`}
            alt={room.room_number}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
          />
        ) : (
          <div className="w-full h-full min-h-[150px] bg-gradient-to-br from-slate-100 to-blue-50 dark:from-slate-800 dark:to-slate-900 flex items-center justify-center">
            <Home size={32} className="text-slate-300 dark:text-white/10" />
          </div>
        )}
      </div>

      {/* Info */}
      <div className="flex-1 p-5 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-3 mb-1 flex-wrap">
            <h3 className="font-bold text-slate-800 dark:text-white text-base">
              {room.building_name || 'Room ' + room.room_number}
            </h3>
            <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full border ${
              isAvailable
                ? 'bg-emerald-100 dark:bg-emerald-500/20 border-emerald-200 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                : 'bg-rose-100 dark:bg-rose-500/20 border-rose-200 dark:border-rose-500/30 text-rose-700 dark:text-rose-300'
            }`}>
              {isAvailable ? `✓ ${t('StatusAvailable')}` : `🔒 ${t('StatusOccupied')}`}
            </span>
          </div>
          <p className="text-slate-400 dark:text-white/40 text-xs flex items-center gap-1 mb-0.5">
            <MapPin size={11} /> {room.location || 'Cambodia'} · {room.room_number}
          </p>
          <p className="text-[10px] text-blue-600 dark:text-blue-400/80 font-bold uppercase tracking-wider flex items-center gap-1 mb-3">
            <Building size={9} /> {room.owner_company || room.owner_name || 'Management'}
          </p>
          <div className="flex gap-4 text-xs text-slate-400 dark:text-white/40">
            <span className="flex items-center gap-1"><Bed size={12} className="text-blue-500 dark:text-blue-400" /> Floor {room.floor || 'N/A'}</span>
            <span className="flex items-center gap-1 capitalize">
              <Home size={12} className="text-emerald-500 dark:text-emerald-400" />
              {room.type === 'small' ? t('RoomTypeSingle') :
               room.type === 'medium' ? t('RoomTypeMedium') :
               room.type === 'large' ? t('RoomTypeLarge') :
               room.type === 'deluxe' ? t('RoomTypeDeluxe') :
               room.type === 'studio' ? t('RoomTypeStudio') : room.type || '—'}
            </span>
            <span className="flex items-center gap-1"><Eye size={12} className="text-violet-500 dark:text-violet-400" /> {room.view_count || 0} views</span>
          </div>
        </div>
      </div>

      {/* Price + CTA */}
      <div className="flex flex-col justify-between items-end p-5 flex-shrink-0">
        <button
          onClick={(e) => { e.stopPropagation(); handleToggleFavorite(room.id); }}
          className="p-2 rounded-xl transition hover:bg-slate-100 dark:hover:bg-white/5">
          <Heart size={16} className={isFav ? 'fill-red-500 text-red-500' : 'text-slate-400 dark:text-white/30 hover:text-slate-600 dark:hover:text-white/60'} />
        </button>
        <div className="text-right mb-3">
          <p className="text-2xl font-black">
            <span className="bg-gradient-to-r from-blue-500 to-emerald-500 dark:from-blue-400 dark:to-emerald-400 bg-clip-text text-transparent">${room.rent_price || 0}</span>
          </p>
          <p className="text-slate-400 dark:text-white/25 text-xs">{t('PerMonth') || '/month'}</p>
        </div>
        <div className="flex gap-2">
          <span className="px-6 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl transition shadow-sm shadow-blue-500/20">
            {t('ViewDetails') || 'View Details'}
          </span>
        </div>
      </div>
    </div>
  );
}
