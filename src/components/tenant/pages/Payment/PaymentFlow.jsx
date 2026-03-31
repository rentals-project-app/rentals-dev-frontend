import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { UploadCloud, CheckCircle2, Building, CreditCard, ArrowRight, ChevronLeft, Shield, Lock } from 'lucide-react';
import config from '../../../../config/config';
import { useLanguage } from '../../../../i18n/LanguageContext';
import { useNotification } from '../../../../context/NotificationContext';
import { useUser } from '../../../../context/UserContext';

export default function PaymentFlow() {
  const navigate = useNavigate();
  const location = useLocation();
  const { notify } = useNotification();
  const { t } = useLanguage();
  const { currentUser } = useUser();
  const bookingFromState = location.state?.bookingData;

  const [bookingData, setBookingData] = useState(bookingFromState || null);
  const [loading, setLoading] = useState(!bookingFromState);
  const [method, setMethod] = useState('bank');
  const [uploaded, setUploaded] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (bookingFromState) {
      setBookingData(bookingFromState);
      setLoading(false);
      return;
    }
    const fetchRoom = async () => {
      try {
        setLoading(true);
        const res = await fetch(`${config.API_BASE_URL}/rooms`, {
          headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
        });
        if (res.ok) {
          const data = await res.json();
          const available = (data.list || []).filter(r => r.status?.toLowerCase() === 'available');
          if (available.length > 0) {
            const r = available[0];
            const rent = Number(r.rent_price) || 0;
            setBookingData({
              room_id: r.id,
              room_number: r.room_number,
              check_in_date: new Date().toISOString().split('T')[0],
              guests: 1,
              total_price: rent * 2,
              rent_amount: rent,
              deposit_amount: rent
            });
          } else {
            navigate('/tenant/scan');
          }
        }
      } catch (err) {
        console.error(err);
        navigate('/tenant/scan');
      } finally {
        setLoading(false);
      }
    };
    fetchRoom();
  }, [bookingFromState, navigate]);

  if (loading) return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-slate-50 dark:bg-[#020617]">
      <div className="relative">
        <div className="w-10 h-10 border-[3px] border-blue-200 dark:border-blue-800 rounded-full" />
        <div className="absolute inset-0 w-10 h-10 border-[3px] border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
      <p className="text-slate-400 dark:text-slate-500 text-xs font-semibold animate-pulse">Loading payment...</p>
    </div>
  );

  if (!bookingData) return null;

  const handleUpload = () => {
    setTimeout(() => {
      setUploaded(true);
      notify('Payment slip uploaded successfully');
    }, 1000);
  };

  const handleSubmit = async () => {
    try {
      setSubmitting(true);

      const checkOutDate = bookingData.check_out_date || (() => {
        const d = new Date(bookingData.check_in_date);
        d.setMonth(d.getMonth() + (bookingData.duration || 12));
        return d.toISOString().split('T')[0];
      })();

      const payload = {
        room_id: bookingData.room_id,
        user_id: currentUser?.id,
        guest_name: bookingData.guest_name || currentUser?.name || 'Tenant',
        guest_email: bookingData.guest_email || currentUser?.email,
        guest_phone: bookingData.guest_phone || currentUser?.phone,
        check_in_date: bookingData.check_in_date,
        check_out_date: checkOutDate,
        total_price: bookingData.total_price,
        guests: bookingData.guests
      };

      const res = await fetch(`${config.API_BASE_URL}/bookings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(payload)
      });

      const result = await res.json();

      if (res.ok) {
        notify('Booking request submitted! Waiting for approval.', 'success');
        navigate('/tenant/track');
      } else {
        notify(result.message || 'Failed to submit booking', 'error');
      }
    } catch (err) {
      console.error(err);
      notify('Connection error', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto min-h-screen p-5 lg:p-8 pb-10">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6 animate-fade-in-down">
        <button onClick={() => navigate(-1)} className="w-10 h-10 bg-white dark:bg-slate-800 rounded-xl flex items-center justify-center text-slate-600 dark:text-slate-300 shadow-premium border border-slate-100 dark:border-slate-700/50 hover:text-blue-500 transition-colors">
          <ChevronLeft size={18} />
        </button>
        <div>
          <h1 className="text-xl font-black text-slate-800 dark:text-white tracking-tight">{t('FinalizePayment')}</h1>
          <p className="text-slate-400 dark:text-slate-500 text-xs font-medium">Complete your booking payment</p>
        </div>
      </div>

      {/* Amount Card */}
      <div className="bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-700 rounded-2xl shadow-xl shadow-blue-500/20 p-6 mb-5 text-center relative overflow-hidden animate-fade-in-up stagger-1">
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-20 h-20 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2" />
        <div className="relative z-10">
          <p className="text-blue-200 text-[10px] font-bold uppercase tracking-[0.2em] mb-2">{t('TotalPayableAmount')}</p>
          <p className="text-5xl font-black text-white tracking-tighter">${bookingData.total_price.toLocaleString()}</p>
          <div className="mt-4 pt-4 border-t border-white/10 flex justify-center gap-8">
            <div className="text-center">
              <p className="text-[9px] font-bold text-blue-300 uppercase tracking-widest">{t('Rent')}</p>
              <p className="text-base font-bold text-white">${bookingData.rent_amount}</p>
            </div>
            <div className="w-px bg-white/10" />
            <div className="text-center">
              <p className="text-[9px] font-bold text-blue-300 uppercase tracking-widest">{t('Deposit')}</p>
              <p className="text-base font-bold text-white">${bookingData.deposit_amount}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Payment Methods */}
      <div className="grid grid-cols-2 gap-3 mb-5 animate-fade-in-up stagger-2">
        {[
          { id: 'bank', icon: Building, label: t('BankTransfer'), gradient: 'from-blue-500 to-indigo-600' },
          { id: 'online', icon: CreditCard, label: t('OnlinePay'), gradient: 'from-violet-500 to-purple-600' },
        ].map(({ id, icon: Icon, label, gradient }) => (
          <button
            key={id}
            onClick={() => setMethod(id)}
            className={`p-5 rounded-2xl border-2 flex flex-col items-center gap-3 transition-all duration-300 ${
              method === id
                ? 'border-blue-500 bg-blue-50 dark:bg-blue-500/10 shadow-premium'
                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-blue-300 dark:hover:border-blue-700'
            }`}
          >
            <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${method === id ? gradient : 'from-slate-400 to-slate-500'} flex items-center justify-center text-white shadow-lg transition-all duration-300`}>
              <Icon size={22} />
            </div>
            <span className="text-xs font-bold text-slate-700 dark:text-slate-300">{label}</span>
          </button>
        ))}
      </div>

      {/* Bank Transfer Section */}
      {method === 'bank' && (
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-premium border border-slate-100 dark:border-slate-700/50 p-5 space-y-5 animate-fade-in-up stagger-3">
          <div className="bg-slate-50 dark:bg-slate-900/50 p-4 rounded-xl border border-slate-100 dark:border-slate-700/50">
            <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-2">
              <Shield size={12} className="text-blue-500" />
              {t('RecipientBankDetails')}
            </h3>
            <div className="space-y-2.5">
              {[
                { label: 'Bank', value: 'ABA Bank' },
                { label: 'Name', value: 'Rentals Dev Co.' },
                { label: 'Account', value: '000 123 456', mono: true },
              ].map(({ label, value, mono }) => (
                <p key={label} className="flex justify-between items-center text-sm">
                  <span className="text-slate-400 font-medium">{label}</span>
                  <span className={`font-bold text-slate-800 dark:text-white ${mono ? 'font-mono text-blue-600 dark:text-blue-400' : ''}`}>{value}</span>
                </p>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-bold uppercase text-slate-400 tracking-widest ml-1">{t('UploadPaymentProof')}</label>
            <button
              onClick={handleUpload}
              className={`w-full py-10 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center transition-all duration-300 ${
                uploaded
                  ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                  : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 text-slate-400 dark:text-slate-500 hover:border-blue-400 hover:bg-blue-50/50 dark:hover:bg-blue-500/5'
              }`}
            >
              {uploaded ? (
                <>
                  <CheckCircle2 size={28} className="mb-2" />
                  <span className="font-bold text-sm">{t('SlipUploaded')}</span>
                </>
              ) : (
                <>
                  <UploadCloud size={28} className="mb-2" />
                  <span className="font-bold text-sm">{t('TapToUpload')}</span>
                  <span className="text-[11px] text-slate-400 mt-1">PNG, JPG or PDF</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Online Payment Section */}
      {method === 'online' && (
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-premium border border-slate-100 dark:border-slate-700/50 p-8 flex flex-col items-center justify-center text-center animate-fade-in-up stagger-3">
          <div className="w-16 h-16 bg-blue-50 dark:bg-blue-500/10 rounded-2xl flex items-center justify-center text-blue-500 mb-4">
            <CreditCard size={28} />
          </div>
          <p className="text-base font-bold text-slate-800 dark:text-white mb-1">{t('OnlinePay')}</p>
          <p className="text-xs text-slate-400 dark:text-slate-500 max-w-xs">{t('OnlineGatewayDesc')}</p>
        </div>
      )}

      {/* Security Note */}
      <div className="flex items-center gap-2 mt-4 px-1 animate-fade-in-up stagger-4">
        <Lock size={12} className="text-slate-400" />
        <p className="text-[10px] text-slate-400 font-medium">Your payment is secured with 256-bit encryption</p>
      </div>

      {/* Submit Button */}
      <button
        onClick={handleSubmit}
        disabled={(method === 'bank' && !uploaded) || submitting}
        className="mt-4 w-full bg-gradient-to-r from-blue-600 to-blue-500 text-white font-bold py-4 rounded-2xl shadow-xl shadow-blue-500/25 active:scale-[0.98] flex items-center justify-center gap-2 text-sm disabled:opacity-50 disabled:grayscale hover:shadow-2xl hover:shadow-blue-500/30 transition-all animate-fade-in-up stagger-5"
      >
        {submitting ? (
          <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
        ) : (
          <><span>{t('ConfirmPayNow')}</span> <ArrowRight size={18} /></>
        )}
      </button>
    </div>
  );
}
