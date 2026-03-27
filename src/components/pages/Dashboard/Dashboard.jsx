import { useState, useEffect } from 'react';
import { Building2, DoorOpen, CheckSquare, DollarSign, TrendingUp, Users, AlertCircle } from 'lucide-react';
import StatCard from '../../ui/StatCard/StatCard';
import { useLanguage } from '../../../i18n/LanguageContext';
import config from '../../../config/config';

function OccupancyBar({ label, occupied, total }) {
  const pct = total > 0 ? Math.round((occupied / total) * 100) : 0;
  return (
    <div className="flex items-center gap-3">
      <span className="text-sm text-slate-600 dark:text-slate-400 w-24 shrink-0 truncate">{label}</span>
      <div className="flex-1 bg-slate-100 dark:bg-slate-700 rounded-full h-2.5">
        <div
          className="bg-blue-500 dark:bg-blue-400 h-2.5 rounded-full transition-all duration-700"
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="text-sm font-semibold text-slate-700 dark:text-slate-300 w-16 text-right">
        {occupied}/{total}
      </span>
    </div>
  );
}

export default function Dashboard() {
  const { t } = useLanguage();
  const [summary, setSummary] = useState({
    revenue: 0,
    occupancy: { rate: 0, occupied: 0, total: 0 },
    activeTenants: 0,
    pendingIssues: 0
  });
  const [recentPayments, setRecentPayments] = useState([]);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      setLoading(true);
      const headers = { 'Authorization': `Bearer ${localStorage.getItem('token')}` };
      
      const [statsRes, paymentsRes, trackingRes] = await Promise.all([
        fetch(`${config.API_BASE_URL}/stats/summary`, { headers }),
        fetch(`${config.API_BASE_URL}/payments`, { headers }),
        fetch(`${config.API_BASE_URL}/trackings/recent`, { headers })
      ]);

      if (statsRes.ok) setSummary(await statsRes.json());
      if (paymentsRes.ok) {
        const data = await paymentsRes.json();
        setRecentPayments((data.list || []).slice(0, 5));
      }
      if (trackingRes.ok) {
        const data = await trackingRes.json();
        setActivities(data.list || []);
      }
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => {
    fetchData();
  }, []);

  if (loading && !summary.revenue && !summary.activeTenants) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50 dark:bg-slate-950 p-6">
        <div className="flex flex-col items-center gap-6">
          <div className="w-16 h-16 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin" />
          <div className="text-slate-400 font-black italic tracking-tighter animate-pulse text-lg uppercase">
            {t('SynchronizingGlobalData')}
          </div>
        </div>
      </div>
    );
  }

  const statCards = [
    { title: t('TotalRevenue'), value: `$${Number(summary.revenue).toLocaleString()}`, icon: DollarSign, color: 'bg-emerald-500 dark:bg-emerald-600' },
    { title: t('OccupancyRate'), value: `${summary.occupancy.rate}%`, icon: TrendingUp, color: 'bg-blue-500 dark:bg-blue-600' },
    { title: t('ActiveTenants'), value: summary.activeTenants, icon: Users, color: 'bg-violet-500 dark:bg-violet-600' },
    { title: t('PendingIssues'), value: summary.pendingIssues, icon: AlertCircle, color: 'bg-amber-500 dark:bg-amber-600' },
  ];

  return (
    <div className="space-y-6 pb-10">
      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 px-1">
        {statCards.map((card, idx) => (
          <StatCard 
            key={idx} 
            title={card.title} 
            value={card.value} 
            icon={card.icon} 
            color={card.color} 
          />
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
        <div className="xl:col-span-3 bg-white dark:bg-slate-800 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-700 p-8 transition-colors">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-xl font-black text-slate-800 dark:text-white tracking-tight uppercase">{t('RecentPayments')}</h2>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">{t('LiveTransactionStream')}</p>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-[10px] font-black uppercase text-slate-400 tracking-widest border-b border-slate-50 dark:border-slate-700/50">
                  <th className="text-left pb-4 pr-4">{t('RecipientParty')}</th>
                  <th className="text-left pb-4 pr-4 text-right">{t('Amount')}</th>
                  <th className="text-left pb-4 pr-4 text-center">{t('Timestamp')}</th>
                  <th className="text-right pb-4 text-center">{t('Protocol')}</th>
                  <th className="text-right pb-4 pr-2">TXN ID</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-slate-700/30">
                {recentPayments.length === 0 ? (
                  <tr><td colSpan="5" className="py-20 text-center text-slate-400 font-black italic tracking-tighter">{t('ZeroActivity')}</td></tr>
                ) : recentPayments.map(p => (
                  <tr key={p.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-700/20 transition-all group">
                    <td className="py-4 pr-4">
                      <div className="font-black text-slate-800 dark:text-slate-200 leading-none mb-1">{p.tenant_name}</div>
                      <div className="text-[10px] font-black text-blue-600 uppercase tracking-tighter">Room {p.room_number}</div>
                    </td>
                    <td className="py-4 pr-4 text-right font-black text-slate-800 dark:text-white text-base tracking-tighter">${p.amount}</td>
                    <td className="py-4 pr-4 text-center text-xs font-black text-slate-500 dark:text-slate-400">{new Date(p.payment_date).toLocaleDateString()}</td>
                    <td className="py-4 text-center">
                      <span className="bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400 text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded-lg border border-slate-100 dark:border-slate-800">{p.method}</span>
                    </td>
                    <td className="py-4 text-right pr-2">
                      <span className="font-mono text-[10px] font-black text-slate-400">#TX-{p.id.toString().padStart(5, '0')}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Tracking Activities */}
        <div className="xl:col-span-2 flex flex-col gap-6">
            <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-700 p-8 flex-1 transition-colors overflow-hidden">
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h2 className="text-xl font-black text-slate-800 dark:text-white tracking-tight uppercase">Activity Feed</h2>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Live Tracking Updates</p>
                    </div>
                    <Clock size={20} className="text-blue-500 animate-pulse" />
                </div>
                
                <div className="space-y-6 relative before:content-[''] before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-px before:bg-slate-100 dark:before:bg-slate-700">
                    {activities.length === 0 ? (
                        <p className="text-center py-10 text-slate-400 font-bold italic">No recent tracking updates</p>
                    ) : activities.slice(0, 5).map((act, i) => (
                        <div key={i} className="relative pl-8">
                            <div className="absolute left-0 top-1.5 w-6 h-6 rounded-full bg-white dark:bg-slate-800 border-2 border-blue-500 flex items-center justify-center z-10">
                                <div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div>
                            </div>
                            <div>
                                <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest leading-none mb-1">
                                    Room {act.room_number} &bull; {act.guest_name}
                                </p>
                                <h4 className="text-sm font-black text-slate-800 dark:text-slate-100 uppercase tracking-tight">{act.status}</h4>
                                <p className="text-[10px] text-slate-400 font-bold mt-1 uppercase tracking-widest">{new Date(act.created_at).toLocaleString([], { hour: '2-digit', minute: '2-digit' })} &bull; {new Date(act.created_at).toLocaleDateString()}</p>
                            </div>
                        </div>
                    ))}
                </div>
                
                <Link to="/track" className="block text-center mt-8 pt-4 border-t border-slate-50 dark:border-slate-700 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-blue-600 transition-colors">
                    View Comprehensive History
                </Link>
            </div>
        </div>

        {/* Occupancy Analytics */}
        <div className="xl:col-span-2 bg-gradient-to-br from-slate-900 to-slate-800 rounded-3xl shadow-2xl p-8 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform">
            <TrendingUp size={120} className="text-white" />
          </div>
          
          <div className="relative z-10">
            <h2 className="text-2xl font-black text-white tracking-tight uppercase mb-8">{t('PortfolioHealth')}</h2>
            
            <div className="mb-10">
              <div className="flex justify-between items-end mb-3">
                <span className="text-slate-400 text-xs font-black uppercase tracking-widest">{t('MarketOccupancy')}</span>
                <span className="text-4xl font-black text-white tracking-tighter">{summary.occupancy.rate}%</span>
              </div>
              <div className="bg-white/10 rounded-full h-4 relative overflow-hidden">
                <div
                  className="bg-emerald-500 h-full rounded-full transition-all duration-1000 shadow-[0_0_20px_rgba(16,185,129,0.5)]"
                  style={{ width: `${summary.occupancy.rate}%` }}
                />
              </div>
              <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mt-4 flex justify-between">
                <span>{summary.occupancy.occupied} {t('UnitsSold')}</span>
                <span>{summary.occupancy.total} {t('Total Inventory')}</span>
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
                <div className="text-slate-400 text-[9px] font-black uppercase tracking-widest mb-1">{t('ActiveResidents')}</div>
                <div className="text-2xl font-black text-white">{summary.activeTenants}</div>
              </div>
              <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
                <div className="text-slate-400 text-[9px] font-black uppercase tracking-widest mb-1">{t('PendingOps')}</div>
                <div className="text-2xl font-black text-amber-500">{summary.pendingIssues}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
