import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ChevronLeft, Calendar, Users, CheckCircle, ArrowRight } from 'lucide-react';
import config from '../../../config/config';

export default function PublicBookingForm() {
  const navigate = useNavigate();
  const { id } = useParams();
  
  const notify = (msg, type) => console.log(`[${type}] ${msg}`);

  const [step, setStep] = useState(1); // 1: Booking Details, 2: Guest Info, 3: Confirm
  const [room, setRoom] = useState(null);
  const [loading, setLoading] = useState(true);

  const [bookingData, setBookingData] = useState({
    checkInDate: new Date().toISOString().split('T')[0],
    checkOutDate: '',
    guests: 1,
    name: '',
    email: '',
    phone: '',
    message: '',
  });

  // Fetch room details
  useEffect(() => {
    const fetchRoom = async () => {
      try {
        setLoading(true);
        console.log('Fetching room:', id);
        const token = localStorage.getItem('token');
        const headers = token ? { 'Authorization': `Bearer ${token}` } : {};
        
        const url = `${config.API_BASE_URL}/rooms/${id}`;
        console.log('API URL:', url);
        
        const res = await fetch(url, { headers });
        console.log('Response status:', res.status);
        
        if (res.ok) {
          const data = await res.json();
          console.log('Room data:', data);
          setRoom(data.item || data);
        } else {
          console.error('Failed to fetch room:', res.status, res.statusText);
          // Create mock room for testing if API fails
          setRoom({
            id: id,
            room_number: 'A-101',
            rent_price: 450,
            deposit: 900,
            floor: 1,
            type: 'small',
            building_name: 'Sample Building',
            cover_image: null
          });
        }
      } catch (err) {
        console.error('Error fetching room:', err);
        // Use mock data as fallback
        setRoom({
          id: id,
          room_number: 'A-101',
          rent_price: 450,
          deposit: 900,
          floor: 1,
          type: 'small',
          building_name: 'Sample Building',
          cover_image: null
        });
      } finally {
        setLoading(false);
      }
    };
    fetchRoom();
  }, [id]);

  const handleDateChange = (field, value) => {
    setBookingData(prev => ({ ...prev, [field]: value }));
  };

  const handleGuestChange = (field, value) => {
    setBookingData(prev => ({ ...prev, [field]: value }));
  };

  const handleNextStep = () => {
    if (step === 1) {
      if (!bookingData.checkInDate || !bookingData.checkOutDate) {
        notify('Please select check-in and check-out dates', 'error');
        return;
      }
      if (new Date(bookingData.checkOutDate) <= new Date(bookingData.checkInDate)) {
        notify('Check-out date must be after check-in date', 'error');
        return;
      }
      setStep(2);
    } else if (step === 2) {
      if (!bookingData.name || !bookingData.email || !bookingData.phone) {
        notify('Please fill in all guest details', 'error');
        return;
      }
      setStep(3);
    }
  };

  const handleSubmitBooking = async () => {
    try {
      const bookingPayload = {
        room_id: room.id,
        check_in_date: bookingData.checkInDate,
        check_out_date: bookingData.checkOutDate,
        guest_name: bookingData.name,
        guest_email: bookingData.email,
        guest_phone: bookingData.phone,
        guest_count: bookingData.guests,
        message: bookingData.message,
      };

      // Try to submit as authenticated user or as public inquiry
      const token = localStorage.getItem('token');
      const endpoint = token ? `${config.API_BASE_URL}/bookings` : `${config.API_BASE_URL}/bookings/inquiry`;
      const headers = {
        'Content-Type': 'application/json',
        ...(token && { 'Authorization': `Bearer ${token}` })
      };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers,
        body: JSON.stringify(bookingPayload)
      });

      if (res.ok) {
        notify('Booking request submitted successfully!', 'success');
        setTimeout(() => navigate('/browse'), 2000);
      } else {
        const data = await res.json();
        notify(data.message || 'Failed to submit booking', 'error');
      }
    } catch (err) {
      console.error(err);
      notify('Error submitting booking', 'error');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading booking form...</p>
        </div>
      </div>
    );
  }

  if (!room) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-slate-900">
        <header className="bg-white dark:bg-slate-800 shadow-sm sticky top-0 z-40">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center">
            <Link to="/browse" className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-blue-600 font-medium">
              <ChevronLeft className="w-5 h-5" /> Back to Browse
            </Link>
          </div>
        </header>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-center">
          <p className="text-gray-600 dark:text-gray-400 mb-4">Room not found. Please try again.</p>
          <Link to="/browse" className="inline-block text-blue-600 hover:underline font-medium">
            Return to Browse
          </Link>
        </div>
      </div>
    );
  }

  const checkInDate = new Date(bookingData.checkInDate);
  const checkOutDate = new Date(bookingData.checkOutDate);
  const nights = Math.ceil((checkOutDate - checkInDate) / (1000 * 60 * 60 * 24));
  const rentPerNight = (Number(room.rent_price) || 0) / 30; // Assuming monthly rent
  const totalRent = Math.max(0, nights) * rentPerNight;
  const deposit = Number(room.deposit) || 0;
  const totalAmount = totalRent + deposit;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900">
      {/* Header */}
      <header className="bg-white dark:bg-slate-800 shadow-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center">
          <Link to={`/room/${id}`} className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-blue-600 font-medium">
            <ChevronLeft className="w-5 h-5" /> Back to Room
          </Link>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Form Section */}
          <div className="lg:col-span-2">
            <div className="bg-white dark:bg-slate-800 rounded-xl p-6 sm:p-8 shadow-md">
              {/* Progress */}
              <div className="mb-8">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${step >= 1 ? 'bg-blue-600 text-white' : 'bg-gray-200 dark:bg-slate-700 text-gray-600 dark:text-gray-400'}`}>
                      1
                    </div>
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Booking Dates</span>
                  </div>
                  <div className={`flex-1 h-1 mx-2 ${step >= 2 ? 'bg-blue-600' : 'bg-gray-200 dark:bg-slate-700'}`} />
                  <div className="flex items-center gap-2">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${step >= 2 ? 'bg-blue-600 text-white' : 'bg-gray-200 dark:bg-slate-700 text-gray-600 dark:text-gray-400'}`}>
                      2
                    </div>
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Guest Details</span>
                  </div>
                  <div className={`flex-1 h-1 mx-2 ${step >= 3 ? 'bg-blue-600' : 'bg-gray-200 dark:bg-slate-700'}`} />
                  <div className="flex items-center gap-2">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${step >= 3 ? 'bg-blue-600 text-white' : 'bg-gray-200 dark:bg-slate-700 text-gray-600 dark:text-gray-400'}`}>
                      3
                    </div>
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Confirm</span>
                  </div>
                </div>
              </div>

              {/* Step 1: Booking Dates */}
              {step === 1 && (
                <div className="space-y-6">
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Select Your Dates</h2>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        <Calendar className="w-4 h-4 inline mr-2" />
                        Check-in Date
                      </label>
                      <input
                        type="date"
                        value={bookingData.checkInDate}
                        onChange={(e) => handleDateChange('checkInDate', e.target.value)}
                        min={new Date().toISOString().split('T')[0]}
                        className="w-full px-4 py-2 border border-gray-200 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        <Calendar className="w-4 h-4 inline mr-2" />
                        Check-out Date
                      </label>
                      <input
                        type="date"
                        value={bookingData.checkOutDate}
                        onChange={(e) => handleDateChange('checkOutDate', e.target.value)}
                        min={bookingData.checkInDate}
                        className="w-full px-4 py-2 border border-gray-200 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      <Users className="w-4 h-4 inline mr-2" />
                      Number of Guests
                    </label>
                    <select
                      value={bookingData.guests}
                      onChange={(e) => handleDateChange('guests', parseInt(e.target.value))}
                      className="w-full px-4 py-2 border border-gray-200 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                    >
                      {[1, 2, 3, 4, 5].map(n => (
                        <option key={n} value={n}>{n} {n === 1 ? 'Guest' : 'Guests'}</option>
                      ))}
                    </select>
                  </div>

                  <div className="pt-4 flex gap-4">
                    <button
                      onClick={handleNextStep}
                      className="flex-1 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold transition flex items-center justify-center gap-2"
                    >
                      Continue <ArrowRight className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              )}

              {/* Step 2: Guest Details */}
              {step === 2 && (
                <div className="space-y-6">
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Guest Information</h2>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      placeholder="Your full name"
                      value={bookingData.name}
                      onChange={(e) => handleGuestChange('name', e.target.value)}
                      className="w-full px-4 py-2 border border-gray-200 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      placeholder="your@email.com"
                      value={bookingData.email}
                      onChange={(e) => handleGuestChange('email', e.target.value)}
                      className="w-full px-4 py-2 border border-gray-200 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      placeholder="+855 (12) 345-6789"
                      value={bookingData.phone}
                      onChange={(e) => handleGuestChange('phone', e.target.value)}
                      className="w-full px-4 py-2 border border-gray-200 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Additional Message
                    </label>
                    <textarea
                      placeholder="Any special requests or questions?"
                      value={bookingData.message}
                      onChange={(e) => handleGuestChange('message', e.target.value)}
                      className="w-full px-4 py-2 border border-gray-200 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 outline-none h-24 resize-none"
                    />
                  </div>

                  <div className="pt-4 flex gap-4">
                    <button
                      onClick={() => setStep(1)}
                      className="flex-1 py-3 border border-gray-300 dark:border-slate-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-700 font-semibold transition"
                    >
                      Back
                    </button>
                    <button
                      onClick={handleNextStep}
                      className="flex-1 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold transition flex items-center justify-center gap-2"
                    >
                      Review Booking <ArrowRight className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              )}

              {/* Step 3: Confirm Booking */}
              {step === 3 && (
                <div className="space-y-6">
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Confirm Your Booking</h2>
                  
                  {/* Booking Summary */}
                  <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4 space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-700 dark:text-gray-300">Room:</span>
                      <span className="font-semibold text-gray-900 dark:text-white">{room.building_name} - {room.room_number}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-700 dark:text-gray-300">Check-in:</span>
                      <span className="font-semibold text-gray-900 dark:text-white">{new Date(bookingData.checkInDate).toLocaleDateString()}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-700 dark:text-gray-300">Check-out:</span>
                      <span className="font-semibold text-gray-900 dark:text-white">{new Date(bookingData.checkOutDate).toLocaleDateString()}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-700 dark:text-gray-300">Duration:</span>
                      <span className="font-semibold text-gray-900 dark:text-white">{nights} {nights === 1 ? 'night' : 'nights'}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-700 dark:text-gray-300">Guests:</span>
                      <span className="font-semibold text-gray-900 dark:text-white">{bookingData.guests}</span>
                    </div>
                  </div>

                  {/* Guest Info */}
                  <div className="bg-gray-50 dark:bg-slate-700 rounded-lg p-4 space-y-2">
                    <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Guest Information</h3>
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">Name:</span>
                      <span className="text-gray-900 dark:text-white">{bookingData.name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">Email:</span>
                      <span className="text-gray-900 dark:text-white">{bookingData.email}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">Phone:</span>
                      <span className="text-gray-900 dark:text-white">{bookingData.phone}</span>
                    </div>
                  </div>

                  <div className="pt-4 flex gap-4">
                    <button
                      onClick={() => setStep(2)}
                      className="flex-1 py-3 border border-gray-300 dark:border-slate-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-700 font-semibold transition"
                    >
                      Back
                    </button>
                    <button
                      onClick={handleSubmitBooking}
                      className="flex-1 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 font-semibold transition flex items-center justify-center gap-2"
                    >
                      <CheckCircle className="w-5 h-5" /> Submit Booking
                    </button>
                  </div>

                  <p className="text-xs text-gray-500 dark:text-gray-400 text-center">
                    By submitting, you agree to our booking terms and conditions.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Sidebar: Booking Summary */}
          <div className="lg:col-span-1">
            <div className="sticky top-20 bg-white dark:bg-slate-800 rounded-xl p-6 shadow-md space-y-4">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">Booking Summary</h3>

              {/* Room Card */}
              <div className="border border-gray-200 dark:border-slate-700 rounded-lg p-4">
                {room.cover_image && (
                  <img
                    src={`${config.IMAGE_BASE_URL}/${room.cover_image}`}
                    alt={room.room_number}
                    className="w-full h-32 object-cover rounded mb-3"
                  />
                )}
                <p className="font-semibold text-gray-900 dark:text-white">{room.building_name}</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Room {room.room_number}</p>
              </div>

              {/* Price Breakdown */}
              <div className="space-y-2 pb-4 border-b border-gray-200 dark:border-slate-700">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400">Price per night:</span>
                  <span className="text-gray-900 dark:text-white">${rentPerNight.toFixed(2)}</span>
                </div>
                {nights > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600 dark:text-gray-400">{nights} nights:</span>
                    <span className="text-gray-900 dark:text-white">${totalRent.toFixed(2)}</span>
                  </div>
                )}
                {deposit > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600 dark:text-gray-400">Deposit:</span>
                    <span className="text-gray-900 dark:text-white">${deposit.toFixed(2)}</span>
                  </div>
                )}
              </div>

              {/* Total */}
              <div className="flex justify-between items-center">
                <span className="text-lg font-bold text-gray-900 dark:text-white">Total:</span>
                <span className="text-2xl font-bold text-blue-600">${totalAmount.toFixed(2)}</span>
              </div>

              {/* Info Box */}
              <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg text-sm text-gray-700 dark:text-gray-300">
                <p className="font-semibold mb-2">ℹ️ Important Info</p>
                <ul className="space-y-1 text-xs">
                  <li>• Payment required to confirm booking</li>
                  <li>• Cancellation available up to 7 days before</li>
                  <li>• Landlord will contact you to finalize</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
