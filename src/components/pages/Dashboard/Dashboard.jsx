import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2, DoorOpen, DollarSign, TrendingUp, Users, AlertCircle, Clock,
  ArrowUpRight, ArrowDownRight, CalendarCheck, Wrench, CreditCard,
  ChevronRight, Sparkles, BarChart3, PieChart, Activity, Zap,
  LogIn, LogOut, UserPlus, ShieldCheck, Bell, Eye, Edit3, Trash2, User
} from 'lucide-react';
import { useLanguage } from '../../../i18n/LanguageContext';
import { useUser } from '../../../context/UserContext';
import { formatDateDDMMYY } from '../../../utils/dateUtils';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart as RePie, Pie, Cell, BarChart as ReBar, Bar, Legend 
} from 'recharts';
import statsService from '../../../services/statsService';
import config from '../../../config/config';

/* ── Helpers ────────────────────────────────────────────────────────────── */

const getGreetingKey = () => {
  const h = new Date().getHours();
  if (h < 12) return 'GoodMorning';
  if (h < 15) return 'GoodAfternoon';
  if (h < 20) return 'GoodEvening';
  return 'GoodNight';
};

const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

const formatTimeAgo = (dateStr, lang = 'en') => {
  const d = new Date(dateStr);
  const now = new Date();
  const diffMs = now - d;
  const diffMin = Math.floor(diffMs / 60000);
  const diffHr = Math.floor(diffMs / 3600000);
  const diffDay = Math.floor(diffMs / 86400000);

  if (lang === 'kh') {
    if (diffMin < 1) return 'ឥឡូវនេះ';
    if (diffMin < 60) return `${diffMin} នាទីមុន`;
    if (diffHr < 24) return `${diffHr} ម៉ោងមុន`;
    if (diffDay < 7) return `${diffDay} ថ្ងៃមុន`;
    return d.toLocaleDateString('km-KH', { month: 'short', day: 'numeric' });
  }

  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  if (diffHr < 24) return `${diffHr}h ago`;
  if (diffDay < 7) return `${diffDay}d ago`;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

/* ── Premium Stat Card ──────────────────────────────────────────────────── */

function PremiumStatCard({ title, value, icon: Icon, gradient, glowColor, subValue, subPositive }) {
  return (
    <div className={`group relative ${gradient} rounded-2xl p-5 overflow-hidden transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl cursor-default h-full flex items-center gap-4`}
         style={{ boxShadow: `0 8px 32px -4px ${glowColor}` }}>

      {/* Decorative background shapes */}
      <div className="absolute -top-4 -right-4 w-24 h-24 rounded-full bg-white/10 transition-transform duration-500 group-hover:scale-125" />
      <div className="absolute top-1/2 right-6 w-8 h-8 rounded-full bg-white/10 blur-sm" />

      <div className="relative z-10 w-12 h-12 rounded-xl bg-white/20 backdrop-blur-sm border border-white/30 flex items-center justify-center text-white shadow-lg flex-shrink-0 animate-[bounce_3s_infinite]">
        <Icon size={24} strokeWidth={2} />
      </div>

      <div className="relative z-10 flex flex-col">
        {/* Label */}
        <p className="text-[10px] font-black text-white/70 uppercase tracking-widest mb-0.5">{title}</p>
        {/* Value row with badge */}
        <div className="flex items-center gap-2">
          <p className="text-2xl font-black text-white tracking-tight drop-shadow-sm">{value}</p>
          {subValue && (
            <div className="flex items-center gap-0.5 text-[9px] font-black px-1.5 py-0.5 rounded-lg bg-white/20 backdrop-blur-sm border border-white/25">
              {subPositive !== undefined && (
                subPositive
                  ? <ArrowUpRight size={10} className="text-white" />
                  : <ArrowDownRight size={10} className="text-white/80" />
              )}
              <span className="text-white">{subValue}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ── Occupancy Ring ─────────────────────────────────────────────────────── */

function OccupancyRing({ rate, occupied, total, occupiedLabel, vacantLabel }) {
  const r = 54;
  const circ = 2 * Math.PI * r;
  const offset = circ - (rate / 100) * circ;

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-36 h-36">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
          <circle cx="60" cy="60" r={r} fill="none" stroke="currentColor" strokeWidth="10" className="text-slate-100 dark:text-slate-700" />
          <circle
            cx="60" cy="60" r={r} fill="none"
            stroke="url(#grad)" strokeWidth="10" strokeLinecap="round"
            strokeDasharray={circ} strokeDashoffset={offset}
            className="transition-all duration-1000"
          />
          <defs>
            <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#3b82f6" />
              <stop offset="100%" stopColor="#10b981" />
            </linearGradient>
          </defs>
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-black text-slate-800 dark:text-white">{rate}%</span>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{occupiedLabel}</span>
        </div>
      </div>
      <div className="flex gap-6 mt-4 text-center">
        <div>
          <p className="text-2xl font-black text-blue-600">{occupied}</p>
          <p className="text-[10px] font-bold text-slate-400 uppercase">{occupiedLabel}</p>
        </div>
        <div className="w-px bg-slate-200 dark:bg-slate-700" />
        <div>
          <p className="text-2xl font-black text-slate-400">{total - occupied}</p>
          <p className="text-[10px] font-bold text-slate-400 uppercase">{vacantLabel}</p>
        </div>
      </div>
    </div>
  );
}

/* ── Mini Bar Chart ─────────────────────────────────────────────────────── */

function MiniBarChart({ data }) {
  const hasData = data.some(d => d.value > 0);
  const max = Math.max(...data.map(d => d.value), 1);

  if (!hasData) {
    return (
      <div className="flex items-center justify-center h-20 text-slate-400 text-xs font-bold">
        {t('NoRevenueData')}
      </div>
    );
  }

  return (
    <div className="flex items-end gap-1.5 h-20">
      {data.map((d, i) => (
        <div key={i} className="flex-1 flex flex-col items-center gap-1">
          <div
            className={`w-full rounded-t-md transition-all duration-700 hover:from-blue-600 hover:to-blue-500 relative group ${
              d.value > 0
                ? 'bg-gradient-to-t from-blue-500 to-blue-400 dark:from-blue-600 dark:to-blue-500'
                : 'bg-slate-200 dark:bg-slate-700'
            }`}
            style={{ height: `${Math.max((d.value / max) * 100, 4)}%` }}
          >
            <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-slate-800 dark:bg-slate-700 text-white text-[10px] font-bold px-2 py-1 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-20">
              ${d.value.toLocaleString()}
            </div>
          </div>
          <span className="text-[9px] font-bold text-slate-400">{d.label}</span>
        </div>
      ))}
    </div>
  );
}

/* ── Quick Action Button ────────────────────────────────────────────────── */

function QuickAction({ icon: Icon, label, to }) {
  return (
    <Link
      to={to}
      className="flex flex-col items-center gap-2 p-4 rounded-2xl border border-slate-100 dark:border-slate-700 bg-white dark:bg-slate-800 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 group"
    >
      <div className="w-12 h-12 rounded-xl bg-slate-50 dark:bg-slate-700/50 flex items-center justify-center text-slate-500 dark:text-slate-400 group-hover:bg-blue-50 dark:group-hover:bg-blue-900/30 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
        <Icon size={22} />
      </div>
      <span className="text-xs font-bold text-slate-600 dark:text-slate-300 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">{label}</span>
    </Link>
  );
}

/* ── Main Dashboard ─────────────────────────────────────────────────────── */

export default function Dashboard() {
  const { t, language } = useLanguage();
  const { currentUser } = useUser();

  const [summary, setSummary] = useState({
    revenue: 0,
    occupancy: { rate: 0, occupied: 0, total: 0 },
    activeTenants: 0,
    pendingIssues: 0,
    growth: 0
  });
  const [revenueDetails, setRevenueDetails] = useState({
    byBuilding: [],
    byMethod: [],
    efficiency: [],
    trend: []
  });
  const [recentPayments, setRecentPayments] = useState([]);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [utc7Time, setUtc7Time] = useState(new Date());
  const [selectedMonths, setSelectedMonths] = useState(6);

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

  useEffect(() => {
    const timer = setInterval(() => setUtc7Time(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const headers = { 'Authorization': `Bearer ${localStorage.getItem('token')}` };

        const [summary, details, paymentsRes, trackingRes, activityRes] = await Promise.all([
          statsService.getSummary(),
          statsService.getRevenueDetails(),
          fetch(`${config.API_BASE_URL}/payments`, { headers }).then(r => r.ok ? r.json() : { list: [] }),
          fetch(`${config.API_BASE_URL}/trackings/recent`, { headers }).then(r => r.ok ? r.json() : { list: [] }),
          fetch(`${config.API_BASE_URL}/activity-logs`, { headers }).then(r => r.ok ? r.json() : { list: [] })
        ]);

        // Calculate growth
        const trend = details.trend || [];
        let growth = 0;
        if (trend.length >= 2) {
            const current = trend[trend.length - 1].total;
            const previous = trend[trend.length - 2].total;
            if (previous > 0) growth = ((current - previous) / previous * 100).toFixed(1);
        }

        setSummary({ ...summary, growth });
        setRevenueDetails(details);
        setRecentPayments((paymentsRes.list || []).slice(0, 6));

        let combined = [
          ...(trackingRes.list || []).map(a => ({ ...a, _type: 'tracking' })),
          ...(activityRes.list || []).map(l => ({ ...l, _type: 'log', status: l.action }))
        ].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
        
        setActivities(combined.slice(0, 6));
      } catch (err) { 
        console.error('Dashboard fetchData error:', err); 
      }
      finally { setLoading(false); }
    };
    fetchData();
  }, []);



  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-6">
          <div className="relative">
            <div className="w-16 h-16 border-4 border-blue-500/20 rounded-full animate-spin" style={{ borderTopColor: '#3b82f6' }} />
            <Sparkles size={20} className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-blue-500 animate-pulse" />
          </div>
          <p className="text-slate-400 font-bold tracking-tight animate-pulse">{t('LoadingDashboard')}</p>
        </div>
      </div>
    );
  }

  const now = new Date();
  const khmerDays = ['ថ្ងៃអាទិត្យ', 'ថ្ងៃចន្ទ', 'ថ្ងៃអង្គារ', 'ថ្ងៃពុធ', 'ថ្ងៃព្រហស្បតិ៍', 'ថ្ងៃសុក្រ', 'ថ្ងៃសៅរ៍'];
  const khmerMonths = ['មករា', 'កុម្ភៈ', 'មីនា', 'មេសា', 'ឧសភា', 'មិថុនា', 'កក្កដា', 'សីហា', 'កញ្ញា', 'តុលា', 'វិច្ឆិកា', 'ធ្នូ'];
  const khmerNumerals = ['០', '១', '២', '៣', '៤', '៥', '៦', '៧', '៨', '៩'];
  const toKhmerNum = (num) => String(num).split('').map(d => khmerNumerals[d] || d).join('');

  const dateStr = language === 'kh'
    ? `${khmerDays[now.getDay()]} ទី${toKhmerNum(now.getDate())} ខែ${khmerMonths[now.getMonth()]} ឆ្នាំ${toKhmerNum(now.getFullYear())}`
    : now.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  const utc7TimeStr = language === 'kh'
    ? toKhmerNum(utc7Time.toLocaleTimeString('en-US', { timeZone: 'Asia/Bangkok', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }))
    : utc7Time.toLocaleTimeString('en-US', { timeZone: 'Asia/Bangkok', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });

  return (
    <div className="space-y-6 pb-10 w-full">

      {/* ── Hero Greeting ─────────────────────────────────────────────── */}
      <div className="relative bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 rounded-3xl p-8 text-white overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/3 translate-x-1/4" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full translate-y-1/3 -translate-x-1/4" />
        <div className="absolute top-1/2 right-10 w-32 h-32 bg-blue-400/10 rounded-full blur-2xl" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <p className="text-blue-200 text-sm font-bold uppercase tracking-widest mb-2">{t(getGreetingKey())}</p>
            <h1 className="text-2xl md:text-4xl font-black tracking-tight mb-2">
              {currentUser?.name || t('Admin')}
            </h1>
            <p className="text-blue-200 text-sm">{dateStr}</p>
            <div className="flex items-center gap-1.5 mt-3 bg-white/10 backdrop-blur-sm px-3 py-1.5 rounded-lg w-fit border border-white/10">
              <Clock size={12} className="text-blue-200" />
              <span className="text-sm font-black tracking-tight tabular-nums">{utc7TimeStr}</span>
              <span className="text-[8px] font-bold text-blue-300/70 uppercase tracking-wider ml-0.5">GMT+7</span>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to="/bookings" className="flex items-center gap-2 bg-white/15 hover:bg-white/25 backdrop-blur-sm text-white font-bold text-sm px-4 sm:px-5 py-3 min-h-[44px] rounded-xl transition-all border border-white/20">
              <CalendarCheck size={16} /> {t('NewBooking')}
            </Link>
            <Link to="/maintenance" className="flex items-center gap-2 bg-white/10 hover:bg-white/20 backdrop-blur-sm text-white font-bold text-sm px-4 sm:px-5 py-3 min-h-[44px] rounded-xl transition-all border border-white/10">
              <Wrench size={16} /> {t('ReportIssue')}
            </Link>
          </div>
        </div>
      </div>

      {/* ── Quick Actions ─────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
        <QuickAction icon={Building2} label={t('Buildings')} to="/buildings" />
        <QuickAction icon={DoorOpen} label={t('Rooms')} to="/rooms" />
        <QuickAction icon={Users} label={t('Tenants')} to="/tenants" />
        <QuickAction icon={CalendarCheck} label={t('Bookings')} to="/bookings" />
        <QuickAction icon={CreditCard} label={t('Payments')} to="/payments" />
        <QuickAction icon={Wrench} label={t('Maintenance')} to="/maintenance" />
      </div>

      {/* ── Stat Cards ────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <PremiumStatCard
          title={t('TotalRevenue')} value={`$${Number(summary.revenue).toLocaleString()}`}
          icon={DollarSign}
          gradient="bg-gradient-to-br from-sky-400 via-blue-500 to-indigo-600"
          glowColor="rgba(59,130,246,0.35)"
          subValue={`${summary.growth}%`} subPositive={summary.growth >= 0}
        />
        <PremiumStatCard
          title={t('OccupancyRate')} value={`${summary.occupancy.rate}%`}
          icon={TrendingUp}
          gradient="bg-gradient-to-br from-violet-500 via-purple-600 to-indigo-700"
          glowColor="rgba(139,92,246,0.35)"
          subValue={`${summary.occupancy.occupied} ${t('Units')}`} subPositive={true}
        />
        <PremiumStatCard
          title={t('ActiveTenants')} value={summary.activeTenants}
          icon={Users}
          gradient="bg-gradient-to-br from-emerald-400 via-emerald-500 to-teal-600"
          glowColor="rgba(16,185,129,0.35)"
          subValue="+3.2%" subPositive={true}
        />
        <PremiumStatCard
          title={t('PendingIssues')} value={summary.pendingIssues}
          icon={AlertCircle}
          gradient="bg-gradient-to-br from-orange-400 via-rose-500 to-pink-600"
          glowColor="rgba(244,63,94,0.35)"
          subValue={summary.pendingIssues > 0 ? t('NeedsAttention') : t('AllClear')}
          subPositive={summary.pendingIssues === 0}
        />
      </div>

      {/* ── Main Grid ─────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">

        {/* ── Revenue Chart (left) ──────────────────────────────────── */}
        <div className="xl:col-span-8 space-y-6">
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 p-6">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-lg font-black text-slate-800 dark:text-white flex items-center gap-2">
                  <BarChart3 size={18} className="text-blue-500" /> {t('RevenueTrend')}
                </h2>
                <p className="text-[11px] text-slate-400 font-bold mt-0.5">{t('InteractiveAnalytics')}</p>
              </div>
            </div>
            
            <div className="h-64 sm:h-80 w-full relative">
              <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                <AreaChart data={revenueDetails.trend.map(t => ({ ...t, label: months[t.month - 1] }))}>
                  <defs>
                    <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="100%">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: '#94a3b8' }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: '#94a3b8' }} tickFormatter={(val) => `$${val}`} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontSize: '12px', fontWeight: 'bold' }}
                    formatter={(val) => [`$${val.toLocaleString()}`, 'Revenue']}
                  />
                  <Area type="monotone" dataKey="total" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorTotal)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="space-y-6">

             {/* Payment Methods */}
             <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 p-6">
                <h3 className="text-sm font-black text-slate-800 dark:text-white mb-6 uppercase tracking-widest">{t('PaymentMethods')}</h3>
                <div className="h-48 relative overflow-hidden">
                  <ResponsiveContainer width="100%" height={192} minWidth={0}>
                    <ReBar data={revenueDetails.byMethod}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="method" axisLine={false} tickLine={false} tick={{ fontSize: 9, fontWeight: 700, fill: '#94a3b8' }} />
                      <YAxis hide />
                      <Tooltip cursor={{ fill: 'transparent' }} contentStyle={{ borderRadius: '12px', border: 'none' }} />
                      <Bar dataKey="total" radius={[4, 4, 0, 0]}>
                        {revenueDetails.byMethod.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[(index + 2) % COLORS.length]} />
                        ))}
                      </Bar>
                    </ReBar>
                  </ResponsiveContainer>
                </div>
                <div className="mt-4 flex flex-wrap gap-3">
                   {revenueDetails.byMethod.map((m, i) => (
                      <div key={i} className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-slate-50 dark:bg-slate-700/50">
                         <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: COLORS[(i + 2) % COLORS.length] }} />
                         <span className="text-[9px] font-black text-slate-600 dark:text-slate-300 uppercase">{m.method}</span>
                      </div>
                   ))}
                </div>
             </div>
          </div>
        </div>

        {/* ── Right Column ───────────────────────────────────────────── */}
        <div className="xl:col-span-4 flex flex-col gap-6">

          {/* ── Occupancy Ring ──────────────────────────────────────── */}
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 p-6 flex flex-col items-center">
            <h2 className="text-lg font-black text-slate-800 dark:text-white self-start flex items-center gap-2 mb-4">
              <PieChart size={18} className="text-blue-500" /> {t('PortfolioOccupancy')}
            </h2>
            <OccupancyRing
              rate={summary.occupancy.rate || 0}
              occupied={summary.occupancy.occupied}
              total={summary.occupancy.total}
              occupiedLabel={t('Occupied')}
              vacantLabel={t('Vacant')}
            />
          </div>

          {/* ── Recent Payments (compact) ──────────────────────────── */}
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
            <div className="flex items-center justify-between p-5 pb-3">
              <div>
                <h2 className="text-base font-black text-slate-800 dark:text-white flex items-center gap-2">
                  <CreditCard size={16} className="text-blue-500" /> {t('RecentPayments')}
                </h2>
                <p className="text-[10px] text-slate-400 font-bold mt-0.5">{t('LatestTransactions')}</p>
              </div>
              <Link to="/payments" className="text-[10px] font-bold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1">
                {t('ViewAll')} <ChevronRight size={12} />
              </Link>
            </div>
            <div className="px-5 pb-4 space-y-1">
              {recentPayments.length === 0 ? (
                <div className="py-10 text-center text-slate-400 text-xs font-bold">{t('NoRecentPayments')}</div>
              ) : recentPayments.slice(0, 5).map(p => (
                <div key={p.id} className="flex items-center justify-between py-2.5 border-b border-slate-50 dark:border-slate-700/30 last:border-0">
                  <div>
                    <p className="text-sm font-bold text-slate-800 dark:text-slate-200">{p.tenant_name}</p>
                    <p className="text-[9px] text-blue-500 font-bold">{t('Room')} {p.room_number} · {formatDateDDMMYY(p.payment_date, language)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-black text-slate-800 dark:text-white">${Number(p.amount).toLocaleString()}</p>
                    <span className="text-[8px] font-bold uppercase bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 px-1.5 py-0.5 rounded-full">{t('Paid')}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── Activity Feed ────────────────────────────────────────────── */}
      {currentUser?.roles?.includes('Super Admin') && (
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
          <div className="flex items-center justify-between p-6 pb-2">
            <div>
              <h2 className="text-lg font-black text-slate-800 dark:text-white flex items-center gap-2">
                <Activity size={18} className="text-blue-500" /> {t('RecentActivity')}
              </h2>
              <p className="text-[11px] text-slate-400 font-bold mt-0.5">{t('LatestActivity')}</p>
            </div>
            <Link to="/activity-logs" className="text-[11px] font-bold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1">
              {t('ViewAll')} <ChevronRight size={14} />
            </Link>
          </div>

          {/* Timeline */}
          <div className="px-6 pb-6">
            {activities.length === 0 ? (
              <div className="py-16 text-center">
                <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-700 flex items-center justify-center mx-auto mb-3">
                  <Clock size={20} className="text-slate-400" />
                </div>
                <p className="text-sm text-slate-400 font-bold">{t('NoRecentActivity')}</p>
              </div>
            ) : (
              <div className="relative">
                <div className="absolute left-[19px] top-2 bottom-2 w-px bg-gradient-to-b from-blue-200 via-slate-200 to-transparent dark:from-blue-900 dark:via-slate-700" />
                <div className="space-y-1">
                  {activities.map((act, i) => {
                    const isLog = act._type === 'log';
                    const icon = isLog
                      ? (act.action?.includes('logged in') ? LogIn
                        : act.action?.includes('logged out') ? LogOut
                        : act.action?.includes('registered') ? UserPlus
                        : ShieldCheck)
                      : Zap;
                    const iconColor = isLog
                      ? (act.action?.includes('logged out') ? 'text-rose-500 bg-rose-50 dark:bg-rose-900/20'
                        : act.action?.includes('logged in') ? 'text-emerald-500 bg-emerald-50 dark:bg-emerald-900/20'
                        : act.action?.includes('registered') ? 'text-violet-500 bg-violet-50 dark:bg-violet-900/20'
                        : 'text-amber-500 bg-amber-50 dark:bg-amber-900/20')
                      : 'text-blue-500 bg-blue-50 dark:bg-blue-900/20';
                    const Icon = icon;
                    const timeAgo = formatTimeAgo(act.created_at, language);

                    return (
                      <div key={i} className="flex items-start gap-4 py-2.5 group relative">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${iconColor} group-hover:scale-110 transition-transform`}>
                          <Icon size={16} />
                        </div>
                        <div className="flex-1 min-w-0 pt-0.5">
                          {isLog ? (
                            <p className="text-sm font-medium text-slate-700 dark:text-slate-300">{act.action}</p>
                          ) : (
                            <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                              <span className="font-bold text-slate-800 dark:text-white">{t('Room')} {act.room_number}</span>
                              {' — '}{act.status}
                            </p>
                          )}
                          <p className="text-[10px] text-slate-400 font-bold mt-0.5">
                            {act.user_name || act.guest_name || t('System')} &middot; {timeAgo}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
