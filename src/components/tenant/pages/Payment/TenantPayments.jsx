import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CreditCard, RefreshCw, Inbox, DollarSign, TrendingUp,
  Wallet, Building2, Image as ImageIcon, CalendarDays, FileText
} from 'lucide-react';
import config from '../../../../config/config';
import { useNotification } from '../../../../context/NotificationContext';
import { useLanguage } from '../../../../i18n/LanguageContext';
import { formatDateDDMMYY } from '../../../../utils/dateUtils';
import Modal from '../../../ui/Modal/Modal';

const METHOD_MAP = {
  cash: { label: 'Cash', icon: Wallet },
  bank: { label: 'Bank Transfer', icon: Building2 },
  aba: { label: 'ABA', icon: CreditCard },
  acleda: { label: 'ACLEDA', icon: CreditCard },
  wing: { label: 'Wing', icon: CreditCard },
  other: { label: 'Other', icon: DollarSign }
};

const TYPE_COLORS = {
  rent: 'bg-blue-50 text-blue-600 border-blue-200 dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-800',
  utility: 'bg-amber-50 text-amber-600 border-amber-200 dark:bg-amber-900/20 dark:text-amber-400 dark:border-amber-800',
  other: 'bg-slate-50 text-slate-600 border-slate-200 dark:bg-slate-700 dark:text-slate-400 dark:border-slate-600',
};

