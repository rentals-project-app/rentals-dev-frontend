import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Receipt, DollarSign, Search, Filter, CheckCircle2, Clock, CreditCard, Building2, Wallet, Eye, Droplets, Zap, Download, FileText, ShieldAlert, Trash2 } from 'lucide-react';
import { toPng } from 'html-to-image';
import { jsPDF } from 'jspdf';
import StatusBadge from '../../ui/StatusBadge/StatusBadge';
import Modal from '../../ui/Modal/Modal';
import InvoiceReceipt from './InvoiceReceipt';
import Pagination from '../../ui/Pagination/Pagination';
import config from '../../../config/config';
import { useLanguage } from '../../../i18n/LanguageContext';
import { useNotification } from '../../../context/NotificationContext';
import { useUser } from '../../../context/UserContext';
import { formatDateDDMMYY } from '../../../utils/dateUtils';

const METHOD_LABELS = { cash: 'Cash', bank: 'Bank Transfer', aba: 'ABA', acleda: 'ACLEDA', wing: 'Wing' };
const METHOD_ICONS = { cash: Wallet, bank: Building2, aba: CreditCard, acleda: CreditCard, wing: CreditCard };

const getInvoiceType = (inv) => {
  const hasRent = Number(inv.rent_amount) > 0;
  const hasUtility = Number(inv.utility_amount) > 0;
  if (hasRent && hasUtility) return { type: 'monthly', label: 'Monthly', color: 'blue', icon: Receipt };
  if (hasUtility && !hasRent) return { type: 'utility', label: 'Utility', color: 'amber', icon: Droplets };
  if (hasRent && !hasUtility) return { type: 'rent', label: 'Rent', color: 'emerald', icon: DollarSign };
  return { type: 'other', label: 'Other', color: 'slate', icon: Receipt };
};

const TYPE_COLORS = {
  blue: { bg: 'bg-blue-50 dark:bg-blue-900/20', text: 'text-blue-600 dark:text-blue-400', border: 'border-blue-200 dark:border-blue-800' },
  amber: { bg: 'bg-amber-50 dark:bg-amber-900/20', text: 'text-amber-600 dark:text-amber-400', border: 'border-amber-200 dark:border-amber-800' },
  emerald: { bg: 'bg-emerald-50 dark:bg-emerald-900/20', text: 'text-emerald-600 dark:text-emerald-400', border: 'border-emerald-200 dark:border-emerald-800' },
  slate: { bg: 'bg-slate-50 dark:bg-slate-900/20', text: 'text-slate-600 dark:text-slate-400', border: 'border-slate-200 dark:border-slate-700' }
};

