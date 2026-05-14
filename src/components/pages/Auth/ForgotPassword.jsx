import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, ArrowLeft, CheckCircle2, ShieldQuestion } from 'lucide-react';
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
      max-width: 440px;
      background: var(--lux-card);
      backdrop-filter: blur(60px) saturate(180%);
      -webkit-backdrop-filter: blur(60px) saturate(180%);
      border: 1px solid var(--lux-border);
      border-radius: 2.5rem;
      padding: 3.5rem 3rem;
      position: relative;
      z-index: 10;
      box-shadow: 0 40px 100px -20px rgba(0, 0, 0, 0.6);
      animation: card-appear 1s cubic-bezier(0.16, 1, 0.3, 1);
    }

    @keyframes card-appear {
      from { opacity: 0; transform: translateY(30px) scale(0.98); }
      to { opacity: 1; transform: translateY(0) scale(1); }
    }

    .card-header {
      text-align: center;
      margin-bottom: 2.5rem;
    }

    .card-icon-box {
      width: 72px;
      height: 72px;
      background: rgba(59, 130, 246, 0.1);
      border: 1px solid rgba(59, 130, 246, 0.2);
      border-radius: 20px;
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 1.5rem;
      color: #3b82f6;
      box-shadow: 0 10px 20px rgba(0, 0, 0, 0.2);
    }

    .card-header h2 {
      font-family: 'Playfair Display', serif;
      font-size: 2rem;
      font-weight: 900;
      color: #fff;
      margin-bottom: 0.75rem;
    }

    .card-header p {
      font-size: 0.9rem;
      color: var(--lux-text-muted);
      line-height: 1.6;
    }

    .aether-input-group {
      margin-bottom: 1.5rem;
    }

    .aether-label {
      display: block;
      font-size: 0.75rem;
      font-weight: 700;
      color: #64748b;
      text-transform: uppercase;
      letter-spacing: 0.1em;
      margin-bottom: 0.5rem;
      margin-left: 0.75rem;
    }

    .aether-input-wrapper {
      position: relative;
    }

    .aether-input {
      width: 100%;
      background: rgba(255, 255, 255, 0.03);
      border: 1px solid rgba(255, 255, 255, 0.08);
      border-radius: 1.25rem;
      padding: 1.1rem 1.1rem 1.1rem 3.5rem;
      color: #fff;
      font-size: 0.95rem;
      font-weight: 500;
      transition: all 0.3s ease;
    }

    .aether-input:focus {
      background: rgba(255, 255, 255, 0.06);
      border-color: var(--lux-primary);
      box-shadow: 0 0 20px rgba(212, 175, 55, 0.1);
      outline: none;
    }

    .aether-icon {
      position: absolute;
      left: 1.25rem;
      top: 50%;
      transform: translateY(-50%);
      color: #475569;
    }

    .aether-btn-primary {
      width: 100%;
      background: linear-gradient(135deg, #d4af37 0%, #b8860b 100%);
      border: none;
      border-radius: 1.25rem;
      padding: 1.1rem;
      color: #000;
      font-size: 0.95rem;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      cursor: pointer;
      margin-top: 1rem;
      transition: all 0.4s ease;
      box-shadow: 0 10px 20px rgba(0, 0, 0, 0.2);
    }

    .aether-btn-primary:hover {
      transform: translateY(-2px);
      box-shadow: 0 15px 30px rgba(212, 175, 55, 0.3);
    }

    .aether-footer {
      margin-top: 2rem;
      text-align: center;
    }

    .back-link {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      color: var(--lux-text-muted);
      font-size: 0.85rem;
      font-weight: 700;
      text-decoration: none;
      transition: color 0.3s ease;
    }

    .back-link:hover {
      color: #fff;
    }

    .success-box {
      text-align: center;
      animation: success-appear 0.6s cubic-bezier(0.16, 1, 0.3, 1);
    }

    @keyframes success-appear {
      from { opacity: 0; transform: scale(0.95); }
      to { opacity: 1; transform: scale(1); }
    }

    .success-icon {
      width: 80px;
      height: 80px;
      background: rgba(16, 185, 129, 0.1);
      border: 1px solid rgba(16, 185, 129, 0.2);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 2rem;
      color: #10b981;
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

const ForgotPassword = () => {
  injectStyles();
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
      state: { email, sessionToken, devOtp: useDevOtp ? resetLink : null } 
    });
  };

  return (
    <div className="aether-page">
      <div className="aether-bg">
        <div className="orb orb-1" />
        <div className="orb orb-2" />
      </div>

      <div className="aether-card">
        {!isSubmitted ? (
          <>
            <div className="card-header">
              <div className="card-icon-box">
                <ShieldQuestion size={36} />
              </div>
              <h2>Forgot Password?</h2>
              <p>Enter your email and we'll send you an OTP code to reset your access.</p>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="aether-input-group">
                <label className="aether-label">Email Address</label>
                <div className="aether-input-wrapper">
                  <input 
                    type="email" 
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="aether-input"
                  />
                  <Mail className="aether-icon" size={20} />
                </div>
              </div>

              <button type="submit" disabled={loading} className="aether-btn-primary">
                {loading ? <div className="spinner mx-auto" /> : 'Send OTP Code'}
              </button>

              <div className="aether-footer">
                <Link to="/login" className="back-link">
                  <ArrowLeft size={16} /> Back to Login
                </Link>
              </div>
            </form>
          </>
        ) : (
          <div className="success-box">
            <div className="success-icon">
              <CheckCircle2 size={40} />
            </div>
            <div className="card-header">
              <h2>Check Your Email</h2>
              <p>We've sent a 6-digit OTP code to <br/><span className="text-white font-bold">{email}</span></p>
            </div>
            
            <button 
              onClick={() => handleProceed(false)}
              className="aether-btn-primary mb-4"
            >
              Enter OTP Code
            </button>

            {resetLink && (
              <button 
                onClick={() => handleProceed(true)}
                className="aether-btn-primary !bg-emerald-600 !text-white mb-4"
                style={{ background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' }}
              >
                Auto-fill OTP (Dev Mode)
              </button>
            )}
            
            <button 
              onClick={() => setIsSubmitted(false)}
              className="text-slate-500 hover:text-white font-bold text-sm transition-colors mt-4"
            >
              Didn't receive code? Try again
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ForgotPassword;
