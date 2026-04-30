import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, User, ArrowRight, LogIn, UserPlus, ShieldCheck } from 'lucide-react';
import { useUser } from '../../../context/UserContext';
import { useLanguage } from '../../../i18n/LanguageContext';
import { useNotification } from '../../../context/NotificationContext';
import config from '../../../config/config';
import logo from '../../../assets/logo.png';

/* ─── Styles Injected ─── */
const injectStyles = () => {
  if (document.getElementById('luxury-unified-styles')) return;
  const el = document.createElement('style');
  el.id = 'luxury-unified-styles';
  el.textContent = `
    @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;0,800;1,700&family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&display=swap');

    :root {
      --lux-bg: #fcfaf7; /* Warm Luxurious Cream */
      --lux-gold: #c19a6b;
      --lux-gold-hover: #a6845c;
      --lux-card: #ffffff;
      --lux-input-bg: #ffffff;
      --lux-accent-blue: #2563eb;
      --lux-text-main: #1a1a1a;
      --lux-text-dim: #666666;
      --lux-border: rgba(0, 0, 0, 0.08);
    }

    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(20px); }
      to { opacity: 1; transform: translateY(0); }
    }

    @keyframes slideIn {
      from { opacity: 0; transform: translateY(10px) scale(0.98); }
      to { opacity: 1; transform: translateY(0) scale(1); }
    }

    .lux-tab-anim {
      animation: slideIn 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    }

    .lux-page {
      background-color: var(--lux-bg);
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      font-family: 'Plus Jakarta Sans', sans-serif;
      padding: 2rem;
      position: relative;
      overflow-x: hidden;
    }

    .lux-container {
      display: flex;
      flex-direction: row;
      align-items: center;
      justify-content: center;
      gap: 5rem;
      max-width: 1100px;
      width: 100%;
      z-index: 1;
      animation: fadeIn 1s ease-out;
    }

    @media (max-width: 1024px) {
      .lux-container {
        flex-direction: column;
        gap: 3rem;
        text-align: center;
      }
    }

    /* LEFT CONTENT */
    .lux-hero {
      flex: 1;
      color: var(--lux-text-main);
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      text-align: left;
    }

    .lux-hero-badge {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      margin-bottom: 2rem;
    }

    .lux-hero-badge .icon-box {
      background: var(--lux-accent-blue);
      padding: 0.5rem;
      border-radius: 8px;
    }

    .lux-hero-badge span {
      text-transform: uppercase;
      font-size: 0.75rem;
      font-weight: 800;
      letter-spacing: 0.15em;
      color: var(--lux-accent-blue);
    }

    .lux-h1 {
      font-family: 'Playfair Display', serif;
      font-size: 4rem;
      line-height: 1.1;
      margin-bottom: 1.5rem;
    }

    .lux-h1 em {
      color: var(--lux-gold);
      font-style: italic;
    }

    .lux-p {
      color: var(--lux-text-dim);
      font-size: 1rem;
      line-height: 1.6;
      max-width: 450px;
      margin-bottom: 3rem;
    }

    /* ORGANIC BLOB IMAGE */
    .lux-image-wrapper {
      position: relative;
      width: 320px;
      height: 320px;
      margin: 1rem 0 0;
    }

    .lux-blob {
      width: 100%;
      height: 100%;
      background: #fff;
      clip-path: url(#blob-clip);
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
      box-shadow: 0 20px 40px rgba(0, 0, 0, 0.4);
    }

    .lux-blob img {
      width: 130%;
      height: 130%;
      object-fit: cover;
    }

    /* FORM CARD */
    .lux-card {
      width: 450px;
      background: var(--lux-card);
      border: 1px solid var(--lux-border);
      border-radius: 40px;
      padding: 3.5rem;
      color: var(--lux-text-main);
      box-shadow: 0 40px 100px rgba(0, 0, 0, 0.08);
    }

    @media (max-width: 480px) {
      .lux-card {
        width: 100%;
        padding: 2rem;
      }
    }

    .lux-card-h2 {
      font-size: 2rem;
      font-weight: 700;
      margin-bottom: 0.5rem;
    }

    .lux-card-p {
      color: var(--lux-text-dim);
      font-size: 0.875rem;
      margin-bottom: 2.5rem;
    }

    .lux-form-group {
      margin-bottom: 1.5rem;
    }

    .lux-label {
      text-transform: uppercase;
      font-size: 0.65rem;
      font-weight: 800;
      letter-spacing: 0.1em;
      color: var(--lux-text-dim);
      display: block;
      margin-bottom: 0.75rem;
      opacity: 0.6;
    }

    .lux-input-wrapper {
      position: relative;
    }

    .lux-input-icon {
      position: absolute;
      left: 1.25rem;
      top: 50%;
      transform: translateY(-50%);
      color: var(--lux-text-dim);
      opacity: 0.4;
    }

    .lux-input {
      width: 100%;
      background: var(--lux-input-bg);
      border: 1px solid var(--lux-border);
      border-radius: 12px;
      padding: 1rem 1rem 1rem 3.5rem;
      color: var(--lux-text-main);
      font-size: 0.95rem;
      transition: all 0.3s ease;
    }

    .lux-input:focus {
      outline: none;
      border-color: var(--lux-gold);
      box-shadow: 0 0 0 4px rgba(193, 154, 107, 0.1);
    }

    .lux-forgot {
      display: block;
      text-align: right;
      color: var(--lux-text-dim);
      font-size: 0.75rem;
      margin-top: 0.75rem;
      text-decoration: none;
      transition: color 0.3s;
      opacity: 0.7;
    }

    .lux-forgot:hover {
      color: var(--lux-accent-blue);
      text-decoration: underline;
    }

    .lux-btn-primary {
      width: 100%;
      background: var(--lux-gold);
      color: #000;
      padding: 1.25rem;
      border: none;
      border-radius: 14px;
      font-weight: 700;
      font-size: 0.875rem;
      text-transform: uppercase;
      letter-spacing: 0.1em;
      margin-top: 2.5rem;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.75rem;
      transition: all 0.3s ease;
    }

    .lux-btn-primary:hover {
      background: var(--lux-gold-hover);
      transform: translateY(-2px);
    }

    .lux-footer-link {
        margin-top: 2rem;
        text-align: center;
        font-size: 0.8rem;
        color: var(--lux-text-dim);
    }

    .lux-footer-link button {
        background: none;
        border: none;
        color: var(--lux-gold);
        font-weight: 700;
        cursor: pointer;
        text-decoration: underline;
    }

    .lux-divider {
      display: flex;
      align-items: center;
      gap: 1rem;
      margin: 1.5rem 0;
      color: var(--lux-text-dim);
      font-size: 0.7rem;
      text-transform: uppercase;
      letter-spacing: 0.12em;
      opacity: 0.6;
    }

    .lux-divider::before, .lux-divider::after {
      content: "";
      flex: 1;
      height: 1px;
      background: var(--lux-border);
      display: block;
    }

    .lux-btn-google {
      width: 100%;
      background: #ffffff;
      border: 1px solid var(--lux-border);
      border-radius: 14px;
      padding: 0.875rem;
      display: flex;
      flex-direction: row;
      align-items: center;
      justify-content: center;
      gap: 0.75rem;
      color: var(--lux-text-main);
      font-weight: 600;
      font-size: 0.875rem;
      cursor: pointer;
      transition: all 0.3s ease;
      margin-top: 0.5rem;
    }

    .lux-btn-google:hover {
      background: #fafafa;
      border-color: rgba(0, 0, 0, 0.15);
      transform: translateY(-1px);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
    }

    .lux-btn-google img, .lux-btn-google svg {
      flex-shrink: 0;
    }

    /* BACKGROUND ORBS */
    .bg-orb {
      position: absolute;
      width: 800px;
      height: 800px;
      background: radial-gradient(circle, rgba(37, 99, 235, 0.04) 0%, transparent 70%);
      border-radius: 50%;
      z-index: 0;
    }
  `;
  document.head.appendChild(el);
};

