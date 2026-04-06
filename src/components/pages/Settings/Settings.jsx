import React, { useState, useRef } from 'react';
import { 
  User, 
  Lock, 
  Bell, 
  Moon, 
  Globe, 
  Smartphone, 
  Shield, 
  LogOut,
  Camera,
  Check,
  ChevronRight,
  Sun,
  IdCard,
  Phone,
  MapPin,
  Calendar,
  Users as UsersIcon,
  Send
} from 'lucide-react';
import { useTheme } from '../../../context/ThemeContext';
import { useLanguage } from '../../../i18n/LanguageContext';
import { useNotification } from '../../../context/NotificationContext';
import { useUser } from '../../../context/UserContext';
import TelegramSettings from './TelegramSettings';
import config from '../../../config/config';

const Settings = () => {
  const [activeTab, setActiveTab] = useState('profile');
  const { theme, toggleTheme } = useTheme();
  const { language, setLanguage, t } = useLanguage();
  const { notify } = useNotification();
  const { currentUser, loading: userLoading, refreshUser, logout } = useUser();
  const fileInputRef = useRef(null);

  const [saving, setSaving] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    id_card: '',
    gender: 'other',
    date_of_birth: '',
    emergency_contact: '',
    avatar: null
  });

  // Load user data into form
  React.useEffect(() => {
    if (currentUser) {
      setFormData({
        name: currentUser.name || '',
        email: currentUser.email || '',
        phone: currentUser.phone || '',
        address: currentUser.address || '',
        id_card: currentUser.id_card || '',
        gender: currentUser.gender || 'other',
        date_of_birth: currentUser.date_of_birth?.split('T')[0] || '',
        emergency_contact: currentUser.emergency_contact || '',
        avatar: null
      });
      setAvatarPreview(currentUser.avatar_url ? `${config.IMAGE_BASE_URL}/${currentUser.avatar_url}` : null);
    }
  }, [currentUser]);

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData({ ...formData, avatar: file });
      const reader = new FileReader();
      reader.onloadend = () => setAvatarPreview(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async () => {
    if (!currentUser) return;
    setSaving(true);
    try {
      // 1. Update basic user info
      const userRes = await fetch(`${config.API_BASE_URL}/users/${currentUser.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
        }),
      });

      if (!userRes.ok) throw new Error('Failed to update user info');

      // 2. Update profile info (including Avatar)
      const profileFormData = new FormData();
      profileFormData.append('address', formData.address);
      profileFormData.append('id_card', formData.id_card);
      profileFormData.append('gender', formData.gender);
      profileFormData.append('date_of_birth', formData.date_of_birth);
      profileFormData.append('emergency_contact', formData.emergency_contact);
      if (formData.avatar) {
        profileFormData.append('avatar', formData.avatar);
      }

      const profileRes = await fetch(`${config.API_BASE_URL}/user-profiles/user/${currentUser.id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: profileFormData,
      });

      if (!profileRes.ok) throw new Error('Failed to update profile info');

      notify(t('SettingsSaved') || 'Settings saved successfully!');
      refreshUser();
    } catch (error) {
      console.error('Error saving settings:', error);
      notify(t('SettingsError') || 'Error saving settings. Please try again.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User, color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-900/20' },
    { id: 'security', label: 'Security', icon: Lock, color: 'text-rose-500', bg: 'bg-rose-50 dark:bg-rose-900/20' },
    { id: 'notifications', label: 'Notifications', icon: Bell, color: 'text-amber-500', bg: 'bg-amber-50 dark:bg-amber-900/20' },
    { id: 'appearance', label: 'Appearance', icon: Moon, color: 'text-purple-500', bg: 'bg-purple-50 dark:bg-purple-900/20' },
    { id: 'telegram', label: 'Telegram', icon: Send, color: 'text-cyan-500', bg: 'bg-cyan-50 dark:bg-cyan-900/20' },
    { id: 'system', label: 'System', icon: Globe, color: 'text-emerald-500', bg: 'bg-emerald-50 dark:bg-emerald-900/20' },
  ];

  const renderContent = () => {
    if (userLoading) {
      return (
        <div className="flex flex-col items-center justify-center py-20 text-slate-400">
          <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-sm font-medium">Loading user details...</p>
        </div>
      );
    }
    switch (activeTab) {
      case 'profile':
        return (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
            {/* Header / Avatar (Expanded Version) */}
            <div className="flex flex-col md:flex-row gap-8 items-center md:items-start p-6 rounded-2xl bg-gradient-to-br from-slate-50 to-white dark:from-slate-900/50 dark:to-slate-900 border border-slate-100 dark:border-slate-800 shadow-sm relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full -translate-y-16 translate-x-16 transition-transform group-hover:scale-125" />
              <div className="relative z-10">
                <div className="w-28 h-28 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white text-4xl font-black shadow-2xl overflow-hidden border-4 border-white dark:border-slate-800 ring-8 ring-blue-500/5">
                  {avatarPreview ? (
                    <img src={avatarPreview} alt="Avatar" className="w-full h-full object-cover" />
                  ) : (
                    formData.name?.charAt(0).toUpperCase() || 'U'
                  )}
                </div>
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute -bottom-2 -right-2 p-2 bg-white dark:bg-slate-700 rounded-xl shadow-xl border border-slate-100 dark:border-slate-600 text-blue-600 dark:text-blue-400 hover:scale-110 active:scale-95 transition-all z-10"
                >
                  <Camera size={18} />
                </button>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleAvatarChange} 
                  accept="image/*" 
                  className="hidden" 
                />
              </div>
              <div className="flex-1 text-center md:text-left pt-2 z-10">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <h3 className="text-2xl font-black text-slate-800 dark:text-white tracking-tight">{formData.name}</h3>
                    <p className="text-slate-500 dark:text-slate-400 font-medium">{formData.email}</p>
                  </div>
                  <div className="flex flex-wrap gap-2 justify-center md:justify-start">
                    <span className="px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-lg text-xs font-bold uppercase tracking-wider">Account Admin</span>
                    <span className="px-3 py-1 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-lg text-xs font-bold uppercase tracking-wider">Active Status</span>
                  </div>
                </div>
                <div className="mt-6 flex flex-wrap gap-6 text-sm">
                  <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                    <div className="p-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg"><Phone size={14} /></div>
                    <span className="font-bold">{formData.phone || 'N/A'}</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                    <div className="p-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg"><Calendar size={14} /></div>
                    <span className="font-bold">{formData.date_of_birth || 'N/A'}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Basic Info Section */}
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 bg-blue-50 dark:bg-blue-900/20 text-blue-500 rounded-lg">
                    <User size={16} />
                  </div>
                  <h3 className="text-base font-bold text-slate-800 dark:text-white">Basic Information</h3>
                </div>
                <div className="grid gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 ml-1">Full Name</label>
                    <input 
                      type="text" 
                      value={formData.name} 
                      onChange={e => setFormData({...formData, name: e.target.value})}
                      placeholder="Enter your full name"
                      className="w-full px-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 focus:outline-none dark:text-white transition-all shadow-sm text-sm" 
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 ml-1">Email Address</label>
                    <input 
                      type="email" 
                      value={formData.email} 
                      onChange={e => setFormData({...formData, email: e.target.value})}
                      placeholder="name@company.com"
                      className="w-full px-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 focus:outline-none dark:text-white transition-all shadow-sm text-sm" 
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 ml-1">Phone Number</label>
                    <div className="relative group">
                      <Phone size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                      <input 
                        type="text" 
                        value={formData.phone} 
                        onChange={e => setFormData({...formData, phone: e.target.value})}
                        placeholder="+255..."
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 focus:outline-none dark:text-white transition-all shadow-sm text-sm" 
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 ml-1">Identity Card (ID)</label>
                    <div className="relative group">
                      <IdCard size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                      <input 
                        type="text" 
                        value={formData.id_card} 
                        onChange={e => setFormData({...formData, id_card: e.target.value})}
                        placeholder="ID Number"
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 focus:outline-none dark:text-white transition-all shadow-sm text-sm" 
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Additional Details Section */}
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-500 rounded-lg">
                    <Shield size={16} />
                  </div>
                  <h3 className="text-base font-bold text-slate-800 dark:text-white">Additional Details</h3>
                </div>
                <div className="grid gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 ml-1">Gender Preference</label>
                    <div className="flex gap-2">
                      {['male', 'female', 'other'].map((g) => (
                        <button
                          key={g}
                          onClick={() => setFormData({...formData, gender: g})}
                          className={`flex-1 py-2.5 rounded-xl border-2 font-bold transition-all flex items-center justify-center gap-2 text-xs ${formData.gender === g ? 'bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-500/20' : 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:border-blue-100'}`}
                        >
                          <span className="capitalize">{g}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 ml-1">Date of Birth</label>
                    <div className="relative group">
                      <Calendar size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                      <input 
                        type="date" 
                        value={formData.date_of_birth} 
                        onChange={e => setFormData({...formData, date_of_birth: e.target.value})}
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 focus:outline-none dark:text-white transition-all shadow-sm text-sm" 
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 ml-1">Home Address / Location</label>
                    <div className="relative group">
                      <MapPin size={14} className="absolute left-3.5 top-3 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                      <textarea 
                        rows={3}
                        value={formData.address} 
                        onChange={e => setFormData({...formData, address: e.target.value})}
                        placeholder="123 Street Name, City, Country"
                        className="w-full pl-10 pr-4 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 focus:outline-none dark:text-white transition-all shadow-sm resize-none text-sm" 
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 ml-1">Emergency Contact Info</label>
                    <div className="relative group">
                      <UsersIcon size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                      <input 
                        type="text" 
                        value={formData.emergency_contact} 
                        onChange={e => setFormData({...formData, emergency_contact: e.target.value})}
                        placeholder="Jane Doe: +123 456 789"
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 focus:outline-none dark:text-white transition-all shadow-sm text-sm" 
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      case 'security':
        return (
          <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
            <div>
              <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-4">Password & Security</h3>
              <div className="grid gap-4">
                <div className="space-y-1 max-w-sm">
                  <label className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Current Password</label>
                  <input type="password" placeholder="••••••••" className="w-full px-4 py-2 rounded-lg bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-blue-500/10 focus:outline-none dark:text-white transition-all text-sm" />
                </div>
                <div className="space-y-1 max-w-sm">
                  <label className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">New Password</label>
                  <input type="password" placeholder="••••••••" className="w-full px-4 py-2 rounded-lg bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-blue-500/10 focus:outline-none dark:text-white transition-all text-sm" />
                </div>
              </div>
            </div>
            
            <div className="pt-4 border-t border-slate-100 dark:border-slate-700">
              <h3 className="text-base font-bold text-slate-800 dark:text-white mb-3">Two-Factor Auth</h3>
              <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-rose-100 dark:bg-rose-900/30 text-rose-500 rounded-lg shadow-sm">
                    <Smartphone size={20} />
                  </div>
                  <div>
                    <p className="font-bold text-sm text-slate-800 dark:text-white">Authenticator App</p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Protect your account</p>
                  </div>
                </div>
                <label className="relative inline-flex items-center cursor-pointer scale-100">
                  <input type="checkbox" className="sr-only peer" />
                  <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
                </label>
              </div>
            </div>
          </div>
        );
      case 'appearance':
        return (
          <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
            <div>
              <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-4">Visual Prefs</h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <button 
                  onClick={() => toggleTheme()}
                  className={`p-4 rounded-xl border-2 transition-all flex flex-col items-center gap-3 group ${theme === 'light' ? 'border-blue-600 bg-blue-50/50 dark:bg-blue-900/10 ring-4 ring-blue-500/5' : 'border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-blue-100'}`}
                >
                  <div className={`p-3 rounded-xl transition-colors ${theme === 'light' ? 'bg-blue-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-400 group-hover:text-blue-500'}`}>
                    <Sun size={24} />
                  </div>
                  <div className="text-center">
                    <p className={`text-sm font-bold ${theme === 'light' ? 'text-blue-600' : 'text-slate-700 dark:text-slate-300'}`}>Light Mode</p>
                  </div>
                </button>
                <button 
                  onClick={() => toggleTheme()}
                  className={`p-4 rounded-xl border-2 transition-all flex flex-col items-center gap-3 group ${theme === 'dark' ? 'border-blue-600 bg-blue-50/50 dark:bg-blue-900/10 ring-4 ring-blue-500/5' : 'border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-blue-100'}`}
                >
                  <div className={`p-3 rounded-xl transition-colors ${theme === 'dark' ? 'bg-blue-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-400 group-hover:text-blue-500'}`}>
                    <Moon size={24} />
                  </div>
                  <div className="text-center">
                    <p className={`text-sm font-bold ${theme === 'dark' ? 'text-blue-600' : 'text-slate-700 dark:text-slate-300'}`}>Dark Mode</p>
                  </div>
                </button>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 dark:border-slate-700">
              <h3 className="text-base font-bold text-slate-800 dark:text-white mb-4">Regional</h3>
              <div className="flex flex-wrap gap-2 text-xs">
                {[
                  { id: 'en', label: 'English (US)', flag: '🇺🇸' },
                  { id: 'kh', label: 'Khmer (KH)', flag: '🇰🇭' }
                ].map((lang) => (
                  <button 
                    key={lang.id}
                    onClick={() => setLanguage(lang.id)}
                    className={`px-4 py-2 rounded-lg font-bold transition-all border-2 flex items-center gap-2 ${language === lang.id ? 'bg-blue-600 border-blue-600 text-white shadow-md' : 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-blue-100'}`}
                  >
                    <span className="text-lg">{lang.flag}</span>
                    {lang.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        );
      case 'telegram':
        return (
          <div className="animate-in fade-in slide-in-from-right-4 duration-300">
            <TelegramSettings />
          </div>
        );
      default:
        return (
          <div className="flex flex-col items-center justify-center py-20 text-slate-400 opacity-50">
            <Smartphone size={64} className="mb-6 animate-pulse" />
            <p className="text-xl font-black tracking-tight">COMING SOON</p>
            <p className="text-sm font-medium mt-1">This feature is under active development</p>
          </div>
        );
    }
  };

  return (
    <div className="p-2 md:pl-2 md:pr-6 md:py-6 space-y-4 animate-in fade-in duration-500 max-w-6xl mx-auto">
      {/* Top Header with Save Button */}
      <div className="flex items-center justify-between pb-2 border-b-2 border-slate-50 dark:border-slate-800/50">
        <div>
          <h2 className="text-2xl font-black text-slate-800 dark:text-white tracking-tight">Settings</h2>
          <p className="text-slate-500 dark:text-slate-400 font-medium text-xs">Configure your rentals account & preferences.</p>
        </div>
        <button 
          onClick={handleSave}
          disabled={saving}
          className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold text-sm rounded-xl shadow-lg shadow-blue-500/20 transition-all flex items-center gap-2.5 active:scale-95"
        >
          {saving ? (
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <Check size={18} />
          )}
          {saving ? 'Saving...' : 'Save Profile'}
        </button>
      </div>

      <div className="flex flex-col lg:flex-row gap-4">
        {/* Navigation - Left Side */}
        <div className="lg:w-48 flex-shrink-0 space-y-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-all group ${
                activeTab === tab.id 
                  ? 'bg-blue-600 text-white shadow-xl shadow-blue-500/20' 
                  : 'hover:bg-white dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <div className={`p-1.5 rounded-lg transition-all ${activeTab === tab.id ? 'bg-white/20' : 'bg-slate-100 dark:bg-slate-700'}`}>
                  <tab.icon size={14} className={activeTab === tab.id ? 'text-white' : 'text-slate-400'} />
                </div>
                <span className="font-bold text-xs">
                  {tab.label}
                </span>
              </div>
              <ChevronRight size={12} className={`transition-all ${activeTab === tab.id ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-2'}`} />
            </button>
          ))}
          
          <div className="pt-4 px-1 mt-4 border-t border-slate-100 dark:border-slate-800">
            <button 
              onClick={logout}
              className="w-full flex items-center gap-2 text-rose-500 font-bold text-xs hover:translate-x-1 transition-transform p-3 rounded-xl hover:bg-rose-50 dark:hover:bg-rose-900/10"
            >
              <div className="p-1.5 bg-rose-50 dark:bg-rose-900/20 rounded-lg">
                <LogOut size={14} />
              </div>
              Logout Session
            </button>
          </div>
        </div>

        {/* Content Area - Expanded Information */}
        <div className="flex-1 bg-white dark:bg-slate-800 rounded-3xl border border-slate-100 dark:border-slate-700 p-6 md:p-8 shadow-sm transition-colors">
          {renderContent()}
        </div>
      </div>
    </div>
  );
};

export default Settings;
