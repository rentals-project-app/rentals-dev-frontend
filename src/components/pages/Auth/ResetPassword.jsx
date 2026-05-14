import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { Lock, Eye, EyeOff, CheckCircle2, ShieldCheck, KeyRound, ArrowRight } from 'lucide-react';
import { useNotification } from '../../../context/NotificationContext';
import { useLanguage } from '../../../i18n/LanguageContext';
import config from '../../../config/config';

const injectStyles = () => {
  if (document.getElementById('lux-aether-styles')) return;
  const el = document.createElement('style');
  el.id = 'lux-aether-styles';
  el.textContent = `
    @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;900&family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&display=swap');

    :root {
      --lux-primary: #d4af37;
      --lux-primary-hover: #f1c40f;
      --lux-bg: #030712;
      --lux-card: rgba(15, 23, 42, 0.4);
      --lux-border: rgba(255, 255, 255, 0.08);
      --lux-text: #f8fafc;
      --lux-text-muted: #94a3b8;
    }

    .aether-page {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: var(--lux-bg);
      font-family: 'Plus Jakarta Sans', sans-serif;
      padding: 2rem;
      position: relative;
      overflow: hidden;
      color: var(--lux-text);
    }

    .aether-bg {
      position: absolute;
      inset: 0;
      z-index: 0;
      background: radial-gradient(circle at 20% 30%, rgba(30, 58, 138, 0.4) 0%, transparent 40%),
                  radial-gradient(circle at 80% 70%, rgba(88, 28, 135, 0.4) 0%, transparent 40%),
                  radial-gradient(circle at 50% 50%, rgba(15, 23, 42, 1) 0%, rgba(3, 7, 18, 1) 100%);
    }

    .orb {
      position: absolute;
      border-radius: 50%;
      filter: blur(100px);
      z-index: 1;
      opacity: 0.5;
      animation: drift 20s infinite alternate ease-in-out;
    }

    .orb-1 { width: 500px; height: 500px; background: rgba(59, 130, 246, 0.15); top: -100px; left: -100px; }
    .orb-2 { width: 600px; height: 600px; background: rgba(147, 51, 234, 0.15); bottom: -150px; right: -150px; animation-delay: -5s; }

    @keyframes drift {
      from { transform: translate(0, 0) scale(1); }
      to { transform: translate(100px, 50px) scale(1.1); }
    }

    .aether-card {
      width: 100%;
      max-width: 480px;
      background: var(--lux-card);
      backdrop-filter: blur(60px) saturate(180%);
      -webkit-backdrop-filter: blur(60px) saturate(180%);
      border: 1px solid var(--lux-border);
      border-radius: 2.5rem;
      padding: 3rem;
      position: relative;
      z-index: 10;
      box-shadow: 0 40px 100px -20px rgba(0, 0, 0, 0.6);
      animation: card-appear 1s cubic-bezier(0.16, 1, 0.3, 1);
    }

    @keyframes card-appear {
      from { opacity: 0; transform: translateY(30px) scale(0.98); }
      to { opacity: 1; transform: translateY(0) scale(1); }
    }

    .step-indicator {
      display: flex;
      justify-content: center;
      gap: 0.5rem;
      margin-bottom: 2.5rem;
    }

    .step-dot {
      height: 4px;
      border-radius: 2px;
      background: rgba(255, 255, 255, 0.1);
      transition: all 0.5s ease;
    }

    .step-dot.active {
      width: 24px;
      background: var(--lux-primary);
    }

    .step-dot.inactive {
      width: 8px;
    }

    .card-header {
      text-align: center;
      margin-bottom: 2.5rem;
    }

    .card-icon-box {
      width: 64px;
      height: 64px;
      background: rgba(59, 130, 246, 0.1);
      border: 1px solid rgba(59, 130, 246, 0.2);
      border-radius: 18px;
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 1.5rem;
      color: #3b82f6;
    }

    .card-header h2 {
      font-family: 'Playfair Display', serif;
      font-size: 1.75rem;
      font-weight: 900;
      color: #fff;
      margin-bottom: 0.5rem;
    }

    .card-header p {
      font-size: 0.85rem;
      color: var(--lux-text-muted);
      line-height: 1.5;
    }

    .otp-container {
      display: flex;
      justify-content: center;
      gap: 0.75rem;
      margin-bottom: 2rem;
    }

    .otp-input {
      width: 48px;
      height: 60px;
      background: rgba(255, 255, 255, 0.03);
      border: 1px solid rgba(255, 255, 255, 0.08);
      border-radius: 12px;
      text-align: center;
      font-size: 1.5rem;
      font-weight: 800;
      color: #fff;
      transition: all 0.3s ease;
    }

    .otp-input:focus {
      background: rgba(255, 255, 255, 0.06);
      border-color: var(--lux-primary);
      box-shadow: 0 0 15px rgba(212, 175, 55, 0.1);
      outline: none;
    }

    .aether-input-group {
      margin-bottom: 1.25rem;
    }

    .aether-label {
      display: block;
      font-size: 0.7rem;
      font-weight: 700;
      color: #64748b;
      text-transform: uppercase;
      letter-spacing: 0.1em;
      margin-bottom: 0.5rem;
      margin-left: 0.5rem;
    }

    .aether-input-wrapper {
      position: relative;
    }

    .aether-input {
      width: 100%;
      background: rgba(255, 255, 255, 0.03);
      border: 1px solid rgba(255, 255, 255, 0.08);
      border-radius: 1.25rem;
      padding: 1rem 1rem 1rem 3.5rem;
      color: #fff;
      font-size: 0.9rem;
      transition: all 0.3s ease;
    }

    .aether-input:focus {
      border-color: var(--lux-primary);
      outline: none;
    }

    .aether-icon {
      position: absolute;
      left: 1.25rem;
      top: 50%;
      transform: translateY(-50%);
      color: #475569;
    }

    .aether-eye {
      position: absolute;
      right: 1.25rem;
      top: 50%;
      transform: translateY(-50%);
      color: #475569;
      cursor: pointer;
    }

    .strength-meter {
      display: flex;
      gap: 4px;
      margin-top: 0.75rem;
      padding: 0 0.5rem;
    }

    .strength-bar {
      height: 3px;
      flex: 1;
      border-radius: 2px;
      background: rgba(255, 255, 255, 0.05);
      transition: all 0.3s ease;
    }

    .aether-btn-primary {
      width: 100%;
      background: linear-gradient(135deg, #d4af37 0%, #b8860b 100%);
      border: none;
      border-radius: 1.25rem;
      padding: 1.1rem;
      color: #000;
      font-size: 0.9rem;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      cursor: pointer;
      margin-top: 1.5rem;
      transition: all 0.4s ease;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.75rem;
    }

    .aether-btn-primary:disabled { opacity: 0.4; cursor: not-allowed; }

    .aether-btn-primary:not(:disabled):hover {
      transform: translateY(-2px);
      box-shadow: 0 10px 20px rgba(212, 175, 55, 0.2);
    }

    .success-box {
      text-align: center;
      animation: scale-up 0.6s cubic-bezier(0.16, 1, 0.3, 1);
    }

    @keyframes scale-up {
      from { opacity: 0; transform: scale(0.9); }
      to { opacity: 1; transform: scale(1); }
    }

    .spinner {
      width: 18px;
      height: 18px;
      border: 2px solid rgba(0,0,0,0.1);
      border-top-color: #000;
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
    }

    @keyframes spin {
      to { transform: rotate(360deg); }
    }
  `;
  document.head.appendChild(el);
};

