import React, { useState, useRef } from 'react';
import { User, Lock, Moon, Sun, Globe, LogOut, Camera, Check, Phone, IdCard, MapPin, Calendar, Users as UsersIcon, Shield, Palette } from 'lucide-react';
import { useTheme } from '../../../../context/ThemeContext';
import { useLanguage } from '../../../../i18n/LanguageContext';
import { useNotification } from '../../../../context/NotificationContext';
import { useUser } from '../../../../context/UserContext';
import config from '../../../../config/config';

export default function TenantSettings() {
  const { theme, toggleTheme } = useTheme();
  const { language, setLanguage, t } = useLanguage();
  const { notify } = useNotification();
  const { currentUser, refreshUser, logout } = useUser();
  const fileInputRef = useRef(null);

  const [saving, setSaving] = useState(false);
  const [activeSection, setActiveSection] = useState('profile');
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [formData, setFormData] = useState({
    name: '', email: '', phone: '', address: '', id_card: '',
    gender: 'other', date_of_birth: '', emergency_contact: '', avatar: null,
    currentPassword: '', newPassword: '', confirmPassword: ''
  });

  React.useEffect(() => {
    if (currentUser) {
      setFormData(f => ({
        ...f,
        name: currentUser.name || '',
        email: currentUser.email || '',
        phone: currentUser.phone || '',
        address: currentUser.address || '',
        id_card: currentUser.id_card || '',
        gender: currentUser.gender || 'other',
        date_of_birth: currentUser.date_of_birth?.split('T')[0] || '',
        emergency_contact: currentUser.emergency_contact || '',
      }));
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
      const token = localStorage.getItem('token');
      const userRes = await fetch(`${config.API_BASE_URL}/users/${currentUser.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ name: formData.name, email: formData.email, phone: formData.phone }),
      });
      if (!userRes.ok) throw new Error('Failed to update user info');

      const profileFormData = new FormData();
      profileFormData.append('address', formData.address);
      profileFormData.append('id_card', formData.id_card);
      profileFormData.append('gender', formData.gender);
      profileFormData.append('date_of_birth', formData.date_of_birth);
      profileFormData.append('emergency_contact', formData.emergency_contact);
      if (formData.avatar) profileFormData.append('avatar', formData.avatar);

      await fetch(`${config.API_BASE_URL}/user-profiles/user/${currentUser.id}`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` },
        body: profileFormData,
      });

      notify('Profile saved successfully!');
      refreshUser();
    } catch (err) {
      console.error(err);
      notify('Error saving profile', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async () => {
    const pw = formData.newPassword;
    if (!pw || pw.length < 6) {
      return notify('Password must be at least 6 characters', 'error');
    }
    if (!/[A-Z]/.test(pw)) {
      return notify('Password must contain an uppercase letter', 'error');
    }
    if (!/[a-z]/.test(pw)) {
      return notify('Password must contain a lowercase letter', 'error');
    }
    if (!/[0-9]/.test(pw)) {
      return notify('Password must contain a number', 'error');
    }
    if (formData.newPassword !== formData.confirmPassword) {
      return notify('Passwords do not match', 'error');
    }
    setSaving(true);
    try {
      const res = await fetch(`${config.API_BASE_URL}/auth/change-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${localStorage.getItem('token')}` },
        body: JSON.stringify({ currentPassword: formData.currentPassword, newPassword: formData.newPassword, confirmPassword: formData.confirmPassword }),
      });
      if (res.ok) {
        notify('Password changed successfully!');
        setFormData(f => ({ ...f, currentPassword: '', newPassword: '', confirmPassword: '' }));
      } else {
        const data = await res.json();
        notify(data.message || 'Failed to change password', 'error');
      }
    } catch (err) {
      notify('Connection error', 'error');
    } finally {
      setSaving(false);
    }
  };

  const userRole = currentUser?.roles?.[0] || 'Tenant';
  const userInitial = formData.name?.charAt(0).toUpperCase() || 'T';

  const sections = [
    { id: 'profile', label: t('Profile'), icon: User },
    { id: 'security', label: t('Security'), icon: Shield },
    { id: 'appearance', label: t('Appearance'), icon: Palette },
  ];

  const inputClass = "w-full py-3 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700/50 text-sm text-slate-800 dark:text-slate-200 outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all placeholder:text-slate-300 dark:placeholder:text-slate-600";

  return (
    <div className="max-w-5xl mx-auto min-h-screen pb-10">
      {/* Hero Header */}
      <div className="relative bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 pt-10 pb-16 px-6 overflow-hidden">
        <div className="absolute top-0 right-0 w-40 h-40 bg-white/5 rounded-full -translate-y-1/3 translate-x-1/4 blur-2xl" />
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-indigo-400/10 rounded-full translate-y-1/3 -translate-x-1/4 blur-2xl" />
        <div className="relative z-10 animate-fade-in-down">
          <h1 className="text-2xl font-black text-white tracking-tight mb-1">{t('Settings')}</h1>
          <p className="text-blue-200/80 text-sm">{t('ManageAccount')}</p>
        </div>
      </div>

      {/* Avatar Card */}
      <div className="relative -mt-8 px-5 animate-fade-in-up stagger-1">
        <div className="bg-white dark:bg-slate-900/60 backdrop-blur-xl rounded-2xl shadow-premium-xl border border-slate-100 dark:border-white/[0.08] p-4 flex items-center gap-4">
          <div className="relative">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center text-white text-2xl font-black overflow-hidden shadow-xl shadow-blue-500/20">
              {avatarPreview ? (
                <img src={avatarPreview} alt="" className="w-full h-full object-cover" />
              ) : userInitial}
            </div>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="absolute -bottom-1 -right-1 w-7 h-7 bg-blue-600 rounded-lg flex items-center justify-center text-white shadow-lg shadow-blue-500/30 hover:bg-blue-500 transition-colors"
            >
              <Camera size={12} />
            </button>
            <input type="file" ref={fileInputRef} onChange={handleAvatarChange} accept="image/*" className="hidden" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-base font-bold text-slate-800 dark:text-white truncate">{formData.name || t('Tenant')}</p>
            <p className="text-xs text-slate-400 dark:text-slate-500 font-medium truncate">{formData.email}</p>
            <span className="inline-block mt-1.5 px-2 py-0.5 bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 rounded-lg text-[10px] font-bold uppercase tracking-wider">{userRole}</span>
          </div>
        </div>
      </div>

      {/* Section Tabs */}
      <div className="px-5 mt-5 animate-fade-in-up stagger-2">
        <div className="flex gap-2 bg-slate-100/80 dark:bg-slate-800/50 p-1.5 rounded-xl">
          {sections.map(s => (
            <button
              key={s.id}
              onClick={() => setActiveSection(s.id)}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-xs font-semibold transition-all duration-200 ${
                activeSection === s.id
                  ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-premium'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'
              }`}
            >
              <s.icon size={14} />
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="px-5 mt-5 animate-fade-in-up stagger-3">
        {activeSection === 'profile' && (
          <div className="space-y-4">
            <div className="bg-white dark:bg-slate-900/40 rounded-2xl border border-slate-100 dark:border-white/5 shadow-premium p-5 space-y-4">
              <h3 className="text-xs font-bold text-slate-800 dark:text-white uppercase tracking-widest flex items-center gap-2">
                <div className="w-6 h-6 rounded-lg bg-blue-50 dark:bg-blue-500/10 flex items-center justify-center">
                  <User size={12} className="text-blue-500" />
                </div>
                {t('BasicInfo')}
              </h3>
              {[
                { label: t('FullName'), key: 'name', type: 'text', icon: User },
                { label: t('Email') || 'Email', key: 'email', type: 'email', icon: null },
                { label: t('Phone'), key: 'phone', type: 'tel', icon: Phone },
              ].map(field => (
                <div key={field.key} className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest ml-1">{field.label}</label>
                  <div className="relative">
                    {field.icon && <field.icon size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />}
                    <input
                      type={field.type}
                      value={formData[field.key]}
                      onChange={e => setFormData({ ...formData, [field.key]: e.target.value })}
                      className={`${inputClass} ${field.icon ? 'pl-10 pr-4' : 'px-4'}`}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-white dark:bg-slate-900/40 rounded-2xl border border-slate-100 dark:border-white/5 shadow-premium p-5 space-y-4">
              <h3 className="text-xs font-bold text-slate-800 dark:text-white uppercase tracking-widest flex items-center gap-2">
                <div className="w-6 h-6 rounded-lg bg-violet-50 dark:bg-violet-500/10 flex items-center justify-center">
                  <IdCard size={12} className="text-violet-500" />
                </div>
                {t('PersonalDetails')}
              </h3>
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest ml-1">{t('Gender')}</label>
                <div className="grid grid-cols-3 gap-2">
                  {['male', 'female', 'other'].map(g => (
                    <button
                      key={g}
                      onClick={() => setFormData({ ...formData, gender: g })}
                      className={`py-2.5 rounded-xl text-xs font-semibold capitalize border transition-all duration-200 ${
                        formData.gender === g
                          ? 'bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-500/20'
                          : 'bg-slate-50 dark:bg-slate-900/50 border-slate-200 dark:border-slate-700 text-slate-500 hover:border-slate-300 dark:hover:border-slate-600'
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>
              {[
                { label: t('DateOfBirth'), key: 'date_of_birth', type: 'date', icon: Calendar },
                { label: t('IDCard'), key: 'id_card', type: 'text', icon: IdCard },
                { label: t('Address'), key: 'address', type: 'text', icon: MapPin },
                { label: t('EmergencyContact'), key: 'emergency_contact', type: 'text', icon: UsersIcon },
              ].map(field => (
                <div key={field.key} className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest ml-1">{field.label}</label>
                  <div className="relative">
                    <field.icon size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type={field.type}
                      value={formData[field.key]}
                      onChange={e => setFormData({ ...formData, [field.key]: e.target.value })}
                      className={`${inputClass} pl-10 pr-4`}
                    />
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={handleSave}
              disabled={saving}
              className="w-full py-3.5 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 disabled:opacity-50 text-white font-bold rounded-xl shadow-lg shadow-blue-500/25 active:scale-[0.98] flex items-center justify-center gap-2 text-sm transition-all"
            >
              {saving ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Check size={16} />}
              {saving ? t('Saving') : t('SaveProfile')}
            </button>
          </div>
        )}

        {activeSection === 'security' && (
          <div className="space-y-4">
            <div className="bg-white dark:bg-slate-900/40 rounded-2xl border border-slate-100 dark:border-white/5 shadow-premium p-5 space-y-4">
              <h3 className="text-xs font-bold text-slate-800 dark:text-white uppercase tracking-widest flex items-center gap-2">
                <div className="w-6 h-6 rounded-lg bg-rose-50 dark:bg-rose-500/10 flex items-center justify-center">
                  <Lock size={12} className="text-rose-500" />
                </div>
                {t('ChangePassword')}
              </h3>
              {(() => {
                const pw = formData.newPassword;
                const checks = [
                  { label: 'At least 6 characters', ok: pw.length >= 6 },
                  { label: 'One uppercase letter (A-Z)', ok: /[A-Z]/.test(pw) },
                  { label: 'One lowercase letter (a-z)', ok: /[a-z]/.test(pw) },
                  { label: 'One number (0-9)', ok: /[0-9]/.test(pw) },
                ];
                return (
                  <>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest ml-1">{t('CurrentPassword')}</label>
                      <div className="relative">
                        <Lock size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                          type="password"
                          value={formData.currentPassword}
                          onChange={e => setFormData({ ...formData, currentPassword: e.target.value })}
                          placeholder="••••••••"
                          className={`${inputClass} pl-10 pr-4`}
                        />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest ml-1">{t('NewPassword')}</label>
                      <div className="relative">
                        <Lock size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                          type="password"
                          value={formData.newPassword}
                          onChange={e => setFormData({ ...formData, newPassword: e.target.value })}
                          placeholder="••••••••"
                          className={`${inputClass} pl-10 pr-4`}
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-x-4 gap-y-1 mt-2 ml-1">
                        {checks.map(c => (
                          <div key={c.label} className={`flex items-center gap-1.5 text-[11px] font-medium transition-colors ${c.ok ? 'text-emerald-500' : 'text-slate-400 dark:text-slate-500'}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${c.ok ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-600'}`} />
                            {c.label}
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest ml-1">{t('ConfirmPassword')}</label>
                      <div className="relative">
                        <Lock size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                          type="password"
                          value={formData.confirmPassword}
                          onChange={e => setFormData({ ...formData, confirmPassword: e.target.value })}
                          placeholder="••••••••"
                          className={`${inputClass} pl-10 pr-4`}
                        />
                      </div>
                      {formData.confirmPassword && (
                        <div className={`flex items-center gap-1.5 text-[11px] font-medium mt-1 ml-1 ${formData.newPassword === formData.confirmPassword ? 'text-emerald-500' : 'text-rose-500'}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${formData.newPassword === formData.confirmPassword ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                          {formData.newPassword === formData.confirmPassword ? t('PasswordsMatch') : t('PasswordsMismatch')}
                        </div>
                      )}
                    </div>
                  </>
                );
              })()}
              <button
                onClick={handleChangePassword}
                disabled={saving}
                className="w-full py-3.5 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 disabled:opacity-50 text-white font-bold rounded-xl shadow-lg shadow-blue-500/25 active:scale-[0.98] flex items-center justify-center gap-2 text-sm transition-all"
              >
                {saving ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Shield size={16} />}
                {saving ? t('Saving') : t('UpdatePassword')}
              </button>
            </div>
          </div>
        )}

        {activeSection === 'appearance' && (
          <div className="space-y-4">
            <div className="bg-white dark:bg-slate-900/40 rounded-2xl border border-slate-100 dark:border-white/5 shadow-premium p-5 space-y-4">
              <h3 className="text-xs font-bold text-slate-800 dark:text-white uppercase tracking-widest flex items-center gap-2">
                <div className="w-6 h-6 rounded-lg bg-amber-50 dark:bg-amber-500/10 flex items-center justify-center">
                  <Palette size={12} className="text-amber-500" />
                </div>
                {t('Theme')}
              </h3>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { mode: 'light', icon: Sun, label: t('Light'), gradient: 'from-amber-400 to-orange-500' },
                  { mode: 'dark', icon: Moon, label: t('Dark'), gradient: 'from-indigo-500 to-violet-600' },
                ].map(({ mode, icon: Icon, label, gradient }) => (
                  <button
                    key={mode}
                    onClick={() => theme !== mode && toggleTheme()}
                    className={`p-4 rounded-xl border-2 flex flex-col items-center gap-3 transition-all duration-200 ${
                      theme === mode
                        ? 'border-blue-500 bg-blue-50 dark:bg-blue-500/10 shadow-premium'
                        : 'border-slate-200 dark:border-slate-700 hover:border-blue-300 dark:hover:border-blue-700'
                    }`}
                  >
                    <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center text-white shadow-lg`}>
                      <Icon size={18} />
                    </div>
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-300">{label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700/50 shadow-premium p-5 space-y-4">
              <h3 className="text-xs font-bold text-slate-800 dark:text-white uppercase tracking-widest flex items-center gap-2">
                <div className="w-6 h-6 rounded-lg bg-cyan-50 dark:bg-cyan-500/10 flex items-center justify-center">
                  <Globe size={12} className="text-cyan-500" />
                </div>
                {t('Language')}
              </h3>
              <div className="space-y-2">
                {[
                  { id: 'en', label: 'English (US)', flag: '🇺🇸' },
                  { id: 'kh', label: 'Khmer (KH)', flag: '🇰🇭' },
                ].map(lang => (
                  <button
                    key={lang.id}
                    onClick={() => setLanguage(lang.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl border-2 transition-all duration-200 ${
                      language === lang.id
                        ? 'border-blue-500 bg-blue-50 dark:bg-blue-500/10 shadow-premium'
                        : 'border-slate-200 dark:border-slate-700 hover:border-blue-300 dark:hover:border-blue-700'
                    }`}
                  >
                    <span className="text-lg">{lang.flag}</span>
                    <span className="text-sm font-semibold text-slate-800 dark:text-white flex-1 text-left">{lang.label}</span>
                    {language === lang.id && (
                      <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                        <Check size={12} className="text-white" />
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Logout */}
      <div className="px-5 mt-6 animate-fade-in-up stagger-4">
        <button
          onClick={logout}
          className="w-full flex items-center justify-center gap-2 py-3.5 bg-rose-50 dark:bg-rose-500/10 border border-rose-200/60 dark:border-rose-500/20 rounded-xl text-rose-600 dark:text-rose-400 font-semibold text-sm hover:bg-rose-100 dark:hover:bg-rose-500/20 transition-all active:scale-[0.98]"
        >
          <LogOut size={16} />
          {t('Logout')}
        </button>
      </div>
    </div>
  );
}