export default function Login() {
  const { login } = useUser();
  const { t } = useLanguage();
  const { notify } = useNotification();
  const navigate = useNavigate();
  const location = useLocation();

  const [tab, setTab] = useState('login');
  const [formData, setFormData] = useState({ email: '', password: '', name: '', confirmPassword: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    injectStyles();
    if (location.state?.tab === 'register') setTab('register');
  }, [location.state]);

  const handleAuth = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (tab === 'login') {
        const result = await login(formData.email, formData.password);
        if (result?.success) {
          notify(t('LoginSuccess') || 'Welcome back!', 'success');
          const role = result.user?.roles?.[0]?.toLowerCase() || '';
          navigate(role.includes('tenant') ? '/tenant' : '/dashboard');
        } else {
          notify(t('InvalidCredentials') || 'Invalid credentials', 'error');
        }
      } else {
        // Register logic
        if (formData.password !== formData.confirmPassword) {
            notify(t('PasswordsDoNotMatch') || 'Passwords do not match', 'error');
            return;
        }
        const res = await fetch(`${config.API_BASE_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: formData.name, email: formData.email, password: formData.password }),
        });
        if (res.ok) {
            notify('Account created! Please sign in.', 'success');
            setTab('login');
        } else {
            notify('Registration failed', 'error');
        }
      }
    } catch {
      notify(t('AnErrorOccurred') || 'An error occurred', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = () => {
    const url = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${config.GOOGLE_CLIENT_ID}&redirect_uri=${window.location.origin}/auth/google/callback&response_type=code&scope=email%20profile&prompt=consent`;
    window.location.href = url;
  };

  const GoogleSVG = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
    </svg>
  );

  return (
    <div className="lux-page">
      {/* Background Orbs */}
      <div className="bg-orb" style={{ top: '-10%', left: '-10%' }}></div>
      <div className="bg-orb" style={{ bottom: '-10%', right: '-10%' }}></div>

      <div className="lux-container">
        {/* LEFT CONTENT */}
        <div className="lux-hero">
          <div className="lux-hero-badge">
            <div className="icon-box" style={{ background: 'var(--lux-accent-blue)' }}>
              <LogIn size={20} color="#fff" />
            </div>
            <span style={{ color: 'var(--lux-accent-blue)' }}>RentFlow • Elite</span>
          </div>

          <h1 className="lux-h1">
            Redefining the Standard<br />
            of <em>Rental Management.</em>
          </h1>

          <p className="lux-p">
            Empower your property portfolio with the ultimate all-in-one management suite for visionary landlords.
          </p>
        </div>

        {/* RIGHT CARD */}
        <div className="lux-card">
          <h2 className="lux-card-h2" style={{ textAlign: 'center' }}>{tab === 'login' ? 'Sign In' : 'Sign Up'}</h2>
          <p className="lux-card-p" style={{ textAlign: 'center' }}>
            {tab === 'login' ? 'Welcome back to your elite dashboard.' : 'Start your journey with us.'}
          </p>

          <form onSubmit={handleAuth} className="lux-tab-anim" key={tab}>
            {tab === 'register' && (
              <div className="lux-form-group">
                <label className="lux-label">Full Name</label>
                <div className="lux-input-wrapper">
                  <User className="lux-input-icon" size={20} />
                  <input
                    type="text"
                    className="lux-input"
                    placeholder="Enter your name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                  />
                </div>
              </div>
            )}

            <div className="lux-form-group">
              <label className="lux-label">Workplace Identity</label>
              <div className="lux-input-wrapper">
                <Mail className="lux-input-icon" size={20} />
                <input
                  type="email"
                  className="lux-input"
                  placeholder="Username or your email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="lux-form-group">
              <label className="lux-label">Access Key</label>
              <div className="lux-input-wrapper">
                <Lock className="lux-input-icon" size={20} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="lux-input"
                  placeholder="••••••••••"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  required
                />
                <button
                  type="button"
                  style={{ position: 'absolute', right: '1rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'rgba(255,255,255,0.3)', cursor: 'pointer' }}
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {tab === 'login' && (
                <a href="/forgot-password" onClick={(e) => { e.preventDefault(); navigate('/forgot-password'); }} className="lux-forgot">
                  Forgotten Credentials?
                </a>
              )}
            </div>

            {tab === 'register' && (
              <div className="lux-form-group">
                <label className="lux-label">Confirm Key</label>
                <div className="lux-input-wrapper">
                  <Lock className="lux-input-icon" size={20} />
                  <input
                    type="password"
                    className="lux-input"
                    placeholder="••••••••••"
                    value={formData.confirmPassword}
                    onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                    required
                  />
                </div>
              </div>
            )}

            <button type="submit" className="lux-btn-primary" disabled={loading}>
              {loading ? (
                <div className="spinner"></div>
              ) : (
                <>
                  <ArrowRight size={20} />
                  <span>{tab === 'login' ? 'Secure Authorization' : 'Create Account'}</span>
                </>
              )}
            </button>
          </form>

          {tab === 'login' && (
            <>
              <div className="lux-divider">or continue with</div>
              <button type="button" className="lux-btn-google" onClick={handleGoogle}>
                <GoogleSVG />
                <span>Google Account</span>
              </button>
            </>
          )}

        </div>
      </div>
    </div>
  );
}
