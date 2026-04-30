import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Receipt, DollarSign, RefreshCw, Inbox, CheckCircle2, Clock,
  CreditCard, Building2, Wallet, Eye, ArrowRight, CalendarDays,
  Zap, FileText
} from 'lucide-react';
import config from '../../../../config/config';
import { useNotification } from '../../../../context/NotificationContext';
import { useLanguage } from '../../../../i18n/LanguageContext';
import { formatDateDDMMYY } from '../../../../utils/dateUtils';
import Modal from '../../../ui/Modal/Modal';

const METHOD_LABELS = { cash: 'Cash', bank: 'Bank Transfer', aba: 'ABA', acleda: 'ACLEDA', wing: 'Wing' };

export default function TenantInvoices() {
  const navigate = useNavigate();
  const { t, language } = useLanguage();
  const { notify } = useNotification();
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [viewSlip, setViewSlip] = useState(null);
  const [tab, setTab] = useState('unpaid');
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

  const fetchInvoices = async (showLoading = true) => {
    try {
      if (showLoading) setLoading(true);
      else setRefreshing(true);

      const rid = selectedRoomId === 'all' ? '' : `&room_id=${selectedRoomId}`;
      const res = await fetch(`${config.API_BASE_URL}/invoices?page=1&limit=50${rid}`, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      const data = await res.json();
      if (res.ok) {
        setInvoices(data.list || []);
      } else {
        notify(data.message || 'Failed to fetch invoices', 'error');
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
  }, []);

  useEffect(() => { 
    fetchInvoices(); 
  }, [selectedRoomId]);

  const roomFiltered = invoices; 


  const unpaidInvoices = roomFiltered.filter(i => i.status === 'unpaid');
  const paidInvoices = roomFiltered.filter(i => i.status === 'paid');
  const totalUnpaid = unpaidInvoices.reduce((s, i) => s + Number(i.total_amount), 0);
  const totalPaid = paidInvoices.reduce((s, i) => s + Number(i.total_amount), 0);

  const filtered = tab === 'unpaid' ? unpaidInvoices : paidInvoices;

  const handlePayNow = (invoice) => {
    navigate('/tenant/payment/new', {
      state: {
        bookingData: {
          room_id: invoice.room_id,
          room_number: invoice.room_number,
          building_name: invoice.building_name,
          check_in_date: new Date().toISOString().split('T')[0],
          guests: 1,
          total_price: invoice.total_amount,
          rent_amount: invoice.rent_amount,
          utility_amount: invoice.utility_amount,
          deposit_amount: 0,
          invoice_id: invoice.id
        }
      }
    });
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <div className="relative">
          <div className="w-10 h-10 border-[3px] border-blue-200 dark:border-blue-800 rounded-full" />
          <div className="absolute inset-0 w-10 h-10 border-[3px] border-blue-600 border-t-transparent rounded-full animate-spin" />
        </div>
        <p className="text-slate-400 dark:text-slate-500 text-xs font-semibold animate-pulse">Loading invoices...</p>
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
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-lg shadow-violet-500/20">
                <Receipt size={16} className="text-white" />
              </div>
              <h1 className="text-xl font-black text-slate-800 dark:text-white tracking-tight">{t('Invoices') || 'Invoices'}</h1>
            </div>
            <p className="text-slate-400 dark:text-slate-500 text-xs font-medium ml-10">Your billing statements</p>
          </div>
          <button
            onClick={() => fetchInvoices(false)}
            disabled={refreshing}
            className={`p-2.5 rounded-xl bg-white dark:bg-slate-900 shadow-premium border border-slate-100 dark:border-white/5 text-slate-500 hover:text-blue-500 active:scale-90 transition-all ${refreshing ? 'animate-spin' : ''}`}
          >
            <RefreshCw size={16} />
          </button>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 gap-3 mb-6 animate-fade-in-up stagger-1">
          <div className="bg-gradient-to-br from-rose-500 via-rose-600 to-red-600 rounded-2xl shadow-xl shadow-rose-500/20 p-5 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
            <div className="relative z-10">
              <div className="flex items-center gap-1.5 mb-2">
                <Clock size={12} className="text-rose-200" />
                <p className="text-rose-200 text-[9px] font-bold uppercase tracking-[0.2em]">Unpaid</p>
              </div>
              <p className="text-2xl font-black text-white tracking-tight">${totalUnpaid.toLocaleString()}</p>
              <p className="text-[10px] text-rose-200 font-bold mt-0.5">{unpaidInvoices.length} {unpaidInvoices.length === 1 ? 'invoice' : 'invoices'}</p>
            </div>
          </div>
          <div className="bg-white dark:bg-slate-900/40 rounded-2xl border border-slate-100 dark:border-white/5 shadow-premium p-5 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-20 h-20 bg-emerald-50 dark:bg-emerald-500/5 rounded-full -translate-y-1/2 translate-x-1/2" />
            <div className="relative z-10">
              <div className="flex items-center gap-1.5 mb-2">
                <CheckCircle2 size={12} className="text-emerald-500" />
                <p className="text-slate-400 text-[9px] font-bold uppercase tracking-[0.2em]">Paid</p>
              </div>
              <p className="text-2xl font-black text-emerald-600 dark:text-emerald-400 tracking-tight">${totalPaid.toLocaleString()}</p>
              <p className="text-[10px] text-slate-400 font-bold mt-0.5">{paidInvoices.length} {paidInvoices.length === 1 ? 'invoice' : 'invoices'}</p>
            </div>
          </div>
        </div>

        {/* Filters Row */}
        <div className="flex flex-col md:flex-row gap-3 mb-6 animate-fade-in-up stagger-2">
          {/* Tabs */}
          <div className="flex gap-2 flex-1">
            {[
              { key: 'unpaid', label: 'Unpaid', count: unpaidInvoices.length, color: 'from-rose-500 to-red-500 shadow-rose-500/20' },
              { key: 'paid', label: 'Paid', count: paidInvoices.length, color: 'from-emerald-500 to-teal-500 shadow-emerald-500/20' },
            ].map(({ key, label, count, color }) => (
              <button
                key={key}
                onClick={() => setTab(key)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
                  tab === key
                    ? `bg-gradient-to-r ${color} text-white shadow-lg`
                    : 'bg-white dark:bg-slate-900/40 text-slate-500 border border-slate-100 dark:border-white/5 hover:border-blue-200 dark:hover:border-blue-800'
                }`}
              >
                {label}
                <span className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold ${
                  tab === key ? 'bg-white/20' : 'bg-slate-100 dark:bg-slate-900'
                }`}>{count}</span>
              </button>
            ))}
          </div>

          {/* Room Selector */}
          {tenancies.length > 1 && (
            <div className="flex items-center gap-2 bg-white dark:bg-slate-900/80 p-1 rounded-xl border border-slate-100 dark:border-white/5 min-w-[200px]">
              <div className="pl-3 text-slate-400">
                <Building2 size={14} />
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
          )}
        </div>

        {/* Invoice List */}
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center bg-white dark:bg-slate-900/40 rounded-2xl border border-slate-100 dark:border-white/5 shadow-premium animate-fade-in-up">
            <div className="w-20 h-20 bg-slate-50 dark:bg-slate-900 rounded-2xl flex items-center justify-center text-slate-300 dark:text-slate-600 mb-4">
              <Inbox size={36} />
            </div>
            <h2 className="text-base font-bold text-slate-800 dark:text-white mb-1">
              No {tab === 'unpaid' ? 'Unpaid' : 'Paid'} Invoices
            </h2>
            <p className="text-slate-400 dark:text-slate-500 max-w-xs mx-auto text-sm">
              {tab === 'unpaid'
                ? "You don't have any unpaid invoices. All caught up!"
                : "You don't have any paid invoices yet."}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((inv, index) => (
              <div
                key={inv.id}
                className={`group bg-white dark:bg-slate-950/40 rounded-2xl shadow-premium border border-slate-100 dark:border-white/5 p-4 hover:shadow-premium-lg transition-all duration-300 animate-fade-in-up stagger-${Math.min(index + 2, 6)}`}
              >
                <div className="flex justify-between items-start mb-3">
                  <div className="flex items-center gap-3">
                    <div className={`w-11 h-11 rounded-xl flex items-center justify-center shadow-lg flex-shrink-0 ${
                      inv.status === 'unpaid'
                        ? 'bg-gradient-to-br from-rose-500 to-red-600 shadow-rose-500/20'
                        : 'bg-gradient-to-br from-emerald-500 to-teal-600 shadow-emerald-500/20'
                    } text-white`}>
                      {inv.status === 'unpaid' ? <Clock size={18} /> : <CheckCircle2 size={18} />}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="font-mono text-[10px] font-bold text-slate-400 bg-slate-100 dark:bg-slate-900 px-2 py-0.5 rounded-lg">
                          INV-{inv.id.toString().padStart(5, '0')}
                        </span>
                        <span className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded-lg border ${
                          inv.status === 'unpaid'
                            ? 'bg-rose-50 text-rose-600 border-rose-200 dark:bg-rose-900/20 dark:text-rose-400 dark:border-rose-800'
                            : 'bg-emerald-50 text-emerald-600 border-emerald-200 dark:bg-emerald-900/20 dark:text-emerald-400 dark:border-emerald-800'
                        }`}>
                          {inv.status}
                        </span>
                      </div>
                      <p className="text-sm font-bold text-slate-800 dark:text-slate-100">
                        {inv.building_name} - RM {inv.room_number}
                      </p>
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-lg font-black text-slate-800 dark:text-white">${Number(inv.total_amount).toLocaleString()}</p>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <CalendarDays size={10} className="text-slate-400" />
                      <span className="text-[10px] font-bold text-slate-400">{inv.month}/{inv.year.toString().slice(-2)}</span>
                    </div>
                  </div>
                </div>

                {/* Amount Breakdown */}
                <div className="flex items-center gap-3 mt-3 pt-3 border-t border-slate-100 dark:border-slate-700/30">
                  <div className="flex items-center gap-1.5">
                    <DollarSign size={12} className="text-blue-500" />
                    <span className="text-[11px] text-slate-500 font-medium">Rent</span>
                    <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300">${Number(inv.rent_amount).toLocaleString()}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Zap size={12} className="text-amber-500" />
                    <span className="text-[11px] text-slate-500 font-medium">Utilities</span>
                    <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300">${Number(inv.utility_amount).toLocaleString()}</span>
                  </div>

                  {inv.status === 'paid' && inv.payment_method && (
                    <div className="ml-auto flex items-center gap-1.5">
                      <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/20 px-2 py-0.5 rounded-lg">
                        {METHOD_LABELS[inv.payment_method] || inv.payment_method}
                      </span>
                      {inv.payment_date && (
                        <span className="text-[10px] font-bold text-slate-400">
                          {formatDateDDMMYY(inv.payment_date, language)}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-100 dark:border-slate-700/30">
                  {inv.status === 'paid' && inv.slip_url ? (
                    <button
                      onClick={() => setViewSlip(`${config.IMAGE_BASE_URL}/${inv.slip_url}`)}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-xl hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors text-[11px] font-bold"
                    >
                      <Eye size={12} /> View Slip
                    </button>
                  ) : (
                    <div />
                  )}

                  {inv.status === 'unpaid' && (
                    <button
                      onClick={() => handlePayNow(inv)}
                      className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-500 text-white rounded-xl font-bold text-xs shadow-lg shadow-blue-500/20 active:scale-95 transition-all hover:shadow-xl hover:shadow-blue-500/30 ml-auto"
                    >
                      <CreditCard size={14} /> Pay Now <ArrowRight size={12} />
                    </button>
                  )}
                </div>
              </div>
            ))}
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
