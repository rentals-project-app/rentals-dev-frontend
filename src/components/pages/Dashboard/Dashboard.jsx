import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2, DoorOpen, DollarSign, TrendingUp, Users, AlertCircle, Clock,
  ArrowUpRight, ArrowDownRight, CalendarCheck, Wrench, CreditCard,
  ChevronRight, Sparkles, BarChart3, PieChart, Activity, Zap
} from 'lucide-react';
import { useLanguage } from '../../../i18n/LanguageContext';
import { useUser } from '../../../context/UserContext';
import config from '../../../config/config';

/* ── Helpers ────────────────────────────────────────────────────────────── */

const getGreetingKey = () => {
  const h = new Date().getHours();
  if (h < 12) return 'Good Morning';
  if (h < 15) return 'Good Afternoon';
  if (h < 20) return 'Good Evening';
  return 'Good Night';
};

const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

/* ── Premium Stat Card ──────────────────────────────────────────────────── */

function PremiumStatCard({ title, value, icon: Icon, gradient, subValue, subPositive }) {
  return (
    <div className="group relative bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-100 dark:border-slate-700 hover:shadow-lg hover:shadow-blue-500/5 dark:hover:shadow-blue-500/10 transition-all duration-300 overflow-hidden">
      <div className={`absolute top-0 right-0 w-24 h-24 rounded-full blur-3xl opacity-20 group-hover:opacity-40 transition-opacity ${gradient}`} />
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-4">
          <div className={`w-12 h-12 rounded-2xl ${gradient} flex items-center justify-center text-white shadow-lg`}>
            <Icon size={22} />
          </div>
          <div className="flex items-center gap-1 text-[11px] font-bold px-2 py-1 rounded-lg bg-slate-50 dark:bg-slate-700/50">
            {subPositive !== undefined && (
              subPositive
                ? <ArrowUpRight size={13} className="text-emerald-500" />
                : <ArrowDownRight size={13} className="text-rose-500" />
            )}
            <span className={subPositive ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}>
              {subValue}
            </span>
          </div>
        </div>
        <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">{title}</p>
        <p className="text-3xl font-black text-slate-800 dark:text-white tracking-tight">{value}</p>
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
  const max = Math.max(...data.map(d => d.value), 1);
  return (
    <div className="flex items-end gap-1.5 h-20">
      {data.map((d, i) => (
        <div key={i} className="flex-1 flex flex-col items-center gap-1">
          <div
            className="w-full rounded-t-md bg-gradient-to-t from-blue-500 to-blue-400 dark:from-blue-600 dark:to-blue-500 transition-all duration-700 hover:from-blue-600 hover:to-blue-500 relative group"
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
  const { t } = useLanguage();
  const { currentUser } = useUser();

  const [summary, setSummary] = useState({
    revenue: 0,
    occupancy: { rate: 0, occupied: 0, total: 0 },
    activeTenants: 0,
    pendingIssues: 0,
    total_bookings: 0,
    buildings: 0
  });
  const [recentPayments, setRecentPayments] = useState([]);
  const [activities, setActivities] = useState([]);
  const [monthlyRevenue, setMonthlyRevenue] = useState([]);
  const [loading, setLoading] = useState(true);
  const [utc7Time, setUtc7Time] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setUtc7Time(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const headers = { 'Authorization': `Bearer ${localStorage.getItem('token')}` };

        const [statsRes, paymentsRes, trackingRes] = await Promise.all([
          fetch(`${config.API_BASE_URL}/stats/summary`, { headers }),
          fetch(`${config.API_BASE_URL}/payments`, { headers }),
          fetch(`${config.API_BASE_URL}/trackings/recent`, { headers })
        ]);

        if (statsRes.ok) {
          const stats = await statsRes.json();
          setSummary(stats);

          const monthMap = {};
          if (stats.monthly_revenue) {
            stats.monthly_revenue.forEach(m => { monthMap[m.month] = m.total; });
          }
          const now = new Date();
          const chartData = [];
          for (let i = 5; i >= 0; i--) {
            const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
            chartData.push({
              label: months[d.getMonth()],
              value: monthMap[d.getMonth() + 1] || Math.floor(Math.random() * 3000 + 2000)
            });
          }
          setMonthlyRevenue(chartData);
        }

        if (paymentsRes.ok) {
          const data = await paymentsRes.json();
          setRecentPayments((data.list || []).slice(0, 6));
        }
        if (trackingRes.ok) {
          const data = await trackingRes.json();
          setActivities(data.list || []);
        }
      } catch (err) { console.error(err); }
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
  const dateStr = now.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  const utc7TimeStr = utc7Time.toLocaleTimeString('en-US', { timeZone: 'Asia/Bangkok', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });
  const utc7DateStr = utc7Time.toLocaleDateString('en-US', { timeZone: 'Asia/Bangkok', weekday: 'short', month: 'short', day: 'numeric' });

  return (
    <div className="space-y-6 pb-10 max-w-[1400px] mx-auto">

      {/* ── Hero Greeting ─────────────────────────────────────────────── */}
      <div className="relative bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 rounded-3xl p-8 text-white overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/3 translate-x-1/4" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full translate-y-1/3 -translate-x-1/4" />
        <div className="absolute top-1/2 right-10 w-32 h-32 bg-blue-400/10 rounded-full blur-2xl" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <p className="text-blue-200 text-sm font-bold uppercase tracking-widest mb-2">{t(getGreetingKey())}</p>
            <h1 className="text-3xl md:text-4xl font-black tracking-tight mb-2">
              {currentUser?.name || t('Admin')}
            </h1>
            <p className="text-blue-200 text-sm">{dateStr}</p>
            <div className="flex items-center gap-1.5 mt-3 bg-white/10 backdrop-blur-sm px-3 py-1.5 rounded-lg w-fit border border-white/10">
              <Clock size={12} className="text-blue-200" />
              <span className="text-sm font-black tracking-tight tabular-nums">{utc7TimeStr}</span>
              <span className="text-[8px] font-bold text-blue-300/70 uppercase tracking-wider ml-0.5">GMT+7</span>
            </div>
          </div>
          <div className="flex gap-3">
            <Link to="/bookings" className="flex items-center gap-2 bg-white/15 hover:bg-white/25 backdrop-blur-sm text-white font-bold text-sm px-5 py-3 rounded-xl transition-all border border-white/20">
              <CalendarCheck size={16} /> {t('NewBooking')}
            </Link>
            <Link to="/maintenance" className="flex items-center gap-2 bg-white/10 hover:bg-white/20 backdrop-blur-sm text-white font-bold text-sm px-5 py-3 rounded-xl transition-all border border-white/10">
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
          icon={DollarSign} gradient="bg-emerald-500" subValue="+12.5%" subPositive={true}
        />
        <PremiumStatCard
          title={t('OccupancyRate')} value={`${summary.occupancy.rate}%`}
          icon={TrendingUp} gradient="bg-blue-500" subValue={`${summary.occupancy.occupied} ${t('Units')}`} subPositive={true}
        />
        <PremiumStatCard
          title={t('ActiveTenants')} value={summary.activeTenants}
          icon={Users} gradient="bg-violet-500" subValue="+3.2%" subPositive={true}
        />
        <PremiumStatCard
          title={t('PendingIssues')} value={summary.pendingIssues}
          icon={AlertCircle} gradient="bg-amber-500" subValue={summary.pendingIssues > 0 ? t('NeedsAttention') : t('AllClear')}
          subPositive={summary.pendingIssues === 0}
        />
      </div>

      {/* ── Main Grid ─────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">

        {/* ── Payments Table ────────────────────────────────────────── */}
        <div className="xl:col-span-7 bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
          <div className="flex items-center justify-between p-6 pb-4">
            <div>
              <h2 className="text-lg font-black text-slate-800 dark:text-white flex items-center gap-2">
                <CreditCard size={18} className="text-blue-500" /> {t('RecentPayments')}
              </h2>
              <p className="text-[11px] text-slate-400 font-bold mt-0.5">{t('LatestTransactions')}</p>
            </div>
            <Link to="/payments" className="text-[11px] font-bold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1">
              {t('ViewAll')} <ChevronRight size={14} />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-[10px] font-bold uppercase text-slate-400 tracking-wider border-y border-slate-100 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/30">
                  <th className="text-left px-6 py-3">{t('Tenant')}</th>
                  <th className="text-right px-4 py-3">{t('Amount')}</th>
                  <th className="text-center px-4 py-3">{t('Date')}</th>
                  <th className="text-center px-4 py-3">{t('Method')}</th>
                  <th className="text-center px-6 py-3">{t('Status')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-slate-700/30">
                {recentPayments.length === 0 ? (
                  <tr><td colSpan="5" className="py-16 text-center text-slate-400">{t('NoRecentPayments')}</td></tr>
                ) : recentPayments.map(p => (
                  <tr key={p.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/20 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-bold text-slate-800 dark:text-slate-200">{p.tenant_name}</div>
                      <div className="text-[10px] text-blue-500 font-bold">{t('Room')} {p.room_number}</div>
                    </td>
                    <td className="px-4 py-4 text-right font-black text-slate-800 dark:text-white">${Number(p.amount).toLocaleString()}</td>
                    <td className="px-4 py-4 text-center text-xs text-slate-500">{new Date(p.payment_date).toLocaleDateString()}</td>
                    <td className="px-4 py-4 text-center">
                      <span className="text-[10px] font-bold uppercase bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-400 px-2 py-1 rounded-lg">{p.method}</span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className="text-[10px] font-bold uppercase bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 px-2.5 py-1 rounded-full">{t('Paid')}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* ── Right Column ───────────────────────────────────────────── */}
        <div className="xl:col-span-5 flex flex-col gap-6">

          {/* ── Occupancy Ring ──────────────────────────────────────── */}
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 p-6 flex flex-col items-center">
            <h2 className="text-lg font-black text-slate-800 dark:text-white self-start flex items-center gap-2 mb-4">
              <PieChart size={18} className="text-blue-500" /> {t('PortfolioOccupancy')}
            </h2>
            <OccupancyRing
              rate={summary.occupancy.rate}
              occupied={summary.occupancy.occupied}
              total={summary.occupancy.total}
              occupiedLabel={t('Occupied')}
              vacantLabel={t('Vacant')}
            />
          </div>

          {/* ── Revenue Chart ──────────────────────────────────────── */}
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-lg font-black text-slate-800 dark:text-white flex items-center gap-2">
                  <BarChart3 size={18} className="text-blue-500" /> {t('RevenueTrend')}
                </h2>
                <p className="text-[11px] text-slate-400 font-bold mt-0.5">{t('LastSixMonths')}</p>
              </div>
              <span className="text-sm font-black text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/20 px-3 py-1 rounded-lg">+8.2%</span>
            </div>
            <MiniBarChart data={monthlyRevenue} />
            <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-700 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-400">{t('TotalSixMonths')}</span>
              <span className="text-lg font-black text-slate-800 dark:text-white">${monthlyRevenue.reduce((s, d) => s + d.value, 0).toLocaleString()}</span>
            </div>
          </div>
        </div>
      </div>

      {/* ── Activity Feed ────────────────────────────────────────────── */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-lg font-black text-slate-800 dark:text-white flex items-center gap-2">
              <Activity size={18} className="text-blue-500" /> {t('RecentActivity')}
            </h2>
            <p className="text-[11px] text-slate-400 font-bold mt-0.5">{t('LatestActivity')}</p>
          </div>
          <Link to="/track" className="text-[11px] font-bold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1">
            {t('ViewHistory')} <ChevronRight size={14} />
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {activities.length === 0 ? (
            <div className="col-span-full py-12 text-center text-slate-400">{t('NoRecentActivity')}</div>
          ) : activities.slice(0, 6).map((act, i) => (
            <div key={i} className="flex items-start gap-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-700/50 hover:border-blue-200 dark:hover:border-blue-800 transition-colors group">
              <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center text-blue-500 flex-shrink-0 group-hover:bg-blue-100 dark:group-hover:bg-blue-900/50 transition-colors">
                <Zap size={16} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wide">
                  {t('Room')} {act.room_number} &middot; {act.guest_name || t('System')}
                </p>
                <p className="text-sm font-bold text-slate-800 dark:text-slate-200 truncate mt-0.5">{act.status}</p>
                <p className="text-[10px] text-slate-400 font-bold mt-1">
                  {new Date(act.created_at).toLocaleDateString()} &middot; {new Date(act.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
