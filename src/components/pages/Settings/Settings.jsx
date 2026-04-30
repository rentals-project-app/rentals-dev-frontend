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
  Send,
  Palette,
  Activity
} from 'lucide-react';
import { useTheme } from '../../../context/ThemeContext';
import { useLanguage } from '../../../i18n/LanguageContext';
import { useNotification } from '../../../context/NotificationContext';
import { useUser } from '../../../context/UserContext';
import TelegramSettings from './TelegramSettings';
import config from '../../../config/config';

const Settings = () => {
  const [activeTab, setActiveTab] = useState('profile');
  const { theme, toggleTheme, accentColor, setAccentColor } = useTheme();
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
    { id: 'profile', label: t('Profile'), icon: User, color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-900/20' },
    { id: 'security', label: t('Security'), icon: Lock, color: 'text-rose-500', bg: 'bg-rose-50 dark:bg-rose-900/20' },
    { id: 'notifications', label: t('Notifications'), icon: Bell, color: 'text-amber-500', bg: 'bg-amber-50 dark:bg-amber-900/20' },
    { id: 'appearance', label: t('Appearance'), icon: Palette, color: 'text-purple-500', bg: 'bg-purple-50 dark:bg-purple-900/20' },
    { id: 'telegram', label: 'Telegram', icon: Send, color: 'text-cyan-500', bg: 'bg-cyan-50 dark:bg-cyan-900/20' },
    { id: 'system', label: t('System'), icon: Globe, color: 'text-emerald-500', bg: 'bg-emerald-50 dark:bg-emerald-900/20' },
  ];

  const renderContent = () => {
    if (userLoading) {
      return (
        <div className="flex flex-col items-center justify-center py-20 text-slate-400">
          <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-sm font-medium">{t('LoadingUserDetails')}</p>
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
                    <span className="px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-lg text-xs font-black uppercase tracking-wider">Account Admin</span>
                    <div className="flex items-center gap-2 px-3 py-1 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-lg text-xs font-black uppercase tracking-wider">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.8)]" />
                      Online Now
                    </div>
                  </div>
                </div>
                <div className="mt-6 flex flex-wrap gap-6 text-sm">
                  <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                    <div className="p-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg"><Activity size={14} /></div>
                    <span className="font-bold">Last Activity: Just now</span>
                  </div>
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
                  <h3 className="text-base font-bold text-slate-800 dark:text-white">{t('BasicInformation')}</h3>
                </div>
                <div className="grid gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 ml-1">{t('FullName')}</label>
                    <input 
                      type="text" 
                      value={formData.name} 
                      onChange={e => setFormData({...formData, name: e.target.value})}
                      placeholder={t('EnterFullName')}
                      className="w-full px-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 focus:outline-none dark:text-white transition-all shadow-sm text-sm" 
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 ml-1">{t('EmailAddress')}</label>
                    <input 
                      type="email" 
                      value={formData.email} 
                      onChange={e => setFormData({...formData, email: e.target.value})}
                      placeholder={t('ExampleEmail')}
                      className="w-full px-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 focus:outline-none dark:text-white transition-all shadow-sm text-sm" 
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 ml-1">{t('PhoneNumber')}</label>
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
                    <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 ml-1">{t('IdCard')}</label>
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
                  <h3 className="text-base font-bold text-slate-800 dark:text-white">{t('AdditionalContext')}</h3>
                </div>
                <div className="grid gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 ml-1">{t('GenderPreference')}</label>
                    <div className="flex gap-2">
                      {['male', 'female', 'other'].map((g) => (
                        <button
                          key={g}
                          onClick={() => setFormData({...formData, gender: g})}
                          className={`flex-1 py-2.5 rounded-xl border-2 font-bold transition-all flex items-center justify-center gap-2 text-xs ${formData.gender === g ? 'bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-500/20' : 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:border-blue-100'}`}
                        >
                          <span className="capitalize">{t(`Gender${g.charAt(0).toUpperCase() + g.slice(1)}`)}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 ml-1">{t('DateOfBirth')}</label>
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
                    <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 ml-1">{t('HomeAddress')}</label>
                    <div className="relative group">
                      <MapPin size={14} className="absolute left-3.5 top-3 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                      <textarea 
                        rows={3}
                        value={formData.address} 
                        onChange={e => setFormData({...formData, address: e.target.value})}
                        placeholder={t('Location')}
                        className="w-full pl-10 pr-4 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 focus:outline-none dark:text-white transition-all shadow-sm resize-none text-sm" 
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 ml-1">{t('EmergencyContactInfo')}</label>
                    <div className="relative group">
                      <UsersIcon size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                      <input 
                        type="text" 
                        value={formData.emergency_contact} 
                        onChange={e => setFormData({...formData, emergency_contact: e.target.value})}
                        placeholder={t('EmergencyContact')}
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
              <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-4">{t('PasswordSecurity')}</h3>
              <div className="grid gap-4">
                <div className="space-y-1 max-w-sm">
                  <label className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">{t('CurrentPassword')}</label>
                  <input type="password" placeholder="••••••••" className="w-full px-4 py-2 rounded-lg bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-blue-500/10 focus:outline-none dark:text-white transition-all text-sm" />
                </div>
                <div className="space-y-1 max-w-sm">
                  <label className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">{t('NewPassword')}</label>
                  <input type="password" placeholder="••••••••" className="w-full px-4 py-2 rounded-lg bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-blue-500/10 focus:outline-none dark:text-white transition-all text-sm" />
                </div>
              </div>
            </div>
            
            <div className="pt-4 border-t border-slate-100 dark:border-slate-700">
              <h3 className="text-base font-bold text-slate-800 dark:text-white mb-3">{t('TwoFactorAuth')}</h3>
              <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-rose-100 dark:bg-rose-900/30 text-rose-500 rounded-lg shadow-sm">
                    <Smartphone size={20} />
                  </div>
                  <div>
                    <p className="font-bold text-sm text-slate-800 dark:text-white">{t('AuthenticatorApp')}</p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">{t('ProtectAccount')}</p>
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
      case 'appearance': {
        const accentOptions = [
          { id: 'blue',    label: t('ColorBlue')    || 'Ocean Blue',    hex: '#3b82f6', shadow: 'rgba(59,130,246,0.35)' },
          { id: 'violet',  label: t('ColorViolet')  || 'Royal Violet',  hex: '#8b5cf6', shadow: 'rgba(139,92,246,0.35)' },
          { id: 'indigo',  label: t('ColorIndigo')  || 'Deep Indigo',   hex: '#6366f1', shadow: 'rgba(99,102,241,0.35)' },
          { id: 'emerald', label: t('ColorEmerald') || 'Forest Green',  hex: '#10b981', shadow: 'rgba(16,185,129,0.35)' },
          { id: 'cyan',    label: t('ColorCyan')    || 'Electric Cyan', hex: '#06b6d4', shadow: 'rgba(6,182,212,0.35)'  },
          { id: 'rose',    label: t('ColorRose')    || 'Cherry Rose',   hex: '#f43f5e', shadow: 'rgba(244,63,94,0.35)'  },
          { id: 'amber',   label: t('ColorAmber')   || 'Golden Amber',  hex: '#f59e0b', shadow: 'rgba(245,158,11,0.35)' },
          { id: 'orange',  label: t('ColorOrange')  || 'Sunset Orange', hex: '#f97316', shadow: 'rgba(249,115,22,0.35)' },
        ];
        const activeAccent = accentOptions.find(o => o.id === accentColor) || accentOptions[0];

        return (
          <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">

            {/* ── Header ── */}
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-50 dark:bg-purple-900/20 text-purple-500 rounded-xl shadow-sm">
                <Palette size={20} />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-800 dark:text-white">{t('Appearance')}</h3>
                <p className="text-xs text-slate-400 dark:text-slate-500 font-medium">{t('VisualPrefs')}</p>
              </div>
            </div>

            {/* ── Theme Mode ── */}
            <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800">
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500 mb-4">
                {t('LightMode')} / {t('DarkMode')}
              </p>
              <div className="grid grid-cols-2 gap-3">
                {/* Light */}
                <button
                  onClick={() => theme !== 'light' && toggleTheme()}
                  className={`relative flex flex-col items-center gap-3 p-5 rounded-2xl border-2 transition-all duration-200 overflow-hidden group ${
                    theme === 'light'
                      ? 'border-blue-500 bg-white dark:bg-slate-800 shadow-lg shadow-blue-500/10'
                      : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-600'
                  }`}
                >
                  {theme === 'light' && (
                    <span className="absolute top-2.5 right-2.5 w-4 h-4 rounded-full bg-blue-500 flex items-center justify-center">
                      <Check size={9} className="text-white" strokeWidth={3} />
                    </span>
                  )}
                  <div className={`p-3 rounded-xl transition-all ${theme === 'light' ? 'bg-gradient-to-br from-amber-400 to-orange-400 text-white shadow-lg shadow-amber-400/30' : 'bg-slate-100 dark:bg-slate-800 text-slate-400 group-hover:bg-slate-200 dark:group-hover:bg-slate-700'}`}>
                    <Sun size={22} />
                  </div>
                  <p className={`text-xs font-black uppercase tracking-widest ${theme === 'light' ? 'text-blue-600 dark:text-blue-400' : 'text-slate-500 dark:text-slate-400'}`}>
                    {t('LightMode')}
                  </p>
                  {/* Mini preview */}
                  <div className="w-full h-6 rounded-lg bg-gradient-to-r from-slate-100 to-slate-50 border border-slate-200 flex items-center px-2 gap-1.5">
                    <div className="w-2 h-2 rounded-full bg-amber-400" />
                    <div className="flex-1 h-1 rounded-full bg-slate-200" />
                    <div className="w-4 h-1 rounded-full bg-blue-400" />
                  </div>
                </button>

                {/* Dark */}
                <button
                  onClick={() => theme !== 'dark' && toggleTheme()}
                  className={`relative flex flex-col items-center gap-3 p-5 rounded-2xl border-2 transition-all duration-200 overflow-hidden group ${
                    theme === 'dark'
                      ? 'border-blue-500 bg-white dark:bg-slate-800 shadow-lg shadow-blue-500/10'
                      : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-600'
                  }`}
                >
                  {theme === 'dark' && (
                    <span className="absolute top-2.5 right-2.5 w-4 h-4 rounded-full bg-blue-500 flex items-center justify-center">
                      <Check size={9} className="text-white" strokeWidth={3} />
                    </span>
                  )}
                  <div className={`p-3 rounded-xl transition-all ${theme === 'dark' ? 'bg-gradient-to-br from-slate-700 to-slate-900 text-indigo-300 shadow-lg shadow-slate-900/50' : 'bg-slate-100 dark:bg-slate-800 text-slate-400 group-hover:bg-slate-200 dark:group-hover:bg-slate-700'}`}>
                    <Moon size={22} />
                  </div>
                  <p className={`text-xs font-black uppercase tracking-widest ${theme === 'dark' ? 'text-blue-600 dark:text-blue-400' : 'text-slate-500 dark:text-slate-400'}`}>
                    {t('DarkMode')}
                  </p>
                  {/* Mini preview */}
                  <div className="w-full h-6 rounded-lg bg-gradient-to-r from-slate-800 to-slate-700 border border-slate-600 flex items-center px-2 gap-1.5">
                    <div className="w-2 h-2 rounded-full bg-indigo-400" />
                    <div className="flex-1 h-1 rounded-full bg-slate-600" />
                    <div className="w-4 h-1 rounded-full bg-blue-400" />
                  </div>
                </button>
              </div>
            </div>

            {/* ── Accent Color ── */}
            <div className="pt-2 border-t border-slate-100 dark:border-slate-700 space-y-4">
              <div className="flex items-center gap-3">
                <div className="p-1.5 bg-purple-50 dark:bg-purple-900/20 text-purple-500 rounded-lg">
                  <Palette size={14} />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-800 dark:text-white">{t('AccentColor') || 'Accent Color'}</h4>
                  <p className="text-[11px] text-slate-400 font-medium">{t('AccentColorDesc') || 'Applies to buttons, links, and highlights.'}</p>
                </div>
                {/* Active color indicator */}
                <div className="ml-auto flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: activeAccent.hex }} />
                  <span className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">
                    {activeAccent.label.split(' ')[0]}
                  </span>
                </div>
              </div>

              {/* Color grid */}
              <div className="grid grid-cols-4 sm:grid-cols-8 gap-2.5">
                {accentOptions.map((opt) => {
                  const isActive = accentColor === opt.id;
                  return (
                    <button
                      key={opt.id}
                      onClick={() => setAccentColor(opt.id)}
                      title={opt.label}
                      className={`group relative flex flex-col items-center gap-2 p-2 rounded-2xl border-2 transition-all duration-200 ${
                        isActive
                          ? 'border-slate-300 dark:border-slate-500 bg-white dark:bg-slate-800 shadow-md scale-110'
                          : 'border-transparent hover:border-slate-200 dark:hover:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/40 hover:scale-105'
                      }`}
                    >
                      <div
                        className="w-10 h-10 rounded-xl transition-transform group-hover:scale-105"
                        style={{
                          backgroundColor: opt.hex,
                          boxShadow: isActive ? `0 6px 18px ${opt.shadow}` : 'none'
                        }}
                      />
                      {isActive && (
                        <div
                          className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full flex items-center justify-center shadow"
                          style={{ backgroundColor: opt.hex }}
                        >
                          <Check size={9} className="text-white" strokeWidth={3} />
                        </div>
                      )}
                      <span className={`text-[10px] font-black leading-tight text-center uppercase tracking-tight ${
                        isActive ? 'text-slate-700 dark:text-slate-200' : 'text-slate-400 dark:text-slate-600'
                      }`}>
                        {opt.label.split(' ')[0]}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Live preview */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ backgroundColor: activeAccent.hex }} />
                  Live Preview
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    className="px-4 py-2 text-white text-xs font-bold rounded-xl shadow-lg transition-all hover:opacity-90"
                    style={{ backgroundColor: activeAccent.hex, boxShadow: `0 4px 14px ${activeAccent.shadow}` }}
                  >
                    Primary Button
                  </button>
                  <button
                    className="px-4 py-2 border-2 text-xs font-bold rounded-xl transition-all hover:opacity-80"
                    style={{ borderColor: activeAccent.hex, color: activeAccent.hex }}
                  >
                    Outline
                  </button>
                  <span
                    className="px-3 py-1 text-xs font-bold rounded-lg"
                    style={{ backgroundColor: `${activeAccent.hex}20`, color: activeAccent.hex }}
                  >
                    Badge
                  </span>
                  <div className="flex items-center gap-1.5 text-xs font-bold" style={{ color: activeAccent.hex }}>
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: activeAccent.hex }} />
                    Active Link
                  </div>
                </div>
              </div>
            </div>

            {/* ── Language / Region ── */}
            <div className="pt-2 border-t border-slate-100 dark:border-slate-700 space-y-4">
              <div className="flex items-center gap-3">
                <div className="p-1.5 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-500 rounded-lg">
                  <Globe size={14} />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-800 dark:text-white">{t('Regional')}</h4>
                  <p className="text-[11px] text-slate-400 font-medium">Interface display language</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { id: 'en', label: 'English', sublabel: 'United States', flag: '🇺🇸' },
                  { id: 'kh', label: 'ខ្មែរ', sublabel: 'Cambodia', flag: '🇰🇭' }
                ].map((lang) => (
                  <button
                    key={lang.id}
                    onClick={() => setLanguage(lang.id)}
                    className={`relative flex items-center gap-4 p-4 rounded-2xl border-2 transition-all text-left group ${
                      language === lang.id
                        ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-900/10 shadow-md shadow-blue-500/10'
                        : 'border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-200 dark:hover:border-slate-700'
                    }`}
                  >
                    {language === lang.id && (
                      <span className="absolute top-2.5 right-2.5 w-4 h-4 rounded-full bg-blue-500 flex items-center justify-center">
                        <Check size={9} className="text-white" strokeWidth={3} />
                      </span>
                    )}
                    <span className="text-3xl leading-none">{lang.flag}</span>
                    <div>
                      <p className={`text-sm font-black ${language === lang.id ? 'text-blue-600 dark:text-blue-400' : 'text-slate-700 dark:text-slate-300'}`}>
                        {lang.label}
                      </p>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{lang.sublabel}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

          </div>
        );
      }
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
            <p className="text-xl font-black tracking-tight">{t('ComingSoon')}</p>
            <p className="text-sm font-medium mt-1">{t('FeatureDevelopment')}</p>
          </div>
        );
    }
  };

  return (
    <div className="w-full p-4 md:p-6 lg:p-8 space-y-4 animate-in fade-in duration-500 pb-20">
      {/* Top Header with Save Button */}
      <div className="flex items-center justify-between pb-2 border-b-2 border-slate-50 dark:border-slate-800/50">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-800 dark:text-white tracking-tight">{t('Settings')}</h2>
          <p className="text-slate-500 dark:text-slate-400 font-medium text-xs">{t('SettingsSubtitle')}</p>
        </div>
        <button 
          onClick={handleSave}
          disabled={saving}
          className="px-4 sm:px-6 py-2.5 min-h-[44px] bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold text-sm rounded-xl shadow-lg shadow-blue-500/20 transition-all flex items-center gap-2.5 active:scale-95"
        >
          {saving ? (
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <Check size={18} />
          )}
          <span className="hidden sm:inline">{saving ? t('Processing') : t('SaveProfile')}</span>
          <span className="sm:hidden">{saving ? '...' : t('Save') || 'Save'}</span>
        </button>
      </div>

      <div className="flex flex-col lg:flex-row gap-4">
        {/* Navigation - horizontal scroll on mobile, vertical on lg */}
        <div className="lg:w-48 flex-shrink-0">
          {/* Mobile: horizontal scrollable pills */}
          <div className="flex lg:hidden gap-2 overflow-x-auto pb-2 no-scrollbar">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-shrink-0 flex items-center gap-2 px-3 py-2.5 min-h-[44px] rounded-xl transition-all ${
                  activeTab === tab.id 
                    ? 'bg-blue-600 text-white shadow-xl shadow-blue-500/20' 
                    : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400'
                }`}
              >
                <tab.icon size={14} className={activeTab === tab.id ? 'text-white' : 'text-slate-400'} />
                <span className="font-bold text-xs whitespace-nowrap">{tab.label}</span>
              </button>
            ))}
          </div>
          {/* Desktop: vertical list */}
          <div className="hidden lg:block space-y-1">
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
                  <span className="font-bold text-xs">{tab.label}</span>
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
                {t('LogoutSession')}
              </button>
            </div>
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
