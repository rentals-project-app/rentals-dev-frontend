import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Calendar, Users, DollarSign, ArrowRight, ChevronLeft } from 'lucide-react';

export default function BookingForm() {
  const navigate = useNavigate();
  const location = useLocation();
  const room = location.state?.room;

  const [formData, setFormData] = useState({
    checkIn: new Date().toISOString().split('T')[0],
    duration: '12', 
    guests: 1,
  });

  useEffect(() => {
    if (!room) {
      navigate('/tenant/scan');
    }
  }, [room, navigate]);

  if (!room) return null;

  const rentAmount = Number(room.price) || 0;
  const depositAmount = rentAmount; // Standard 1 month deposit
  const totalDue = rentAmount + depositAmount;

  const handleProceed = () => {
    navigate('/tenant/payment', { 
        state: { 
            bookingData: {
                room_id: room.id,
                room_number: room.room_number,
                check_in_date: formData.checkIn,
                guests: formData.guests,
                total_price: totalDue,
                rent_amount: rentAmount,
                deposit_amount: depositAmount
            }
        } 
    });
  };

  return (
    <div className="bg-slate-50 dark:bg-slate-900 min-h-screen p-5 transition-colors pb-20">
      <div className="flex items-center gap-4 mb-6">
        <button onClick={() => navigate(-1)} className="w-10 h-10 bg-white dark:bg-slate-800 rounded-full flex items-center justify-center text-slate-600 dark:text-slate-300 shadow-sm">
            <ChevronLeft size={20} />
        </button>
        <h1 className="text-2xl font-black text-slate-800 dark:text-white uppercase tracking-tight">Book Room {room.room_number}</h1>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-700 p-6 space-y-6 transition-colors">
        
        {/* Check-in Date */}
        <div className="space-y-2">
          <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest leading-none">Check-in Date</label>
          <div className="relative">
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-600">
              <Calendar size={20} />
            </div>
            <input 
              type="date" 
              value={formData.checkIn}
              onChange={e => setFormData({ ...formData, checkIn: e.target.value })}
              className="w-full pl-12 pr-4 py-4 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-700 rounded-2xl outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 text-slate-800 dark:text-slate-200 font-bold transition-all"
            />
          </div>
        </div>

        {/* Guest Count */}
        <div className="space-y-2">
          <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest leading-none">Number of Guests</label>
          <div className="relative">
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-600">
              <Users size={20} />
            </div>
            <select 
              value={formData.guests}
              onChange={e => setFormData({ ...formData, guests: parseInt(e.target.value) })}
              className="w-full pl-12 pr-4 py-4 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-700 rounded-2xl outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 text-slate-800 dark:text-slate-200 font-bold transition-all appearance-none"
            >
              {[1, 2, 3, 4].map(num => (
                <option key={num} value={num} className="dark:bg-slate-800">{num} {num === 1 ? 'Guest' : 'Guests'}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Duration */}
        <div className="space-y-3">
          <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest leading-none">Lease Duration</label>
          <div className="grid grid-cols-2 gap-3">
            {[6, 12].map(months => (
              <button
                key={months}
                onClick={e => { e.preventDefault(); setFormData({ ...formData, duration: months.toString() }) }}
                className={`py-4 rounded-2xl font-black uppercase tracking-widest text-[10px] border transition-all ${
                  formData.duration === months.toString()
                    ? 'bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-500/30'
                    : 'bg-white dark:bg-slate-800 border-slate-100 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700'
                }`}
              >
                {months} Months
              </button>
            ))}
          </div>
        </div>

      </div>

      <div className="mt-6 bg-white dark:bg-slate-800 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-700 p-6 transition-colors overflow-hidden relative">
        <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-50 dark:bg-emerald-500/5 rounded-bl-[100px] -z-0"></div>
        <h3 className="font-black text-slate-800 dark:text-white flex items-center gap-2 mb-6 uppercase tracking-widest text-xs relative">
          <DollarSign size={18} className="text-emerald-500" /> Payment Summary
        </h3>
        
        <div className="space-y-4 text-sm relative">
          <div className="flex justify-between text-slate-500 dark:text-slate-400 font-bold">
            <span>First Month Rent</span>
            <span className="text-slate-800 dark:text-white">${rentAmount.toLocaleString()}</span>
          </div>
          <div className="flex justify-between text-slate-500 dark:text-slate-400 font-bold">
            <span>Security Deposit (1 month)</span>
            <span className="text-slate-800 dark:text-white">${depositAmount.toLocaleString()}</span>
          </div>
          <div className="pt-5 border-t border-slate-100 dark:border-slate-700/50 flex justify-between items-center">
            <span className="font-black text-slate-800 dark:text-white uppercase tracking-widest text-xs">Total Due Today</span>
            <span className="text-3xl font-black text-blue-600 dark:text-blue-400 tracking-tighter">${totalDue.toLocaleString()}</span>
          </div>
        </div>
      </div>

      <button 
        onClick={handleProceed}
        className="mt-8 w-full bg-blue-600 text-white font-black uppercase tracking-widest py-5 rounded-3xl shadow-xl shadow-blue-600/30 active:scale-95 transition-all flex items-center justify-center gap-3"
      >
        <span>Proceed to Payment</span> <ArrowRight size={20} />
      </button>
    </div>
  );
}
