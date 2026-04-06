import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Search, MapPin, DollarSign, Bed, Eye, Heart, ChevronRight, Filter, 
  X, Star, Zap, Shield, Home, TrendingUp, Clock, Users, Award, Moon, Sun, Building
} from 'lucide-react';
import { useLanguage } from '../../../i18n/LanguageContext';
import { useNotification } from '../../../context/NotificationContext';
import { useFavorites } from '../../../context/FavoritesContext';
import { useUser } from '../../../context/UserContext';
import { useTheme } from '../../../context/ThemeContext';
import config from '../../../config/config';
import PublicHeader from '../../ui/Header/PublicHeader';
import '../../../App.css';

export default function BrowseRentals() {
  const { t } = useLanguage();
  const { notify } = useNotification();
  const { isFavorite, toggleFavorite } = useFavorites();
  const { currentUser } = useUser();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  
  const [listings, setListings] = useState([]);
  const [buildings, setBuildings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('grid'); // grid or list
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState(null);
  
  // Filter states
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedLocation, setSelectedLocation] = useState('');
  const [selectedType, setSelectedType] = useState('');
  const [selectedBeds, setSelectedBeds] = useState('');
  const [priceRange, setPriceRange] = useState([0, 10000]);
  const [showFilters, setShowFilters] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState('');
  const [sortBy, setSortBy] = useState('newest');

  const statusOptions = [
    { value: 'available', label: '✅ Available' },
    { value: 'occupied', label: '🔒 Occupied' },
    { value: 'maintenance', label: '🔧 Maintenance' },
  ];

  const roomTypes = [
    { value: 'small', label: '🏠 Single Room' },
    { value: 'medium', label: '🏘️ Medium Room' },
    { value: 'large', label: '🏢 Large Room' },
    { value: 'deluxe', label: '✨ Deluxe' },
    { value: 'studio', label: '📍 Studio' },
  ];

  const bedOptions = [
    { value: '1', label: '1 Bedroom' },
    { value: '2', label: '2 Bedrooms' },
    { value: '3', label: '3 Bedrooms' },
    { value: '4+', label: '4+ Bedrooms' },
  ];

  // Fetch data
  const fetchListings = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const headers = token ? { 'Authorization': `Bearer ${token}` } : {};
      
      const [roomsRes, buildingsRes] = await Promise.all([
        fetch(`${config.API_BASE_URL}/rooms`, { headers }).catch(() => ({ ok: false })),
        fetch(`${config.API_BASE_URL}/buildings`, { headers }).catch(() => ({ ok: false }))
      ]);
      
      if (roomsRes.ok) {
        const roomsData = await roomsRes.json();
        setListings(roomsData.list || []);
      }
      
      if (buildingsRes.ok) {
        const buildingsData = await buildingsRes.json();
        setBuildings(buildingsData.list || []);
      }
    } catch (err) {
      console.error('Error fetching listings:', err);
      notify(t('ErrorLoadingData') || 'Failed to load rental listings', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchListings();
  }, []);

  // Filter listings
  let filteredListings = listings.filter(room => {
    // Search by name, room number, or location
    const matchesSearch = !searchTerm || 
      room.room_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      room.building_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      room.location?.toLowerCase().includes(searchTerm.toLowerCase());
    
    // Filter by location (area)
    const matchesLocation = !selectedLocation || room.location === selectedLocation;
    
    // Filter by type
    const matchesType = !selectedType || room.type === selectedType;
    
    // Filter by price range
    const matchesPrice = room.rent_price >= priceRange[0] && room.rent_price <= priceRange[1];
    
    // Filter by status
    const matchesStatus = !selectedStatus || room.status?.toLowerCase() === selectedStatus.toLowerCase();
    
    return matchesSearch && matchesLocation && matchesType && matchesPrice && matchesStatus;
  });

  // Sort listings
  filteredListings = [...filteredListings].sort((a, b) => {
    switch(sortBy) {
      case 'price_low':
        return (a.rent_price || 0) - (b.rent_price || 0);
      case 'price_high':
        return (b.rent_price || 0) - (a.rent_price || 0);
      case 'popular':
        return (b.views || 0) - (a.views || 0);
      case 'newest':
      default:
        return new Date(b.created_at || 0) - new Date(a.created_at || 0);
    }
  });

  const handleToggleFavorite = (roomId) => {
    toggleFavorite(roomId);
    notify('Added to favorites', 'success');
  };

  const handleBookingClick = (roomId) => {
    if (!currentUser) {
      setSelectedRoom(roomId);
      setShowAuthModal(true);
      return;
    }
    navigate(`/room/${roomId}`);
  };

  const uniqueLocations = [...new Set(listings.map(r => r.location))].filter(Boolean);

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 dark:from-slate-950 dark:to-slate-900 transition-colors duration-300">
      <PublicHeader 
        showFilterBtn={true} 
        onFilterClick={() => setSidebarOpen(!sidebarOpen)} 
      />

      {/* Premium Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-600 via-emerald-600 to-blue-700 text-white">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-10 left-10 w-40 h-40 bg-white/20 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 right-10 w-60 h-60 bg-white/10 rounded-full blur-3xl"></div>
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
          <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur px-4 py-2 rounded-full mb-6">
            <Zap className="w-4 h-4" />
            <span className="text-sm font-semibold">Premium Property Listings</span>
          </div>
          <h1 className="text-5xl md:text-6xl font-bold mb-6 leading-tight">
            Find Your Perfect Home
          </h1>
          <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
            Discover premium rental properties in Cambodia. Vetted listings, transparent pricing, and easy booking.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link to="/register" className="px-8 py-3 bg-white text-blue-600 font-semibold rounded-lg hover:shadow-lg hover:-translate-y-0.5 transition">
              List Property Free
            </Link>
            <Link to="/guide" className="px-8 py-3 bg-white/20 backdrop-blur text-white font-semibold rounded-lg border border-white/30 hover:bg-white/30 transition text-center">
              Explore Guide
            </Link>
          </div>
        </div>
      </section>

      {/* Advanced Search Bar */}
      <section className="bg-white dark:bg-slate-800 shadow-xl -mt-8 relative z-10 rounded-2xl mx-4 md:mx-8">
        <div className="max-w-6xl mx-auto px-6 sm:px-8 py-8">
          <div className="flex flex-col gap-6">
            {/* Main Search */}
            <div className="flex flex-col lg:flex-row gap-4 items-end">
              <div className="flex-1">
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
                Search Properties
              </label>
              <div className="relative group">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Building name, room number, or location..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-700 text-gray-900 dark:text-white placeholder-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition"
                  />
                </div>
              </div>
              <button className="lg:w-auto px-8 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl hover:shadow-lg hover:-translate-y-0.5 font-semibold transition w-full">
                Search
              </button>
            </div>

            {/* Quick Filters */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <button
                onClick={() => { setPriceRange([0, 300]); setSortBy('price_low'); }}
                className="px-4 py-2 bg-gradient-to-r from-emerald-50 to-emerald-100 dark:from-emerald-900/30 dark:to-emerald-800/30 text-emerald-700 dark:text-emerald-400 rounded-lg hover:shadow text-sm font-medium transition"
              >
                Under $300
              </button>
              <button
                onClick={() => setPriceRange([300, 600])}
                className="px-4 py-2 bg-gradient-to-r from-blue-50 to-blue-100 dark:from-blue-900/30 dark:to-blue-800/30 text-blue-700 dark:text-blue-400 rounded-lg hover:shadow text-sm font-medium transition"
              >
                $300 - $600
              </button>
              <button
                onClick={() => setPriceRange([600, 1000])}
                className="px-4 py-2 bg-gradient-to-r from-purple-50 to-purple-100 dark:from-purple-900/30 dark:to-purple-800/30 text-purple-700 dark:text-purple-400 rounded-lg hover:shadow text-sm font-medium transition"
              >
                $600 - $1000
              </button>
              <button
                onClick={() => setSelectedStatus('available')}
                className="px-4 py-2 bg-gradient-to-r from-orange-50 to-orange-100 dark:from-orange-900/30 dark:to-orange-800/30 text-orange-700 dark:text-orange-400 rounded-lg hover:shadow text-sm font-medium transition"
              >
                Available Now
              </button>
            </div>

            {/* Advanced Filters Toggle */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="text-blue-600 dark:text-blue-400 text-sm font-medium hover:text-blue-700 transition flex items-center gap-2"
            >
              {showFilters ? <X className="w-4 h-4" /> : <Filter className="w-4 h-4" />}
              {showFilters ? 'Hide' : 'Show'} Advanced Filters
            </button>
          </div>

          {/* Advanced Filters Section */}
          {showFilters && (
            <div className="mt-8 pt-8 border-t border-gray-200 dark:border-slate-700">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                {/* Location Filter */}
                <div>
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Location / Area</label>
                  <select
                    value={selectedLocation}
                    onChange={(e) => setSelectedLocation(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-blue-500/20 outline-none text-slate-700 dark:text-slate-200 transition-all font-medium"
                  >
                    <option value="">All Areas</option>
                    {uniqueLocations.map(loc => (
                      <option key={loc} value={loc}>{loc}</option>
                    ))}
                  </select>
                </div>

                {/* Type Filter */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    Type
                  </label>
                  <select
                    value={selectedType}
                    onChange={(e) => setSelectedType(e.target.value)}
                    className="w-full px-4 py-2.5 border-2 border-gray-200 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-white font-medium focus:border-blue-500 outline-none transition"
                  >
                    <option value="">All Types</option>
                    <option value="small">Single Room</option>
                    <option value="medium">Medium Room</option>
                    <option value="large">Large Room</option>
                    <option value="deluxe">Deluxe</option>
                    <option value="studio">Studio</option>
                  </select>
                </div>

                {/* Price Range */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    Price Range
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="10000"
                    value={priceRange[1]}
                    onChange={(e) => setPriceRange([priceRange[0], parseInt(e.target.value)])}
                    className="w-full h-2 bg-gray-300 dark:bg-slate-600 rounded-lg appearance-none cursor-pointer"
                  />
                  <p className="text-xs text-gray-600 dark:text-gray-400 mt-2">${priceRange[0]} - ${priceRange[1]}</p>
                </div>

                {/* Bedrooms */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    Bedrooms
                  </label>
                  <select
                    value={selectedBeds}
                    onChange={(e) => setSelectedBeds(e.target.value)}
                    className="w-full px-4 py-2.5 border-2 border-gray-200 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-white font-medium focus:border-blue-500 outline-none transition"
                  >
                    <option value="">All</option>
                    <option value="1">1 Bed</option>
                    <option value="2">2 Beds</option>
                    <option value="3">3 Beds</option>
                    <option value="4+">4+ Beds</option>
                  </select>
                </div>

                {/* Status */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    Status
                  </label>
                  <select
                    value={selectedStatus}
                    onChange={(e) => setSelectedStatus(e.target.value)}
                    className="w-full px-4 py-2.5 border-2 border-gray-200 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-white font-medium focus:border-blue-500 outline-none transition"
                  >
                    <option value="">All Status</option>
                    <option value="available">Available</option>
                    <option value="occupied">Occupied</option>
                    <option value="maintenance">Maintenance</option>
                  </select>
                </div>
              </div>

              {/* Clear Filters Button */}
              <button
                onClick={() => {
                  setSearchTerm('');
                  setSelectedLocation('');
                  setSelectedType('');
                  setSelectedBeds('');
                  setPriceRange([0, 10000]);
                  setSelectedStatus('');
                }}
                className="mt-4 text-gray-600 dark:text-gray-400 text-sm hover:text-gray-900 dark:hover:text-gray-200 transition"
              >
                Clear all filters
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Main Content */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Results Header & Controls */}
        <div className="mb-8 flex items-center justify-between flex-wrap gap-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
              Featured Listings
            </h2>
            <p className="text-gray-600 dark:text-gray-400">
              Showing <span className="font-semibold text-gray-900 dark:text-white">{filteredListings.length}</span> properties
            </p>
          </div>
          <div className="flex items-center gap-3">
            {/* View Mode Toggle */}
            <div className="flex gap-2 bg-white dark:bg-slate-800 p-1 rounded-lg border border-gray-200 dark:border-slate-700">
              <button
                onClick={() => setViewMode('grid')}
                className={`px-3 py-1.5 rounded transition ${viewMode === 'grid' ? 'bg-blue-600 text-white' : 'text-gray-600 dark:text-gray-400'}`}
              >
                Grid
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`px-3 py-1.5 rounded transition ${viewMode === 'list' ? 'bg-blue-600 text-white' : 'text-gray-600 dark:text-gray-400'}`}
              >
                List
              </button>
            </div>
            {/* Sort Options */}
            <select 
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-4 py-2 border-2 border-gray-200 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-white font-medium text-sm focus:border-blue-500 outline-none transition"
            >
              <option value="newest">Newest First</option>
              <option value="price_low">Price: Low to High</option>
              <option value="price_high">Price: High to Low</option>
              <option value="popular">Most Popular</option>
            </select>
          </div>
        </div>

        {/* Listings */}
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="flex flex-col items-center gap-4">
              <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
              <p className="text-gray-600 dark:text-gray-400">Loading premium listings...</p>
            </div>
          </div>
        ) : filteredListings.length === 0 ? (
          <div className="text-center py-20 bg-white dark:bg-slate-800 rounded-2xl">
            <Home className="w-16 h-16 text-gray-300 dark:text-slate-600 mx-auto mb-4" />
            <p className="text-gray-600 dark:text-gray-400 text-lg mb-4">No properties found matching your criteria</p>
            <button
              onClick={() => {
                setSearchTerm('');
                setSelectedLocation('');
                setSelectedType('');
                setPriceRange([0, 10000]);
                setSelectedStatus('');
              }}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <>
            {/* Grid View */}
            {viewMode === 'grid' && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredListings.map(room => (
                  <PremiumPropertyCard key={room.id} room={room} isFavorite={isFavorite} handleToggleFavorite={handleToggleFavorite} handleBookingClick={handleBookingClick} />
                ))}
              </div>
            )}

            {/* List View */}
            {viewMode === 'list' && (
              <div className="space-y-4">
                {filteredListings.map(room => (
                  <PremiumPropertyListItem key={room.id} room={room} isFavorite={isFavorite} handleToggleFavorite={handleToggleFavorite} handleBookingClick={handleBookingClick} />
                ))}
              </div>
            )}
          </>
        )}
      </section>

      {/* Premium Stats Section */}
      {filteredListings.length > 0 && (
        <section className="bg-white dark:bg-slate-800 py-12 mt-12 border-y border-gray-200 dark:border-slate-700">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-blue-600 mb-2">{filteredListings.length}</div>
                <p className="text-gray-600 dark:text-gray-400 text-sm">Active Listings</p>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-emerald-600 mb-2">{filteredListings.filter(r => r.status?.toLowerCase() === 'available').length}</div>
                <p className="text-gray-600 dark:text-gray-400 text-sm">Available Now</p>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-purple-600 mb-2">${(filteredListings.reduce((sum, r) => sum + (r.rent_price || 0), 0) / filteredListings.length).toFixed(0)}</div>
                <p className="text-gray-600 dark:text-gray-400 text-sm">Avg. Price</p>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-orange-600 mb-2">{[...new Set(filteredListings.map(r => r.building_name))].length}</div>
                <p className="text-gray-600 dark:text-gray-400 text-sm">Locations</p>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Premium CTA Section */}
      {filteredListings.length > 0 && (
        <section className="relative overflow-hidden py-16 mt-12">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-emerald-600 opacity-90"></div>
          <div className="absolute inset-0">
            <div className="absolute top-0 left-10 w-60 h-60 bg-white/10 rounded-full blur-3xl"></div>
            <div className="absolute -bottom-20 right-10 w-80 h-80 bg-white/10 rounded-full blur-3xl"></div>
          </div>
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-white">
            <Award className="w-12 h-12 mx-auto mb-4 text-yellow-300" />
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Don't See What You're Looking For?</h2>
            <p className="text-blue-100 text-lg mb-8 max-w-2xl mx-auto">
              Get early access to new listings plus personalized recommendations from our team.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/register"
                className="px-8 py-3 bg-white text-blue-600 font-semibold rounded-lg hover:shadow-lg hover:-translate-y-0.5 transition"
              >
                List My Property
              </Link>
              <button className="px-8 py-3 bg-white/20 backdrop-blur text-white font-semibold rounded-lg border border-white/30 hover:bg-white/30 transition">
                Get Alerts
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Authentication Modal */}
      {showAuthModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-800 rounded-3xl p-8 max-w-md w-full mx-4 shadow-2xl animate-in fade-in zoom-in">
            <div className="flex items-center justify-center w-12 h-12 bg-gradient-to-br from-blue-100 to-blue-200 dark:from-blue-900/30 dark:to-blue-800/30 rounded-full mx-auto mb-6">
              <Shield className="w-6 h-6 text-blue-600" />
            </div>
            
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white text-center mb-2">
              Sign In to Book
            </h2>
            <p className="text-gray-600 dark:text-gray-400 text-center mb-8">
              Create an account or sign in to reserve this premium property. Quick and secure!
            </p>

            <div className="space-y-3 mb-6">
              <button
                onClick={() => {
                  setShowAuthModal(false);
                  navigate('/login');
                }}
                className="w-full py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white font-bold rounded-xl hover:shadow-lg hover:-translate-y-0.5 transition flex items-center justify-center gap-2"
              >
                <Zap className="w-5 h-5" /> Sign In
              </button>

              <button
                onClick={() => {
                  setShowAuthModal(false);
                  navigate('/register');
                }}
                className="w-full py-3 bg-gradient-to-r from-emerald-600 to-emerald-700 text-white font-bold rounded-xl hover:shadow-lg hover:-translate-y-0.5 transition flex items-center justify-center gap-2"
              >
                <Users className="w-5 h-5" /> Create Account
              </button>

              <button
                onClick={() => setShowAuthModal(false)}
                className="w-full py-3 bg-gray-100 dark:bg-slate-700 text-gray-900 dark:text-white font-semibold rounded-xl hover:bg-gray-200 dark:hover:bg-slate-600 transition"
              >
                Continue Browsing
              </button>
            </div>

            <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200/50 dark:border-blue-700/50 rounded-lg p-4">
              <p className="text-xs text-blue-900 dark:text-blue-100">
                <span className="font-semibold">Your Privacy Matters:</span> We never share your info with landlords until you contact them.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Premium Property Card Component
function PremiumPropertyCard({ room, isFavorite, handleToggleFavorite, handleBookingClick }) {
  const isFav = isFavorite(room.id);
  const isAvailable = room.status?.toLowerCase() === 'available';
  const navigate = useNavigate();

  return (
    <div 
      onClick={() => navigate(`/room/${room.id}`)}
      className="bg-white dark:bg-slate-800 rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 group cursor-pointer h-full hover:-translate-y-1 flex flex-col"
    >
      {/* Image Container */}
      <div className="relative h-56 bg-gray-300 dark:bg-slate-700 overflow-hidden shrink-0">
        {room.cover_image ? (
          <img
            src={`${config.IMAGE_BASE_URL}/${room.cover_image}`}
            alt={room.room_number}
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-200 to-gray-300 dark:from-slate-600 dark:to-slate-700">
              <Home className="w-12 h-12 text-gray-400" />
            </div>
          )}

          {/* Premium Badge */}
          <div className={`absolute top-4 left-4 flex items-center gap-2 text-white px-4 py-2 rounded-full text-xs font-bold backdrop-blur ${
            isAvailable ? 'bg-emerald-600/90' :
            room.status?.toLowerCase() === 'occupied' ? 'bg-rose-600/90' :
            'bg-amber-600/90'
          }`}>
            {isAvailable ? (
              <>
                <Zap className="w-3.5 h-3.5" /> Featured
              </>
            ) : room.status?.toLowerCase() === 'occupied' ? (
              <>
                <Shield className="w-3.5 h-3.5" /> Occupied
              </>
            ) : (
              <>
                <Clock className="w-3.5 h-3.5" /> Maintenance
              </>
            )}
          </div>

          {/* Stats */}
          <div className="absolute top-4 right-4 flex flex-col gap-2">
            <div className="flex items-center gap-2 bg-black/60 backdrop-blur text-white px-3 py-1.5 rounded-lg text-xs font-semibold">
              <Eye className="w-4 h-4" /> {room.views || 0}
            </div>
            <div className="flex items-center gap-2 bg-black/60 backdrop-blur text-white px-3 py-1.5 rounded-lg text-xs font-semibold">
              <Star className="w-4 h-4" /> 4.8
            </div>
          </div>

          {/* Favorite Button */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleToggleFavorite(room.id);
            }}
            className="absolute bottom-4 right-4 p-3 bg-white/90 dark:bg-slate-700/90 backdrop-blur rounded-full hover:bg-white dark:hover:bg-slate-600 transition shadow-lg hover:shadow-xl"
          >
            <Heart
              className={`w-5 h-5 ${isFav ? 'fill-red-500 text-red-500' : 'text-gray-600 dark:text-gray-300'}`}
            />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Title & Building */}
          <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-1 line-clamp-1">
            {room.building_name || 'Premium Room ' + room.room_number}
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-400 flex items-center gap-1 mb-1">
            <MapPin className="w-4 h-4 flex-shrink-0" /> {room.location || 'Cambodia'} • {room.room_number}
          </p>
          <p className="text-[10px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider flex items-center gap-1 mb-4">
            <Building className="w-3 h-3" /> Managed by: {room.owner_company || room.owner_name || 'Management'}
          </p>

          {/* Price Section */}
          <div className="mb-4 pb-4 border-b border-gray-200 dark:border-slate-700">
            <p className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-emerald-600 bg-clip-text text-transparent">
              ${room.rent_price || 0}<span className="text-sm text-gray-600 dark:text-gray-400">/mo</span>
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Deposit: ${room.deposit || 0}
            </p>
          </div>

          {/* Features Grid */}
          <div className="grid grid-cols-2 gap-2 mb-4">
            <div className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300 bg-gray-100/50 dark:bg-slate-700/50 px-3 py-2 rounded-lg">
              <Bed className="w-4 h-4 text-blue-600" />
              <span className="font-medium">{room.floor || 'N/A'} Fl</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300 bg-gray-100/50 dark:bg-slate-700/50 px-3 py-2 rounded-lg">
              <Home className="w-4 h-4 text-emerald-600" />
              <span className="font-medium capitalize">{room.type || 'Standard'}</span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2">
            <span className="flex-[2] px-4 py-2.5 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:shadow-lg hover:-translate-y-0.5 text-center font-semibold text-sm transition flex items-center justify-center gap-2">
              View Details <ChevronRight className="w-4 h-4" />
            </span>
            {room.map_url && (
              <a 
                href={room.map_url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="px-3 py-2.5 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/50 transition flex items-center justify-center"
                title="View on Map"
              >
                <MapPin className="w-5 h-5" />
              </a>
            )}
            {isAvailable ? (
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  handleBookingClick(room.id);
                }} 
                className="flex-[2] px-4 py-2.5 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 rounded-lg hover:bg-emerald-100 dark:hover:bg-emerald-900/50 font-semibold text-sm transition"
              >
                Book Now
              </button>
            ) : (
              <button
                disabled
                onClick={(e) => e.stopPropagation()}
                className="flex-[2] px-4 py-2.5 border border-gray-300 dark:border-slate-600 text-gray-400 dark:text-gray-500 rounded-lg bg-gray-50 dark:bg-slate-800 text-center font-medium text-sm cursor-not-allowed opacity-50"
              >
                Unavailable
              </button>
            )}
          </div>
        </div>
    </div>
  );
}

// Premium Property List Item Component
function PremiumPropertyListItem({ room, isFavorite, handleToggleFavorite, handleBookingClick }) {
  const isFav = isFavorite(room.id);
  const isAvailable = room.status?.toLowerCase() === 'available';
  const navigate = useNavigate();

  return (
    <div 
      onClick={() => navigate(`/room/${room.id}`)}
      className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-md hover:shadow-xl transition-all duration-300 flex gap-6 group cursor-pointer hover:-translate-y-0.5"
    >
      {/* Image */}
      <div className="w-32 h-32 rounded-xl overflow-hidden flex-shrink-0 bg-gray-300 dark:bg-slate-700">
          {room.cover_image ? (
            <img
              src={`${config.IMAGE_BASE_URL}/${room.cover_image}`}
              alt={room.room_number}
              className="w-full h-full object-cover group-hover:scale-110 transition-transform"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-200 to-gray-300">
              <Home className="w-8 h-8 text-gray-400" />
            </div>
          )}
        </div>

        {/* Info */}
        <div className="flex-1 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h3 className="font-bold text-lg text-gray-900 dark:text-white">
                {room.building_name || 'Room ' + room.room_number}
              </h3>
              <span className={`text-xs font-bold px-3 py-1 rounded-full ${
                isAvailable ? 'bg-emerald-600 text-white' :
                'bg-rose-600 text-white'
              }`}>
                {isAvailable ? '✓ Available' : '🔒 Occupied'}
              </span>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-1 flex items-center gap-1">
              <MapPin className="w-4 h-4" /> {room.location || 'Cambodia'} • {room.room_number}
            </p>
            <p className="text-[10px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider flex items-center gap-1 mb-3">
              <Building className="w-3 h-3" /> Managed by: {room.owner_company || room.owner_name || 'Management'}
            </p>
            <div className="flex gap-4 text-sm">
              <div className="flex items-center gap-1 text-gray-700 dark:text-gray-300">
                <Bed className="w-4 h-4 text-blue-600" /> Floor {room.floor || 'N/A'}
              </div>
              <div className="flex items-center gap-1 text-gray-700 dark:text-gray-300">
                <Home className="w-4 h-4 text-emerald-600" /> {room.type || 'Standard'}
              </div>
              <div className="flex items-center gap-1 text-gray-700 dark:text-gray-300">
                <Eye className="w-4 h-4 text-purple-600" /> {room.views || 0} views
              </div>
            </div>
          </div>
        </div>

        {/* Price & Actions */}
        <div className="flex flex-col justify-between items-end">
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleToggleFavorite(room.id);
            }}
            className="p-2 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg transition"
          >
            <Heart className={`w-5 h-5 ${isFav ? 'fill-red-500 text-red-500' : 'text-gray-600 dark:text-gray-300'}`} />
          </button>
          <div className="text-right">
            <p className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-emerald-600 bg-clip-text text-transparent">
              ${room.rent_price || 0}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400">/month</p>
          </div>
          <div className="flex gap-2">
            <span className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium text-sm transition">
              View
            </span>
            {room.map_url && (
              <a 
                href={room.map_url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="px-3 py-2 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-lg hover:bg-blue-100 transition flex items-center justify-center"
                title="View on Map"
              >
                <MapPin className="w-4 h-4" />
              </a>
            )}
            {isAvailable && (
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  handleBookingClick(room.id);
                }} 
                className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 font-medium text-sm transition"
              >
                Book
              </button>
            )}
          </div>
        </div>
    </div>
  );
}
