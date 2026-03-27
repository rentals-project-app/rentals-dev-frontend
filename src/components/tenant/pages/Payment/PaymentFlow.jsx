import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { UploadCloud, CheckCircle2, Building, CreditCard, ArrowRight, ChevronLeft } from 'lucide-react';
import config from '../../../../config/config';
import { useNotification } from '../../../../context/NotificationContext';
import { useUser } from '../../../../context/UserContext';

export default function PaymentFlow() {
  const navigate = useNavigate();
  const location = useLocation();
  const { notify } = useNotification();
  const { currentUser } = useUser();
  const bookingData = location.state?.bookingData;

  const [method, setMethod] = useState('bank');
  const [uploaded, setUploaded] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!bookingData) {
      navigate('/tenant/scan');
    }
  }, [bookingData, navigate]);

  if (!bookingData) return null;

  const handleUpload = () => {
    // Simulate upload for demo
    setTimeout(() => {
        setUploaded(true);
        notify('Payment slip uploaded successfully');
    }, 1000);
  };

  const handleSubmit = async () => {
    try {
      setSubmitting(true);
      
      const payload = {
        room_id: bookingData.room_id,
        user_id: currentUser?.id,
        guest_name: currentUser?.name || 'Tenant',
        guest_email: currentUser?.email,
        guest_phone: currentUser?.phone,
        check_in_date: bookingData.check_in_date,
        total_price: bookingData.total_price,
        guests: bookingData.guests,
        status: 'pending' // Initially pending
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
    <div className="bg-slate-50 dark:bg-slate-900 min-h-screen p-5 transition-colors pb-20">
      <div className="flex items-center gap-4 mb-6">
        <button onClick={() => navigate(-1)} className="w-10 h-10 bg-white dark:bg-slate-800 rounded-full flex items-center justify-center text-slate-600 dark:text-slate-300 shadow-sm">
            <ChevronLeft size={20} />
        </button>
        <h1 className="text-2xl font-black text-slate-800 dark:text-white uppercase tracking-tight">Finalize Payment</h1>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-700 p-6 mb-6 text-center transition-colors relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-blue-600 animate-pulse"></div>
        <p className="text-slate-400 dark:text-slate-500 text-[10px] font-black uppercase tracking-widest mb-1">Total Payable Amount</p>
        <p className="text-5xl font-black text-blue-600 dark:text-blue-400 tracking-tighter">${bookingData.total_price.toLocaleString()}</p>
        <div className="mt-4 pt-4 border-t border-slate-50 dark:border-slate-700/50 flex justify-center gap-6">
            <div className="text-center">
                <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Rent</p>
                <p className="text-sm font-bold text-slate-700 dark:text-slate-200">${bookingData.rent_amount}</p>
            </div>
            <div className="text-center">
                <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Deposit</p>
                <p className="text-sm font-bold text-slate-700 dark:text-slate-200">${bookingData.deposit_amount}</p>
            </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-6">
        <button
          onClick={() => setMethod('bank')}
          className={`p-5 rounded-3xl border flex flex-col items-center gap-3 transition-all ${
            method === 'bank' 
              ? 'bg-blue-600 border-blue-600 text-white shadow-xl shadow-blue-500/20' 
              : 'bg-white dark:bg-slate-800 border-slate-100 dark:border-slate-700 text-slate-400 dark:text-slate-500'
          }`}
        >
          <Building size={28} />
          <span className="text-[10px] font-black uppercase tracking-widest">Bank Transfer</span>
        </button>
        <button
          onClick={() => setMethod('online')}
          className={`p-5 rounded-3xl border flex flex-col items-center gap-3 transition-all ${
            method === 'online' 
              ? 'bg-blue-600 border-blue-600 text-white shadow-xl shadow-blue-500/20' 
              : 'bg-white dark:bg-slate-800 border-slate-100 dark:border-slate-700 text-slate-400 dark:text-slate-500'
          }`}
        >
          <CreditCard size={28} />
          <span className="text-[10px] font-black uppercase tracking-widest">Online Pay</span>
        </button>
      </div>

      {method === 'bank' && (
        <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-700 p-6 space-y-6 transition-colors">
          <div className="bg-slate-50 dark:bg-slate-900/50 p-5 rounded-2xl border border-slate-100 dark:border-slate-700/50 transition-colors">
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Recipient Bank Details</h3>
            <div className="space-y-2">
                <p className="flex justify-between text-sm font-bold"><span className="text-slate-400">Bank</span> <span className="text-slate-800 dark:text-white">ABA Bank</span></p>
                <p className="flex justify-between text-sm font-bold"><span className="text-slate-400">Name</span> <span className="text-slate-800 dark:text-white">Rentals Dev Co.</span></p>
                <p className="flex justify-between text-sm font-bold"><span className="text-slate-400">Account</span> <span className="text-blue-600 font-mono">000 123 456</span></p>
            </div>
          </div>

          <div className="space-y-3">
            <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest leading-none">Upload Payment Proof</label>
            <button 
              onClick={handleUpload}
              className={`w-full py-10 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center transition-all ${
                uploaded 
                  ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-500' 
                  : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 text-slate-400 dark:text-slate-600 hover:border-blue-500/50'
              }`}
            >
              {uploaded ? (
                <>
                  <CheckCircle2 size={32} className="mb-2" />
                  <span className="font-black uppercase tracking-widest text-[10px]">Verification Slip Uploaded</span>
                </>
              ) : (
                <>
                  <UploadCloud size={32} className="mb-2" />
                  <span className="font-black uppercase tracking-widest text-[10px]">Tap to upload slip</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {method === 'online' && (
        <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-700 p-8 flex flex-col items-center justify-center h-48 text-center transition-colors">
          <CreditCard size={48} className="text-blue-600/20 mb-4" />
          <p className="text-slate-500 dark:text-slate-400 font-bold text-sm">Online Gateway Integration</p>
          <p className="text-[10px] text-slate-400 uppercase tracking-widest mt-1">Stripe / PayPal / PayWay</p>
        </div>
      )}

      <button 
        onClick={handleSubmit}
        disabled={(method === 'bank' && !uploaded) || submitting}
        className="mt-8 w-full bg-blue-600 text-white font-black uppercase tracking-widest py-5 rounded-3xl shadow-xl shadow-blue-600/30 active:scale-95 transition-all flex items-center justify-center gap-3 disabled:opacity-50 disabled:grayscale"
      >
        {submitting ? (
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
        ) : (
            <><span>Confirm & Pay Now</span> <ArrowRight size={20} /></>
        )}
      </button>
    </div>
  );
}
