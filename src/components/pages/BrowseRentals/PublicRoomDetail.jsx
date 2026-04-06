import { useState, useEffect, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ChevronLeft, MapPin, Bed, Users, Home, DollarSign, Heart, Share2, Moon, Sun,
  Calendar, Mail, Phone, MessageCircle, Check, X, Star, Zap, Shield,
  Wifi, Droplet, Wind, Lightbulb, Clock, Eye, Award, TrendingUp, 
  ChevronRight, AlertCircle
} from 'lucide-react';
import config from '../../../config/config';
import { useLanguage } from '../../../i18n/LanguageContext';
import { useNotification } from '../../../context/NotificationContext';
import { useFavorites } from '../../../context/FavoritesContext';
import { useUser } from '../../../context/UserContext';
import { useTheme } from '../../../context/ThemeContext';

export default function PublicRoomDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { notify } = useNotification();
  const { isFavorite, toggleFavorite } = useFavorites();
  const { currentUser } = useUser();
  const { theme, toggleTheme } = useTheme();

  const [room, setRoom] = useState(null);
  const [building, setBuilding] = useState(null);
  const [owner, setOwner] = useState(null);
  const [ownerRole, setOwnerRole] = useState(null);
  const [loading, setLoading] = useState(true);
  const [imageIndex, setImageIndex] = useState(0);
  const [showContactForm, setShowContactForm] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [contactForm, setContactForm] = useState({ name: '', email: '', phone: '', message: '' });
  const hasIncrementedView = useRef(false);

  // Fetch room details
  useEffect(() => {
    const fetchRoom = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem('token');
        const headers = token ? { 'Authorization': `Bearer ${token}` } : {};
        
        const res = await fetch(`${config.API_BASE_URL}/rooms/${id}`, { headers }).catch(() => null);
        
        if (res && res.ok) {
          const data = await res.json();
          const roomData = data.item || data;
          setRoom(roomData);
          
          // Fetch owner information if room has owner_id
          if (roomData.owner_id) {
            try {
              const ownerRes = await fetch(`${config.API_BASE_URL}/users/${roomData.owner_id}`, { headers });
              if (ownerRes.ok) {
                const ownerData = await ownerRes.json();
                setOwner(ownerData.item || ownerData);
                
                // Fetch owner's role information
                if (ownerData.item?.role_id || ownerData.role_id) {
                  const roleId = ownerData.item?.role_id || ownerData.role_id;
                  const roleRes = await fetch(`${config.API_BASE_URL}/roles/${roleId}`, { headers });
                  if (roleRes.ok) {
                    const roleData = await roleRes.json();
                    setOwnerRole(roleData.item || roleData);
                  }
                }
              }
            } catch (ownerErr) {
              console.error('Error fetching owner details:', ownerErr);
            }
          }
        } else {
          notify('Room not found', 'error');
          setTimeout(() => navigate('/browse'), 2000);
        }
      } catch (err) {
        console.error(err);
        notify('Failed to load room details', 'error');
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

  // Auto-rotate images
  useEffect(() => {
    if (!room?.cover_image) return;
    const interval = setInterval(() => {
      setImageIndex(prev => (prev + 1) % 1);
    }, 5000);
    return () => clearInterval(interval);
  }, [room]);

  const handleContactSubmit = (e) => {
    e.preventDefault();
    if (!contactForm.name || !contactForm.email || !contactForm.phone) {
      notify('Please fill in all fields', 'error');
      return;
    }
    notify('Message sent successfully!', 'success');
    setContactForm({ name: '', email: '', phone: '', message: '' });
    setShowContactForm(false);
  };

  const handleToggleFavorite = () => {
    toggleFavorite(room.id);
    notify(isFavorite(room.id) ? 'Removed from favorites' : 'Added to favorites', 'success');
  };

  const handleBookingClick = () => {
    if (!currentUser) {
      setShowAuthModal(true);
      return;
    }
    navigate(`/booking/${id}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-slate-900 flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!room) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-slate-900 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600 dark:text-gray-400">Room not found</p>
          <Link to="/browse" className="mt-4 inline-block text-blue-600 hover:underline">
            Back to Browse
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 dark:from-slate-950 dark:to-slate-900">
      {/* Premium Header */}
      <header className="sticky top-0 z-40 bg-white/80 dark:bg-slate-800/80 backdrop-blur-md border-b border-gray-200/50 dark:border-slate-700/50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/browse" className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-blue-600 font-medium transition hover:-translate-x-1">
            <ChevronLeft className="w-5 h-5" /> Back to Browse
          </Link>
          <div className="flex items-center gap-4">
            <button className="p-2.5 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg transition" title="Share">
              <Share2 className="w-5 h-5 text-gray-600 dark:text-gray-400 hover:text-blue-600" />
            </button>
            <button
              onClick={toggleTheme}
              className="p-2.5 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg transition"
              title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
            >
              {theme === 'light' ? (
                <Moon className="w-5 h-5 text-gray-600 hover:text-blue-600" />
              ) : (
                <Sun className="w-5 h-5 text-gray-400 hover:text-yellow-400" />
              )}
            </button>
            <button
              onClick={handleToggleFavorite}
              className="p-2.5 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg transition"
            >
              <Heart
                className={`w-5 h-5 ${isFavorite(room.id) ? 'fill-red-500 text-red-500' : 'text-gray-600 dark:text-gray-400'}`}
              />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Images & Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Premium Image Gallery */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl overflow-hidden shadow-xl">
              <div className="relative h-96 bg-gradient-to-br from-gray-200 to-gray-300 dark:from-slate-700 dark:to-slate-800 overflow-hidden group">
                {room.cover_image ? (
                  <img
                    src={`${config.IMAGE_BASE_URL}/${room.cover_image}`}
                    alt={room.room_number}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-300 to-gray-400 dark:from-slate-600 dark:to-slate-700">
                    <Home className="w-20 h-20 text-gray-400" />
                  </div>
                )}

                {/* Premium Status Badge */}
                <div className="absolute top-4 left-4 flex items-center gap-2 bg-gradient-to-r from-emerald-600 to-emerald-700 text-white px-4 py-2 rounded-full font-bold text-sm backdrop-blur">
                  <Zap className="w-4 h-4" /> Premium Listing
                </div>

                {/* Stats Overlay */}
                <div className="absolute top-4 right-4 flex flex-col gap-2">
                  <div className="flex items-center gap-2 bg-black/60 backdrop-blur text-white px-3 py-1.5 rounded-lg text-xs font-semibold">
                    <Eye className="w-4 h-4" /> {room.view_count || 0} views
                  </div>
                  <div className="flex items-center gap-2 bg-black/60 backdrop-blur text-white px-3 py-1.5 rounded-lg text-xs font-semibold">
                    <Star className="w-4 h-4" /> 4.9 (128)
                  </div>
                </div>
              </div>

              {/* Room Header Info */}
              <div className="p-8 border-b border-gray-200/50 dark:border-slate-700/50">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
                      {room.building_name || 'Premium Room'} <span className="text-2xl text-gray-500">#{room.room_number}</span>
                    </h1>
                    <p className="text-lg text-gray-600 dark:text-gray-400 flex items-center gap-2">
                      <MapPin className="w-5 h-5 text-blue-600" /> {room.location ? `${room.location} • ${room.building_address || 'Address Area'}` : (room.building_address || 'Location not specified')}
                    </p>
                  </div>
                </div>

                {/* Key Stats Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 rounded-xl p-4 border border-blue-200/50 dark:border-blue-700/50">
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Monthly Rent</p>
                    <p className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-blue-700 bg-clip-text text-transparent">${room.rent_price || 0}</p>
                  </div>
                  <div className="bg-gradient-to-br from-emerald-50 to-emerald-100 dark:from-emerald-900/20 dark:to-emerald-800/20 rounded-xl p-4 border border-emerald-200/50 dark:border-emerald-700/50">
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Deposit</p>
                    <p className="text-2xl font-bold bg-gradient-to-r from-emerald-600 to-emerald-700 bg-clip-text text-transparent">${room.deposit || 0}</p>
                  </div>
                  <div className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20 rounded-xl p-4 border border-purple-200/50 dark:border-purple-700/50">
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Floor</p>
                    <p className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-purple-700 bg-clip-text text-transparent">Level {room.floor || 1}</p>
                  </div>
                  <div className="bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-900/20 dark:to-orange-800/20 rounded-xl p-4 border border-orange-200/50 dark:border-orange-700/50">
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Type</p>
                    <p className="text-2xl font-bold capitalize bg-gradient-to-r from-orange-600 to-orange-700 bg-clip-text text-transparent">{room.type || 'Std'}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Premium Description */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-lg">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Lightbulb className="w-6 h-6 text-blue-600" /> About This Room
              </h2>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed text-lg">
                This premium room features contemporary design and modern amenities. Perfect for professionals seeking comfort and convenience. Located in a prime area with excellent connectivity to business districts, shopping centers, and public transportation. Includes high-speed internet and 24/7 property management support.
              </p>
            </div>

            {/* Room Features Premium */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-lg">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
                <Award className="w-6 h-6 text-blue-600" /> Room Amenities
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {[
                  { icon: Bed, label: 'Queen Bed', color: 'blue' },
                  { icon: Wind, label: 'Air Conditioning', color: 'blue' },
                  { icon: Wifi, label: 'High-Speed WiFi', color: 'purple' },
                  { icon: Droplet, label: 'Hot Water', color: 'orange' },
                  { icon: Lightbulb, label: 'LED Lighting', color: 'yellow' },
                  { icon: Shield, label: 'Secure Locks', color: 'red' },
                ].map((feature, idx) => {
                  const colorClasses = {
                    blue: 'text-blue-600 bg-blue-50 dark:bg-blue-900/20',
                    purple: 'text-purple-600 bg-purple-50 dark:bg-purple-900/20',
                    orange: 'text-orange-600 bg-orange-50 dark:bg-orange-900/20',
                    yellow: 'text-yellow-600 bg-yellow-50 dark:bg-yellow-900/20',
                    red: 'text-red-600 bg-red-50 dark:bg-red-900/20',
                  };
                  return (
                    <div key={idx} className={`flex items-center gap-3 p-4 rounded-xl ${colorClasses[feature.color]} border border-current/10`}>
                      <feature.icon className="w-5 h-5 flex-shrink-0" />
                      <span className="text-sm font-medium text-gray-900 dark:text-gray-200">{feature.label}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Building Amenities */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-lg">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
                <Home className="w-6 h-6 text-blue-600" /> Building Facilities
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {[
                  { icon: '🔒', label: '24/7 Security' },
                  { icon: '🚗', label: 'Parking Available' },
                  { icon: '📡', label: 'WiFi Ready' },
                  { icon: '💧', label: 'Water 24/7' },
                  { icon: '🛋️', label: 'Common Areas' },
                  { icon: '🛗', label: 'Elevator Access' },
                  { icon: '🌳', label: 'Green Spaces' },
                  { icon: '⚡', label: 'Generator Backup' },
                  { icon: '🚪', label: 'Private Entrance' },
                ].map((amenity, idx) => (
                  <div key={idx} className="flex items-center gap-2 p-3 bg-gradient-to-r from-gray-50 to-gray-100 dark:from-slate-700/50 dark:to-slate-600/50 rounded-lg">
                    <span className="text-lg">{amenity.icon}</span>
                    <Check className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                    <span className="text-gray-700 dark:text-gray-300 text-sm">{amenity.label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Location & Nearby */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-lg">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
                <MapPin className="w-6 h-6 text-blue-600" /> Location & Surroundings
              </h2>
              <div className="bg-white dark:bg-slate-800 rounded-2xl overflow-hidden shadow-inner border border-gray-200 dark:border-slate-700 h-[400px] relative">
                {/* Embedded Google Map */}
                <iframe
                  width="100%"
                  height="100%"
                  frameBorder="0"
                  style={{ border: 0 }}
                  src={`https://maps.google.com/maps?q=${encodeURIComponent(room.location ? `${room.location} ${room.building_address || ''}` : (room.building_address || room.building_name || 'Cambodia'))}&t=&z=15&ie=UTF8&iwloc=&output=embed`}
                  allowFullScreen
                  title="Property Location"
                  className="grayscale-[20%] contrast-[1.1] invert-0 dark:invert-[90%] dark:hue-rotate-[180deg]"
                ></iframe>
                
                {/* Map Navigation Overlay */}
                <div className="absolute bottom-4 left-4 right-4 flex justify-between items-center bg-white/90 dark:bg-slate-800/90 backdrop-blur-md p-3 rounded-xl border border-gray-200 dark:border-slate-700 shadow-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center text-white">
                      <MapPin className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-gray-900 dark:text-white uppercase tracking-wider">{room.location || 'Location'}</p>
                      <p className="text-[10px] text-gray-500 dark:text-gray-400 line-clamp-1">{room.building_address || 'Detailed address area'}</p>
                    </div>
                  </div>
                  {room.map_url && (
                    <a 
                      href={room.map_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-xs font-bold transition flex items-center gap-1 shadow-md"
                    >
                      Real G-Map <ChevronRight className="w-4 h-4" />
                    </a>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {[
                  { emoji: '🏦', label: 'Bank', distance: '500m' },
                  { emoji: '🏥', label: 'Hospital', distance: '800m' },
                  { emoji: '🛍️', label: 'Shopping Mall', distance: '1.2km' },
                  { emoji: '🍽️', label: 'Restaurants', distance: '300m' },
                  { emoji: '🚌', label: 'Bus Station', distance: '600m' },
                  { emoji: '🏫', label: 'School', distance: '900m' }
                ].map((location, idx) => (
                  <div key={idx} className="p-4 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 rounded-lg border border-blue-200/50 dark:border-blue-700/50">
                    <p className="text-2xl mb-1">{location.emoji}</p>
                    <p className="text-sm font-medium text-gray-900 dark:text-gray-200">{location.label}</p>
                    <p className="text-xs text-gray-600 dark:text-gray-400">{location.distance} away</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column - Premium Booking & Contact */}
          <div className="lg:col-span-1">
            <div className="sticky top-20 space-y-4">
              {/* Premium Booking Card */}
              <div className="bg-gradient-to-br from-blue-600 to-blue-700 text-white rounded-2xl p-8 shadow-2xl">
                <div className="mb-6">
                  <p className="text-blue-100 text-sm font-semibold mb-1">MONTHLY RENT</p>
                  <p className="text-4xl font-bold mb-2">${room.rent_price || 0}</p>
                  <p className="text-blue-200 text-sm">+ ${room.deposit || 0} security deposit</p>
                </div>

                <div className="space-y-3 mb-6 pb-6 border-b border-blue-400/30">
                  <div className="flex justify-between text-sm">
                    <span className="text-blue-100">Availability</span>
                    <span className="font-bold flex items-center gap-1">
                      <Check className="w-4 h-4" /> Available Now
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-blue-100">Room Type</span>
                    <span className="font-bold capitalize">{room.type || 'Standard'}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-blue-100">Floor Level</span>
                    <span className="font-bold">{room.floor || 1}</span>
                  </div>
                </div>

                <button
                  onClick={handleBookingClick}
                  className="w-full py-3 bg-white text-blue-600 font-bold rounded-xl hover:bg-blue-50 transition text-center mb-3 flex items-center justify-center gap-2 hover:shadow-lg hover:-translate-y-0.5"
                >
                  Reserve Now <ChevronRight className="w-4 h-4" />
                </button>

                <button
                  onClick={() => setShowContactForm(!showContactForm)}
                  className="w-full py-3 bg-blue-500/30 backdrop-blur border border-blue-300/50 text-white rounded-xl hover:bg-blue-500/40 font-semibold transition"
                >
                  Enquire More
                </button>
              </div>

              {/* Message Form */}
              {showContactForm && (
                <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-xl">
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Send Inquiry</h3>
                  <form onSubmit={handleContactSubmit} className="space-y-3">
                    <input
                      type="text"
                      placeholder="Full Name"
                      value={contactForm.name}
                      onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                      className="w-full px-4 py-2.5 border-2 border-gray-200 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-white placeholder-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition text-sm"
                    />
                    <input
                      type="email"
                      placeholder="Email Address"
                      value={contactForm.email}
                      onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                      className="w-full px-4 py-2.5 border-2 border-gray-200 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-white placeholder-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition text-sm"
                    />
                    <input
                      type="tel"
                      placeholder="Phone Number"
                      value={contactForm.phone}
                      onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value })}
                      className="w-full px-4 py-2.5 border-2 border-gray-200 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-white placeholder-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition text-sm"
                    />
                    <textarea
                      placeholder="Type your message here..."
                      value={contactForm.message}
                      onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                      className="w-full px-4 py-2.5 border-2 border-gray-200 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-white placeholder-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition text-sm h-24 resize-none"
                    />
                    <button
                      type="submit"
                      className="w-full py-2.5 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:shadow-lg font-bold transition text-sm"
                    >
                      Send Inquiry
                    </button>
                  </form>
                </div>
              )}

              {/* Contact Card - Role-Based */}
              <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-lg">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
                    <Phone className="w-5 h-5 text-blue-600" /> Quick Contact
                  </h3>
                  {ownerRole && (
                    <span className="text-xs font-semibold px-2 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded">
                      {ownerRole.name || 'Verified'}
                    </span>
                  )}
                </div>
                
                {owner && ownerRole ? (
                  <div className="space-y-3">
                    {/* Check if owner role allows direct contact */}
                    {(ownerRole.permissions?.includes('manage_properties') || 
                      ownerRole.permissions?.includes('handle_inquiries') ||
                      ownerRole.name?.toLowerCase().includes('owner') ||
                      ownerRole.name?.toLowerCase().includes('landlord')) ? (
                      <>
                        {/* Phone Contact - Available for Landlords/Property Owners */}
                        {owner?.phone && (
                          <a 
                            href={`tel:${owner.phone}`} 
                            className="flex items-center gap-3 p-4 bg-gradient-to-r from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 rounded-xl border border-blue-200/50 dark:border-blue-700/50 hover:shadow-md transition"
                          >
                            <div className="flex items-center justify-center w-10 h-10 bg-blue-600 text-white rounded-lg">
                              <Phone className="w-5 h-5" />
                            </div>
                            <div>
                              <p className="text-xs text-gray-600 dark:text-gray-400 font-semibold">CALL OWNER</p>
                              <p className="font-bold text-gray-900 dark:text-white text-sm">{owner.phone}</p>
                              <p className="text-xs text-gray-500 dark:text-gray-400">Direct: {ownerRole.name}</p>
                            </div>
                            <ChevronRight className="w-4 h-4 text-gray-400 ml-auto" />
                          </a>
                        )}

                        {/* Email Contact - Available for all roles */}
                        {owner?.email && (
                          <a 
                            href={`mailto:${owner.email}?subject=Inquiry about ${room?.building_name || 'Property'}`} 
                            className="flex items-center gap-3 p-4 bg-gradient-to-r from-emerald-50 to-emerald-100 dark:from-emerald-900/20 dark:to-emerald-800/20 rounded-xl border border-emerald-200/50 dark:border-emerald-700/50 hover:shadow-md transition"
                          >
                            <div className="flex items-center justify-center w-10 h-10 bg-emerald-600 text-white rounded-lg">
                              <Mail className="w-5 h-5" />
                            </div>
                            <div>
                              <p className="text-xs text-gray-600 dark:text-gray-400 font-semibold">EMAIL OWNER</p>
                              <p className="font-bold text-gray-900 dark:text-white text-sm">{owner.email}</p>
                              <p className="text-xs text-gray-500 dark:text-gray-400">Verified: {ownerRole.name}</p>
                            </div>
                            <ChevronRight className="w-4 h-4 text-gray-400 ml-auto" />
                          </a>
                        )}
                      </>
                    ) : (
                      /* Role doesn't allow direct contact - show platform messaging only */
                      <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200/50 dark:border-yellow-700/50 rounded-xl">
                        <p className="text-xs text-yellow-700 dark:text-yellow-300 mb-2">
                          <span className="font-semibold">Contact via Platform:</span> This user ({ownerRole.name}) prefers platform messaging for inquiries.
                        </p>
                      </div>
                    )}

                    {/* Platform Messaging - Always available */}
                    <button 
                      onClick={() => setShowContactForm(!showContactForm)}
                      className="w-full flex items-center gap-3 p-4 bg-gradient-to-r from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20 rounded-xl border border-purple-200/50 dark:border-purple-700/50 hover:shadow-md transition text-left"
                    >
                      <div className="flex items-center justify-center w-10 h-10 bg-purple-600 text-white rounded-lg">
                        <MessageCircle className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-xs text-gray-600 dark:text-gray-400 font-semibold">SEND MESSAGE</p>
                        <p className="font-bold text-gray-900 dark:text-white text-sm">Via RentKH Platform</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">Safe & Verified</p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-gray-400 ml-auto" />
                    </button>

                    {/* Role Capabilities */}
                    {ownerRole.permissions && Array.isArray(ownerRole.permissions) && ownerRole.permissions.length > 0 && (
                      <div className="mt-4 pt-4 border-t border-gray-200 dark:border-slate-700">
                        <p className="text-xs font-semibold text-gray-700 dark:text-gray-300 mb-2">Owner Capabilities:</p>
                        <div className="flex flex-wrap gap-1">
                          {ownerRole.permissions.map((perm, idx) => (
                            <span key={idx} className="text-xs bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300 px-2 py-1 rounded-full flex items-center gap-1">
                              <Check className="w-3 h-3" /> {perm.replace(/_/g, ' ')}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  /* Fallback when owner info not loaded */
                  <div className="space-y-3">
                    <a href="tel:+85512345678" className="flex items-center gap-3 p-4 bg-gradient-to-r from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 rounded-xl border border-blue-200/50 dark:border-blue-700/50 hover:shadow-md transition">
                      <Phone className="w-5 h-5 text-blue-600 flex-shrink-0" />
                      <div>
                        <p className="text-xs text-gray-600 dark:text-gray-400">Call</p>
                        <p className="font-bold text-gray-900 dark:text-white">+855 (12) 345-678</p>
                      </div>
                    </a>

                    <a href="mailto:info@rentkh.com" className="flex items-center gap-3 p-4 bg-gradient-to-r from-emerald-50 to-emerald-100 dark:from-emerald-900/20 dark:to-emerald-800/20 rounded-xl border border-emerald-200/50 dark:border-emerald-700/50 hover:shadow-md transition">
                      <Mail className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                      <div>
                        <p className="text-xs text-gray-600 dark:text-gray-400">Email</p>
                        <p className="font-bold text-gray-900 dark:text-white">info@rentkh.com</p>
                      </div>
                    </a>

                    <button 
                      onClick={() => setShowContactForm(!showContactForm)}
                      className="w-full flex items-center gap-3 p-4 bg-gradient-to-r from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20 rounded-xl border border-purple-200/50 dark:border-purple-700/50 hover:shadow-md transition text-left"
                    >
                      <MessageCircle className="w-5 h-5 text-purple-600 flex-shrink-0" />
                      <div>
                        <p className="text-xs text-gray-600 dark:text-gray-400">Message</p>
                        <p className="font-bold text-gray-900 dark:text-white">Via Platform</p>
                      </div>
                    </button>
                  </div>
                )}
              </div>

              {/* Landlord Card */}
              <div className="bg-gradient-to-br from-gray-50 to-gray-100 dark:from-slate-700/50 dark:to-slate-800/50 rounded-2xl p-6 border border-gray-200/50 dark:border-slate-600/50">
                {owner ? (
                  <>
                    <div className="flex items-center justify-between mb-4">
                      <p className="text-xs text-gray-600 dark:text-gray-400 font-semibold">PROPERTY OWNER</p>
                      {ownerRole && (
                        <span className="text-xs font-bold px-3 py-1 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-full">
                          {ownerRole.name || ownerRole.role_name || 'Landlord'}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-14 h-14 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center text-white font-bold text-lg">
                        {owner.name?.charAt(0).toUpperCase() || owner.first_name?.charAt(0).toUpperCase() || 'L'}
                      </div>
                      <div className="flex-1">
                        <p className="font-bold text-gray-900 dark:text-white text-lg">
                          {owner.name || `${owner.first_name || ''} ${owner.last_name || ''}`.trim()}
                        </p>
                        <p className="text-xs text-gray-600 dark:text-gray-400">{owner.email || 'No email'}</p>
                      </div>
                    </div>

                    {/* Role Permissions/Info */}
                    {ownerRole && (
                      <div className="bg-white dark:bg-slate-700/50 rounded-lg p-3 mb-4 border border-gray-200/50 dark:border-slate-600/50">
                        <p className="text-xs font-semibold text-gray-700 dark:text-gray-300 mb-2">Role Permissions:</p>
                        <div className="flex flex-wrap gap-1">
                          {ownerRole.permissions && Array.isArray(ownerRole.permissions) ? (
                            ownerRole.permissions.slice(0, 3).map((perm, idx) => (
                              <span key={idx} className="text-xs bg-emerald-100 dark:bg-emerald-900/30 text-emerald-800 dark:text-emerald-300 px-2 py-1 rounded">
                                ✓ {perm.replace(/_/g, ' ')}
                              </span>
                            ))
                          ) : (
                            <span className="text-xs text-gray-600 dark:text-gray-400">Verified Account</span>
                          )}
                        </div>
                      </div>
                    )}

                    <div className="flex items-center gap-2 p-2 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg mb-3">
                      <div className="flex gap-0.5">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
                        ))}
                      </div>
                      <span className="text-xs font-bold text-gray-900 dark:text-white">4.9 (128 reviews)</span>
                    </div>

                    <div className="space-y-2">
                      <p className="text-xs text-gray-600 dark:text-gray-400 flex items-center gap-2">
                        <Clock className="w-3.5 h-3.5" />
                        Response time: Usually within 2 hours
                      </p>
                      <p className="text-xs text-gray-600 dark:text-gray-400 flex items-center gap-2">
                        <Phone className="w-3.5 h-3.5" />
                        {owner.phone || 'Phone not provided'}
                      </p>
                    </div>
                  </>
                ) : (
                  <>
                    <p className="text-xs text-gray-600 dark:text-gray-400 mb-3 font-semibold">VERIFIED LANDLORD</p>
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center text-white font-bold">
                        SK
                      </div>
                      <div>
                        <p className="font-bold text-gray-900 dark:text-white">Sokly Kim</p>
                        <p className="text-xs text-gray-600 dark:text-gray-400">Verified Owner</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 p-2 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg mb-3">
                      <div className="flex gap-0.5">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
                        ))}
                      </div>
                      <span className="text-xs font-bold text-gray-900 dark:text-white">4.9 (128 reviews)</span>
                    </div>
                    <p className="text-xs text-gray-600 dark:text-gray-400">Response time: Usually within 2 hours</p>
                  </>
                )}
              </div>

              {/* Safety & Trust */}
              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200/50 dark:border-blue-700/50 rounded-2xl p-4">
                <div className="flex gap-2 mb-3">
                  <Shield className="w-5 h-5 text-blue-600 flex-shrink-0" />
                  <p className="text-sm font-bold text-blue-900 dark:text-blue-100">Safe & Verified</p>
                </div>
                <ul className="space-y-2 text-xs text-blue-800 dark:text-blue-200">
                  <li className="flex gap-2">
                    <Check className="w-4 h-4 flex-shrink-0" />
                    <span>Verified property with photos</span>
                  </li>
                  <li className="flex gap-2">
                    <Check className="w-4 h-4 flex-shrink-0" />
                    <span>Secure payment options</span>
                  </li>
                  <li className="flex gap-2">
                    <Check className="w-4 h-4 flex-shrink-0" />
                    <span>Landlord verification done</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Similar Properties Section */}
      <section className="bg-white dark:bg-slate-800 border-t border-gray-200/50 dark:border-slate-700/50 py-12 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Similar Properties</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-8">Check out other premium listings nearby</p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => (
              <Link key={i} to="/browse" className="group">
                <div className="bg-gray-50 dark:bg-slate-700/50 rounded-xl overflow-hidden hover:shadow-lg transition cursor-pointer">
                  <div className="h-40 bg-gradient-to-br from-gray-200 to-gray-300 dark:from-slate-600 dark:to-slate-700 group-hover:scale-105 transition-transform" />
                  <div className="p-4">
                    <p className="font-semibold text-gray-900 dark:text-white">Room {100 + i}</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">${350 + (i * 50)}/month</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Authentication Modal */}
      {showAuthModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-800 rounded-3xl p-8 max-w-md w-full mx-4 shadow-2xl animate-in fade-in zoom-in">
            <div className="flex items-center justify-center w-12 h-12 bg-gradient-to-br from-blue-100 to-blue-200 dark:from-blue-900/30 dark:to-blue-800/30 rounded-full mx-auto mb-6">
              <Shield className="w-6 h-6 text-blue-600" />
            </div>
            
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white text-center mb-2">
              Sign In Required
            </h2>
            <p className="text-gray-600 dark:text-gray-400 text-center mb-8">
              Create an account or sign in to book this premium property. It's quick and secure!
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
                <span className="font-semibold">Privacy First:</span> Your data is secure. We never share your information with landlords until you choose to contact them.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
