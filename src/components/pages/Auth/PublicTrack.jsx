import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Search, ChevronLeft, MapPin, Calendar, Clock, CheckCircle2, AlertCircle, Building2, Contact, Hash } from 'lucide-react';
import config from '../../../config/config';
import { formatDateDDMMYY } from '../../../utils/dateUtils';
import { useLanguage } from '../../../i18n/LanguageContext';

export default function PublicTrack() {
  const navigate = useNavigate();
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
    } catch (err) {
      console.error(err);
      setError('Connection error. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'confirmed': return 'text-emerald-500 bg-emerald-50 dark:bg-emerald-500/10 border-emerald-100 dark:border-emerald-500/20';
      case 'pending': return 'text-amber-500 bg-amber-50 dark:bg-amber-500/10 border-amber-100 dark:border-amber-500/20';
      case 'checked_in': return 'text-blue-500 bg-blue-50 dark:bg-blue-500/10 border-blue-100 dark:border-blue-500/20';
      case 'cancelled':
      case 'rejected': return 'text-rose-500 bg-rose-50 dark:bg-rose-500/10 border-rose-100 dark:border-rose-500/20';
      default: return 'text-slate-400 bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700';
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 p-6 relative overflow-hidden font-sans flex flex-col items-center">
      {/* Background Orbs */}
      <div className="absolute top-0 -left-4 w-72 h-72 bg-blue-400 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-blob"></div>
      <div className="absolute -bottom-8 right-20 w-72 h-72 bg-emerald-400 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-blob animation-delay-4000"></div>

      <div className="w-full max-w-2xl relative z-10 pt-10">
        <Link to="/login" className="inline-flex items-center gap-2 text-slate-500 hover:text-blue-600 transition-colors mb-8 font-black uppercase text-[10px] tracking-widest">
            <ChevronLeft size={16} /> Back to Login
        </Link>

        {!result ? (
          <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-2xl border border-white dark:border-slate-800 rounded-[2.5rem] shadow-2xl p-8 md:p-12 animate-in fade-in zoom-in duration-500">
            <div className="text-center mb-10">
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-blue-600 shadow-2xl shadow-blue-500/30 mb-6 transform -rotate-3">
                    <Clock size={40} className="text-white" />
                </div>
                <h1 className="text-4xl font-black text-slate-800 dark:text-white tracking-tighter uppercase leading-none">Track Status</h1>
                <p className="text-slate-500 dark:text-slate-400 mt-3 text-sm font-medium">Enter your booking details to see your progress</p>
            </div>

            <form onSubmit={handleSearch} className="space-y-6">
                <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Booking Request ID</label>
                    <div className="relative group">
                        <Hash size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                        <input 
                            type="text" 
                            value={bookingId}
                            onChange={(e) => setBookingId(e.target.value)}
                            placeholder="e.g. 123"
                            className="w-full pl-12 pr-4 py-4 rounded-2xl bg-slate-100/50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 focus:outline-none dark:text-white transition-all font-bold"
                            required
                        />
                    </div>
                </div>

                <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Email or Phone Number</label>
                    <div className="relative group">
                        <Contact size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                        <input 
                            type="text" 
                            value={contactInfo}
                            onChange={(e) => setContactInfo(e.target.value)}
                            placeholder="Used in your booking"
                            className="w-full pl-12 pr-4 py-4 rounded-2xl bg-slate-100/50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 focus:outline-none dark:text-white transition-all font-bold"
                            required
                        />
                    </div>
                </div>

                {error && (
                    <div className="bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 p-4 rounded-2xl border border-rose-100 dark:border-rose-500/20 flex items-center gap-3 text-sm font-bold animate-in slide-in-from-top-2">
                        <AlertCircle size={18} />
                        {error}
                    </div>
                )}

                <button 
                    type="submit" 
                    disabled={loading}
                    className="w-full py-5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-black uppercase tracking-widest rounded-3xl shadow-2xl shadow-blue-500/30 transition-all flex items-center justify-center gap-3 active:scale-95 mt-4"
                >
                    {loading ? (
                        <div className="w-6 h-6 border-3 border-white border-t-transparent rounded-full animate-spin"></div>
                    ) : (
                        <>
                            <span>Check Progress</span>
                            <Search size={20} />
                        </>
                    )}
                </button>
            </form>
          </div>
        ) : (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-5 duration-700 pb-20">
            {/* Result Header */}
            <div className="bg-white dark:bg-slate-900 border border-white dark:border-slate-800 rounded-[2.5rem] shadow-2xl p-8 relative overflow-hidden transition-colors">
                <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50 dark:bg-blue-500/5 rounded-bl-full -z-0"></div>
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative">
                    <div className="flex items-center gap-5">
                        <div className="w-16 h-16 bg-blue-600 rounded-3xl flex items-center justify-center text-white shadow-xl shadow-blue-500/20">
                            <Building2 size={32} />
                        </div>
                        <div>
                            <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mb-1">Booking #{result.booking.id}</p>
                            <h2 className="text-2xl font-black text-slate-800 dark:text-white uppercase tracking-tighter leading-none">Room {result.booking.room_number}</h2>
                            <p className="text-xs font-bold text-slate-500 mt-1">{result.booking.building_name}</p>
                        </div>
                    </div>
                    <div className={`self-start md:self-center px-4 py-2 rounded-2xl border text-[10px] font-black uppercase tracking-widest flex items-center gap-2 ${getStatusColor(result.booking.status)}`}>
                        <CheckCircle2 size={16} />
                        {result.booking.status || 'Pending'}
                    </div>
                </div>
            </div>

            {/* Timeline View */}
            <div className="bg-white dark:bg-slate-900 border border-white dark:border-slate-800 rounded-[2.5rem] shadow-2xl p-8 md:p-10 transition-colors">
                <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-10 flex items-center gap-2">
                    <Clock size={16} /> Activity History
                </h3>

                <div className="relative pl-8 space-y-12 after:content-[''] after:absolute after:left-[11px] after:top-2 after:bottom-2 after:w-px after:bg-slate-100 dark:after:bg-slate-800">
                    {result.history.map((step, idx) => (
                        <div key={idx} className="relative animate-in slide-in-from-left-4 duration-500" style={{ animationDelay: `${idx * 150}ms` }}>
                            <div className="absolute -left-[37px] top-1 w-6 h-6 rounded-full bg-white dark:bg-slate-900 border-2 border-blue-600 flex items-center justify-center z-10">
                                <div className="w-2 h-2 rounded-full bg-blue-600"></div>
                            </div>
                            <div>
                                <div className="flex items-center justify-between mb-1.5">
                                    <h4 className="text-lg font-black text-slate-800 dark:text-slate-100 uppercase tracking-tight">{step.status}</h4>
                                    <span className="text-[10px] font-black text-slate-400 bg-slate-50 dark:bg-slate-800 px-2.5 py-1 rounded-lg border border-slate-100 dark:border-slate-700">
                                        {formatDateDDMMYY(step.created_at, language)}
                                    </span>
                                </div>
                                <p className="text-slate-500 dark:text-slate-400 text-sm font-medium leading-relaxed">{step.notes}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <button 
                onClick={() => setResult(null)}
                className="w-full py-4 text-slate-400 hover:text-blue-600 font-black uppercase tracking-widest text-[10px] transition-colors"
            >
                Check another booking
            </button>
          </div>
        )}

        {/* Footer */}
        <p className="mt-12 text-center text-slate-400 text-[10px] font-black uppercase tracking-widest pb-10">
          &copy; 2026 Rentals Management System &bull; Secure Status Tracking
        </p>
      </div>
    </div>
  );
}
