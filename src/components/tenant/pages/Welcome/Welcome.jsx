import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, QrCode, ClipboardList, CreditCard, Clock, ArrowRight, Sparkles, Shield, Zap, Star, CalendarDays } from 'lucide-react';
import { useUser } from '../../../../context/UserContext';
import { useLanguage } from '../../../../i18n/LanguageContext';
import config from '../../../../config/config';

export default function Welcome() {
  const navigate = useNavigate();
  const { currentUser } = useUser();
  const { t, language } = useLanguage();
  const userAvatar = currentUser?.avatar_url ? `${config.IMAGE_BASE_URL}/${currentUser.avatar_url}` : null;
  const userInitial = currentUser?.name?.charAt(0).toUpperCase() || 'T';

  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const khmerDays = ['ថ្ងៃអាទិត្យ', 'ថ្ងៃចន្ទ', 'ថ្ងៃអង្គារ', 'ថ្ងៃពុធ', 'ថ្ងៃព្រហស្បតិ៍', 'ថ្ងៃសុក្រ', 'ថ្ងៃសៅរ៍'];
  const khmerMonths = ['មករា', 'កុម្ភៈ', 'មីនា', 'មេសា', 'ឧសភា', 'មិថុនា', 'កក្កដា', 'សីហា', 'កញ្ញា', 'តុលា', 'វិច្ឆិកា', 'ធ្នូ'];
  const khmerNumerals = ['០', '១', '២', '៣', '៤', '៥', '៦', '៧', '៨', '៩'];

  const toKhmerNum = (num) => String(num).split('').map(d => khmerNumerals[d] || d).join('');

  const enTimeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: language !== 'kh' });
  const timeStr = language === 'kh' ? toKhmerNum(enTimeStr.replace(/ AM| PM/, '')) : enTimeStr;
  const dateStr = language === 'kh'
    ? `${khmerDays[now.getDay()]} ទី${toKhmerNum(now.getDate())} ខែ${khmerMonths[now.getMonth()]} ឆ្នាំ${toKhmerNum(now.getFullYear())}`
    : now.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  const features = [
    { icon: QrCode, label: t('ScanRoom'), desc: t('ScanRoomDesc'), to: '/tenant/scan', color: 'from-blue-500 to-cyan-500', shadow: 'shadow-blue-500/20' },
    { icon: ClipboardList, label: t('BookRoom'), desc: t('BookRoomDesc'), to: '/tenant/booking', color: 'from-violet-500 to-purple-500', shadow: 'shadow-violet-500/20' },
    { icon: CreditCard, label: t('Payments'), desc: t('PaymentsDesc'), to: '/tenant/payment', color: 'from-emerald-500 to-teal-500', shadow: 'shadow-emerald-500/20' },
    { icon: Clock, label: t('TrackStatus'), desc: t('TrackDesc'), to: '/tenant/track', color: 'from-amber-500 to-orange-500', shadow: 'shadow-amber-500/20' },
  ];

  const stats = [
    { icon: Shield, label: 'Secure', value: '100%', color: 'text-emerald-500' },
    { icon: Zap, label: 'Fast', value: '< 1min', color: 'text-blue-500' },
    { icon: Star, label: 'Rating', value: '4.9', color: 'text-amber-500' },
  ];

  return (
    <div className="max-w-6xl mx-auto min-h-screen">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="relative bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 pt-10 pb-24 px-6 lg:pt-14 lg:pb-32">
          {/* Decorative Elements */}
          <div className="absolute top-0 right-0 w-72 h-72 bg-white/5 rounded-full -translate-y-1/3 translate-x-1/4 blur-2xl" />
          <div className="absolute bottom-0 left-0 w-56 h-56 bg-indigo-400/10 rounded-full translate-y-1/3 -translate-x-1/4 blur-2xl" />
          <div className="absolute top-1/2 left-1/3 w-40 h-40 bg-cyan-400/10 rounded-full blur-3xl animate-float" />
          <div className="absolute top-10 right-1/3 w-20 h-20 bg-violet-400/10 rounded-full blur-2xl" />

          <div className="relative z-10 flex flex-col lg:flex-row items-center lg:items-start gap-8 text-center lg:text-left">
            {/* Avatar */}
            <div className="relative animate-fade-in-up">
              <div className="w-20 h-20 lg:w-24 lg:h-24 rounded-2xl lg:rounded-3xl bg-white/10 backdrop-blur-xl border border-white/20 flex items-center justify-center text-white text-3xl lg:text-4xl font-black overflow-hidden shadow-2xl shadow-black/20">
                {userAvatar ? (
                  <img src={userAvatar} alt="" className="w-full h-full object-cover" />
                ) : (
                  userInitial
                )}
              </div>
              <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-emerald-400 rounded-lg border-2 border-blue-700 flex items-center justify-center shadow-lg shadow-emerald-400/30">
                <Sparkles size={12} className="text-white" />
              </div>
            </div>

            {/* Text */}
            <div className="animate-fade-in-up stagger-1">
              <p className="text-blue-200 text-[11px] lg:text-xs font-bold uppercase tracking-[0.2em] mb-1">{t('WelcomeTo')}</p>
              <h1 className="text-3xl lg:text-4xl font-black text-white tracking-tight mb-2">
                Rentals<span className="text-blue-300"> Portal</span>
              </h1>
              <p className="text-blue-200/80 text-sm lg:text-base">
                {t('Hello')}, <span className="text-white font-bold">{currentUser?.name || 'Tenant'}</span>
              </p>
              {/* Date & Time */}
              <div className="mt-4 flex flex-wrap items-center gap-4 text-left">
                <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-xl px-3 py-2 border border-white/10">
                  <CalendarDays size={14} className="text-blue-300" />
                  <span className="text-xs font-bold text-white/90">{dateStr}</span>
                </div>
                <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-xl px-3 py-2 border border-white/10">
                  <Clock size={14} className="text-emerald-300" />
                  <span className="text-sm font-mono font-black text-white">{timeStr}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Stats Bar */}
          <div className="relative z-10 mt-8 flex justify-center lg:justify-start gap-6 animate-fade-in-up stagger-2">
            {stats.map(({ icon: Icon, label, value, color }) => (
              <div key={label} className="flex items-center gap-2 text-white/70">
                <Icon size={14} className={color} />
                <div>
                  <p className="text-[10px] uppercase tracking-widest text-white/40 font-bold">{label}</p>
                  <p className="text-sm font-black text-white">{value}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions Card */}
        <div className="relative -mt-10 px-5 lg:px-8">
          <div className="bg-white dark:bg-slate-800 rounded-2xl lg:rounded-3xl shadow-premium-xl border border-slate-100 dark:border-slate-700/50 p-6 lg:p-8 animate-fade-in-up stagger-3">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-xs font-black text-slate-800 dark:text-white uppercase tracking-[0.15em]">{t('QuickActions')}</h2>
              <div className="flex items-center gap-1.5 text-blue-500">
                <Building2 size={14} />
                <span className="text-[10px] font-bold text-slate-400">4 {t('Actions') || 'Actions'}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {features.map(({ icon: Icon, label, desc, to, color, shadow }, index) => (
                <button
                  key={to}
                  onClick={() => navigate(to)}
                  className={`group relative bg-slate-50 dark:bg-slate-900/50 rounded-2xl p-4 lg:p-5 text-left border border-slate-100 dark:border-slate-700/50 hover:border-blue-200/60 dark:hover:border-blue-800/60 active:scale-[0.97] overflow-hidden transition-all duration-300 hover:shadow-premium animate-fade-in-up stagger-${index + 3}`}
                >
                  <div className={`w-11 h-11 lg:w-12 lg:h-12 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center text-white mb-3 shadow-lg ${shadow} group-hover:scale-110 transition-transform duration-300`}>
                    <Icon size={20} />
                  </div>
                  <p className="text-sm font-bold text-slate-800 dark:text-white mb-0.5">{label}</p>
                  <p className="text-[11px] text-slate-400 dark:text-slate-500 font-medium leading-relaxed">{desc}</p>
                  <ArrowRight size={14} className="absolute top-4 right-4 text-slate-200 dark:text-slate-700 group-hover:text-blue-500 group-hover:translate-x-1 transition-all duration-300" />
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Info Section */}
        <div className="px-5 lg:px-8 mt-6 pb-10">
          <div className="grid lg:grid-cols-5 gap-4">
            {/* How it works */}
            <div className="lg:col-span-3 bg-white dark:bg-slate-800 rounded-2xl p-5 lg:p-6 border border-slate-100 dark:border-slate-700/50 shadow-premium animate-fade-in-up stagger-5">
              <h3 className="text-xs font-black text-slate-800 dark:text-white uppercase tracking-[0.15em] mb-4">{t('HowItWorks')}</h3>
              <div className="space-y-4">
                {[
                  { step: '1', text: t('Step1'), color: 'from-blue-500 to-cyan-500' },
                  { step: '2', text: t('Step2'), color: 'from-violet-500 to-purple-500' },
                  { step: '3', text: t('Step3'), color: 'from-emerald-500 to-teal-500' },
                ].map(({ step, text, color }) => (
                  <div key={step} className="flex items-start gap-3 group">
                    <div className={`w-8 h-8 rounded-xl bg-gradient-to-br ${color} text-white flex items-center justify-center text-xs font-black flex-shrink-0 shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                      {step}
                    </div>
                    <div className="pt-1">
                      <p className="text-sm text-slate-600 dark:text-slate-300 font-medium leading-relaxed">{text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* CTA */}
            <div className="lg:col-span-2 flex flex-col justify-center animate-fade-in-up stagger-6">
              <div className="bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-700 rounded-2xl p-6 text-white relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
                <div className="absolute bottom-0 left-0 w-20 h-20 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2" />
                <div className="relative z-10">
                  <h3 className="text-lg font-black mb-2">{t('GetStarted')}</h3>
                  <p className="text-blue-200 text-sm mb-5 leading-relaxed">{t('ScanRoomDesc')}</p>
                  <button
                    onClick={() => navigate('/tenant/scan')}
                    className="w-full bg-white text-blue-700 font-bold text-sm py-3.5 rounded-xl shadow-xl shadow-black/10 active:scale-[0.98] flex items-center justify-center gap-2 hover:bg-blue-50 transition-colors"
                  >
                    {t('GetStarted')} <ArrowRight size={16} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
