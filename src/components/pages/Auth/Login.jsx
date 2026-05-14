import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, Building2, ShieldCheck, Globe, Headphones, Send } from 'lucide-react';
import { GoogleLogin } from '@react-oauth/google';
import { useUser } from '../../../context/UserContext';
import { useLanguage } from '../../../i18n/LanguageContext';
import { useNotification } from '../../../context/NotificationContext';

const injectStyles = () => {
  if (document.getElementById('lux-guardian-styles')) return;
  const el = document.createElement('style');
  el.id = 'lux-guardian-styles';
  el.textContent = `
    @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;900&family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&display=swap');

    :root {
      --guard-primary: #d4af37;
      --guard-bg: #030712;
      --guard-card: rgba(255, 255, 255, 0.03);
      --guard-border: rgba(255, 255, 255, 0.12);
      --guard-text: #ffffff;
      --guard-muted: #94a3b8;
    }

    .guardian-page {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: url('/assets/images/luxury-bg.png') center/cover no-repeat fixed;
      font-family: 'Plus Jakarta Sans', sans-serif;
      padding: 3rem;
      position: relative;
      overflow-x: hidden;
    }

    .guardian-page::before {
      content: '';
      position: absolute;
      inset: 0;
      background: radial-gradient(circle at center, rgba(3, 7, 18, 0.4) 0%, rgba(3, 7, 18, 0.85) 100%);
      z-index: 1;
    }

    .guardian-container {
      width: 100%;
      max-width: 1050px;
      display: flex;
      align-items: stretch;
      gap: 5rem;
      position: relative;
      z-index: 10;
      animation: guardian-appear 1s cubic-bezier(0.16, 1, 0.3, 1);
    }

    @keyframes guardian-appear {
      from { opacity: 0; transform: translateY(40px) scale(0.95); }
      to { opacity: 1; transform: translateY(0) scale(1); }
    }

    .guardian-card {
      flex: 1;
      max-width: 480px;
      background: var(--guard-card);
      backdrop-filter: blur(80px) saturate(200%);
      -webkit-backdrop-filter: blur(80px) saturate(200%);
      border: 1px solid var(--guard-border);
      border-radius: 3rem;
      padding: 2rem;
      box-shadow: 0 50px 100px -20px rgba(0, 0, 0, 0.6), inset 0 0 20px rgba(255, 255, 255, 0.05);
      position: relative;
      overflow: hidden;
    }

    .guardian-card::after {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 2px;
      background: linear-gradient(90deg, transparent, rgba(212, 175, 55, 0.5), transparent);
    }

    .brand-header {
      text-align: center;
      margin-bottom: 1rem;
    }

    .brand-icon-box {
      width: 48px;
      height: 48px;
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 1rem;
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 1rem;
      color: var(--guard-primary);
      box-shadow: 0 10px 20px rgba(0, 0, 0, 0.3);
    }

    .brand-header h1 {
      font-family: 'Playfair Display', serif;
      font-size: 2rem;
      font-weight: 900;
      color: #fff;
      margin-bottom: 0.25rem;
    }

    .brand-header p {
      font-size: 0.9rem;
      color: var(--guard-muted);
      font-weight: 500;
      letter-spacing: 0.02em;
    }

    .input-field {
      margin-bottom: 1rem;
    }

    .field-label {
      display: block;
      font-size: 0.7rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.15em;
      color: var(--guard-muted);
      margin-bottom: 0.5rem;
      margin-left: 0.75rem;
    }

    .input-wrapper {
      position: relative;
    }

    .guard-input {
      width: 100%;
      background: rgba(255, 255, 255, 0.05);
      backdrop-filter: blur(20px);
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 1.25rem;
      padding: 1.1rem 1.1rem 1.1rem 3.5rem;
      color: #fff;
      font-size: 0.95rem;
      transition: all 0.3s ease;
    }

    .guard-input:focus {
      background: rgba(255, 255, 255, 0.08);
      border-color: var(--guard-primary);
      box-shadow: 0 0 20px rgba(212, 175, 55, 0.15);
      outline: none;
    }

    .guard-icon {
      position: absolute;
      left: 1.25rem;
      top: 50%;
      transform: translateY(-50%);
      color: #64748b;
      transition: color 0.3s ease;
    }

    .guard-input:focus + .guard-icon {
      color: var(--guard-primary);
    }

    .eye-btn {
      position: absolute;
      right: 1.25rem;
      top: 50%;
      transform: translateY(-50%);
      color: #64748b;
      cursor: pointer;
      transition: color 0.3s ease;
    }

    .eye-btn:hover { color: #fff; }

    .forgot-link {
      display: block;
      text-align: right;
      font-size: 0.75rem;
      font-weight: 700;
      color: var(--guard-primary);
      text-decoration: none;
      margin-top: 0.75rem;
      transition: opacity 0.3s ease;
    }

    .forgot-link:hover { opacity: 0.8; }

    .btn-submit {
      width: 100%;
      background: linear-gradient(135deg, #d4af37 0%, #b8860b 100%);
      border: none;
      border-radius: 1.25rem;
      padding: 0.9rem;
      color: #000;
      font-size: 0.85rem;
      font-weight: 900;
      text-transform: uppercase;
      letter-spacing: 0.15em;
      cursor: pointer;
      margin-top: 0.5rem;
      transition: all 0.4s ease;
      box-shadow: 0 15px 30px rgba(0, 0, 0, 0.3);
    }

    .btn-submit:hover {
      transform: translateY(-2px);
      box-shadow: 0 20px 40px rgba(184, 134, 11, 0.3);
    }

    .divider {
      margin: 1rem 0;
      display: flex;
      align-items: center;
      gap: 1.5rem;
      color: #4b5563;
      font-size: 0.7rem;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.2em;
    }

    .divider::before,
    .divider::after {
      content: '';
      flex: 1;
      height: 1px;
      background: rgba(255, 255, 255, 0.05);
    }

    .footer-text {
      margin-top: 1rem;
      text-align: center;
      font-size: 0.8rem;
      color: var(--guard-muted);
    }

    .footer-text a {
      color: #fff;
      font-weight: 800;
      text-decoration: none;
      margin-left: 0.75rem;
      border-bottom: 1px solid rgba(255, 255, 255, 0.2);
      transition: all 0.3s ease;
    }

    .footer-text a:hover {
      color: var(--guard-primary);
      border-color: var(--guard-primary);
    }

    .info-card {
      flex: 1;
      background: transparent;
      padding: 2rem;
      display: flex;
      flex-direction: column;
      justify-content: center;
      position: relative;
      animation: info-appear 1.2s cubic-bezier(0.16, 1, 0.3, 1);
    }

    @keyframes info-appear {
      from { opacity: 0; transform: translateX(-40px); }
      to { opacity: 1; transform: translateX(0); }
    }

    .info-card h2 {
      font-family: 'Playfair Display', serif;
      font-size: 3.2rem;
      font-weight: 900;
      line-height: 1.1;
      margin-bottom: 2rem;
      background: linear-gradient(135deg, #fff 0%, #d4af37 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }

    .info-card p {
      color: var(--guard-muted);
      font-size: 1.15rem;
      line-height: 1.7;
      margin-bottom: 3rem;
      font-weight: 400;
    }

    .feature-list {
      display: flex;
      flex-direction: column;
      gap: 2rem;
    }

    .feature-item {
      display: flex;
      align-items: center;
      gap: 1.25rem;
      color: #fff;
      font-weight: 600;
      font-size: 1rem;
    }

    .feature-icon {
      color: var(--guard-primary);
      filter: drop-shadow(0 0 8px rgba(212, 175, 55, 0.3));
    }

    @media (max-width: 1100px) {
      .guardian-page {
        justify-content: center;
        padding-right: 2rem;
      }
      .guardian-container {
        flex-direction: column;
        max-width: 480px;
        gap: 2rem;
      }
      .info-card {
        display: none;
      }
    }

    .loader {
      width: 20px;
      height: 20px;
      border: 2px solid rgba(0,0,0,0.1);
      border-top-color: #000;
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
    }

    @keyframes spin { to { transform: rotate(360deg); } }
  `;
  document.head.appendChild(el);
};