export default function TenantPayments() {
  const navigate = useNavigate();
  const { t, language } = useLanguage();
  const { notify } = useNotification();
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [viewSlip, setViewSlip] = useState(null);
  const [tenancies, setTenancies] = useState([]);
  const [selectedRoomId, setSelectedRoomId] = useState('all');

  const fetchTenancies = async () => {
    try {
      const res = await fetch(`${config.API_BASE_URL}/tenancies`, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      const data = await res.json();
      if (res.ok) setTenancies(data.list || []);
    } catch (err) { console.error(err); }
  };

  const fetchPayments = async (showLoading = true) => {
    try {
      if (showLoading) setLoading(true);
      else setRefreshing(true);

      const res = await fetch(`${config.API_BASE_URL}/payments`, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      const data = await res.json();
      if (res.ok) {
        setPayments(data.list || []);
      } else {
        notify(data.message || 'Failed to fetch payments', 'error');
      }
    } catch (err) {
      console.error(err);
      notify('Connection error', 'error');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { 
    fetchTenancies();
    fetchPayments(); 
  }, []);

  const filtered = selectedRoomId === 'all'
    ? payments
    : payments.filter(p => p.room_id === Number(selectedRoomId));

  const totalPaid = filtered.reduce((s, p) => s + Number(p.amount), 0);
  const paidCount = filtered.length;

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <div className="relative">
          <div className="w-10 h-10 border-[3px] border-blue-200 dark:border-blue-800 rounded-full" />
          <div className="absolute inset-0 w-10 h-10 border-[3px] border-blue-600 border-t-transparent rounded-full animate-spin" />
        </div>
        <p className="text-slate-400 dark:text-slate-500 text-xs font-semibold animate-pulse">Loading payments...</p>
      </div>
    );
  }

  return (
    <>
      <div className="max-w-5xl mx-auto min-h-screen p-5 lg:p-8 pb-10">
        {/* Header */}
        <div className="flex items-center justify-between mb-6 animate-fade-in-down">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
                <CreditCard size={16} className="text-white" />
              </div>
              <h1 className="text-xl font-black text-slate-800 dark:text-white tracking-tight">{t('Payments') || 'Payments'}</h1>
            </div>
            <p className="text-slate-400 dark:text-slate-500 text-xs font-medium ml-10">Your payment history</p>
          </div>
          <button
            onClick={() => fetchPayments(false)}
            disabled={refreshing}
            className={`p-2.5 rounded-xl bg-white dark:bg-slate-900 shadow-premium border border-slate-100 dark:border-white/5 text-slate-500 hover:text-blue-500 active:scale-90 transition-all ${refreshing ? 'animate-spin' : ''}`}
          >
            <RefreshCw size={16} />
          </button>
        </div>

        {/* Filter Row */}
        {tenancies.length > 1 && (
          <div className="flex justify-end mb-6 animate-fade-in-up stagger-1">
            <div className="flex items-center gap-2 bg-white dark:bg-slate-900/80 p-1.5 rounded-xl border border-slate-100 dark:border-white/5 min-w-[220px] shadow-sm">
              <div className="pl-3 text-slate-400">
                <Building2 size={16} />
              </div>
              <select
                value={selectedRoomId}
                onChange={(e) => setSelectedRoomId(e.target.value)}
                className="flex-1 bg-transparent border-none text-xs font-bold text-slate-600 dark:text-slate-300 focus:ring-0 cursor-pointer py-1.5 pr-8"
              >
                <option value="all">All My Rooms</option>
                {tenancies.map(t => (
                  <option key={t.room_id} value={t.room_id}>
                    {t.building_name} - RM {t.room_number}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        {/* Stats Row */}
        <div className="grid grid-cols-2 gap-3 mb-6 animate-fade-in-up stagger-1">
          <div className="bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-700 rounded-2xl shadow-xl shadow-blue-500/20 p-5 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
            <div className="relative z-10">
              <div className="flex items-center gap-1.5 mb-2">
                <DollarSign size={12} className="text-blue-200" />
                <p className="text-blue-200 text-[9px] font-bold uppercase tracking-[0.2em]">{t('TotalPaid') || 'Total Paid'}</p>
              </div>
              <p className="text-2xl font-black text-white tracking-tight">${totalPaid.toLocaleString()}</p>
            </div>
          </div>
          <div className="bg-white dark:bg-slate-900/60 backdrop-blur-xl rounded-2xl border border-slate-100 dark:border-white/5 shadow-premium p-5 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-20 h-20 bg-emerald-50 dark:bg-emerald-500/5 rounded-full -translate-y-1/2 translate-x-1/2" />
            <div className="relative z-10">
              <div className="flex items-center gap-1.5 mb-2">
                <TrendingUp size={12} className="text-emerald-500" />
                <p className="text-slate-400 text-[9px] font-bold uppercase tracking-[0.2em]">{t('Transactions') || 'Transactions'}</p>
              </div>
              <p className="text-2xl font-black text-emerald-600 dark:text-emerald-400 tracking-tight">{paidCount}</p>
              <p className="text-[10px] text-slate-400 font-bold mt-0.5">payments recorded</p>
            </div>
          </div>
        </div>

        {/* Payment History */}
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700/50 shadow-premium animate-fade-in-up">
            <div className="w-20 h-20 bg-slate-50 dark:bg-slate-900 rounded-2xl flex items-center justify-center text-slate-300 dark:text-slate-600 mb-4">
              <Inbox size={36} />
            </div>
            <h2 className="text-base font-bold text-slate-800 dark:text-white mb-1">No Payments Found</h2>
            <p className="text-slate-400 dark:text-slate-500 max-w-xs mx-auto text-sm">You don't have any payment records for this unit yet.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((payment, index) => {
              const methodInfo = METHOD_MAP[payment.method] || { label: payment.method, icon: CreditCard };
              const MethodIcon = methodInfo.icon;
              const typeColor = TYPE_COLORS[payment.payment_type] || TYPE_COLORS.other;

              return (
                <div
                  key={payment.id}
                  className={`group bg-white dark:bg-slate-900/40 rounded-2xl shadow-premium border border-slate-100 dark:border-white/5 p-4 hover:shadow-premium-lg transition-all duration-300 animate-fade-in-up stagger-${Math.min(index + 1, 6)}`}
                >
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center gap-3">
                      <div className={`w-11 h-11 rounded-xl flex items-center justify-center shadow-lg flex-shrink-0 ${
                        payment.payment_type === 'rent'
                          ? 'bg-gradient-to-br from-blue-500 to-indigo-600 shadow-blue-500/20'
                          : payment.payment_type === 'utility'
                            ? 'bg-gradient-to-br from-amber-500 to-orange-600 shadow-amber-500/20'
                            : 'bg-gradient-to-br from-slate-500 to-slate-600 shadow-slate-500/20'
                      } text-white`}>
                        <MethodIcon size={18} />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className="font-mono text-[10px] font-bold text-slate-400 bg-slate-100 dark:bg-slate-900 px-2 py-0.5 rounded-lg">
                            #TX-{payment.id.toString().padStart(6, '0')}
                          </span>
                          <span className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded-lg border ${typeColor}`}>
                            {payment.payment_type}
                          </span>
                        </div>
                        <p className="text-sm font-bold text-slate-800 dark:text-slate-100">
                          {payment.building_name || 'Property'} - RM {payment.room_number}
                        </p>
                        {payment.invoice_id && (
                          <p className="text-[10px] text-blue-500 font-bold mt-0.5">
                            <FileText size={10} className="inline mr-0.5" />
                            INV-{payment.invoice_id.toString().padStart(5, '0')}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="text-lg font-black text-slate-800 dark:text-white">${Number(payment.amount).toLocaleString()}</p>
                      <span className="inline-flex items-center text-[10px] font-bold bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 px-2 py-0.5 rounded-full uppercase">
                        {payment.status}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-100 dark:border-slate-700/30">
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-1.5">
                        <CalendarDays size={12} className="text-slate-400" />
                        <span className="text-[11px] font-bold text-slate-500">{formatDateDDMMYY(payment.payment_date, language)}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[11px] font-bold text-slate-400 bg-slate-100 dark:bg-slate-900 px-2 py-0.5 rounded-lg">
                          {methodInfo.label}
                        </span>
                      </div>
                    </div>
                    {payment.slip_url && (
                      <button
                        onClick={() => setViewSlip(`${config.IMAGE_BASE_URL}/${payment.slip_url}`)}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-xl hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors text-[11px] font-bold"
                      >
                        <ImageIcon size={12} /> View Slip
                      </button>
                    )}
                  </div>

                  {payment.note && (
                    <div className="mt-2 pt-2 border-t border-slate-100 dark:border-slate-700/30">
                      <p className="text-[11px] text-slate-400 font-medium italic">"{payment.note}"</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* View Slip Modal */}
      <Modal isOpen={!!viewSlip} onClose={() => setViewSlip(null)} title="Payment Slip" size="max-w-lg">
        <div className="p-4">
          {viewSlip && (
            <img src={viewSlip} alt="Payment Slip" className="w-full rounded-xl border border-slate-200 dark:border-slate-700" />
          )}
        </div>
      </Modal>
    </>
  );
}
