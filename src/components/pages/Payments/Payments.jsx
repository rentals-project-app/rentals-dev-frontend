import { useState, useEffect } from 'react';
import {
  Plus, X, Upload, Image as ImageIcon, CheckCircle2, DollarSign, Clock, Home, User, Receipt, Activity,
  CalendarDays, Wallet as WalletIcon, CreditCard as CreditIcon, Building2 as BankIcon,
  TrendingUp, ArrowUpRight, CreditCard, FileText
} from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import config from '../../../config/config';
import { useLanguage } from '../../../i18n/LanguageContext';
import { formatDateDDMMYY } from '../../../utils/dateUtils';
import { useNotification } from '../../../context/NotificationContext';
import { useUser } from '../../../context/UserContext';
import Modal from '../../ui/Modal/Modal';
import Pagination from '../../ui/Pagination/Pagination';

const METHOD_OPTIONS = [
  { value: 'cash', label: 'Cash', icon: WalletIcon },
  { value: 'bank', label: 'Bank Transfer', icon: BankIcon },
  { value: 'aba', label: 'ABA', icon: CreditIcon },
  { value: 'acleda', label: 'ACLEDA', icon: CreditIcon },
  { value: 'wing', label: 'Wing', icon: CreditIcon },
];

const TYPE_OPTIONS = [
  { value: 'rent', label: 'Rent', color: 'bg-blue-50 text-blue-600 border-blue-200 dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-800' },
  { value: 'utility', label: 'Utility', color: 'bg-amber-50 text-amber-600 border-amber-200 dark:bg-amber-900/20 dark:text-amber-400 dark:border-amber-800' },
  { value: 'other', label: 'Other', color: 'bg-slate-50 text-slate-600 border-slate-200 dark:bg-slate-700 dark:text-slate-400 dark:border-slate-600' },
];

const BLANK_FORM = {
  room_id: '', tenant_id: '', invoice_id: '', amount: '',
  payment_type: 'rent', method: 'cash', note: '',
  payment_date: new Date().toISOString().split('T')[0]
};

const getMethodIcon = (method) => {
  const opt = METHOD_OPTIONS.find(m => m.value === method);
  return opt ? opt.icon : CreditCard;
};