const Login = () => {
  injectStyles();
  const { login, googleLogin } = useUser();
  const { t } = useLanguage();
  const { notify } = useNotification();
  const navigate = useNavigate();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const result = await login(email, password);
      if (result.success) {
        const role = result.user?.roles?.[0]?.toLowerCase() || '';
        navigate(role.includes('tenant') ? '/tenant' : '/dashboard');
      } else {
        notify(t('InvalidCredentials') || 'Invalid email or password', 'error');
      }
    } catch (err) {
      notify(t('ErrorOccurred') || 'An error occurred. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    setLoading(true);
    try {
      const result = await googleLogin(credentialResponse.credential);
      if (result.success) {
        const role = result.user?.roles?.[0]?.toLowerCase() || '';
        navigate(role.includes('tenant') ? '/tenant' : '/dashboard');
      } else {
        notify(result.message, 'error');
      }
    } catch (err) {
      notify('An unexpected error occurred during Google sign in.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="guardian-page">
      <div className="guardian-container">
        <div className="info-card">
          <h2>Luxury Living Redefined</h2>
          <p>Experience the next level of property management. Your sanctuary awaits in our exclusive global portfolio.</p>
          
          <div className="feature-list">
            <div className="feature-item">
              <ShieldCheck className="feature-icon" size={24} />
              <span>Institutional Grade Security</span>
            </div>
            <div className="feature-item">
              <Globe className="feature-icon" size={24} />
              <span>Global Property Portfolio</span>
            </div>
            <div className="feature-item">
              <Headphones className="feature-icon" size={24} />
              <span>24/7 Elite Concierge Support</span>
            </div>
          </div>
        </div>

        <div className="guardian-card">
          <div className="brand-header">
            <div className="brand-icon-box">
              <Building2 size={32} />
            </div>
            <h1>Rent Flow</h1>
            <p>Premium Property Access</p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="input-field">
              <label className="field-label">Email Address</label>
              <div className="input-wrapper">
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Input your mail"
                  className="guard-input"
                  required
                />
                <Mail className="guard-icon" size={20} />
              </div>
            </div>

            <div className="input-field">
              <label className="field-label">Password</label>
              <div className="input-wrapper">
                <input 
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="guard-input"
                  required
                />
                <Lock className="guard-icon" size={20} />
                <div onClick={() => setShowPassword(!showPassword)} className="eye-btn">
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </div>
              </div>
              <Link to="/forgot-password" className="forgot-link">Recover Credentials</Link>
            </div>

            <button type="submit" disabled={loading} className="btn-submit">
              {loading ? <div className="loader mx-auto" /> : 'Sign In Now'}
            </button>

            <div className="divider">Corporate Sign In</div>

            <div className="flex flex-col items-center gap-4 w-full">
              <GoogleLogin
                onSuccess={handleGoogleSuccess}
                onError={() => notify('Google authentication failed', 'error')}
                theme="filled_black"
                size="large"
                shape="pill"
                width="380"
                text="continue_with"
              />
              
              <a 
                href="https://t.me/phearunhoeung" 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 w-full py-3 bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/20 rounded-full text-blue-400 text-sm font-bold transition-all duration-300"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M20.665 3.717l-17.73 6.837c-1.21.486-1.203 1.161-.222 1.462l4.552 1.42l10.532-6.645c.498-.303.953-.14.579.192l-8.533 7.701l-.332 4.965c.487 0 .702-.223.974-.486l2.338-2.27l4.862 3.592c.896.494 1.54.239 1.763-.832l3.19-15.038c.327-1.312-.504-1.91-1.365-1.503z" fill="currentColor"/>
                </svg>
                Contact via Telegram
              </a>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;
