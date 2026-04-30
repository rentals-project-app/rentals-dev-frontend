import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, ChevronLeft, Clock, CheckCircle2, AlertCircle, Building2, Contact, Hash, Sparkles } from 'lucide-react';
import config from '../../../config/config';
import { formatDateDDMMYY } from '../../../utils/dateUtils';
import { useLanguage } from '../../../i18n/LanguageContext';

export default function PublicTrack() {
  const { language } = useLanguage();
  const [bookingId, setBookingId] = useState('');
  const [contactInfo, setContactInfo] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!bookingId || !contactInfo) return;
    try {
      setLoading(true);
      setError('');
      setResult(null);
      const res = await fetch(`${config.API_BASE_URL}/trackings/public/status?id=${bookingId}&contact=${encodeURIComponent(contactInfo)}`);
      const data = await res.json();
      if (res.ok) {
        setResult(data);
      } else {
        setError(data.message || 'No matching booking found. Please check your details.');
      }
    } catch {
      setError('Connection error. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const getStatusConfig = (status) => {
    switch (status?.toLowerCase()) {
      case 'confirmed':    return { cls: 'bg-emerald-100 dark:bg-emerald-500/15 border-emerald-200 dark:border-emerald-500/25 text-emerald-700 dark:text-emerald-400', dot: 'bg-emerald-500' };
      case 'pending':      return { cls: 'bg-amber-100 dark:bg-amber-500/15 border-amber-200 dark:border-amber-500/25 text-amber-700 dark:text-amber-400', dot: 'bg-amber-500' };
      case 'checked_in':   return { cls: 'bg-blue-100 dark:bg-blue-500/15 border-blue-200 dark:border-blue-500/25 text-blue-700 dark:text-blue-400', dot: 'bg-blue-500' };
      case 'cancelled':
      case 'rejected':     return { cls: 'bg-rose-100 dark:bg-rose-500/15 border-rose-200 dark:border-rose-500/25 text-rose-700 dark:text-rose-400', dot: 'bg-rose-500' };
      default:             return { cls: 'bg-slate-100 dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-600 dark:text-white/40', dot: 'bg-slate-400' };
    }
  };

  const inputCls = `w-full py-3.5 pr-4 rounded-2xl text-sm font-medium outline-none transition-all
    bg-black/[0.04] dark:bg-white/5
    border border-black/[0.08] dark:border-white/10
    text-slate-800 dark:text-white
    placeholder-slate-400 dark:placeholder-white/25
    focus:border-blue-500/60 dark:focus:border-blue-400/60
    focus:ring-2 focus:ring-blue-500/15 dark:focus:ring-blue-400/15`;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#070d1a] transition-colors duration-300 p-6 flex flex-col items-center relative overflow-hidden"
      style={{ fontFamily: "'Inter', sans-serif" }}>

      {/* Background orbs */}
      <div className="fixed top-[-10%] left-[-5%] w-80 h-80 rounded-full bg-blue-200/60 dark:bg-blue-600/15 blur-[140px] animate-pulse pointer-events-none" style={{ animationDuration: '7s' }} />
      <div className="fixed bottom-[-10%] right-[-5%] w-80 h-80 rounded-full bg-emerald-200/40 dark:bg-emerald-500/10 blur-[140px] animate-pulse pointer-events-none" style={{ animationDuration: '9s' }} />

      <div className="w-full max-w-2xl relative z-10 pt-8">

        {/* Back link */}
        <Link to="/login"
          className="inline-flex items-center gap-1.5 text-slate-400 dark:text-white/30 hover:text-blue-600 dark:hover:text-blue-400 font-bold text-xs uppercase tracking-widest transition-colors mb-8">
          <ChevronLeft size={14} /> Back to Login
        </Link>

        {!result ? (
          /* ── Search Form ── */
          <div>
            {/* Header */}
            <div className="text-center mb-8">
              <div className="w-14 h-14 rounded-2xl mx-auto mb-5 flex items-center justify-center
                bg-blue-100 dark:bg-blue-500/15
                border border-blue-200 dark:border-blue-500/20
                shadow-[0_0_30px_rgba(59,130,246,0.15)]">
                <Clock size={24} className="text-blue-600 dark:text-blue-400" />
              </div>
              <p className="text-[10px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-widest mb-2 flex items-center justify-center gap-1.5">
                <Sparkles size={10} /> Booking Tracker
              </p>
              <h1 className="text-3xl font-black text-slate-800 dark:text-white tracking-tight mb-2">Track Your Status</h1>
              <p className="text-slate-400 dark:text-white/40 text-sm">Enter your booking details to see your progress</p>
            </div>

            {/* Form card */}
            <div className="rounded-3xl p-7
              border border-black/[0.06] dark:border-white/10
              bg-white/80 dark:bg-white/[0.04]
              backdrop-blur-2xl
              shadow-[0_8px_40px_rgba(0,0,0,0.07)] dark:shadow-[0_20px_60px_rgba(0,0,0,0.4)]">

              <form onSubmit={handleSearch} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 dark:text-white/40 uppercase tracking-widest ml-1">Booking Request ID</label>
                  <div className="relative">
                    <Hash size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-white/30" />
                    <input
                      type="text"
                      value={bookingId}
                      onChange={(e) => setBookingId(e.target.value)}
                      placeholder="e.g. 123"
                      className={`${inputCls} pl-10`}
                      required
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 dark:text-white/40 uppercase tracking-widest ml-1">Email or Phone Number</label>
                  <div className="relative">
                    <Contact size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-white/30" />
                    <input
                      type="text"
                      value={contactInfo}
                      onChange={(e) => setContactInfo(e.target.value)}
                      placeholder="Used in your booking"
                      className={`${inputCls} pl-10`}
                      required
                    />
                  </div>
                </div>

                {error && (
                  <div className="p-3.5 rounded-2xl flex items-center gap-2.5 text-sm font-bold
                    bg-rose-100 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 text-rose-600 dark:text-rose-400">
                    <AlertCircle size={16} className="flex-shrink-0" /> {error}
                  </div>
                )}

                <button type="submit" disabled={loading}
                  className="w-full py-3.5 mt-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 disabled:opacity-50 text-white font-black rounded-2xl shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 transition-all active:scale-[0.98] flex items-center justify-center gap-2 text-sm">
                  {loading
                    ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    : <><span>Check Progress</span> <Search size={15} /></>
                  }
                </button>
              </form>
            </div>
          </div>

        ) : (
          /* ── Result ── */
          <div className="space-y-4 pb-16">

            {/* Result header card */}
            <div className="rounded-3xl p-6
              border border-black/[0.06] dark:border-white/10
              bg-white/80 dark:bg-white/[0.04]
              backdrop-blur-2xl
              shadow-[0_8px_40px_rgba(0,0,0,0.07)] dark:shadow-[0_20px_60px_rgba(0,0,0,0.3)]">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/25 flex-shrink-0">
                    <Building2 size={24} className="text-white" />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 dark:text-white/30 uppercase tracking-widest mb-0.5">
                      Booking #{result.booking.id}
                    </p>
                    <h2 className="text-xl font-black text-slate-800 dark:text-white tracking-tight">
                      Room {result.booking.room_number}
                    </h2>
                    <p className="text-xs text-slate-400 dark:text-white/40 font-medium mt-0.5">{result.booking.building_name}</p>
                  </div>
                </div>
                <div className={`self-start sm:self-center flex items-center gap-2 px-4 py-2 rounded-2xl border text-xs font-black uppercase tracking-widest ${getStatusConfig(result.booking.status).cls}`}>
                  <span className={`w-2 h-2 rounded-full ${getStatusConfig(result.booking.status).dot}`} />
                  <CheckCircle2 size={14} />
                  {result.booking.status || 'Pending'}
                </div>
              </div>
            </div>

            {/* Timeline card */}
            <div className="rounded-3xl p-6 md:p-8
              border border-black/[0.06] dark:border-white/10
              bg-white/80 dark:bg-white/[0.04]
              backdrop-blur-2xl
              shadow-[0_8px_40px_rgba(0,0,0,0.07)] dark:shadow-[0_20px_60px_rgba(0,0,0,0.3)]">

              <p className="text-[10px] font-bold text-slate-400 dark:text-white/30 uppercase tracking-widest mb-7 flex items-center gap-2">
                <Clock size={12} /> Activity History
              </p>

              <div className="relative pl-7 space-y-8
                after:content-[''] after:absolute after:left-[9px] after:top-2 after:bottom-2 after:w-px after:bg-slate-100 after:dark:bg-white/5">
                {result.history.map((step, idx) => (
                  <div key={idx} className="relative">
                    {/* Timeline dot */}
                    <div className="absolute -left-[35px] top-1 w-5 h-5 rounded-full flex items-center justify-center z-10
                      bg-white dark:bg-slate-900
                      border-2 border-blue-500 dark:border-blue-400
                      shadow-[0_0_0_4px_rgba(59,130,246,0.1)]">
                      <div className="w-1.5 h-1.5 rounded-full bg-blue-500 dark:bg-blue-400" />
                    </div>
                    <div className="flex items-start justify-between gap-3 mb-1">
                      <h4 className="font-black text-slate-700 dark:text-white text-sm uppercase tracking-wide">{step.status}</h4>
                      <span className="text-[10px] font-bold text-slate-400 dark:text-white/25 flex-shrink-0
                        bg-slate-50 dark:bg-white/[0.03] border border-slate-100 dark:border-white/5
                        px-2.5 py-1 rounded-xl">
                        {formatDateDDMMYY(step.created_at, language)}
                      </span>
                    </div>
                    <p className="text-slate-500 dark:text-white/40 text-sm leading-relaxed">{step.notes}</p>
                  </div>
                ))}
              </div>
            </div>

            <button onClick={() => setResult(null)}
              className="w-full py-3.5 font-bold text-xs uppercase tracking-widest transition-colors
                text-slate-400 dark:text-white/20
                hover:text-blue-600 dark:hover:text-blue-400">
              ← Check another booking
            </button>
          </div>
        )}

        <p className="mt-8 pb-6 text-center text-slate-300 dark:text-white/10 text-xs font-medium">
          © 2026 RentFlow Management System · Secure Status Tracking
        </p>
      </div>
    </div>
  );
}
