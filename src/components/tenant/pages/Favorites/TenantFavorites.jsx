import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Heart, DoorOpen, MapPin, ImageIcon, ArrowRight, Sparkles } from 'lucide-react';
import { useFavorites } from '../../../../context/FavoritesContext';
import { useLanguage } from '../../../../i18n/LanguageContext';
import config from '../../../../config/config';

export default function TenantFavorites() {
  const { t } = useLanguage();
  const { favorites, loading, toggleFavorite } = useFavorites();

  const getStatusConfig = (status) => {
    switch (status?.toLowerCase()) {
      case 'available': return { bg: 'bg-emerald-50 dark:bg-emerald-500/10', text: 'text-emerald-600 dark:text-emerald-400', border: 'border-emerald-200/60 dark:border-emerald-500/20', dot: 'bg-emerald-500' };
      case 'booked': return { bg: 'bg-blue-50 dark:bg-blue-500/10', text: 'text-blue-600 dark:text-blue-400', border: 'border-blue-200/60 dark:border-blue-500/20', dot: 'bg-blue-500' };
      default: return { bg: 'bg-slate-50 dark:bg-slate-500/10', text: 'text-slate-600 dark:text-slate-400', border: 'border-slate-200/60 dark:border-slate-500/20', dot: 'bg-slate-400' };
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 pb-20 lg:pb-10">
      {/* Header Section */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-rose-500 via-rose-600 to-pink-700 p-8 lg:p-12 mb-8 shadow-premium-xl">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-rose-400/10 rounded-full translate-y-1/2 -translate-x-1/2 blur-2xl" />
        
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center text-white shadow-xl">
              <Heart size={24} fill="currentColor" />
            </div>
            <h1 className="text-3xl lg:text-4xl font-black text-white tracking-tight">
              {t('MyFavorites') || 'My Favorites'}
            </h1>
          </div>
          <p className="text-rose-100 text-sm lg:text-base max-w-xl font-medium leading-relaxed">
            {t('FavoritesSubtitle') || 'Keep track of the rooms you love. Your saved listings are always just a click away.'}
          </p>
        </div>
      </div>

      {/* Favorites Grid */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <div className="relative">
            <div className="w-12 h-12 border-4 border-rose-200 dark:border-rose-900/30 rounded-full" />
            <div className="absolute inset-0 w-12 h-12 border-4 border-rose-500 border-t-transparent rounded-full animate-spin" />
          </div>
          <p className="text-sm text-slate-400 font-bold tracking-widest uppercase">{t('Loading')}</p>
        </div>
      ) : favorites.length === 0 ? (
        <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-100 dark:border-slate-700/50 p-12 lg:p-20 text-center shadow-premium animate-fade-in-up">
          <div className="w-24 h-24 bg-rose-50 dark:bg-rose-900/20 rounded-full flex items-center justify-center mx-auto mb-6 text-rose-200 dark:text-rose-800">
            <Heart size={48} strokeWidth={1} />
          </div>
          <h2 className="text-xl font-black text-slate-800 dark:text-white mb-2">{t('NoFavoritesYet') || 'No favorites yet'}</h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm mb-8 max-w-sm mx-auto leading-relaxed">
            {t('NoFavoritesDesc') || 'Explore our beautiful rooms and heart the ones that catch your eye!'}
          </p>
          <Link to="/tenant/scan" className="inline-flex items-center gap-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-8 py-3.5 rounded-2xl font-black text-sm hover:scale-105 active:scale-95 transition-all shadow-xl shadow-black/10">
            {t('ExploreRooms') || 'Explore Rooms'} <ArrowRight size={18} />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {favorites.map((room, index) => {
            const statusConfig = getStatusConfig(room.status);
            return (
              <div
                key={room.id}
                className={`group bg-white dark:bg-slate-800 rounded-3xl border border-slate-100 dark:border-slate-700/50 overflow-hidden shadow-premium hover:shadow-premium-xl transition-all duration-500 animate-fade-in-up stagger-${Math.min(index + 1, 6)}`}
              >
                {/* Room Image Overlay */}
                <div className="relative h-48 overflow-hidden">
                  {room.cover_image ? (
                    <img src={`${config.IMAGE_BASE_URL}/${room.cover_image}`} alt="" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                  ) : (
                    <div className="w-full h-full bg-slate-100 dark:bg-slate-900 flex items-center justify-center text-slate-300 dark:text-slate-700">
                      <ImageIcon size={40} />
                    </div>
                  )}
                  
                  {/* Status Overlay */}
                  <div className="absolute top-4 left-4">
                    <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border backdrop-blur-md shadow-sm ${statusConfig.bg} ${statusConfig.border}`}>
                      <div className={`w-2 h-2 rounded-full ${statusConfig.dot} animate-pulse`} />
                      <span className={`text-[10px] font-black uppercase tracking-wider ${statusConfig.text}`}>{room.status}</span>
                    </div>
                  </div>

                  {/* Favorite Toggle Button */}
                  <button 
                    onClick={(e) => { e.preventDefault(); toggleFavorite(room.id); }}
                    className="absolute top-4 right-4 w-10 h-10 rounded-xl bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center text-rose-500 shadow-xl hover:bg-rose-500 hover:text-white transition-all duration-300 transform active:scale-90"
                  >
                    <Heart size={20} fill="currentColor" />
                  </button>

                  <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/60 to-transparent">
                     <p className="text-white font-black text-xl tracking-tight">Room {room.room_number}</p>
                     <div className="flex items-center gap-1.5 text-white/80 text-xs font-bold mt-0.5">
                        <MapPin size={12} className="text-rose-400" /> {room.building_name}
                     </div>
                  </div>
                </div>

                {/* Card Info */}
                <div className="p-6">
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.2em] mb-1">{t('MonthlyRent')}</p>
                      <div className="flex items-baseline gap-1">
                        <span className="text-2xl font-black text-slate-800 dark:text-white">${Number(room.rent_price).toLocaleString()}</span>
                        <span className="text-xs text-slate-400 font-bold">/mo</span>
                      </div>
                    </div>
                    <div className="bg-blue-50 dark:bg-blue-500/10 px-3 py-1.5 rounded-xl border border-blue-100 dark:border-blue-500/20">
                       <span className="text-[10px] font-black text-blue-600 dark:text-blue-400 uppercase tracking-widest">{room.type}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <Link 
                      to={`/tenant/room/${room.id}`}
                      className="flex items-center justify-center gap-2 py-3.5 bg-slate-100 dark:bg-slate-900 hover:bg-blue-600 hover:text-white text-slate-700 dark:text-slate-300 font-black rounded-2xl text-xs transition-all duration-300"
                    >
                      {t('ViewDetails') || 'View Details'} <ArrowRight size={14} />
                    </Link>
                    <Link 
                      to={`/tenant/booking?room=${room.id}`}
                      className="flex items-center justify-center gap-2 py-3.5 bg-blue-600 text-white font-black rounded-2xl text-xs shadow-lg shadow-blue-600/20 hover:scale-[1.02] active:scale-95 transition-all"
                    >
                      <Sparkles size={14} /> {t('BookNow') || 'Book Now'}
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