const ResetPassword = () => {
  injectStyles();
  const location = useLocation();
  const navigate = useNavigate();
  const { notify } = useNotification();
  const { t } = useLanguage();
  
  const [step, setStep] = useState(1);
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

  const strengthScore = [
    password.length >= 6,
    /[A-Z]/.test(password),
    /[a-z]/.test(password),
    /[0-9]/.test(password)
  ].filter(Boolean).length;

  const isMatch = password && confirmPassword && password === confirmPassword;
  const isStrong = strengthScore === 4;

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
    const char = value.slice(-1);
    if (char && isNaN(char)) return;
    const newOtp = [...otpArray];
    newOtp[index] = char;
    setOtpArray(newOtp);
    if (char !== '' && index < 5) inputRefs.current[index + 1].focus();
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otpArray[index] && index > 0) {
      const newOtp = [...otpArray];
      newOtp[index - 1] = '';
      setOtpArray(newOtp);
      inputRefs.current[index - 1].focus();
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    const finalOtp = otpArray.join('');
    if (finalOtp.length !== 6) return notify('Please enter the full 6-digit code', 'error');
    setLoading(true);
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
        notify(data.message || 'Invalid OTP', 'error');
      }
    } catch (err) {
      notify('Connection error', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`${config.API_BASE_URL}/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resetToken, password, confirmPassword }),
      });
      if (res.ok) {
        setStep(3);
        notify('Password updated securely!', 'success');
        setTimeout(() => navigate('/login'), 3000);
      } else {
        const data = await res.json();
        notify(data.message || 'Error resetting password', 'error');
      }
    } catch (err) {
      notify('Connection error', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="aether-page">
      <div className="aether-bg">
        <div className="orb orb-1" />
        <div className="orb orb-2" />
      </div>

      <div className="aether-card">
        <div className="step-indicator">
          {[1, 2, 3].map(s => (
            <div key={s} className={`step-dot ${step === s ? 'active' : 'inactive'}`} />
          ))}
        </div>

        {step === 1 && (
          <div className="animate-in fade-in slide-in-from-right-4 duration-500">
            <div className="card-header">
              <div className="card-icon-box"><KeyRound size={32} /></div>
              <h2>Verify Identity</h2>
              <p>Enter the 6-digit code sent to <br/><span className="text-white font-bold">{email}</span></p>
            </div>

            <form onSubmit={handleVerifyOtp}>
              <div className="otp-container">
                {otpArray.map((digit, i) => (
                  <input
                    key={i}
                    ref={el => inputRefs.current[i] = el}
                    type="text"
                    value={digit}
                    onChange={e => handleOtpChange(i, e.target.value)}
                    onKeyDown={e => handleOtpKeyDown(i, e)}
                    className="otp-input"
                    maxLength={1}
                  />
                ))}
              </div>

              <button type="submit" disabled={loading} className="aether-btn-primary">
                {loading ? <div className="spinner mx-auto" /> : (
                  <>Verify Code <ArrowRight size={18} /></>
                )}
              </button>
            </form>
          </div>
        )}

        {step === 2 && (
          <div className="animate-in fade-in slide-in-from-right-4 duration-500">
            <div className="card-header">
              <div className="card-icon-box"><ShieldCheck size={32} /></div>
              <h2>Secure Account</h2>
              <p>Create a strong new password to protect your rentals.</p>
            </div>

            <form onSubmit={handleResetPassword}>
              <div className="aether-input-group">
                <label className="aether-label">New Password</label>
                <div className="aether-input-wrapper">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="aether-input"
                    required
                  />
                  <Lock className="aether-icon" size={20} />
                  <div onClick={() => setShowPassword(!showPassword)} className="aether-eye">
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </div>
                </div>
                <div className="strength-meter">
                  {[1, 2, 3, 4].map(i => (
                    <div key={i} className={`strength-bar ${strengthScore >= i ? (strengthScore === 4 ? '!bg-emerald-500' : '!bg-amber-500') : ''}`} />
                  ))}
                </div>
              </div>

              <div className="aether-input-group">
                <label className="aether-label">Confirm Password</label>
                <div className="aether-input-wrapper">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={e => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className={`aether-input ${confirmPassword ? (isMatch ? '!border-emerald-500/50' : '!border-rose-500/50') : ''}`}
                    required
                  />
                  <Lock className="aether-icon" size={20} />
                </div>
              </div>

              <button type="submit" disabled={loading || !isMatch || !isStrong} className="aether-btn-primary">
                {loading ? <div className="spinner mx-auto" /> : 'Secure Access'}
              </button>
            </form>
          </div>
        )}

        {step === 3 && (
          <div className="success-box">
            <div className="success-icon"><CheckCircle2 size={48} /></div>
            <div className="card-header">
              <h2>Success!</h2>
              <p>Your password has been updated securely. Redirecting you shortly...</p>
            </div>
            <Link to="/login" className="aether-btn-primary no-underline">
              Sign In Now
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default ResetPassword;
