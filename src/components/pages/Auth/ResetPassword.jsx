import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { Lock, Eye, EyeOff, CheckCircle2, AlertCircle, ShieldCheck, KeyRound, ArrowRight, ArrowLeft, RefreshCw } from 'lucide-react';
import { useNotification } from '../../../context/NotificationContext';
import { useLanguage } from '../../../i18n/LanguageContext';
import config from '../../../config/config';

const ResetPassword = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { notify } = useNotification();
  const { t } = useLanguage();
  
  const [step, setStep] = useState(1); // 1: OTP, 2: New Password, 3: Success
  const [email, setEmail] = useState('');
  const [sessionToken, setSessionToken] = useState('');
  const [resetToken, setResetToken] = useState('');
  
  const [otpArray, setOtpArray] = useState(['', '', '', '', '', '']);
  const inputRefs = useRef([]);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Password matching logic
  const isMatch = password && confirmPassword && password === confirmPassword;
  const hasMinLength = password.length >= 6;
  const hasUpperCase = /[A-Z]/.test(password);
  const hasLowerCase = /[a-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const isStrong = hasMinLength && hasUpperCase && hasLowerCase && hasNumber;
  const strengthScore = [hasMinLength, hasUpperCase, hasLowerCase, hasNumber].filter(Boolean).length;

  useEffect(() => {
    if (!location.state?.email || !location.state?.sessionToken) {
      navigate('/forgot-password');
    } else {
      setEmail(location.state.email);
      setSessionToken(location.state.sessionToken);
      if (location.state.devOtp) {
        const devOtp = location.state.devOtp.toString();
        const newArray = [...otpArray];
        for (let i = 0; i < devOtp.length && i < 6; i++) {
          newArray[i] = devOtp[i];
        }
        setOtpArray(newArray);
      }
    }
  }, [location, navigate]);

  const handleOtpChange = (index, value) => {
    if (value.length > 1) {
      const pastedData = value.replace(/\D/g, '').slice(0, 6);
      if (!pastedData) return;
      const newOtp = [...otpArray];
      for (let i = 0; i < pastedData.length; i++) {
        if (index + i < 6) newOtp[index + i] = pastedData[i];
      }
      setOtpArray(newOtp);
      const nextIndex = Math.min(index + pastedData.length, 5);
      inputRefs.current[nextIndex].focus();
      return;
    }

    const char = value.slice(-1);
    if (char && isNaN(char)) return;

    const newOtp = [...otpArray];
    newOtp[index] = char;
    setOtpArray(newOtp);

    if (char !== '' && index < 5) {
      inputRefs.current[index + 1].focus();
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace') {
      if (!otpArray[index] && index > 0) {
        const newOtp = [...otpArray];
        newOtp[index - 1] = '';
        setOtpArray(newOtp);
        inputRefs.current[index - 1].focus();
      }
    } else if (e.key === 'ArrowLeft' && index > 0) {
      inputRefs.current[index - 1].focus();
    } else if (e.key === 'ArrowRight' && index < 5) {
      inputRefs.current[index + 1].focus();
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    const finalOtp = otpArray.join('');
    if (finalOtp.length !== 6) {
      return notify(t('EnterOTP') || "Please enter the complete 6-digit OTP code.", 'error');
    }
    setLoading(true);
    setError('');

    try {
      const res = await fetch(`${config.API_BASE_URL}/auth/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionToken, otp: finalOtp }),
      });

      const data = await res.json();
      if (res.ok && data.resetToken) {
        setResetToken(data.resetToken);
        setStep(2);
      } else {
        notify(data.message || t('InvalidOTP') || 'Invalid or expired OTP', 'error');
      }
    } catch (err) {
      notify('Connection error. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!isMatch) return setError("Passwords don't match");
    if (!isStrong) return setError('Password must be 6+ characters with uppercase, lowercase, and number');

    setLoading(true);
    setError('');

    try {
      const res = await fetch(`${config.API_BASE_URL}/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resetToken, password, confirmPassword }),
      });

      const data = await res.json();
      if (res.ok) {
        setStep(3);
        notify(t('PasswordResetSuccess') || 'Your password has been updated securely.', 'success');
        setTimeout(() => navigate('/login'), 5000);
      } else {
        notify(data.message || 'Error resetting password', 'error');
      }
    } catch (err) {
      notify('Connection error. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 relative overflow-hidden font-sans">
      {/* Premium Background Effects */}
      <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-blue-600/10 rounded-full blur-[140px] animate-pulse" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] bg-purple-600/10 rounded-full blur-[140px] animate-pulse delay-1000" />
      
      <div className="w-full max-w-md relative z-10">
        {/* Progress Dots */}
        <div className="flex justify-center gap-3 mb-8">
          {[1, 2, 3].map((s) => (
            <div 
              key={s}
              className={`h-1.5 rounded-full transition-all duration-500 ${
                step === s ? 'w-8 bg-blue-500' : 'w-2 bg-white/10'
              }`}
            />
          ))}
        </div>

        <div className="bg-white/5 backdrop-blur-3xl border border-white/10 rounded-[3rem] shadow-2xl shadow-black/80 overflow-hidden relative group">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-blue-500/30 to-transparent" />
          
          <div className="p-8 md:p-10">
            {step === 1 && (
              <div className="animate-in fade-in slide-in-from-right-4 duration-500">
                <div className="flex flex-col items-center text-center mb-10">
                  <div className="w-20 h-20 bg-blue-600/20 rounded-3xl flex items-center justify-center mb-6 ring-1 ring-blue-500/20 shadow-inner group-hover:scale-110 transition-transform duration-500">
                    <KeyRound size={40} className="text-blue-400" />
                  </div>
                  <h1 className="text-3xl font-black text-white tracking-tight mb-3">{t('VerifyOTP') || 'Verify OTP'}</h1>
                  <p className="text-slate-400 font-medium leading-relaxed">
                    {t('EmailSentDesc') || "We've sent a code to"} <span className="text-blue-400 font-bold">{email}</span>
                  </p>
                </div>

                {error && (
                  <div className="mb-6 p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl text-rose-400 text-sm font-bold flex items-center gap-3 animate-in shake duration-300">
                    <AlertCircle size={18} />
                    {error}
                  </div>
                )}

                <form onSubmit={handleVerifyOtp} className="space-y-8">
                  <div className="flex justify-center gap-2 sm:gap-3">
                    {otpArray.map((digit, index) => (
                      <input
                        key={index}
                        ref={(el) => inputRefs.current[index] = el}
                        type="text"
                        required
                        value={digit}
                        onChange={(e) => handleOtpChange(index, e.target.value)}
                        onKeyDown={(e) => handleOtpKeyDown(index, e)}
                        className="w-12 h-16 bg-white/5 border border-white/10 rounded-2xl text-center text-white font-black text-2xl focus:outline-none focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500/50 transition-all"
                        style={{ caretColor: 'transparent' }}
                      />
                    ))}
                  </div>

                  <button 
                    type="submit"
                    disabled={loading}
                    className="w-full bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-black py-4 rounded-2xl shadow-xl shadow-blue-900/20 transition-all active:scale-[0.98] flex items-center justify-center gap-3 group"
                  >
                    {loading ? (
                      <RefreshCw size={20} className="animate-spin" />
                    ) : (
                      <>
                        Continue to Reset
                        <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                      </>
                    )}
                  </button>

                  <p className="text-center">
                    <button 
                      type="button" 
                      onClick={() => navigate('/forgot-password')}
                      className="text-slate-500 hover:text-white font-bold text-xs transition-colors flex items-center justify-center gap-2 mx-auto"
                    >
                      <ArrowLeft size={14} />
                      Wrong email? Go back
                    </button>
                  </p>
                </form>
              </div>
            )}

            {step === 2 && (
              <div className="animate-in fade-in slide-in-from-right-4 duration-500">
                <div className="flex flex-col items-center text-center mb-10">
                  <div className="w-20 h-20 bg-purple-600/20 rounded-3xl flex items-center justify-center mb-6 ring-1 ring-purple-500/20 shadow-inner group-hover:scale-110 transition-transform duration-500">
                    <ShieldCheck size={40} className="text-purple-400" />
                  </div>
                  <h1 className="text-3xl font-black text-white tracking-tight mb-3">{t('ResetPasswordTitle') || 'New Password'}</h1>
                  <p className="text-slate-400 font-medium leading-relaxed">
                    {t('ResetPasswordSubtitle') || 'OTP Verified! Now secure your account with a new password.'}
                  </p>
                </div>

                {error && (
                  <div className="mb-6 p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl text-rose-400 text-sm font-bold flex items-center gap-3 anim-in scale-in-95">
                    <AlertCircle size={18} />
                    {error}
                  </div>
                )}

                <form onSubmit={handleResetPassword} className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">New Password</label>
                    <div className="relative group">
                      <Lock size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-purple-400 transition-colors" />
                      <input 
                        type={showPassword ? 'text' : 'password'} 
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-12 text-white placeholder:text-slate-700 focus:outline-none focus:ring-4 focus:ring-purple-500/10 focus:border-purple-500/50 transition-all text-sm font-medium" 
                      />
                      <button 
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white transition-colors"
                      >
                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                    {password && (
                      <div className="mt-2 space-y-1.5 px-1">
                        <div className="flex gap-1">
                          <div className={`h-1 flex-1 rounded-full transition-colors ${strengthScore >= 1 ? (strengthScore === 4 ? 'bg-emerald-500' : 'bg-amber-500') : 'bg-white/10'}`} />
                          <div className={`h-1 flex-1 rounded-full transition-colors ${strengthScore >= 2 ? (strengthScore === 4 ? 'bg-emerald-500' : 'bg-amber-500') : 'bg-white/10'}`} />
                          <div className={`h-1 flex-1 rounded-full transition-colors ${strengthScore >= 3 ? (strengthScore === 4 ? 'bg-emerald-500' : 'bg-amber-500') : 'bg-white/10'}`} />
                          <div className={`h-1 flex-1 rounded-full transition-colors ${strengthScore >= 4 ? 'bg-emerald-500' : 'bg-white/10'}`} />
                        </div>
                        <div className="space-y-0.5 text-[10px] font-bold">
                          <p className={hasMinLength ? 'text-emerald-500' : 'text-slate-500'}>{hasMinLength ? '✓' : '○'} 6+ characters</p>
                          <p className={hasUpperCase ? 'text-emerald-500' : 'text-slate-500'}>{hasUpperCase ? '✓' : '○'} Uppercase letter</p>
                          <p className={hasLowerCase ? 'text-emerald-500' : 'text-slate-500'}>{hasLowerCase ? '✓' : '○'} Lowercase letter</p>
                          <p className={hasNumber ? 'text-emerald-500' : 'text-slate-500'}>{hasNumber ? '✓' : '○'} Number</p>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Confirm Password</label>
                    <div className="relative group">
                      <Lock size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-purple-400 transition-colors" />
                      <input 
                        type={showPassword ? 'text' : 'password'} 
                        required
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="••••••••"
                        className={`w-full bg-white/5 border rounded-2xl py-4 pl-12 pr-4 text-white placeholder:text-slate-700 focus:outline-none transition-all text-sm font-medium ${
                          confirmPassword ? (isMatch ? 'border-emerald-500/50 focus:ring-emerald-500/10' : 'border-rose-500/50 focus:ring-rose-500/10') : 'border-white/10 focus:ring-purple-500/10 focus:border-purple-500/50'
                        }`} 
                      />
                      {confirmPassword && (
                        <div className="absolute right-4 top-1/2 -translate-y-1/2">
                          {isMatch ? <CheckCircle2 size={18} className="text-emerald-400" /> : <AlertCircle size={18} className="text-rose-400" />}
                        </div>
                      )}
                    </div>
                  </div>

                  <button 
                    type="submit"
                    disabled={loading || !isMatch || !isStrong}
                    className="w-full bg-purple-600 hover:bg-purple-500 disabled:opacity-30 text-white font-black py-4 rounded-2xl shadow-xl shadow-purple-900/20 transition-all active:scale-[0.98] flex items-center justify-center gap-3"
                  >
                    {loading ? (
                      <RefreshCw size={20} className="animate-spin" />
                    ) : (
                      'Secure My Account'
                    )}
                  </button>
                </form>
              </div>
            )}

            {step === 3 && (
              <div className="flex flex-col items-center text-center animate-in zoom-in-95 duration-700">
                <div className="w-24 h-24 bg-emerald-600/20 rounded-full flex items-center justify-center mb-8 ring-8 ring-emerald-500/5 relative">
                  <div className="absolute inset-0 bg-emerald-500/20 rounded-full animate-ping" />
                  <CheckCircle2 size={56} className="text-emerald-400 relative z-10" />
                </div>
                <h2 className="text-4xl font-black text-white tracking-tight mb-4">You're All Set!</h2>
                <p className="text-slate-400 font-medium leading-relaxed mb-10 max-w-[280px]">
                  Your password has been updated securely. Redirecting you to login...
                </p>
                
                <div className="w-full space-y-4">
                  <Link 
                    to="/login"
                    className="w-full bg-white text-slate-950 font-black py-4 rounded-2xl hover:bg-blue-50 transition-all flex items-center justify-center gap-3 group"
                  >
                    Sign In Now
                    <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                  </Link>
                  <p className="text-slate-600 text-xs font-bold uppercase tracking-widest">
                    Protecting your rentals 24/7
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
        
        {/* Footer */}
        <p className="mt-10 text-center text-slate-700 font-bold text-[10px] uppercase tracking-[0.2em]">
          &copy; 2024 Rentals Dev &bull; Encrypted Session
        </p>
      </div>
    </div>
  );
};

export default ResetPassword;