export default function Invoices() {
  const { t, language } = useLanguage();
  const { notify } = useNotification();
  const { hasPermission } = useUser();
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [payItem, setPayItem] = useState(null);
  const [payLoading, setPayLoading] = useState(false);
  const [viewSlip, setViewSlip] = useState(null);
  const [downloadInvoice, setDownloadInvoice] = useState(null);
  const [editInvoice, setEditInvoice] = useState(null);
  const [editForm, setEditForm] = useState({ rent_amount: 0, utility_amount: 0, total_amount: 0 });
  const [editLoading, setEditLoading] = useState(false);
  const [deleteItem, setDeleteItem] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [searchParams] = useSearchParams();
  const search = searchParams.get('search') || '';

  const [pagination, setPagination] = useState({
    total: 0,
    totalPages: 1,
    limit: 5
  });

  const fetchData = async (p = page) => {
    try {
      setLoading(true);
      const res = await fetch(`${config.API_BASE_URL}/invoices?page=${p}&limit=${pagination.limit}&search=${search}`, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      const data = await res.json();
      if (res.ok) {
        setList(data.list || []);
        setPagination({
          total: data.total,
          totalPages: data.totalPages,
          limit: data.limit
        });
      }
      else {
        console.error(data.message);
        notify((data.message || 'Failed to load invoices'), 'error');
      }
    } catch (err) {
      console.error(err);
      notify('Failed to sync invoices', 'error');
    }
    finally { setLoading(false); }
  };

  useEffect(() => {
    if (page !== 1) setPage(1);
    else fetchData(1);
  }, [search]);

  useEffect(() => {
    fetchData(page);
  }, [page]);

  const handleDownloadInvoice = (inv) => {
    console.log('Download button clicked:', inv);
    setDownloadInvoice(inv);
  };

  const handleMarkPaid = async () => {
    if (!payItem) return;

    if (!hasPermission('Payment.Create')) {
      notify(t('NoPermission') || 'You do not have permission to record payments', 'error');
      return;
    }

    try {
      setPayLoading(true);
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
          amount: (Number(payItem.room_rent_price || 0) + Number(payItem.utility_amount || 0)).toFixed(2),
          payment_type: 'rent',
          method: 'cash',
          note: 'Marked paid by admin',
          payment_date: new Date().toISOString().split('T')[0]
        })
      });

      const data = await res.json();

      if (res.ok) {
        fetchData();
        notify(data.message || t('PaymentRecorded') || 'Payment recorded successfully', 'success');
        setPayItem(null);
      } else {
        notify(data.message || 'Error recording payment', 'error');
      }
    } catch (err) {
      console.error(err);
      notify(t('ConnectionFailedMessage'), 'error');
    } finally {
      setPayLoading(false);
    }
  };


  const openEditInvoice = (inv) => {
    console.log('Edit button clicked:', inv);
    setEditInvoice(inv);
    const rent = Number(inv.room_rent_price) || 0;
    const util = Number(inv.utility_amount) || 0;
    setEditForm({
      rent_amount: rent,
      utility_amount: util,
      total_amount: (rent + util).toFixed(2),
      status: inv.status || 'unpaid'
    });
  };

  const handleUpdateInvoice = async () => {
    if (!editInvoice) return;
    try {
      setEditLoading(true);
      const res = await fetch(`${config.API_BASE_URL}/invoices/${editInvoice.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(editForm)
      });
      const data = await res.json();
      if (res.ok) {
        notify(data.message || t('InvoiceUpdated'), 'success');
        setEditInvoice(null);
        fetchData();
      } else {
        notify(data.message || t('FailedToUpdate'), 'error');
      }
    } catch (err) {
      console.error(err);
      notify(t('ConnectionFailed'), 'error');
    } finally {
      setEditLoading(false);
    }
  };

  const handleDeleteInvoice = async () => {
    if (!deleteItem) return;
    try {
      setDeleteLoading(true);
      const res = await fetch(`${config.API_BASE_URL}/invoices/${deleteItem.id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      const data = await res.json();
      if (res.ok) {
        notify(data.message || t('InvoiceDeleted'), 'success');
        setDeleteItem(null);
        fetchData();
      } else {
        notify(data.message || t('DeleteFailed'), 'error');
      }
    } catch (err) {
      console.error(err);
      notify(t('ConnectionFailed'), 'error');
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleEditFormChange = (field, value) => {
    const nextForm = { ...editForm, [field]: value };
    if (field === 'rent_amount' || field === 'utility_amount') {
      const rent = parseFloat(nextForm.rent_amount) || 0;
      const util = parseFloat(nextForm.utility_amount) || 0;
      nextForm.total_amount = (rent + util).toFixed(2);
    }
    setEditForm(nextForm);
  };

  const filteredList = list.filter(i =>
    i.tenant_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    i.room_number?.toString().includes(searchTerm)
  );

  const totalUnpaid = filteredList.filter(i => i.status === 'unpaid').reduce((acc, i) => acc + (Number(i.room_rent_price || 0) + Number(i.utility_amount || 0)), 0);

  return (
    <div className="space-y-6 w-full pb-10">
      {/* Stats Header */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">

        {/* Card 1 – Total Receivables */}
        <div className="group relative bg-gradient-to-br from-sky-400 via-blue-500 to-indigo-600 rounded-2xl p-5 overflow-hidden transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl cursor-default h-full flex items-center gap-4"
             style={{ boxShadow: '0 8px 32px -4px rgba(59,130,246,0.35)' }}>
          <div className="absolute -top-4 -right-4 w-24 h-24 rounded-full bg-white/10 transition-transform duration-500 group-hover:scale-125" />
          <div className="relative z-10 w-12 h-12 rounded-xl bg-white/20 backdrop-blur-sm border border-white/30 flex items-center justify-center text-white shadow-lg animate-[bounce_3s_infinite] flex-shrink-0">
            <Receipt size={24} strokeWidth={2} />
          </div>
          <div className="relative z-10">
            <div className="text-[10px] font-black text-white/70 uppercase tracking-widest leading-none mb-0.5">{t('TotalReceivables')}</div>
            <div className="text-2xl font-black text-white tracking-tight drop-shadow-sm">${totalUnpaid.toLocaleString()}</div>
          </div>
        </div>

        {/* Card 2 – Collection Rate */}
        <div className="group relative bg-gradient-to-br from-emerald-400 via-emerald-500 to-teal-600 rounded-2xl p-5 overflow-hidden transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl cursor-default h-full flex items-center gap-4"
             style={{ boxShadow: '0 8px 32px -4px rgba(16,185,129,0.35)' }}>
          <div className="absolute -top-4 -right-4 w-24 h-24 rounded-full bg-white/10 transition-transform duration-500 group-hover:scale-125" />
          <div className="relative z-10 w-12 h-12 rounded-xl bg-white/20 backdrop-blur-sm border border-white/30 flex items-center justify-center text-white shadow-lg animate-[bounce_3s_infinite] flex-shrink-0">
            <DollarSign size={24} strokeWidth={2} />
          </div>
          <div className="relative z-10">
            <div className="text-[10px] font-black text-white/70 uppercase tracking-widest leading-none mb-0.5">{t('CollectionRate')}</div>
            <div className="text-2xl font-black text-white tracking-tight drop-shadow-sm">92.4%</div>
          </div>
        </div>

        {/* Card 3 – Pending Review */}
        <div className="group relative bg-gradient-to-br from-orange-400 via-rose-500 to-pink-600 rounded-2xl p-5 overflow-hidden transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl cursor-default h-full flex items-center gap-4"
             style={{ boxShadow: '0 8px 32px -4px rgba(244,63,94,0.35)' }}>
          <div className="absolute -top-4 -right-4 w-24 h-24 rounded-full bg-white/10 transition-transform duration-500 group-hover:scale-125" />
          <div className="relative z-10 w-12 h-12 rounded-xl bg-white/20 backdrop-blur-sm border border-white/30 flex items-center justify-center text-white shadow-lg animate-[bounce_3s_infinite] flex-shrink-0">
            <Clock size={24} strokeWidth={2} />
          </div>
          <div className="relative z-10">
            <div className="text-[10px] font-black text-white/70 uppercase tracking-widest leading-none mb-0.5">{t('PendingReview')}</div>
            <div className="text-2xl font-black text-white tracking-tight drop-shadow-sm">{filteredList.filter(i => i.status === 'unpaid').length}</div>
          </div>
        </div>

      </div>


      <div className="bg-white dark:bg-slate-800 rounded-[2.5rem] shadow-sm border border-slate-100 dark:border-slate-700 p-4 sm:p-6 lg:p-8 transition-colors">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 sm:mb-10">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-800 dark:text-white flex items-center gap-3 tracking-tight">
              {t('BillingStatements')}
            </h2>
            <p className="text-slate-500 dark:text-slate-400 text-xs mt-1 font-bold uppercase tracking-widest">{t('InvoicesSubtitle') || 'Monthly rent & utility cycle'}</p>
          </div>
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <div className="relative flex-1 sm:flex-none">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input
                type="text"
                placeholder={t('SearchPlaceholder')}
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="pl-11 pr-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs font-bold w-full sm:w-56 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all dark:text-white min-h-[44px]"
              />
            </div>
            <button className="flex items-center gap-2 bg-slate-900 text-white text-xs font-black px-4 sm:px-5 py-3 rounded-2xl transition-all shadow-xl shadow-black/10 active:scale-95 min-h-[44px] flex-shrink-0">
              <Filter size={14} /> <span className="hidden sm:inline">{t('Filter') || 'Filter'}</span><span className="sm:hidden"><Filter size={14} /></span>
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-blue-600 dark:bg-blue-700 text-white text-left uppercase tracking-[0.2em] text-[10px] font-black shadow-lg">
                <th className="py-5 px-6 rounded-tl-3xl">{t('StatementNumber')}</th>
                <th className="py-5 pr-4 text-blue-50">{t('RecipientParty')}</th>
                <th className="py-5 pr-4 text-center text-blue-50">{t('Cycle')}</th>
                <th className="py-5 pr-4 text-right text-blue-50">{t('Amount')}</th>
                <th className="py-5 pr-4 text-right text-blue-50">{t('Utilities')}</th>
                <th className="py-5 pr-4 text-right font-black text-white">{t('FinalTotal')}</th>
                <th className="py-5 pr-4 text-blue-50">{t('Status')}</th>
                <th className="py-5 pr-4 text-right rounded-tr-3xl text-blue-50">{t('Actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y-2 divide-slate-100 dark:divide-slate-800/50">
              {loading ? (
                <tr><td colSpan="8" className="py-20 text-center text-slate-400 font-black italic tracking-tighter">{t('Loading')}</td></tr>
              ) : filteredList.length === 0 ? (
                <tr><td colSpan="8" className="py-20 text-center text-slate-400 font-black italic tracking-tighter">{t('NoData')}</td></tr>
              ) : filteredList.map(inv => (
                <tr key={inv.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-700/20 transition-all group">
                  <td className="py-6 px-4">
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-[10px] font-black text-slate-400 bg-slate-100 dark:bg-slate-900 px-2 py-1 rounded-lg">INV-{inv.id.toString().padStart(5, '0')}</span>
                      {(() => {
                        const invType = getInvoiceType(inv);
                        const colors = TYPE_COLORS[invType.color];
                        const IconComponent = invType.icon;
                        return (
                          <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[9px] font-black uppercase tracking-wider ${colors.bg} ${colors.text}`}>
                            <IconComponent size={10} /> {invType.label}
                          </span>
                        );
                      })()}
                    </div>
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
                  <td className="py-6 pr-4 text-right font-black text-slate-800 dark:text-slate-200 text-base">
                    ${Number(inv.room_rent_price || 0).toFixed(2)}
                  </td>
                  <td className="py-6 pr-4 text-right">
                    <div className="font-bold text-slate-900 dark:text-white leading-none">${Number(inv.utility_amount || 0).toFixed(2)}</div>
                    {inv.water_previous != null && (
                      <div className="flex flex-col items-end gap-1 mt-2">
                        <div className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-blue-50 dark:bg-blue-900/30 text-[9px] font-black text-blue-600 dark:text-blue-400 rounded-md border border-blue-100 dark:border-blue-800/50">
                          <Droplets size={10} strokeWidth={3} />
                          <span className="opacity-50">{Number(inv.water_previous).toFixed(0)}→{Number(inv.water_current).toFixed(0)}</span>
                          <span className="w-1 h-1 bg-blue-200 rounded-full mx-0.5"></span>
                          <span>${Number(inv.water_total || 0).toFixed(2)}</span>
                        </div>
                        <div className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-amber-50 dark:bg-amber-900/30 text-[9px] font-black text-amber-600 dark:text-amber-400 rounded-md border border-amber-100 dark:border-amber-800/50">
                          <Zap size={10} strokeWidth={3} />
                          <span className="opacity-50">{Number(inv.electricity_previous).toFixed(0)}→{Number(inv.electricity_current).toFixed(0)}</span>
                          <span className="w-1 h-1 bg-amber-200 rounded-full mx-0.5"></span>
                          <span>${Number(inv.electricity_total || 0).toFixed(2)}</span>
                        </div>
                      </div>
                    )}
                  </td>
                  <td className="py-6 pr-4 text-right">
                    <div className="font-black text-blue-600 dark:text-blue-400 text-xl tracking-tighter tabular-nums">
                      ${(Number(inv.room_rent_price || 0) + Number(inv.utility_amount || 0)).toFixed(2)}
                    </div>
                  </td>
                  <td className="py-6 pr-4"><StatusBadge status={inv.status} /></td>
                  <td className="py-4 sm:py-6 text-right pr-2 sm:pr-4">
                    <div className="flex items-center gap-1.5 sm:gap-2 justify-end flex-wrap">
                      {inv.status === 'unpaid' && hasPermission('Payment.Create') && (
                        <button
                          onClick={() => setPayItem(inv)}
                          className="p-2.5 min-h-[40px] min-w-[40px] bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-xl hover:bg-emerald-100 dark:hover:bg-emerald-500/20 transition-all shadow-sm active:scale-95 flex items-center justify-center"
                          title={t('RecordPayment')}
                        >
                          <CheckCircle2 size={16} />
                        </button>
                      )}
                      {inv.status === 'paid' && inv.payment_id && (
                        <>
                          <span className="hidden sm:inline text-[10px] font-bold text-slate-400 bg-slate-50 dark:bg-slate-900 px-2.5 py-1.5 rounded-lg border border-slate-100 dark:border-slate-800">
                            {METHOD_LABELS[inv.payment_method] || inv.payment_method}
                          </span>
                          {inv.slip_url && (
                            <button
                              onClick={() => setViewSlip(`${config.IMAGE_BASE_URL}/${inv.slip_url}`)}
                              className="p-2.5 min-h-[40px] min-w-[40px] bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 rounded-xl hover:bg-blue-100 dark:hover:bg-blue-500/20 transition-all active:scale-95 flex items-center justify-center"
                              title={t('ViewPaymentSlip')}
                            >
                              <Eye size={16} />
                            </button>
                          )}
                        </>
                      )}
                      
                      {hasPermission('Invoice.Update') && (
                        <button
                          onClick={() => openEditInvoice(inv)}
                          className="p-2.5 min-h-[40px] min-w-[40px] bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 rounded-xl hover:bg-amber-100 dark:hover:bg-amber-500/20 transition-all active:scale-95 flex items-center justify-center"
                          title={t('EditInvoice')}
                        >
                          <FileText size={16} />
                        </button>
                      )}
                      <button
                        onClick={() => handleDownloadInvoice(inv)}
                        className="p-2.5 min-h-[40px] min-w-[40px] bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-xl hover:bg-slate-200 dark:hover:bg-slate-600 transition-all active:scale-95 flex items-center justify-center"
                        title={t('DownloadInvoice')}
                      >
                        <Download size={16} />
                      </button>

                      {hasPermission('Invoice.Remove') && (
                        <button
                          onClick={() => setDeleteItem(inv)}
                          className="p-2.5 min-h-[40px] min-w-[40px] bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 rounded-xl hover:bg-rose-100 dark:hover:bg-rose-500/20 transition-all active:scale-95 flex items-center justify-center"
                          title={t('DeleteInvoice') || 'Delete Invoice'}
                        >
                          <Trash2 size={16} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <Pagination 
          currentPage={page}
          totalPages={pagination.totalPages}
          onPageChange={setPage}
        />
      </div>

      {/* Payment Confirmation Modal */}
      <Modal
        isOpen={!!payItem}
        onClose={() => setPayItem(null)}
        title={t('RecordPaymentTitle')}
      >
        <div className="text-center p-2">
          <div className="w-20 h-20 rounded-full bg-emerald-50 dark:bg-emerald-900/30 flex items-center justify-center mx-auto mb-6 text-emerald-600 dark:text-emerald-400 border-4 border-white dark:border-slate-800 shadow-xl">
            <CheckCircle2 size={40} />
          </div>
          <h3 className="text-xl font-black text-slate-800 dark:text-white mb-2">{t('RecordPaymentTitle')}</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-8 leading-relaxed max-w-[280px] mx-auto font-medium">
            {t('RecordPaymentConfirm')} <span className="text-emerald-600 dark:text-emerald-400 font-black">${payItem ? (Number(payItem.room_rent_price || 0) + Number(payItem.utility_amount || 0)).toFixed(2) : 0}</span>
          </p>
          <div className="flex gap-3">
            <button
              onClick={() => setPayItem(null)}
              disabled={payLoading}
              className="flex-1 py-4 bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800 disabled:bg-slate-300 dark:disabled:bg-slate-700 text-slate-600 dark:text-slate-300 disabled:text-slate-400 font-bold rounded-2xl transition-all"
            >
              {t('Cancel')}
            </button>
            <button
              onClick={handleMarkPaid}
              disabled={payLoading}
              className="flex-[1.5] py-4 bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 text-white disabled:text-emerald-100 font-black rounded-2xl shadow-xl shadow-emerald-600/20 active:scale-95 transition-all"
            >
              {payLoading ? (t('Processing') || 'Processing...') : (t('Confirm') || 'Confirm Payment')}
            </button>
          </div>
        </div>
      </Modal>

      {/* View Slip Modal */}
      <Modal isOpen={!!viewSlip} onClose={() => setViewSlip(null)} title={t('PaymentSlip')} size="max-w-lg">
        <div className="p-4">
          {viewSlip && (
            <img src={viewSlip} alt="Payment Slip" className="w-full rounded-xl border border-slate-200 dark:border-slate-700" />
          )}
        </div>
      </Modal>

      {/* Edit Invoice Modal */}
      <Modal isOpen={!!editInvoice} onClose={() => setEditInvoice(null)} title={t('EditInvoice')} size="max-w-4xl">
        <div className="space-y-8 px-1">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Breakout Column */}
            <div className="space-y-6">
               <label className="text-[11px] font-black uppercase text-slate-400 tracking-widest ml-1 flex items-center gap-2">
                <Receipt size={12} className="text-blue-500" /> {t('RevenueSplit') || 'Revenue Split'}
              </label>

              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{t('MonthlyRent')}</label>
                  <div className="relative group">
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-emerald-500 transition-colors">
                      <Wallet size={18} />
                    </div>
                    <input
                      type="number"
                      step="0.01"
                      value={editForm.rent_amount}
                      onChange={e => handleEditFormChange('rent_amount', e.target.value)}
                      className="w-full pl-12 pr-4 py-3.5 bg-slate-50/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-2xl text-sm font-black text-slate-800 dark:text-white outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all font-black"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{t('Utilities')}</label>
                  <div className="relative group">
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-amber-500 transition-colors">
                      <Droplets size={18} />
                    </div>
                    <input
                      type="number"
                      step="0.01"
                      value={editForm.utility_amount}
                      onChange={e => handleEditFormChange('utility_amount', e.target.value)}
                      className="w-full pl-12 pr-4 py-3.5 bg-slate-50/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-2xl text-sm font-black text-slate-800 dark:text-white outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all font-black"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{t('Status') || 'Status'}</label>
                  <select
                    value={editForm.status}
                    onChange={e => handleEditFormChange('status', e.target.value)}
                    className="w-full px-4 py-3.5 bg-slate-50/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-2xl text-sm font-black text-slate-800 dark:text-white outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all appearance-none cursor-pointer"
                  >
                    <option value="unpaid">{t('Unpaid') || 'Unpaid'}</option>
                    <option value="paid">{t('Paid') || 'Paid'}</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Final Total Column */}
            <div className="space-y-6">
              <label className="text-[11px] font-black uppercase text-slate-400 tracking-widest ml-1 flex items-center gap-2">
                <ShieldAlert size={12} className="text-blue-500" /> {t('SummaryPreview') || 'Summary Preview'}
              </label>

              <div className="h-full flex flex-col justify-between py-2">
                <div className="bg-slate-50 dark:bg-slate-900/50 rounded-3xl p-6 border border-slate-100 dark:border-slate-800 flex flex-col items-center justify-center text-center">
                  <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center text-white mb-4 shadow-xl shadow-blue-600/20">
                     <DollarSign size={32} />
                  </div>
                  <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{t('FinalTotal')}</div>
                  <div className="text-4xl font-black text-slate-800 dark:text-white tracking-tighter">${Number(editForm.total_amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}</div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex gap-4 pt-6 border-t border-slate-100 dark:border-slate-700">
            <button
              onClick={() => setEditInvoice(null)}
              disabled={editLoading}
              className="flex-1 py-4 bg-slate-50 dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 font-black rounded-[2rem] transition-all"
            >
              {t('Cancel')}
            </button>
            <button
              onClick={handleUpdateInvoice}
              disabled={editLoading}
              className="flex-[2] py-4 bg-blue-600 hover:bg-blue-700 text-white font-black uppercase tracking-widest rounded-[2rem] shadow-xl shadow-blue-600/20 active:scale-95 transition-all"
            >
              {editLoading ? t('Saving') : t('UpdateStatement') || 'Update Statement'}
            </button>
          </div>
        </div>
      </Modal>

      {/* Download Invoice Modal */}
      <Modal isOpen={!!downloadInvoice} onClose={() => setDownloadInvoice(null)} title={t('DownloadInvoice')} size="max-w-5xl">
        <InvoiceReceipt
          invoice={downloadInvoice}
          onClose={() => setDownloadInvoice(null)}
          onDownload={async () => {
            try {
              const element = document.getElementById('invoice-paper');
              
              // Temporarily fix width for reliable capture
              const originalWidth = element.style.width;
              element.style.width = '794px'; // Force A4 width at 96dpi
              
              const dataUrl = await toPng(element, { 
                quality: 1.0, 
                pixelRatio: 3,
                backgroundColor: '#ffffff',
                style: {
                  margin: '0',
                  padding: '30mm', // Force exact padding matching print
                  boxShadow: 'none',
                  border: 'none',
                  borderRadius: '0',
                }
              });
              
              element.style.width = originalWidth; // Restore
              
              const pdf = new jsPDF('p', 'mm', 'a4');
              const pdfWidth = pdf.internal.pageSize.getWidth();
              const pdfHeight = pdf.internal.pageSize.getHeight();
              
              const imgProps = pdf.getImageProperties(dataUrl);
              
              // Calculate width to fit the A4 page (210mm)
              const renderWidth = 210; 
              const renderHeight = (imgProps.height * renderWidth) / imgProps.width;
              
              // Center both horizontally and vertically
              const xOffset = (pdfWidth - renderWidth) / 2;
              const yOffset = renderHeight < pdfHeight ? (pdfHeight - renderHeight) / 2 : 0;
              
              pdf.addImage(dataUrl, 'PNG', xOffset, yOffset, renderWidth, renderHeight);
              pdf.save(`Invoice_${downloadInvoice.id.toString().padStart(5, '0')}.pdf`);
              notify(t('DownloadSuccess') || 'Invoice downloaded successfully', 'success');
            } catch (err) {
              console.error(err);
              notify(t('DownloadError') || 'Failed to generate PDF', 'error');
            }
          }}
          onPrint={() => {
            const element = document.getElementById('invoice-paper');
            const printWindow = window.open('', '', 'height=800,width=1000');
            
            printWindow.document.write(`
              <!DOCTYPE html>
              <html>
                <head>
                  <title>Print Invoice</title>
                  <link rel="preconnect" href="https://fonts.googleapis.com">
                  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
                  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;700;800&family=Kantumruy+Pro:ital,wght@0,100..700;1,100..700&family=Moul&display=swap" rel="stylesheet">
                  <script src="https://cdn.tailwindcss.com"></script>
                  <style>
                    @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;700;800&family=Kantumruy+Pro:ital,wght@0,100..700;1,100..700&family=Moul&display=swap');
                    
                    body { 
                      margin: 0; 
                      padding: 0;
                      background-color: white;
                      font-family: 'Plus Jakarta Sans', 'Kantumruy Pro', sans-serif !important;
                      display: flex;
                      justify-content: center;
                      align-items: flex-start;
                    }

                    .font-khmer-title {
                      font-family: 'Moul', serif !important;
                    }

                    .paid-stamp {
                      transform: rotate(-12deg);
                      border: 4px dashed #10b981;
                      color: #10b981;
                      font-size: 24px;
                      font-weight: 900;
                      padding: 8px 16px;
                      text-transform: uppercase;
                      opacity: 0.6;
                    }

                    @media print {
                      @page { size: A4; margin: 0; }
                      body { 
                        margin: 0;
                        display: flex;
                        justify-content: center;
                        -webkit-print-color-adjust: exact !important;
                        print-color-adjust: exact !important;
                      }
                      #invoice-paper {
                        width: 210mm !important;
                        min-height: 297mm !important;
                        padding: 30mm !important;
                        box-shadow: none !important;
                        border: none !important;
                        box-sizing: border-box !important;
                        display: block !important;
                      }
                    }
                  </style>
                </head>
                <body>
                  <div id="invoice-paper">
                    ${element.innerHTML}
                  </div>
                </body>
              </html>
            `);
            printWindow.document.close();
            
            // Wait for fonts to load before printing
            printWindow.onload = () => {
              setTimeout(() => {
                printWindow.focus();
                printWindow.print();
                printWindow.close();
              }, 1000);
            };
          }}
        />
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal 
        isOpen={!!deleteItem} 
        onClose={() => setDeleteItem(null)} 
        title={t('DeleteStatement') || 'Delete Statement'}
      >
        <div className="text-center p-2">
          <div className="w-20 h-20 rounded-full bg-rose-50 dark:bg-rose-900/30 flex items-center justify-center mx-auto mb-6 text-rose-600 dark:text-rose-400 border-4 border-white dark:border-slate-800 shadow-xl">
            <ShieldAlert size={40} />
          </div>
          <h3 className="text-xl font-black text-slate-800 dark:text-white mb-2">{t('DeleteStatement') || 'Delete Statement'}</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-8 leading-relaxed max-w-[300px] mx-auto font-medium">
            {t('DeleteConfirmDetail') || 'This will permanently remove the billing statement and all associated payment records. This action cannot be undone.'}
          </p>
          <div className="flex gap-3">
            <button
              onClick={() => setDeleteItem(null)}
              disabled={deleteLoading}
              className="flex-1 py-4 bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800 disabled:bg-slate-300 dark:disabled:bg-slate-700 text-slate-600 dark:text-slate-300 disabled:text-slate-400 font-bold rounded-2xl transition-all"
            >
              {t('Cancel')}
            </button>
            <button
              onClick={handleDeleteInvoice}
              disabled={deleteLoading}
              className="flex-[1.5] py-4 bg-rose-600 hover:bg-rose-700 disabled:bg-rose-400 text-white disabled:text-rose-100 font-black rounded-2xl shadow-xl shadow-rose-600/20 active:scale-95 transition-all flex items-center justify-center gap-2"
            >
              {deleteLoading ? (
                <>
                  <div className="w-5 h-5 border-4 border-white/30 border-t-white rounded-full animate-spin"></div>
                  <span>{t('Deleting') || 'Deleting...'}</span>
                </>
              ) : (
                <>
                  <Trash2 size={18} />
                  <span>{t('ConfirmDelete') || 'Delete Permanently'}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
