import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ChevronLeft, Calendar, Users, CheckCircle, ArrowRight, Home, Sparkles, Shield, Building2 } from 'lucide-react';
import config from '../../../config/config';
import { useNotification } from '../../../context/NotificationContext';
import { useLanguage } from '../../../i18n/LanguageContext';
import { useTheme } from '../../../context/ThemeContext';

export default function PublicBookingForm() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { notify } = useNotification();
  const { t } = useLanguage();
  const { theme } = useTheme();

  const [step, setStep] = useState(1);
  const [room, setRoom] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const [bookingData, setBookingData] = useState({
    checkInDate: new Date().toISOString().split('T')[0],
    checkOutDate: '',
    guests: 1,
    name: '',
    email: '',
    phone: '',
    message: '',
  });

  useEffect(() => {
    const fetchRoom = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem('token');
        const headers = token ? { 'Authorization': `Bearer ${token}` } : {};
        const res = await fetch(`${config.API_BASE_URL}/rooms/${id}`, { headers });
        if (res.ok) {
          const data = await res.json();
          setRoom(data.item || data);
        } else {
          setRoom({ id, room_number: 'A-101', rent_price: 450, deposit: 900, floor: 1, type: 'small', building_name: 'Sample Building', cover_image: null });
        }
      } catch {
        setRoom({ id, room_number: 'A-101', rent_price: 450, deposit: 900, floor: 1, type: 'small', building_name: 'Sample Building', cover_image: null });
      } finally {
        setLoading(false);
      }
    };
    fetchRoom();
  }, [id]);

  const handleNextStep = () => {
    if (step === 1) {
      if (!bookingData.checkInDate || !bookingData.checkOutDate) { notify('Please select check-in and check-out dates', 'error'); return; }
      if (new Date(bookingData.checkOutDate) <= new Date(bookingData.checkInDate)) { notify('Check-out date must be after check-in date', 'error'); return; }
      setStep(2);
    } else if (step === 2) {
      if (!bookingData.name || !bookingData.email || !bookingData.phone) { notify('Please fill in all required fields', 'error'); return; }
      setStep(3);
    }
  };

  const handleSubmitBooking = async () => {
    setSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      const endpoint = token ? `${config.API_BASE_URL}/bookings` : `${config.API_BASE_URL}/bookings/inquiry`;
      const headers = { 'Content-Type': 'application/json', ...(token && { 'Authorization': `Bearer ${token}` }) };
      const res = await fetch(endpoint, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          room_id: room.id,
          check_in_date: bookingData.checkInDate,
          check_out_date: bookingData.checkOutDate,
          guest_name: bookingData.name,
          guest_email: bookingData.email,
          guest_phone: bookingData.phone,
          guest_count: bookingData.guests,
          message: bookingData.message,
        })
      });
      if (res.ok) {
        setSubmitted(true);
        notify('Booking request submitted successfully!', 'success');
      } else {
        const data = await res.json();
        notify(data.message || 'Failed to submit booking', 'error');
      }
    } catch {
      notify('Error submitting booking. Please try again.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const checkInDate = new Date(bookingData.checkInDate);
  const checkOutDate = new Date(bookingData.checkOutDate);
  const nights = Math.max(0, Math.ceil((checkOutDate - checkInDate) / (1000 * 60 * 60 * 24)));
  const rentPerNight = (Number(room?.rent_price) || 0) / 30;
  const totalRent = nights * rentPerNight;
  const deposit = Number(room?.deposit) || 0;
  const totalAmount = totalRent + deposit;

  const inputCls = `w-full py-3 px-4 rounded-xl text-sm font-medium outline-none transition-all
    bg-black/[0.04] dark:bg-white/5
    border border-black/[0.08] dark:border-white/10
    text-slate-800 dark:text-white
    placeholder-slate-400 dark:placeholder-white/25
    focus:border-blue-500/60 dark:focus:border-blue-400/60
    focus:ring-2 focus:ring-blue-500/15 dark:focus:ring-blue-400/15`;

  const cardCls = `rounded-3xl border border-black/[0.06] dark:border-white/10
    bg-white/80 dark:bg-white/[0.04]
    backdrop-blur-2xl
    shadow-[0_8px_40px_rgba(0,0,0,0.07)] dark:shadow-[0_20px_60px_rgba(0,0,0,0.35)]`;

  const stepLabels = ['Dates', 'Details', 'Confirm'];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-[#070d1a] transition-colors">
        <div className="text-center">
          <div className="w-12 h-12 relative mx-auto mb-4">
            <div className="absolute inset-0 rounded-full border-4 border-blue-200 dark:border-blue-600/30" />
            <div className="absolute inset-0 rounded-full border-4 border-t-blue-500 animate-spin" />
          </div>
          <p className="text-slate-400 dark:text-white/40 text-sm">Loading booking form...</p>
        </div>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-[#070d1a] transition-colors p-6">
        <div className="text-center max-w-sm">
          <div className="relative w-24 h-24 mx-auto mb-6">
            <div className="absolute inset-0 rounded-full bg-emerald-500/20 animate-ping" />
            <div className="w-24 h-24 rounded-full bg-emerald-100 dark:bg-emerald-500/20 border-2 border-emerald-300 dark:border-emerald-500/40 flex items-center justify-center relative z-10">
              <CheckCircle size={40} className="text-emerald-600 dark:text-emerald-400" />
            </div>
          </div>
          <p className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-widest mb-2">Submitted!</p>
          <h2 className="text-2xl font-black text-slate-800 dark:text-white tracking-tight mb-2">Booking Requested</h2>
          <p className="text-slate-400 dark:text-white/40 text-sm mb-7">Your booking request has been sent. The landlord will contact you shortly to confirm.</p>
          <div className="flex gap-3 justify-center">
            <Link to="/browse" className="px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-2xl text-sm shadow-lg shadow-blue-500/25 transition">
              Browse More
            </Link>
            <Link to="/track-request" className="px-6 py-3 border border-slate-200 dark:border-white/10 bg-white/60 dark:bg-white/5 hover:bg-slate-50 dark:hover:bg-white/10 text-slate-700 dark:text-white font-bold rounded-2xl text-sm transition">
              Track Status
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#070d1a] transition-colors duration-300 relative overflow-hidden"
      style={{ fontFamily: "'Inter', sans-serif" }}>

      {/* Orbs */}
      <div className="fixed top-[-10%] left-[-5%] w-80 h-80 rounded-full bg-blue-200/50 dark:bg-blue-600/10 blur-[140px] animate-pulse pointer-events-none" style={{ animationDuration: '7s' }} />
      <div className="fixed bottom-[-10%] right-[-5%] w-80 h-80 rounded-full bg-violet-200/40 dark:bg-violet-600/10 blur-[140px] animate-pulse pointer-events-none" style={{ animationDuration: '9s' }} />

      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-black/[0.06] dark:border-white/[0.06]
        bg-white/80 dark:bg-[#070d1a]/80 backdrop-blur-xl">
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
          <Link to={`/room/${id}`} className="flex items-center gap-1.5 text-slate-500 dark:text-white/40 hover:text-blue-600 dark:hover:text-blue-400 font-bold text-xs uppercase tracking-widest transition-colors">
            <ChevronLeft size={14} /> Back to Room
          </Link>
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center shadow-md shadow-blue-500/30">
              <Building2 size={14} className="text-white" />
            </div>
            <span className="font-black text-sm text-slate-800 dark:text-white">RentFlow</span>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        {/* Page title */}
        <div className="mb-6">
          <p className="text-[10px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-widest mb-1 flex items-center gap-1.5">
            <Sparkles size={10} /> Booking Request
          </p>
          <h1 className="text-2xl font-black text-slate-800 dark:text-white tracking-tight">
            {room?.building_name} · Room {room?.room_number}
          </h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: form */}
          <div className="lg:col-span-2">
            <div className={`${cardCls} overflow-hidden`}>
              {/* Step progress bar */}
              <div className="h-1 w-full bg-slate-100 dark:bg-white/5">
                <div className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 transition-all duration-500 rounded-r-full"
                  style={{ width: `${(step / 3) * 100}%` }} />
              </div>

              <div className="p-6 md:p-8">
                {/* Step labels */}
                <div className="flex items-center gap-2 mb-7">
                  {stepLabels.map((label, i) => {
                    const s = i + 1;
                    return (
                      <div key={s} className="flex items-center gap-1.5 flex-1 last:flex-none">
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-black shrink-0 ${
                          step > s ? 'bg-emerald-500 text-white'
                          : step === s ? 'bg-blue-600 text-white shadow shadow-blue-500/40'
                          : 'bg-slate-200 dark:bg-white/10 text-slate-400 dark:text-white/30'
                        }`}>{step > s ? '✓' : s}</div>
                        <span className={`text-xs font-bold ${step === s ? 'text-slate-700 dark:text-white' : 'text-slate-300 dark:text-white/20'}`}>{label}</span>
                        {i < 2 && <div className={`h-px flex-1 ${step > s ? 'bg-emerald-400' : 'bg-slate-200 dark:bg-white/10'}`} />}
                      </div>
                    );
                  })}
                </div>

                {/* ── Step 1: Dates ── */}
                {step === 1 && (
                  <div className="space-y-5">
                    <h2 className="text-xl font-black text-slate-800 dark:text-white">Select Your Dates</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-slate-400 dark:text-white/40 uppercase tracking-widest ml-1 flex items-center gap-1">
                          <Calendar size={10} /> Check-in Date
                        </label>
                        <input type="date" value={bookingData.checkInDate}
                          onChange={(e) => setBookingData(p => ({ ...p, checkInDate: e.target.value }))}
                          min={new Date().toISOString().split('T')[0]}
                          className={inputCls} />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-slate-400 dark:text-white/40 uppercase tracking-widest ml-1 flex items-center gap-1">
                          <Calendar size={10} /> Check-out Date
                        </label>
                        <input type="date" value={bookingData.checkOutDate}
                          onChange={(e) => setBookingData(p => ({ ...p, checkOutDate: e.target.value }))}
                          min={bookingData.checkInDate}
                          className={inputCls} />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black text-slate-400 dark:text-white/40 uppercase tracking-widest ml-1 flex items-center gap-1">
                        <Users size={10} /> Number of Guests
                      </label>
                      <select value={bookingData.guests}
                        onChange={(e) => setBookingData(p => ({ ...p, guests: parseInt(e.target.value) }))}
                        className={inputCls}>
                        {[1, 2, 3, 4, 5].map(n => <option key={n} value={n}>{n} {n === 1 ? 'Guest' : 'Guests'}</option>)}
                      </select>
                    </div>
                    <button onClick={handleNextStep}
                      className="w-full py-3.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-black rounded-2xl shadow-lg shadow-blue-500/25 transition-all flex items-center justify-center gap-2 text-sm active:scale-[0.98]">
                      Continue to Details <ArrowRight size={16} />
                    </button>
                  </div>
                )}

                {/* ── Step 2: Guest Details ── */}
                {step === 2 && (
                  <div className="space-y-4">
                    <h2 className="text-xl font-black text-slate-800 dark:text-white">Your Information</h2>
                    {[
                      { label: 'Full Name', key: 'name', type: 'text', placeholder: 'John Doe' },
                      { label: 'Email Address', key: 'email', type: 'email', placeholder: 'you@example.com' },
                      { label: 'Phone Number', key: 'phone', type: 'tel', placeholder: '+855 (12) 345-6789' },
                    ].map(field => (
                      <div key={field.key} className="space-y-1.5">
                        <label className="text-[10px] font-black text-slate-400 dark:text-white/40 uppercase tracking-widest ml-1">{field.label} *</label>
                        <input type={field.type} placeholder={field.placeholder} value={bookingData[field.key]}
                          onChange={(e) => setBookingData(p => ({ ...p, [field.key]: e.target.value }))}
                          className={inputCls} />
                      </div>
                    ))}
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black text-slate-400 dark:text-white/40 uppercase tracking-widest ml-1">Message (Optional)</label>
                      <textarea placeholder="Any special requests?" value={bookingData.message}
                        onChange={(e) => setBookingData(p => ({ ...p, message: e.target.value }))}
                        rows={3} className={`${inputCls} resize-none`} />
                    </div>
                    <div className="flex gap-3 pt-1">
                      <button onClick={() => setStep(1)}
                        className="flex-1 py-3 border border-black/[0.08] dark:border-white/10 bg-white/60 dark:bg-white/5 hover:bg-white dark:hover:bg-white/10 text-slate-700 dark:text-white font-bold rounded-2xl text-sm transition">
                        Back
                      </button>
                      <button onClick={handleNextStep}
                        className="flex-[2] py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-black rounded-2xl shadow-lg shadow-blue-500/25 transition-all flex items-center justify-center gap-2 text-sm active:scale-[0.98]">
                        Review Booking <ArrowRight size={16} />
                      </button>
                    </div>
                  </div>
                )}

                {/* ── Step 3: Confirm ── */}
                {step === 3 && (
                  <div className="space-y-5">
                    <h2 className="text-xl font-black text-slate-800 dark:text-white">Confirm Your Booking</h2>

                    {/* Summary rows */}
                    <div className="rounded-2xl overflow-hidden border border-black/[0.06] dark:border-white/5">
                      {[
                        { label: 'Room', value: `${room?.building_name} · ${room?.room_number}` },
                        { label: 'Check-in', value: new Date(bookingData.checkInDate).toLocaleDateString() },
                        { label: 'Check-out', value: new Date(bookingData.checkOutDate).toLocaleDateString() },
                        { label: 'Duration', value: `${nights} night${nights !== 1 ? 's' : ''}` },
                        { label: 'Guests', value: `${bookingData.guests}` },
                      ].map((row, i) => (
                        <div key={i} className={`flex justify-between py-3 px-4 text-sm ${i % 2 === 0 ? 'bg-slate-50 dark:bg-white/[0.02]' : 'bg-white dark:bg-white/[0.01]'}`}>
                          <span className="text-slate-500 dark:text-white/40 font-medium">{row.label}</span>
                          <span className="font-bold text-slate-800 dark:text-white">{row.value}</span>
                        </div>
                      ))}
                    </div>

                    {/* Guest info */}
                    <div className="rounded-2xl p-4 border border-black/[0.06] dark:border-white/5 bg-slate-50 dark:bg-white/[0.02] space-y-2">
                      <p className="text-[10px] font-black text-slate-400 dark:text-white/30 uppercase tracking-widest mb-3">Guest Information</p>
                      {[
                        { label: 'Name', value: bookingData.name },
                        { label: 'Email', value: bookingData.email },
                        { label: 'Phone', value: bookingData.phone },
                      ].map(row => (
                        <div key={row.label} className="flex justify-between text-sm">
                          <span className="text-slate-400 dark:text-white/30">{row.label}</span>
                          <span className="font-bold text-slate-700 dark:text-white">{row.value}</span>
                        </div>
                      ))}
                    </div>

                    <div className="flex gap-3">
                      <button onClick={() => setStep(2)}
                        className="flex-1 py-3 border border-black/[0.08] dark:border-white/10 bg-white/60 dark:bg-white/5 hover:bg-white dark:hover:bg-white/10 text-slate-700 dark:text-white font-bold rounded-2xl text-sm transition">
                        Back
                      </button>
                      <button onClick={handleSubmitBooking} disabled={submitting}
                        className="flex-[2] py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 disabled:opacity-50 text-white font-black rounded-2xl shadow-lg shadow-emerald-500/25 transition-all flex items-center justify-center gap-2 text-sm active:scale-[0.98]">
                        {submitting
                          ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          : <><CheckCircle size={16} /> Confirm Booking</>
                        }
                      </button>
                    </div>
                    <p className="text-xs text-slate-400 dark:text-white/20 text-center">By submitting, you agree to our booking terms and conditions.</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right: Summary Sidebar */}
          <div className="lg:col-span-1">
            <div className={`sticky top-20 ${cardCls} overflow-hidden`}>
              {room?.cover_image && (
                <img src={`${config.IMAGE_BASE_URL}/${room.cover_image}`} alt={room.room_number}
                  className="w-full h-36 object-cover" />
              )}
              {!room?.cover_image && (
                <div className="w-full h-36 bg-gradient-to-br from-slate-100 to-blue-50 dark:from-slate-800 dark:to-slate-900 flex items-center justify-center">
                  <Home size={32} className="text-slate-300 dark:text-white/10" />
                </div>
              )}

              <div className="p-5 space-y-4">
                <div>
                  <p className="font-black text-slate-800 dark:text-white text-base">{room?.building_name}</p>
                  <p className="text-slate-400 dark:text-white/40 text-xs">Room {room?.room_number} · Floor {room?.floor}</p>
                </div>

                <div className="space-y-2 pb-4 border-b border-black/[0.06] dark:border-white/5">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500 dark:text-white/40">Per night</span>
                    <span className="text-slate-700 dark:text-white font-semibold">${rentPerNight.toFixed(2)}</span>
                  </div>
                  {nights > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500 dark:text-white/40">{nights} night{nights !== 1 ? 's' : ''}</span>
                      <span className="text-slate-700 dark:text-white font-semibold">${totalRent.toFixed(2)}</span>
                    </div>
                  )}
                  {deposit > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500 dark:text-white/40">Deposit</span>
                      <span className="text-slate-700 dark:text-white font-semibold">${deposit.toFixed(2)}</span>
                    </div>
                  )}
                </div>

                <div className="flex justify-between items-center">
                  <span className="font-bold text-slate-700 dark:text-white">Total</span>
                  <span className="text-2xl font-black bg-gradient-to-r from-blue-500 to-emerald-500 bg-clip-text text-transparent">${totalAmount.toFixed(2)}</span>
                </div>

                <div className="rounded-2xl p-4 border border-blue-200/60 dark:border-blue-500/20 bg-blue-50 dark:bg-blue-500/10 space-y-2">
                  <div className="flex items-center gap-2 mb-2">
                    <Shield size={14} className="text-blue-600 dark:text-blue-400" />
                    <p className="text-xs font-black text-blue-700 dark:text-blue-300 uppercase tracking-widest">Important Info</p>
                  </div>
                  {['Payment required to confirm booking', 'Cancellable up to 7 days before', 'Landlord will contact you to finalize'].map(item => (
                    <p key={item} className="text-xs text-blue-700 dark:text-blue-300/80 flex items-start gap-1.5">
                      <span className="mt-0.5 flex-shrink-0">•</span> {item}
                    </p>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
