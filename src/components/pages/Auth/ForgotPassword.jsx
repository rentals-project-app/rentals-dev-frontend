import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, ArrowLeft, CheckCircle2, ShieldQuestion, ShieldCheck, Fingerprint, Sparkles } from 'lucide-react';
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
  `;
  document.head.appendChild(el);
};
injectStyles();

export default function ForgotPassword() {
  const navigate = useNavigate();
  const { notify } = useNotification();
  const { t } = useLanguage();
  const { theme } = useTheme();

  const [email, setEmail] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resetLink, setResetLink] = useState(null);
  const [sessionToken, setSessionToken] = useState(null);

  const isDark = theme === 'dark';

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
    } catch {
      notify('Connection error. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleProceed = (useDevOtp = false) => {
    navigate('/reset-password', {
      state: { email, sessionToken, devOtp: useDevOtp ? resetLink : null }
    });
  };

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
          style={{ background: '#2563eb' }}
        />
      </div>

      <div className="w-full max-w-[460px] relative z-10 auth-card-anim">
        {/* Main Card */}
        <div 
          className="rounded-[2.5rem] p-10 md:p-12 shadow-2xl border"
          style={{ 
            background: isDark ? '#0f172a' : '#ffffff',
            borderColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.05)'
          }}
        >
          {!isSubmitted ? (
            <>
              {/* Header Icon */}
              <div className="flex justify-center mb-8">
                <div 
                  className="w-20 h-20 rounded-full flex items-center justify-center relative"
                  style={{ background: isDark ? 'rgba(37,99,235,0.15)' : 'rgba(37,99,235,0.08)' }}
                >
                  <ShieldQuestion size={40} className="text-blue-600 dark:text-blue-400" />
                </div>
              </div>

              {/* Titles */}
              <div className="text-center mb-10">
                <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white mb-3 tracking-tight">
                  {t('ForgotPasswordTitle') || 'Forgot Password?'}
                </h1>
                <p className="text-slate-500 dark:text-slate-400 font-medium leading-relaxed max-w-[280px] mx-auto text-sm">
                  {t('EnterEmailForOTP') || 'No worries! Enter your email and we\'ll send you an OTP code to reset.'}
                </p>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest ml-1">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@company.com"
                      className="clean-input w-full py-4 pl-12 pr-4 rounded-2xl border text-sm font-medium bg-slate-50 dark:bg-slate-800/50 dark:border-slate-700 dark:text-white"
                      required
                    />
                  </div>
                </div>

                <div className="pt-2 space-y-4">
                  <button
                    type="submit"
                    disabled={loading}
                    className="btn-hover-effect w-full py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-blue-500/20 disabled:opacity-70"
                  >
                    {loading ? (
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <>
                        <Sparkles size={18} />
                        <span>Send OTP Code</span>
                      </>
                    )}
                  </button>

                  <div className="text-center">
                    <Link to="/login" className="inline-flex items-center gap-2 text-sm font-bold text-slate-400 hover:text-blue-600 transition-colors">
                      <ArrowLeft size={16} />
                      Back to Sign In
                    </Link>
                  </div>
                </div>
              </form>
            </>
          ) : (
            /* Success state mirroring the visual identity */
            <div className="text-center py-4">
              <div className="w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-8"
                style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)' }}>
                <CheckCircle2 size={48} className="text-emerald-600 animate-bounce" />
              </div>
              <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white mb-3 tracking-tight">Check Your Inbox</h1>
              <p className="text-slate-500 dark:text-slate-400 font-medium mb-10 text-sm leading-relaxed">
                Code sent to <span className="text-blue-600 font-bold">{email}</span>. Please enter it below to proceed.
              </p>

              <div className="space-y-4">
                <button
                  onClick={() => handleProceed(false)}
                  className="btn-hover-effect w-full py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-bold text-sm"
                >
                  Enter OTP Code
                </button>

                {resetLink && (
                  <button
                    onClick={() => handleProceed(true)}
                    className="w-full py-3 text-xs font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-500/10 rounded-xl border border-emerald-100 dark:border-emerald-500/20"
                  >
                    ⚡ Auto-fill Code (Dev Mode)
                  </button>
                )}

                <button onClick={() => setIsSubmitted(false)} className="text-xs font-bold text-slate-400 hover:text-slate-600 transition-colors">
                  Didn't receive code? Try again
                </button>
              </div>
            </div>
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
                  Verification codes are encrypted and expire in 10 minutes. We never share your account details.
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
