import { useState, useEffect } from 'react';
import { Receipt, DollarSign, Calendar, Search, Filter, CheckCircle2, Clock, CreditCard, Building2, Wallet, Image as ImageIcon, Eye } from 'lucide-react';
import StatusBadge from '../../ui/StatusBadge/StatusBadge';
import Modal from '../../ui/Modal/Modal';
import config from '../../../config/config';
import { useLanguage } from '../../../i18n/LanguageContext';
import { useNotification } from '../../../context/NotificationContext';
import { useUser } from '../../../context/UserContext';
import { formatDateDDMMYY } from '../../../utils/dateUtils';

const METHOD_LABELS = { cash: 'Cash', bank: 'Bank Transfer', aba: 'ABA', acleda: 'ACLEDA', wing: 'Wing' };
const METHOD_ICONS = { cash: Wallet, bank: Building2, aba: CreditCard, acleda: CreditCard, wing: CreditCard };

export default function Invoices() {
  const { t, language } = useLanguage();
  const { notify } = useNotification();
  const { hasPermission } = useUser();
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [payItem, setPayItem] = useState(null);
  const [viewSlip, setViewSlip] = useState(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${config.API_BASE_URL}/invoices`, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      const data = await res.json();
      if (res.ok) setList(data.list || []);
    } catch (err) { 
      console.error(err); 
      notify(t('ErrorLoadingData') || 'Failed to sync invoices', 'error');
    }
    finally { setLoading(false); }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleMarkPaid = async () => {
    if (!payItem) return;
    try {
      const res = await fetch(`${config.API_BASE_URL}/payments`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          invoice_id: payItem.id,
          room_id: payItem.room_id,
          tenant_id: payItem.tenant_id,
          amount: payItem.total_amount,
          payment_type: 'rent',
          method: 'cash',
          note: 'Marked paid by admin',
          payment_date: new Date().toISOString().split('T')[0]
        })
      });
      if (res.ok) {
        fetchData();
        notify(t('PaymentRecorded'));
        setPayItem(null);
      } else {
          const err = await res.json();
          notify(err.message || 'Error', 'error');
      }
    } catch (err) { console.error(err); notify('Connection failed', 'error'); }
  };

  const filteredList = list.filter(i => 
    i.tenant_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    i.room_number?.toString().includes(searchTerm)
  );

  const totalUnpaid = filteredList.filter(i => i.status === 'unpaid').reduce((acc, i) => acc + Number(i.total_amount), 0);

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      {/* Stats Header */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white dark:bg-slate-800 p-6 rounded-[2rem] border border-slate-100 dark:border-slate-700 shadow-sm flex items-center gap-5 transition-all">
          <div className="w-14 h-14 bg-blue-50 dark:bg-blue-900/20 rounded-2xl flex items-center justify-center text-blue-600">
            <Receipt size={28} />
          </div>
          <div>
            <div className="text-[11px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1.5">{t('TotalReceivables')}</div>
            <div className="text-2xl font-black text-slate-800 dark:text-white">${totalUnpaid.toLocaleString()}</div>
          </div>
        </div>
        
        <div className="bg-white dark:bg-slate-800 p-6 rounded-[2rem] border border-slate-100 dark:border-slate-700 shadow-sm flex items-center gap-5 transition-all">
          <div className="w-14 h-14 bg-emerald-50 dark:bg-emerald-900/20 rounded-2xl flex items-center justify-center text-emerald-600">
            <DollarSign size={28} />
          </div>
          <div>
            <div className="text-[11px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1.5">{t('CollectionRate')}</div>
            <div className="text-2xl font-black text-slate-800 dark:text-white">92.4%</div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 p-6 rounded-[2rem] border border-slate-100 dark:border-slate-700 shadow-sm flex items-center gap-5 transition-all">
          <div className="w-14 h-14 bg-amber-50 dark:bg-amber-900/20 rounded-2xl flex items-center justify-center text-amber-600">
            <Clock size={28} />
          </div>
          <div>
            <div className="text-[11px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1.5">{t('PendingReview')}</div>
            <div className="text-2xl font-black text-slate-800 dark:text-white">{filteredList.filter(i => i.status === 'unpaid').length}</div>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-[2.5rem] shadow-sm border border-slate-100 dark:border-slate-700 p-8 transition-colors">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
          <div>
            <h2 className="text-2xl font-black text-slate-800 dark:text-white flex items-center gap-3 tracking-tight">
              {t('BillingStatements')}
            </h2>
            <p className="text-slate-500 dark:text-slate-400 text-sm mt-1 font-bold uppercase tracking-widest text-xs">{t('InvoicesSubtitle') || 'Monthly rent & utility cycle'}</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input 
                type="text"
                placeholder={t('SearchPlaceholder')}
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="pl-11 pr-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs font-bold w-56 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all dark:text-white"
              />
            </div>
            <button className="flex items-center gap-2 bg-slate-900 text-white text-xs font-black px-5 py-3 rounded-2xl transition-all shadow-xl shadow-black/10 active:scale-95">
              <Filter size={14} /> {t('Filter') || 'Filter'}
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-slate-400 dark:text-slate-500 text-left uppercase tracking-widest text-[9px] font-black border-b border-slate-50 dark:border-slate-700/50">
                <th className="pb-4 px-4">{t('StatementNumber')}</th>
                <th className="pb-4 pr-4">{t('RecipientParty')}</th>
                <th className="pb-4 pr-4 text-center">{t('Cycle') || 'Cycle'}</th>
                <th className="pb-4 pr-4 text-right">{t('Amount')}</th>
                <th className="pb-4 pr-4 text-right">{t('Utilities') || 'Utilities'}</th>
                <th className="pb-4 pr-4 text-right font-black text-slate-800 dark:text-slate-200">{t('FinalTotal')}</th>
                <th className="pb-4 pr-4">{t('Status')}</th>
                <th className="pb-4 text-right">{t('Actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 dark:divide-slate-700/30">
              {loading ? (
                <tr><td colSpan="8" className="py-20 text-center text-slate-400 font-black italic tracking-tighter">{t('Loading')}</td></tr>
              ) : filteredList.length === 0 ? (
                <tr><td colSpan="8" className="py-20 text-center text-slate-400 font-black italic tracking-tighter">{t('NoData')}</td></tr>
              ) : filteredList.map(inv => (
                <tr key={inv.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-700/20 transition-all group">
                  <td className="py-6 px-4">
                    <span className="font-mono text-[10px] font-black text-slate-400 bg-slate-100 dark:bg-slate-900 px-2 py-1 rounded-lg">INV-{inv.id.toString().padStart(5, '0')}</span>
                  </td>
                  <td className="py-6 pr-4">
                    <div className="font-black text-slate-800 dark:text-slate-200 text-base">{inv.tenant_name}</div>
                    <div className="text-[10px] font-black text-blue-600 uppercase tracking-tighter">RM {inv.room_number} • {inv.building_name}</div>
                  </td>
                  <td className="py-6 pr-4 text-center">
                    <div className="inline-flex flex-col items-center bg-slate-50 dark:bg-slate-900 px-3 py-1.5 rounded-xl border border-slate-100 dark:border-slate-800">
                      <span className="text-[10px] font-black text-slate-400 leading-none">MONTH</span>
                      <span className="text-base font-black text-slate-800 dark:text-slate-200 tracking-tighter">{inv.month}/{inv.year.toString().slice(-2)}</span>
                      {inv.status === 'paid' && inv.payment_date && (
                        <span className="text-[9px] font-bold text-emerald-500 mt-0.5">{formatDateDDMMYY(inv.payment_date, language)}</span>
                      )}
                    </div>
                  </td>
                  <td className="py-6 pr-4 text-right font-bold text-slate-500 dark:text-slate-400">${inv.rent_amount}</td>
                  <td className="py-6 pr-4 text-right font-bold text-slate-500 dark:text-slate-400">${inv.utility_amount}</td>
                  <td className="py-6 pr-4 text-right">
                    <div className="font-black text-slate-800 dark:text-slate-200 text-lg tracking-tighter">${inv.total_amount}</div>
                  </td>
                  <td className="py-6 pr-4"><StatusBadge status={inv.status} /></td>
                  <td className="py-6 text-right">
                    {inv.status === 'unpaid' && hasPermission('Payment.Create') && (
                      <button 
                        onClick={() => setPayItem(inv)}
                        className="p-2.5 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-2xl hover:bg-emerald-100 dark:hover:bg-emerald-500/20 transition-all shadow-sm active:scale-90"
                        title={t('RecordPayment')}
                      >
                        <CheckCircle2 size={20} />
                      </button>
                    )}
                    {inv.status === 'paid' && inv.payment_id && (
                      <div className="flex items-center gap-1 justify-end">
                        <span className="text-[10px] font-bold text-slate-400 bg-slate-50 dark:bg-slate-900 px-2 py-1 rounded-lg">
                          {METHOD_LABELS[inv.payment_method] || inv.payment_method}
                        </span>
                        {inv.slip_url && (
                          <button
                            onClick={() => setViewSlip(`${config.IMAGE_BASE_URL}/${inv.slip_url}`)}
                            className="p-2 bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 rounded-xl hover:bg-blue-100 dark:hover:bg-blue-500/20 transition-all"
                            title="View Slip"
                          >
                            <Eye size={16} />
                          </button>
                        )}
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Payment Confirmation Modal */}
      <Modal 
        isOpen={!!payItem} 
        onClose={() => setPayItem(null)} 
        title={t('RecordPaymentTitle')}
      >
        <div className="text-center p-2">
          <div className="w-16 h-16 rounded-full bg-emerald-50 dark:bg-emerald-900/30 flex items-center justify-center mx-auto mb-4 text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 size={32} />
          </div>
          <h3 className="text-lg font-black text-slate-800 dark:text-white mb-2">{t('RecordPaymentTitle')}</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-8 leading-relaxed">
            {t('RecordPaymentConfirm')}
          </p>
          <div className="flex gap-3">
            <button 
              onClick={() => setPayItem(null)}
              className="flex-1 py-4 bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 font-black rounded-2xl transition-all"
            >
              {t('Cancel')}
            </button>
            <button 
              onClick={handleMarkPaid}
              className="flex-1 py-4 bg-emerald-600 hover:bg-emerald-700 text-white font-black rounded-2xl shadow-xl shadow-emerald-600/20 active:scale-95 transition-all"
            >
              {t('Confirm') || 'Confirm'}
            </button>
          </div>
        </div>
      </Modal>

      {/* View Slip Modal */}
      <Modal isOpen={!!viewSlip} onClose={() => setViewSlip(null)} title="Payment Slip" size="max-w-lg">
        <div className="p-4">
          {viewSlip && (
            <img src={viewSlip} alt="Payment Slip" className="w-full rounded-xl border border-slate-200 dark:border-slate-700" />
          )}
        </div>
      </Modal>
    </div>
  );
}
