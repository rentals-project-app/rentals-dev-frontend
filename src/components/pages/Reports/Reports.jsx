import { useState, useEffect } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, 
  PieChart, Pie, Cell, AreaChart, Area, LineChart, Line
} from 'recharts';
import { 
  TrendingUp, Users, Home, Wrench, DollarSign, Download, Printer, Filter, 
  Calendar, Building2, LayoutDashboard, FileText, ChevronRight,
  ArrowUpRight, Target, Activity, Zap
} from 'lucide-react';
import { useLanguage } from '../../../i18n/LanguageContext';
import { useNotification } from '../../../context/NotificationContext';
import config from '../../../config/config';
import { toPng } from 'html-to-image';
import { jsPDF } from 'jspdf';

/* ─── Premium Redesign ─── */
export default function Reports() {
  const { t } = useLanguage();
  const { notify } = useNotification();
  
  const [summary, setSummary] = useState(null);
  const [revenue, setRevenue] = useState([]);
  const [occupancy, setOccupancy] = useState(null);
  const [maintenance, setMaintenance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [year, setYear] = useState(new Date().getFullYear());

  // Luxury Color Palette
  const COLORS = ['#2563eb', '#c19a6b', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];
  const GRADIENTS = [
    'from-blue-600 to-indigo-600',
    'from-amber-500 to-orange-600',
    'from-emerald-500 to-teal-600',
    'from-rose-500 to-pink-600'
  ];

  useEffect(() => {
    fetchData();
  }, [year]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const headers = { 'Authorization': `Bearer ${localStorage.getItem('token')}` };
      const [summaryRes, revenueRes, occupancyRes, maintenanceRes] = await Promise.all([
        fetch(`${config.API_BASE_URL}/reports/summary`, { headers }),
        fetch(`${config.API_BASE_URL}/reports/revenue?year=${year}`, { headers }),
        fetch(`${config.API_BASE_URL}/reports/occupancy`, { headers }),
        fetch(`${config.API_BASE_URL}/reports/maintenance`, { headers })
      ]);

      setSummary(await summaryRes.json());
      setRevenue(await revenueRes.json());
      setOccupancy(await occupancyRes.json());
      setMaintenance(await maintenanceRes.json());
    } catch (error) {
      notify('Failed to load report data', 'error');
    } finally {
      setTimeout(() => setLoading(false), 500); // Smooth transition
    }
  };

  const formatCurrency = (val) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(val || 0);

  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const chartData = revenue.map(r => ({
    name: monthNames[r.month - 1],
    Rent: parseFloat(r.rent_revenue),
    Utilities: parseFloat(r.utility_revenue),
    Total: parseFloat(r.total_revenue)
  }));

  const occupancyPieData = occupancy?.general?.map(o => ({
    name: o.status.charAt(0).toUpperCase() + o.status.slice(1),
    value: o.count
  })) || [];

  const onExport = () => {
    window.print();
  };
  
  const onDownload = async () => {
    try {
      const element = document.getElementById('report-container');
      if (!element) return;
      
      const dataUrl = await toPng(element, { 
        quality: 1.0, 
        pixelRatio: 2,
        backgroundColor: '#ffffff',
        style: {
          padding: '20px'
        }
      });
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const imgProps = pdf.getImageProperties(dataUrl);
      const imgHeight = (imgProps.height * pdfWidth) / imgProps.width;
      
      pdf.addImage(dataUrl, 'PNG', 0, 0, pdfWidth, imgHeight);
      pdf.save(`Report_${year}_${new Date().getTime()}.pdf`);
      notify(t('DownloadSuccess') || 'Report downloaded successfully', 'success');
    } catch (err) {
      console.error(err);
      notify(t('DownloadError') || 'Failed to export report', 'error');
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[600px] animate-pulse">
        <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-slate-400 font-bold tracking-widest uppercase text-xs">Curating Analytics...</p>
      </div>
    );
  }

  return (
    <div id="report-container" className="space-y-10 pb-20 animate-in fade-in slide-in-from-bottom-4 duration-1000 bg-white dark:bg-slate-950">
      
      {/* Formal Print Header */}
      <div className="hidden print:block border-b-4 border-blue-600 pb-8 mb-10">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-5xl font-black text-slate-900 tracking-tighter uppercase">RentFlow <span className="text-blue-600">Elite</span></h1>
            <p className="text-sm font-bold text-slate-500 mt-2 uppercase tracking-[0.3em]">Premium Portfolio Analytics</p>
          </div>
          <div className="text-right">
            <h2 className="text-3xl font-black text-slate-800 uppercase tracking-tight">{t('Reports')}</h2>
            <div className="mt-3 space-y-1 text-xs font-bold text-slate-500 uppercase tracking-tighter">
              <p>{t('FiscalYear')}: {year}</p>
              <p>{t('Generated')}: {new Date().toLocaleDateString()} {new Date().toLocaleTimeString()}</p>
              <p>{t('AuthorizedBy')}: {localStorage.getItem('user_name') || 'System Administrator'}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Screen Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 print:hidden">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="h-1 w-8 bg-blue-600 rounded-full"></div>
            <span className="text-[9px] font-black uppercase tracking-[0.2em] text-blue-600">{t('Dashboard')} • {year}</span>
          </div>
          <h1 className="text-3xl lg:text-4xl font-black text-slate-900 dark:text-white tracking-tight leading-none">
            {t('Reports')}
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-2 font-medium text-base max-w-xl">
             {t('ReportsSubtitle')}
          </p>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="group relative flex items-center gap-2 bg-white dark:bg-slate-800 p-1.5 pl-4 rounded-2xl shadow-premium-sm border border-slate-200 dark:border-slate-700 transition-all hover:bg-slate-50 dark:hover:bg-slate-700/50">
            <Calendar size={18} className="text-slate-400" />
            <select 
              value={year} 
              onChange={(e) => setYear(e.target.value)}
              className="bg-transparent border-none text-sm font-black focus:ring-0 text-slate-700 dark:text-slate-200 cursor-pointer py-2 pr-8"
            >
              {[2023, 2024, 2025, 2026].map(y => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>
          <div className="flex items-center gap-3">
            <button 
              onClick={onExport}
              className="flex items-center gap-2 px-5 py-4 bg-slate-800 hover:bg-slate-700 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl shadow-black/10 transition-all active:scale-95 group"
            >
              <Printer size={16} />
              {t('Print')}
            </button>
            <button 
              onClick={onDownload}
              className="flex items-center gap-2 px-5 py-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl shadow-emerald-500/20 transition-all active:scale-95 group"
            >
              <Download size={16} />
              {t('Download')}
            </button>
          </div>
        </div>
      </div>

      {/* Hero Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: t('TotalRevenue'), value: formatCurrency(summary?.total_revenue_all_time), icon: DollarSign, gradient: GRADIENTS[0], trend: '+14.2%', desc: 'Lifetime Growth' },
          { label: t('ActiveTenants'), value: summary?.total_users, icon: Users, gradient: GRADIENTS[1], trend: t('Stable'), desc: 'Contracted Users' },
          { label: t('OccupancyRate'), value: `${((summary?.total_rooms - summary?.available_rooms) / summary?.total_rooms * 100).toFixed(1)}%`, icon: Target, gradient: GRADIENTS[2], trend: 'Optimal', desc: 'Unit Efficiency' },
          { label: t('Maintenance'), value: maintenance?.find(m => m.status === 'pending')?.count || 0, icon: Activity, gradient: GRADIENTS[3], trend: 'Attention', desc: 'Pending Requests' }
        ].map((stat, i) => (
          <div key={i} className="relative overflow-hidden bg-white dark:bg-slate-800 rounded-3xl p-6 shadow-premium border border-slate-200 dark:border-slate-700 group hover:-translate-y-1 transition-all duration-300">
            <div className={`absolute top-0 right-0 w-24 h-24 bg-gradient-to-br ${stat.gradient} opacity-[0.03] rounded-bl-full`}></div>
            <div className="flex items-center justify-between mb-4">
              <div className={`bg-gradient-to-br ${stat.gradient} p-3 rounded-xl text-white shadow-lg`}>
                <stat.icon size={22} strokeWidth={2.5} />
              </div>
              <div className="text-right">
                 <div className="text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">{stat.trend}</div>
              </div>
            </div>
            <h3 className="text-slate-500 dark:text-slate-400 text-xs font-bold mb-0.5 tracking-tight">{stat.label}</h3>
            <p className="text-2xl font-black text-slate-900 dark:text-white tracking-tighter">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Deep Analytics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue Area Chart - Luxury Edition */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-800 rounded-3xl p-6 shadow-premium border border-slate-200 dark:border-slate-700 relative overflow-hidden">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-4">
            <div>
              <h3 className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
                <div className="h-5 w-1 bg-blue-600 rounded-full"></div>
                {t('RevenueTrend')}
              </h3>
            </div>
            <div className="flex gap-6">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-lg bg-blue-600" />
                <span className="text-xs font-black text-slate-500 uppercase tracking-widest">{t('Rent')}</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-lg bg-emerald-500 shadow-sm" />
                <span className="text-xs font-black text-slate-500 uppercase tracking-widest">{t('Utility')}</span>
              </div>
            </div>
          </div>
          
          <div className="h-[320px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRentLux" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.15}/>
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorUtilLux" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.15}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="5 5" vertical={false} stroke="rgba(0,0,0,0.05)" />
                <XAxis 
                    dataKey="name" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{fill: '#94a3b8', fontSize: 11, fontWeight: 800}} 
                    dy={15} 
                />
                <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{fill: '#94a3b8', fontSize: 11, fontWeight: 800}} 
                    tickFormatter={(v) => `$${v}`}
                />
                <Tooltip 
                  cursor={{stroke: '#cbd5e1', strokeWidth: 1}}
                  contentStyle={{
                    borderRadius: '24px', 
                    border: '1px solid rgba(0,0,0,0.05)', 
                    boxShadow: '0 25px 50px -12px rgba(0,0,0,0.15)',
                    padding: '20px',
                    backgroundColor: 'rgba(255,255,255,0.95)',
                    backdropFilter: 'blur(10px)'
                  }}
                  itemStyle={{fontWeight: 900, fontSize: '14px'}}
                  labelStyle={{color: '#64748b', fontWeight: 900, marginBottom: '8px', textTransform: 'uppercase', fontSize: '10px'}}
                />
                <Area type="monotone" dataKey="Rent" stroke="#2563eb" strokeWidth={5} dot={{ r: 4, strokeWidth: 2, fill: '#fff' }} fillOpacity={1} fill="url(#colorRentLux)" />
                <Area type="monotone" dataKey="Utilities" stroke="#10b981" strokeWidth={5} dot={{ r: 4, strokeWidth: 2, fill: '#fff' }} fillOpacity={1} fill="url(#colorUtilLux)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Occupancy Radial Card */}
        <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 shadow-premium border border-slate-200 dark:border-slate-700 flex flex-col items-center">
          <h3 className="text-xl font-black text-slate-900 dark:text-white mb-6 self-start">{t('PortfolioOccupancy')}</h3>
          
          <div className="h-[220px] w-full relative flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={occupancyPieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={8}
                  dataKey="value"
                  animationBegin={200}
                  animationDuration={1500}
                >
                  {occupancyPieData.map((entry, index) => (
                    <Cell 
                        key={`lux-cell-${index}`} 
                        fill={COLORS[index % COLORS.length]} 
                        stroke="none"
                    />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-3xl font-black text-slate-900 dark:text-white tracking-tighter">{summary?.total_rooms}</span>
              <span className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em]">{t('Units')}</span>
            </div>
          </div>
          
          <div className="mt-6 w-full space-y-3">
            {occupancyPieData.map((o, index) => (
              <div key={index} className="flex items-center justify-between p-3 rounded-xl bg-slate-50/80 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-700/50">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full shadow-lg shadow-black/10" style={{background: COLORS[index % COLORS.length]}} />
                  <span className="text-xs font-black text-slate-600 dark:text-slate-300 uppercase tracking-widest">{o.name}</span>
                </div>
                <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-400">{((o.value / summary?.total_rooms) * 100).toFixed(0)}%</span>
                    <span className="text-base font-black text-slate-900 dark:text-white">{o.value}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Building Grid - Interactive Lift */}
      <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 shadow-premium border border-slate-200 dark:border-slate-700">
        <div className="mb-8">
            <h3 className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-3">
              <Building2 className="text-blue-600" size={24} />
              {t('Buildings')}
            </h3>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {occupancy?.buildings?.map((b, i) => (
            <div key={i} className="relative group p-6 rounded-2xl border border-slate-100 dark:border-slate-700/50 bg-slate-50/50 dark:bg-slate-900/30 hover:bg-white dark:hover:bg-slate-800 hover:shadow-xl transition-all duration-300 overflow-hidden">
              
              <div className="flex justify-between items-start mb-6">
                <div>
                    <h4 className="text-lg font-black text-slate-900 dark:text-white tracking-tight">{b.building_name}</h4>
                </div>
                <div className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest shadow-sm ${b.occupied_rooms === b.total_rooms ? 'bg-emerald-50 text-emerald-600' : 'bg-blue-50 text-blue-600'}`}>
                  {b.occupied_rooms === b.total_rooms ? 'Full' : 'Available'}
                </div>
              </div>

              <div className="space-y-4">
                <div>
                    <div className="flex justify-between items-end mb-2">
                        <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Efficiency</span>
                        <span className="text-lg font-black text-slate-900 dark:text-white">{((b.occupied_rooms / b.total_rooms) * 100).toFixed(0)}%</span>
                    </div>
                    <div className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                    <div 
                        className="h-full bg-blue-600 rounded-full transition-all duration-1000"
                        style={{ width: `${(b.occupied_rooms / b.total_rooms) * 100}%` }}
                    />
                    </div>
                </div>
                
                <div className="flex justify-between pt-4 border-t border-slate-100 dark:border-slate-700/50">
                  <div className="flex flex-col">
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{t('Total')}</span>
                    <span className="text-base font-black text-slate-900 dark:text-white">{b.total_rooms}</span>
                  </div>
                  <div className="flex flex-col text-right">
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Occupied</span>
                    <span className="text-base font-black text-emerald-600">{b.occupied_rooms}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Signature Section - Only Print */}
      <div className="hidden print:grid grid-cols-2 gap-20 mt-20 pt-10 border-t-2 border-slate-100">
        <div className="text-center">
          <div className="h-28"></div>
          <div className="border-t-[3px] border-slate-900 pt-3">
            <p className="font-black text-slate-900 text-lg uppercase tracking-tight">{t('PropertyManager')}</p>
            <p className="text-[10px] text-slate-500 font-bold tracking-[0.3em] mt-2 uppercase">{t('SignatureStamp')}</p>
          </div>
        </div>
        <div className="text-center">
          <div className="h-28"></div>
          <div className="border-t-[3px] border-slate-900 pt-3">
            <p className="font-black text-slate-900 text-lg uppercase tracking-tight">{t('DirectorOwner')}</p>
            <p className="text-[10px] text-slate-500 font-bold tracking-[0.3em] mt-2 uppercase">{t('SignatureStamp')}</p>
          </div>
        </div>
      </div>

      {/* Luxury Print Styles */}
      <style dangerouslySetInnerHTML={{ __html: `
        @media print {
          @page { margin: 20mm; size: A4; }
          body { background: white !important; color: black !important; -webkit-print-color-adjust: exact; font-family: 'Plus Jakarta Sans', sans-serif !important; }
          .recharts-responsive-container { page-break-inside: avoid; min-height: 400px; }
          .bg-white, .bg-slate-50, .dark\\:bg-slate-800, .dark\\:bg-slate-900 { background: white !important; }
          .text-slate-900, .dark\\:text-white { color: #0f172a !important; }
          .shadow-premium, .shadow-xl, .shadow-premium-sm { box-shadow: none !important; border: 1px solid #f1f5f9 !important; }
          .rounded-\\[2\\.5rem\\], .rounded-[2rem], .rounded-3xl { border-radius: 20px !important; }
          .pb-20 { padding-bottom: 0 !important; }
          main { padding: 0 !important; }
          h1, h2, h3, h4 { page-break-after: avoid; }
          .recharts-cartesian-grid-horizontal line { stroke: #f1f5f9 !important; }
          .recharts-text { fill: #64748b !important; font-weight: bold !important; }
        }
        
        .shadow-premium {
          box-shadow: 0 20px 50px -12px rgba(0, 0, 0, 0.04);
        }
        .shadow-premium-sm {
          box-shadow: 0 10px 30px -5px rgba(0, 0, 0, 0.03);
        }
      `}} />
    </div>
  );
}