export default function Payments() {
  const { t, language } = useLanguage();
  const { notify } = useNotification();
  const { hasPermission } = useUser();
  const [list, setList] = useState([]);
  const [stats, setStats] = useState({ gross: 0, today: 0, todayCount: 0 });
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(BLANK_FORM);
  const [slipFile, setSlipFile] = useState(null);
  const [slipPreview, setSlipPreview] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [rooms, setRooms] = useState([]);
  const [tenants, setTenants] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [viewSlip, setViewSlip] = useState(null);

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
      const token = localStorage.getItem('token');
      const headers = { 'Authorization': `Bearer ${token}` };

      const [payRes, roomRes, userRes, invRes] = await Promise.all([
        fetch(`${config.API_BASE_URL}/payments?page=${p}&limit=${pagination.limit}&search=${search}`, { headers }),
        fetch(`${config.API_BASE_URL}/rooms`, { headers }),
        fetch(`${config.API_BASE_URL}/users`, { headers }),
        fetch(`${config.API_BASE_URL}/invoices`, { headers }),
      ]);

      if (payRes.ok) {
        const payData = await payRes.json();
        setList(payData.list || []);
        setStats({ 
          gross: payData.gross_revenue || 0, 
          today: payData.today_inflow || 0,
          todayCount: payData.today_count || 0 
        });
        setPagination({
          total: payData.total,
          totalPages: payData.totalPages,
          limit: payData.limit
        });
      }
      if (roomRes.ok) setRooms((await roomRes.json()).list || []);
      if (userRes.ok) setTenants((await userRes.json()).list || []);
      if (invRes.ok) {
        const invData = await invRes.json();
        setInvoices((invData.list || []).filter(i => i.status === 'unpaid'));
      }
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => {
    if (page !== 1) setPage(1);
    else fetchData(1);
  }, [search]);

  useEffect(() => { fetchData(page); }, [page]);

  const handleSlipChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setSlipFile(file);
    const reader = new FileReader();
    reader.onloadend = () => setSlipPreview(reader.result);
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => { if (v) fd.append(k, v); });
      if (slipFile) fd.append('slip', slipFile);

      const res = await fetch(`${config.API_BASE_URL}/payments`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` },
        body: fd
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || t('Error'));

      notify(data.message || t('PaymentCreated'), 'success');
      setShowForm(false);
      setForm(BLANK_FORM);
      setSlipFile(null);
      setSlipPreview(null);
      fetchData();
    } catch (err) { notify(err.message, 'error'); }
    finally { setSubmitting(false); }
  };

  const total = Number(stats.gross) || 0;
  const today = Number(stats.today) || 0;

  return (
    <div className="space-y-6 w-full pb-10">

      {/* Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

        {/* Card 1 – Gross Revenue (already dark, enhance it) */}
        <div className="group relative bg-gradient-to-br from-slate-800 via-slate-900 to-slate-950 rounded-2xl p-5 shadow-xl overflow-hidden transition-all duration-300 hover:scale-[1.02] h-full flex items-center gap-4"
             style={{ boxShadow: '0 8px 32px -4px rgba(15,23,42,0.5)' }}>
          <div className="absolute -top-4 -right-4 w-24 h-24 rounded-full bg-white/5 transition-transform duration-500 group-hover:scale-125" />
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <TrendingUp size={60} className="text-white" />
          </div>
          <div className="relative z-10">
            <p className="text-[10px] font-black text-white/60 uppercase tracking-widest mb-0.5">{t('GrossRevenue') || 'Total Revenue'}</p>
            <p className="text-2xl font-black text-white tracking-tight">${total.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
            <p className="inline-flex items-center gap-1.5 mt-1 px-2 py-0.5 bg-emerald-500/20 text-emerald-400 rounded-full text-[9px] font-bold uppercase">
              <ArrowUpRight size={10} /> Live
            </p>
          </div>
        </div>

        {/* Card 2 – Today's Inflow */}
        <div className="group relative bg-gradient-to-br from-emerald-400 via-emerald-500 to-teal-600 rounded-2xl p-5 overflow-hidden transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl cursor-default h-full flex items-center gap-4"
             style={{ boxShadow: '0 8px 32px -4px rgba(16,185,129,0.35)' }}>
          <div className="absolute -top-4 -right-4 w-24 h-24 rounded-full bg-white/10 transition-transform duration-500 group-hover:scale-125" />
          <div className="relative z-10 w-12 h-12 rounded-xl bg-white/20 backdrop-blur-sm border border-white/30 flex items-center justify-center text-white shadow-lg animate-[bounce_3s_infinite] flex-shrink-0">
             <TrendingUp size={24} strokeWidth={2} />
          </div>
          <div className="relative z-10">
            <p className="text-[10px] font-black text-white/70 uppercase tracking-widest mb-0.5">{t('Inflow') || "Today's Inflow"}</p>
            <p className="text-2xl font-black text-white tracking-tight drop-shadow-sm">${today.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
            <p className="text-white/60 text-[10px] font-bold mt-0.5">
              {stats.todayCount} transactions
            </p>
          </div>
        </div>

        {/* Card 3 – CTA */}
        <div className="flex flex-col justify-center items-end">
          {hasPermission('Payment.Create') && (
            <button
              onClick={() => { setForm(BLANK_FORM); setSlipFile(null); setSlipPreview(null); setShowForm(true); }}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm px-5 py-3 rounded-xl shadow-lg shadow-blue-600/20 active:scale-95 transition-all"
            >
              <Plus size={16} /> {t('RecordPayment') || 'Record Payment'}
            </button>
          )}
        </div>
      </div>


      {/* Table */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
        <div className="p-6 pb-4">
          <h2 className="text-lg font-black text-slate-800 dark:text-white flex items-center gap-2">
            <CreditCard size={18} className="text-blue-500" /> {t('TransactionLedger') || 'Transaction Ledger'}
          </h2>
          <p className="text-[11px] text-slate-400 font-bold mt-0.5">{t('PaymentsSubtitle') || 'All verified payment records'}</p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-blue-600 dark:bg-blue-700 text-white text-left uppercase tracking-[0.2em] text-[10px] font-black shadow-lg">
                <th className="px-6 py-5 rounded-tl-3xl">{t('TransactionID') || 'ID'}</th>
                <th className="px-4 py-5 text-blue-50">{t('Tenant') || 'Tenant'}</th>
                <th className="px-4 py-5 text-blue-50">{t('Type') || 'Type'}</th>
                <th className="px-4 py-5 text-right text-blue-50">{t('Amount') || 'Amount'}</th>
                <th className="px-4 py-5 text-center text-blue-50">{t('Method') || 'Method'}</th>
                <th className="px-4 py-5 text-center text-blue-50">{t('Date') || 'Date'}</th>
                <th className="px-4 py-5 text-center text-blue-50">{t('Status') || 'Status'}</th>
                <th className="px-4 py-5 text-center rounded-tr-3xl text-blue-50">{t('Slip') || 'Slip'}</th>
              </tr>
            </thead>
            <tbody className="divide-y-2 divide-slate-100 dark:divide-slate-800/50">
              {loading ? (
                <tr><td colSpan="8" className="py-20 text-center text-slate-400 font-black italic tracking-tighter">{t('Loading')}</td></tr>
              ) : list.length === 0 ? (
                <tr><td colSpan="8" className="py-20 text-center text-slate-400 font-black italic tracking-tighter">{t('NoData')}</td></tr>
              ) : list.map(p => {
                const MethodIcon = getMethodIcon(p.method);
                const typeOpt = TYPE_OPTIONS.find(t => t.value === p.payment_type);
                return (
                  <tr key={p.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/20 transition-colors group">
                    <td className="px-6 py-4">
                      <span className="font-mono text-[10px] font-bold text-slate-400 bg-slate-100 dark:bg-slate-900 px-2 py-1 rounded-lg">
                        #TX-{p.id.toString().padStart(6, '0')}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <p className="font-bold text-slate-800 dark:text-slate-200">{p.tenant_name}</p>
                      <p className="text-[10px] text-blue-500 font-bold">RM {p.room_number}</p>
                    </td>
                    <td className="px-4 py-4">
                      <span className={`text-[10px] font-bold uppercase px-2 py-1 rounded-lg border ${typeOpt?.color || ''}`}>
                        {p.payment_type}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-right">
                      <p className="text-base font-black text-slate-800 dark:text-white">${Number(p.amount).toLocaleString()}</p>
                      {p.invoice_id && (
                        <Link to="/invoices" className="text-[10px] text-blue-500 font-bold hover:underline flex items-center gap-0.5 justify-end">
                          <FileText size={10} /> INV-{p.invoice_id.toString().padStart(5, '0')}
                        </Link>
                      )}
                    </td>
                    <td className="px-4 py-4 text-center">
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400 px-3 py-1.5 rounded-xl border border-slate-100 dark:border-slate-800">
                        <MethodIcon size={12} /> {p.method}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-center text-xs font-bold text-slate-500">
                      {formatDateDDMMYY(p.payment_date, language)}
                    </td>
                    <td className="px-4 py-4 text-center">
                      <span className="text-[10px] font-bold uppercase bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 px-2.5 py-1 rounded-full">
                        {p.status}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-center">
                      {p.slip_url ? (
                        <button
                          onClick={() => setViewSlip(`${config.IMAGE_BASE_URL}/${p.slip_url}`)}
                          className="p-2 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-xl hover:bg-blue-100 transition-colors"
                          title={t('ViewPaymentSlip')}
                        >
                          <ImageIcon size={16} />
                        </button>
                      ) : (
                        <span className="text-[10px] text-slate-300 dark:text-slate-600">--</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <Pagination 
          currentPage={page}
          totalPages={pagination.totalPages}
          onPageChange={setPage}
        />
      </div>

      {/* Create Payment Modal */}
      <Modal isOpen={showForm} onClose={() => setShowForm(false)} title={t('RecordPayment') || 'Record Payment'} size="max-w-4xl">
        <form onSubmit={handleSubmit} className="space-y-8 px-1">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
            {/* Attribution */}
            <div className="space-y-6">
              <label className="text-[11px] font-black uppercase text-slate-400 tracking-widest ml-1 flex items-center gap-2">
                <User size={12} className="text-blue-500" /> Transaction Parties
              </label>

              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{t('Room')} *</label>
                  <div className="relative group">
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors pointer-events-none">
                      <Home size={18} />
                    </div>
                    <select 
                      required 
                      value={form.room_id} 
                      onChange={e => setForm(f => ({ ...f, room_id: e.target.value }))}
                      className="w-full bg-slate-50/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-2xl pl-12 pr-4 py-3.5 text-sm text-slate-800 dark:text-white focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-bold appearance-none cursor-pointer"
                    >
                      <option value="">Select Room</option>
                      {rooms.map(r => <option key={r.id} value={r.id}>RM {r.room_number} - {r.building_name}</option>)}
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{t('Tenant')} *</label>
                  <div className="relative group">
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors pointer-events-none">
                      <User size={18} />
                    </div>
                    <select 
                      required 
                      value={form.tenant_id} 
                      onChange={e => setForm(f => ({ ...f, tenant_id: e.target.value }))}
                      className="w-full bg-slate-50/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-2xl pl-12 pr-4 py-3.5 text-sm text-slate-800 dark:text-white focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-bold appearance-none cursor-pointer"
                    >
                      <option value="">Select Tenant</option>
                      {tenants.map(u => <option key={u.id} value={u.id}>{u.name} ({u.email})</option>)}
                    </select>
                  </div>
                </div>
              </div>
            </div>

            {/* Financial Details */}
            <div className="space-y-6">
              <label className="text-[11px] font-black uppercase text-slate-400 tracking-widest ml-1 flex items-center gap-2">
                <DollarSign size={12} className="text-blue-500" /> Fiscal Metadata
              </label>

              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{t('Invoice')} (optional)</label>
                  <div className="relative group">
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors pointer-events-none">
                      <Receipt size={18} />
                    </div>
                    <select 
                      value={form.invoice_id} 
                      onChange={e => setForm(f => ({ ...f, invoice_id: e.target.value }))}
                      className="w-full bg-slate-50/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-2xl pl-12 pr-4 py-3.5 text-sm text-slate-800 dark:text-white focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-bold appearance-none cursor-pointer"
                    >
                      <option value="">Direct Payment (no invoice)</option>
                      {invoices.map(inv => <option key={inv.id} value={inv.id}>INV-{inv.id.toString().padStart(5, '0')} - ${inv.total_amount}</option>)}
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{t('Amount')} *</label>
                  <div className="relative group">
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-emerald-500 transition-colors pointer-events-none">
                      <DollarSign size={18} />
                    </div>
                    <input 
                      required 
                      type="number" 
                      step="0.01" 
                      min="0" 
                      value={form.amount}
                      onChange={e => setForm(f => ({ ...f, amount: e.target.value }))}
                      placeholder="0.00"
                      className="w-full bg-slate-50/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-2xl pl-12 pr-4 py-3.5 text-sm font-black text-slate-800 dark:text-white focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-6">
              <label className="text-[11px] font-black uppercase text-slate-400 tracking-widest ml-1 flex items-center gap-2">
                <Activity size={12} className="text-blue-500" /> Payment Context
              </label>
              
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Payment Type</label>
                  <div className="flex bg-slate-100 dark:bg-slate-900 p-1.5 rounded-2xl border border-slate-200 dark:border-slate-700">
                    {TYPE_OPTIONS.map(opt => (
                      <button 
                        key={opt.value} 
                        type="button" 
                        onClick={() => setForm(f => ({ ...f, payment_type: opt.value }))}
                        className={`flex-1 py-3 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all ${
                          form.payment_type === opt.value
                            ? 'bg-white dark:bg-slate-800 shadow-md text-blue-600 scale-105 z-10'
                            : 'text-slate-400 hover:text-slate-600'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{t('Method')}</label>
                  <div className="flex flex-wrap gap-2">
                    {METHOD_OPTIONS.map(opt => {
                      const Icon = opt.icon;
                      return (
                        <button 
                          key={opt.value} 
                          type="button" 
                          onClick={() => setForm(f => ({ ...f, method: opt.value }))}
                          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-[10px] font-black uppercase tracking-widest transition-all ${
                            form.method === opt.value
                              ? 'bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-500/20 active:scale-[0.98]'
                              : 'bg-slate-50 border-slate-200 text-slate-500 dark:bg-slate-900 dark:border-slate-700 dark:text-slate-400 hover:border-slate-300'
                          }`}
                        >
                          <Icon size={14} /> {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <label className="text-[11px] font-black uppercase text-slate-400 tracking-widest ml-1 flex items-center gap-2">
                <CalendarDays size={12} className="text-blue-500" /> Transaction Timing
              </label>

              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{t('Date')}</label>
                    <div className="relative group">
                      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-500 transition-colors pointer-events-none">
                        <CalendarDays size={18} />
                      </div>
                      <input 
                        type="date" 
                        value={form.payment_date} 
                        onChange={e => setForm(f => ({ ...f, payment_date: e.target.value }))}
                        className="w-full bg-slate-50/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-2xl pl-12 pr-4 py-3 text-sm font-black text-slate-800 dark:text-white focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Memo / Internal Note</label>
                    <div className="relative group">
                      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors pointer-events-none">
                        <FileText size={18} />
                      </div>
                      <input 
                        value={form.note} 
                        onChange={e => setForm(f => ({ ...f, note: e.target.value }))}
                        placeholder="Internal reference..."
                        className="w-full bg-slate-50/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-2xl pl-12 pr-4 py-3.5 text-sm font-bold text-slate-800 dark:text-white focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Slip Upload Section */}
          <div className="space-y-6">
            <label className="text-[11px] font-black uppercase text-slate-400 tracking-widest ml-1 flex items-center gap-2">
              <ImageIcon size={12} className="text-blue-500" /> Proof of Payment
            </label>

            <div className="flex flex-col md:flex-row items-center gap-6 bg-slate-50 dark:bg-slate-900/40 p-6 rounded-[2rem] border border-dashed border-slate-200 dark:border-slate-700">
              <label className="w-full md:w-auto flex items-center justify-center gap-3 px-8 py-4 rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800/50 cursor-pointer hover:border-blue-400 dark:hover:border-blue-500 transition-all group">
                <Upload size={20} className="text-slate-400 group-hover:text-blue-500 group-hover:scale-110 transition-all" />
                <div className="text-left">
                  <div className="text-sm font-black text-slate-700 dark:text-slate-200">Upload Receipt</div>
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">JPG, PNG up to 10MB</div>
                </div>
                <input type="file" accept="image/*" onChange={handleSlipChange} className="hidden" />
              </label>

              {slipPreview ? (
                <div className="relative group animate-in zoom-in-50 duration-300">
                  <img src={slipPreview} alt="Slip preview" className="w-24 h-24 object-cover rounded-2xl border-4 border-white dark:border-slate-800 shadow-xl" />
                  <button 
                    type="button" 
                    onClick={() => { setSlipFile(null); setSlipPreview(null); }}
                    className="absolute -top-3 -right-3 w-8 h-8 bg-rose-600 text-white rounded-full flex items-center justify-center shadow-lg hover:bg-rose-700 transition"
                  >
                    <X size={16} />
                  </button>
                </div>
              ) : (
                <div className="flex-1 text-center md:text-left py-2">
                  <p className="text-xs text-slate-400 font-bold leading-relaxed italic">No digital slip attached. Manual verification may be required.</p>
                </div>
              )}
            </div>
          </div>

          <div className="flex gap-4 pt-4 border-t border-slate-100 dark:border-slate-700">
            <button 
              type="button" 
              onClick={() => setShowForm(false)}
              className="flex-1 py-4 text-xs font-black uppercase tracking-widest text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-900 rounded-2xl transition-all font-bold"
            >
              {t('Cancel')}
            </button>
            <button 
              type="submit" 
              disabled={submitting}
              className="flex-[2] py-4 bg-blue-600 hover:bg-blue-700 text-white text-xs font-black uppercase tracking-widest rounded-2xl shadow-xl shadow-blue-600/20 active:scale-95 transition-all flex items-center justify-center gap-3"
            >
              <CheckCircle2 size={18} />
              {submitting ? 'Transmitting...' : (t('SaveRecord') || 'Authorize Transaction')}
            </button>
          </div>
        </form>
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
