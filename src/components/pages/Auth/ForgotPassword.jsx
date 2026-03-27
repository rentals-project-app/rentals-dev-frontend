import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, ArrowLeft, CheckCircle2, ShieldQuestion } from 'lucide-react';
import { useNotification } from '../../../context/NotificationContext';
import { useLanguage } from '../../../i18n/LanguageContext';
import config from '../../../config/config';

const ForgotPassword = () => {
  const navigate = useNavigate();
  const { notify } = useNotification();
  const { t } = useLanguage();
  const [email, setEmail] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resetLink, setResetLink] = useState(null);
  const [sessionToken, setSessionToken] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const res = await fetch(`${config.API_BASE_URL}/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      
      const data = await res.json();
      if (res.ok) {
        setResetLink(data.resetLink || null);
        setSessionToken(data.sessionToken || null);
        setIsSubmitted(true);
        notify(t('OTPSent') || 'OTP code sent to your email!', 'success');
      } else {
        notify(data.message || 'Error sending reset email', 'error');
      }
    } catch (err) {
      notify('Connection error. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleProceed = (useDevOtp = false) => {
    navigate('/reset-password', { 
      state: { 
        email, 
        sessionToken,
        devOtp: useDevOtp ? resetLink : null 
      } 
    });
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 relative overflow-hidden font-sans">
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/20 rounded-full blur-[120px] animate-pulse" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-600/20 rounded-full blur-[120px] animate-pulse delay-700" />
      
      <div className="w-full max-w-md relative z-10 animate-in fade-in zoom-in duration-700">
        <div className="bg-white/5 backdrop-blur-2xl border border-white/10 rounded-[2.5rem] p-8 md:p-10 shadow-2xl shadow-black/50 overflow-hidden relative group">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-blue-500/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
          
          {!isSubmitted ? (
            <>
              <div className="flex flex-col items-center text-center mb-10">
                <div className="w-20 h-20 bg-blue-600/20 rounded-3xl flex items-center justify-center mb-6 ring-1 ring-blue-500/20 shadow-inner group-hover:scale-110 transition-transform duration-500">
                  <ShieldQuestion size={40} className="text-blue-400" />
                </div>
                <h1 className="text-3xl font-black text-white tracking-tight mb-3">Forgot Password?</h1>
                <p className="text-slate-400 font-medium leading-relaxed max-w-[280px]">
                  No worries! Enter your email and we'll send you an OTP code.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Email Address</label>
                  <div className="relative group">
                    <Mail size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-blue-400 transition-colors" />
                    <input 
                      type="email" 
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white placeholder:text-slate-600 focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500/50 transition-all text-sm font-medium" 
                    />
                  </div>
                </div>

                <button 
                  type="submit"
                  disabled={loading}
                  className="w-full bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-black py-4 rounded-2xl shadow-xl shadow-blue-900/20 transition-all active:scale-[0.98] flex items-center justify-center gap-3 group"
                >
                  {loading ? (
                    <div className="w-5 h-5 border-3 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    'Send OTP Code'
                  )}
                </button>

                <div className="pt-4">
                  <Link 
                    to="/login" 
                    className="flex items-center justify-center gap-2 text-slate-400 hover:text-white font-bold text-sm transition-colors group"
                  >
                    <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
                    Back to Login
                  </Link>
                </div>
              </form>
            </>
          ) : (
            <div className="flex flex-col items-center text-center animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="w-24 h-24 bg-emerald-600/20 rounded-full flex items-center justify-center mb-8 ring-4 ring-emerald-500/10">
                <CheckCircle2 size={56} className="text-emerald-400" />
              </div>
              <h2 className="text-3xl font-black text-white tracking-tight mb-4">Check Your Email</h2>
              <p className="text-slate-400 font-medium leading-relaxed mb-6 max-w-[300px]">
                We've sent a 6-digit OTP code to <span className="text-blue-400 font-bold">{email}</span>
              </p>
              
              <button 
                onClick={() => handleProceed(false)}
                className="w-full bg-blue-600 hover:bg-blue-500 text-white font-black py-4 rounded-2xl shadow-xl shadow-blue-900/20 transition-all active:scale-[0.98] flex items-center justify-center gap-3 mb-4"
              >
                Enter OTP Code
              </button>

              {resetLink && (
                <button 
                  onClick={() => handleProceed(true)}
                  className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-black py-4 rounded-2xl shadow-xl shadow-emerald-900/20 transition-all active:scale-[0.98] flex items-center justify-center gap-3 mb-4"
                >
                  Auto-fill OTP (Dev Mode)
                </button>
              )}
              
              <button 
                onClick={() => setIsSubmitted(false)}
                className="mt-2 text-slate-500 hover:text-blue-400 font-bold text-sm transition-colors"
              >
                Didn't receive code? Try again
              </button>
            </div>
          )}
        </div>
        
        <p className="mt-10 text-center text-slate-600 font-medium text-xs tracking-wide">
          &copy; 2024 Rentals Management System. Secure Access.
        </p>
      </div>
    </div>
  );
};

export default ForgotPassword;
