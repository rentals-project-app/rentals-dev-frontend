import { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { Lock, Eye, EyeOff, CheckCircle2, AlertCircle, ShieldCheck, KeyRound, ArrowRight, ArrowLeft, RefreshCw, Sparkles, Fingerprint } from 'lucide-react';
import { useNotification } from '../../../context/NotificationContext';
import { useLanguage } from '../../../i18n/LanguageContext';
import { useTheme } from '../../../context/ThemeContext';
import config from '../../../config/config';

/* ─── Styles injected once ─── */
const injectStyles = () => {
  if (document.getElementById('auth-styles-v2')) return;
  const el = document.createElement('style');
  el.id = 'auth-styles-v2';
  el.textContent = `
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap');

    @keyframes fadeInScale {
      from { opacity: 0; transform: scale(0.98) translateY(10px); }
      to   { opacity: 1; transform: scale(1) translateY(0); }
    }
    
    .auth-card-anim {
      animation: fadeInScale 0.6s cubic-bezier(0.16, 1, 0.3, 1) both;
    }

    .clean-input {
      transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
    }

    .clean-input:focus {
      border-color: #2563eb;
      box-shadow: 0 0 0 4px rgba(37, 99, 235, 0.1);
    }

    .btn-hover-effect {
      transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
    }

    .btn-hover-effect:hover {
      transform: translateY(-1px);
      filter: brightness(1.05);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
    }

    .strength-bar { transition: width .35s ease, background-color .35s ease; }
  `;
  document.head.appendChild(el);
};
injectStyles();

export default function ResetPassword() {
  const location = useLocation();
  const navigate = useNavigate();
  const { notify } = useNotification();
  const { t } = useLanguage();
  const { theme } = useTheme();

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

  const isDark = theme === 'dark';
  const isMatch = password && confirmPassword && password === confirmPassword;
  const hasMinLength = password.length >= 6;
  const hasUpperCase = /[A-Z]/.test(password);
  const hasLowerCase = /[a-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const isStrong = hasMinLength && hasUpperCase && hasLowerCase && hasNumber;
  const strengthScore = [hasMinLength, hasUpperCase, hasLowerCase, hasNumber].filter(Boolean).length;

  const strengthColor = ['', '#ef4444', '#f59e0b', '#10b981', '#059669'][strengthScore];

  useEffect(() => {
    if (!location.state?.email || !location.state?.sessionToken) {
      navigate('/forgot-password');
    } else {
      setEmail(location.state.email);
      setSessionToken(location.state.sessionToken);
      if (location.state.devOtp) {
        const devOtp = location.state.devOtp.toString();
        const newArray = [...otpArray];
        for (let i = 0; i < devOtp.length && i < 6; i++) newArray[i] = devOtp[i];
        setOtpArray(newArray);
      }
    }
  }, [location, navigate]);

  const handleOtpChange = (index, value) => {
    if (value.length > 1) {
      const pasted = value.replace(/\D/g, '').slice(0, 6);
      if (!pasted) return;
      const newOtp = [...otpArray];
      for (let i = 0; i < pasted.length; i++) {
        if (index + i < 6) newOtp[index + i] = pasted[i];
      }
      setOtpArray(newOtp);
      inputRefs.current[Math.min(index + pasted.length, 5)]?.focus();
      return;
    }
    const char = value.slice(-1);
    if (char && isNaN(char)) return;
    const newOtp = [...otpArray];
    newOtp[index] = char;
    setOtpArray(newOtp);
    if (char !== '' && index < 5) inputRefs.current[index + 1]?.focus();
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace') {
      if (!otpArray[index] && index > 0) {
        const newOtp = [...otpArray];
        newOtp[index - 1] = '';
        setOtpArray(newOtp);
        inputRefs.current[index - 1]?.focus();
      }
    } else if (e.key === 'ArrowLeft' && index > 0) {
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowRight' && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    const finalOtp = otpArray.join('');
    if (finalOtp.length !== 6) return notify(t('EnterOTP') || 'Please enter the complete 6-digit OTP', 'error');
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
    } catch {
      notify('Connection error. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!isMatch) return setError("Passwords don't match");
    if (!isStrong) return setError('Password must be 6+ chars with uppercase, lowercase, and number');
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
        notify(t('PasswordResetSuccess') || 'Password updated!', 'success');
        setTimeout(() => navigate('/login'), 4000);
      } else {
        notify(data.message || 'Error resetting password', 'error');
      }
    } catch {
      notify('Connection error. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const stepLabels = ['Verify OTP', 'New Password', 'Complete'];

  return (
    <div
      className="min-h-screen flex items-center justify-center p-6 transition-colors duration-500"
      style={{ 
        fontFamily: "'Inter', sans-serif", 
        background: isDark ? '#020617' : '#f1f5f9' 
      }}
    >
      {/* Background Decor */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div 
          className="absolute -top-[10%] -left-[10%] w-[40%] h-[40%] rounded-full blur-[120px] opacity-20"
          style={{ background: step === 3 ? '#059669' : '#2563eb' }}
        />
      </div>

      <div className="w-full max-w-[460px] relative z-10 auth-card-anim">
        
        {/* Step progress dots */}
        <div className="flex justify-center gap-3 mb-8">
          {stepLabels.map((_, i) => (
            <div 
              key={i} 
              className={`h-1.5 rounded-full transition-all duration-500 ${step > i ? 'w-8 bg-blue-600' : 'w-2 bg-slate-300 dark:bg-slate-700'}`}
              style={{ background: step > i ? (step === 3 ? '#059669' : '#2563eb') : undefined }}
            />
          ))}
        </div>

        {/* Main Card */}
        <div 
          className="rounded-[2.5rem] p-10 md:p-12 shadow-2xl border"
          style={{ 
            background: isDark ? '#0f172a' : '#ffffff',
            borderColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.05)'
          }}
        >
          {/* ── STEP 1: OTP ── */}
          {step === 1 && (
            <>
              <div className="flex justify-center mb-8">
                <div className="w-20 h-20 rounded-full flex items-center justify-center relative shadow-inner"
                  style={{ background: isDark ? 'rgba(37,99,235,0.15)' : 'rgba(37,99,235,0.08)' }}>
                  <KeyRound size={40} className="text-blue-600 dark:text-blue-400" />
                </div>
              </div>

              <div className="text-center mb-10">
                <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white mb-3 tracking-tight">Verify OTP</h1>
                <p className="text-slate-500 dark:text-slate-400 font-medium text-sm">
                  We sent a 6-digit code to <span className="text-blue-600 font-bold">{email}</span>
                </p>
              </div>

              <form onSubmit={handleVerifyOtp} className="space-y-8">
                <div className="flex justify-center gap-2">
                  {otpArray.map((digit, index) => (
                    <input
                      key={index}
                      ref={(el) => inputRefs.current[index] = el}
                      type="text"
                      className="w-11 h-16 rounded-2xl text-center font-black text-2xl border bg-slate-50 dark:bg-slate-800/50 dark:border-slate-700 dark:text-white clean-input"
                      value={digit}
                      onChange={(e) => handleOtpChange(index, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(index, e)}
                    />
                  ))}
                </div>

                <div className="space-y-4">
                  <button type="submit" disabled={loading}
                    className="btn-hover-effect w-full py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-bold text-sm shadow-lg shadow-blue-500/20 disabled:opacity-70 flex items-center justify-center gap-2">
                    {loading ? <RefreshCw size={18} className="animate-spin" /> : <>Verify Code <ArrowRight size={18} /></>}
                  </button>
                  <div className="text-center">
                    <Link to="/forgot-password" size={14} className="text-sm font-bold text-slate-400 hover:text-blue-600 transition-colors flex items-center justify-center gap-1.5">
                      <ArrowLeft size={16} /> Wrong email?
                    </Link>
                  </div>
                </div>
              </form>
            </>
          )}

          {/* ── STEP 2: New Password ── */}
          {step === 2 && (
            <>
              <div className="flex justify-center mb-8">
                <div className="w-20 h-20 rounded-full flex items-center justify-center relative shadow-inner"
                  style={{ background: isDark ? 'rgba(37,99,235,0.15)' : 'rgba(37,99,235,0.08)' }}>
                  <ShieldCheck size={40} className="text-blue-600 dark:text-blue-400" />
                </div>
              </div>

              <div className="text-center mb-10">
                <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white mb-3 tracking-tight">New Password</h1>
                <p className="text-slate-500 dark:text-slate-400 font-medium text-sm">OTP verified! Set a secure new password.</p>
              </div>

              <form onSubmit={handleResetPassword} className="space-y-5">
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest ml-1">New Password</label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="clean-input w-full py-4 px-4 rounded-2xl border text-sm font-medium bg-slate-50 dark:bg-slate-800/50 dark:border-slate-700 dark:text-white"
                      required
                    />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors">
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest ml-1">Confirm Password</label>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className="clean-input w-full py-4 px-4 rounded-2xl border text-sm font-medium bg-slate-50 dark:bg-slate-800/50 dark:border-slate-700 dark:text-white"
                    required
                  />
                </div>

                {/* Simplified strength indicator */}
                {password && (
                  <div className="space-y-2 px-1">
                    <div className="flex gap-1.5">
                      {[1,2,3,4].map(i => (
                        <div key={i} className={`h-1 flex-1 rounded-full transition-all ${strengthScore >= i ? '' : 'bg-slate-100 dark:bg-slate-800'}`} style={{background: strengthScore >= i ? strengthColor : undefined}} />
                      ))}
                    </div>
                  </div>
                )}

                <button type="submit" disabled={loading || !isMatch || !isStrong}
                  className="btn-hover-effect w-full py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-bold text-sm shadow-lg shadow-blue-500/20 disabled:opacity-30 flex items-center justify-center gap-2">
                  {loading ? <RefreshCw size={18} className="animate-spin" /> : 'Secure My Account'}
                </button>
              </form>
            </>
          )}

          {/* ── STEP 3: Success ── */}
          {step === 3 && (
            <>
              <div className="flex justify-center mb-8">
                <div className="w-24 h-24 rounded-full flex items-center justify-center relative shadow-inner"
                  style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)' }}>
                  <CheckCircle2 size={52} className="text-emerald-600" />
                </div>
              </div>

              <div className="text-center mb-10">
                <p className="text-xs font-black uppercase tracking-widest text-emerald-600 mb-2">Success</p>
                <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white mb-3 tracking-tight">You're All Set!</h1>
                <p className="text-slate-500 dark:text-slate-400 font-medium text-sm leading-relaxed mb-10">
                  Password updated securely. Redirecting you to sign in...
                </p>
                <Link to="/login"
                  className="btn-hover-effect w-full py-4 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 shadow-xl">
                  Sign In Now <ArrowRight size={18} />
                </Link>
              </div>
            </>
          )}

          {/* Privacy Box */}
          <div 
            className="mt-10 p-5 rounded-2xl border"
            style={{ 
              background: isDark ? 'rgba(37,99,235,0.05)' : '#eff6ff',
              borderColor: isDark ? 'rgba(37,99,235,0.2)' : '#dbeafe'
            }}
          >
            <div className="flex gap-3">
              <ShieldCheck size={20} className="text-blue-500 shrink-0" />
              <div className="space-y-1">
                <p className="text-[11px] font-black uppercase tracking-wider text-blue-600 dark:text-blue-400">
                  Privacy First
                </p>
                <p className="text-[11px] leading-relaxed text-blue-800/70 dark:text-blue-300/60 font-medium">
                  We use bank-grade encryption to protect your data. Your information is never sold to third parties.
                </p>
              </div>
            </div>
          </div>
        </div>

        <p className="mt-8 text-center text-[11px] font-bold text-slate-400 dark:text-slate-600 tracking-widest uppercase">
          © 2026 RentFlow Management System
        </p>
      </div>
    </div>
  );
}
