import { useState, useEffect } from 'react';
import { CreditCard, Building2, Wallet, Eye, FileText, TrendingUp, ArrowUpRight } from 'lucide-react';
import config from '../../../config/config';
import { useLanguage } from '../../../i18n/LanguageContext';
import { useNotification } from '../../../context/NotificationContext';

const methodIcon = {
  'Bank Transfer': Building2,
  'cash': Wallet,
  'credit_card': CreditCard,
};

export default function Payments() {
  const { t } = useLanguage();
  const { notify } = useNotification();
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${config.API_BASE_URL}/payments`, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      const data = await res.json();
      if (res.ok) setList(data.list || []);
    } catch (err) { 
      console.error(err); 
      notify(t('ErrorLoadingData') || 'Failed to sync payments', 'error');
    }
    finally { setLoading(false); }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const total = list.reduce((s, p) => s + Number(p.amount), 0);
  const today = list.filter(p => p.payment_date === new Date().toISOString().split('T')[0]).reduce((s, p) => s + Number(p.amount), 0);

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      {/* Premium Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="bg-gradient-to-br from-slate-900 to-slate-800 p-8 rounded-[2.5rem] shadow-2xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform">
            <TrendingUp size={120} className="text-white" />
          </div>
          <div className="relative z-10">
            <div className="text-slate-400 text-xs font-black uppercase tracking-[0.2em] mb-2">{t('GrossRevenue')}</div>
            <div className="text-5xl font-black text-white tracking-tighter mb-4">${total.toLocaleString()}</div>
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/20 text-emerald-400 rounded-full text-[10px] font-black uppercase tracking-widest">
              <ArrowUpRight size={12} /> Live Database
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 p-8 rounded-[2.5rem] border border-slate-100 dark:border-slate-700 shadow-sm flex flex-col justify-center">
          <div className="text-slate-400 text-xs font-black uppercase tracking-[0.2em] mb-2">{t('Inflow')}</div>
          <div className="text-4xl font-black text-slate-800 dark:text-white tracking-tighter mb-2 text-emerald-600 dark:text-emerald-400">${today.toLocaleString()}</div>
          <p className="text-slate-500 dark:text-slate-400 text-xs font-bold">Processed from {list.filter(p => p.payment_date === new Date().toISOString().split('T')[0]).length} transactions</p>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-[2.5rem] shadow-sm border border-slate-100 dark:border-slate-700 p-8 transition-colors">
        <div className="flex items-center justify-between mb-10">
          <div>
            <h2 className="text-2xl font-black text-slate-800 dark:text-white flex items-center gap-3 tracking-tight uppercase">
              {t('TransactionLedger')}
            </h2>
            <p className="text-slate-500 dark:text-slate-400 text-[10px] mt-1 font-black uppercase tracking-widest leading-none">{t('PaymentsSubtitle') || 'Verified payment records'}</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-slate-400 dark:text-slate-500 text-left uppercase tracking-widest text-[9px] font-black border-b border-slate-50 dark:border-slate-700/50">
                <th className="pb-4 px-4">TXN ID</th>
                <th className="pb-4 pr-4">{t('RecipientParty')}</th>
                <th className="pb-4 pr-4">{t('Reference') || 'Reference'}</th>
                <th className="pb-4 pr-4 text-right">{t('Amount')}</th>
                <th className="pb-4 pr-4 text-center">{t('Protocol')}</th>
                <th className="pb-4 pr-4 text-center">{t('Timestamp')}</th>
                <th className="pb-4 text-right pr-4">{t('Actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 dark:divide-slate-700/30">
              {loading ? (
                <tr><td colSpan="7" className="py-20 text-center text-slate-400 font-black italic tracking-tighter">{t('Loading')}</td></tr>
              ) : list.length === 0 ? (
                <tr><td colSpan="7" className="py-20 text-center text-slate-400 font-black italic tracking-tighter">{t('NoData')}</td></tr>
              ) : list.map((p) => {
                const Icon = methodIcon[p.method] ?? CreditCard;
                return (
                  <tr key={p.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-700/20 transition-all group">
                    <td className="py-6 px-4">
                      <span className="font-mono text-[10px] font-black text-slate-400 bg-slate-100 dark:bg-slate-900 px-2 py-1 rounded-lg">#TX-{p.id.toString().padStart(6, '0')}</span>
                    </td>
                    <td className="py-6 pr-4">
                      <div className="font-black text-slate-800 dark:text-slate-200 text-base leading-none mb-1">{p.tenant_name}</div>
                      <div className="text-[10px] font-black text-blue-600 uppercase tracking-tighter">RM {p.room_number} • {p.building_name}</div>
                    </td>
                    <td className="py-6 pr-4">
                      {p.invoice_id ? (
                        <div className="flex items-center gap-1.5 font-black text-blue-600 dark:text-blue-400 text-xs uppercase">
                          <FileText size={12} /> INV-{p.invoice_id.toString().padStart(5, '0')}
                        </div>
                      ) : (
                        <div className="text-[10px] font-black text-slate-400 uppercase italic">Direct Payment</div>
                      )}
                    </td>
                    <td className="py-6 pr-4 text-right">
                      <div className="text-lg font-black text-slate-800 dark:text-white tracking-tighter">${p.amount}</div>
                      <div className="text-[9px] font-black text-emerald-500 uppercase tracking-[0.2em] leading-none">Net Volume</div>
                    </td>
                    <td className="py-6 pr-4 text-center">
                      <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300 font-black text-[10px] uppercase bg-slate-100 dark:bg-slate-900 px-3 py-1.5 rounded-xl border border-slate-100 dark:border-slate-800 transition-colors mx-auto">
                        <Icon size={12} className="text-slate-400" />
                        {p.method}
                      </span>
                    </td>
                    <td className="py-6 pr-4 text-center">
                      <div className="text-xs font-black text-slate-600 dark:text-slate-300">{new Date(p.payment_date).toLocaleDateString()}</div>
                      <div className="text-[9px] font-black text-slate-400 uppercase">GMT STANDARD</div>
                    </td>
                    <td className="py-6 pr-4 text-right">
                      <button className="p-2.5 bg-slate-100 dark:bg-slate-900 text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 rounded-xl transition-all active:scale-90">
                        <Eye size={18} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
