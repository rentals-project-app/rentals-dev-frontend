import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, User, Eye, EyeOff, UserPlus, ArrowLeft, Building2, CheckCircle2, ShieldCheck } from 'lucide-react';
import { GoogleLogin } from '@react-oauth/google';
import { useUser } from '../../../context/UserContext';
import { useLanguage } from '../../../i18n/LanguageContext';
import { useNotification } from '../../../context/NotificationContext';
import config from '../../../config/config';

const Register = () => {
  const { t } = useLanguage();
  const { notify } = useNotification();
  const { googleLogin } = useUser();
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const password = formData.password;
  const hasMinLength = password.length >= 6;
  const hasUpperCase = /[A-Z]/.test(password);
  const hasLowerCase = /[a-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const isStrong = hasMinLength && hasUpperCase && hasLowerCase && hasNumber;
  const strengthScore = [hasMinLength, hasUpperCase, hasLowerCase, hasNumber].filter(Boolean).length;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      notify(t('PasswordsDoNotMatch') || 'Passwords do not match', 'error');
      return;
    }
    if (!isStrong) {
      notify('Password must be 6+ characters with uppercase, lowercase, and number', 'error');
      return;
    }

    setLoading(true);
    
    try {
      const res = await fetch(`${config.API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          password: formData.password
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setSuccess(true);
        notify(t('AccountCreated') || 'Account created successfully!', 'success');
        setTimeout(() => navigate('/login'), 2000);
      } else {
        notify(data.message || t('RegistrationFailed') || 'Registration failed', 'error');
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
        navigate('/dashboard');
      } else {
        notify(result.message, 'error');
      }
    } catch (err) {
      notify('An unexpected error occurred during Google sign in.', 'error');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-slate-50 dark:bg-slate-950 relative overflow-hidden font-sans">
        <div className="w-full max-w-md relative animate-in fade-in zoom-in duration-500 text-center">
          <div className="w-24 h-24 bg-emerald-100 dark:bg-emerald-900/30 rounded-full flex items-center justify-center mx-auto mb-6 text-emerald-500 shadow-xl shadow-emerald-500/10">
            <CheckCircle2 size={48} className="animate-bounce" />
          </div>
          <h2 className="text-3xl font-black text-slate-800 dark:text-white mb-2 tracking-tight">Success!</h2>
          <p className="text-slate-500 dark:text-slate-400 font-medium tracking-tight">Account created successfully. Redirecting you to login...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-slate-50 dark:bg-slate-950 relative overflow-hidden font-sans">
      {/* Background Orbs */}
      <div className="absolute top-0 -left-4 w-72 h-72 bg-blue-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
      <div className="absolute top-0 -right-4 w-72 h-72 bg-purple-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
      <div className="absolute -bottom-8 left-20 w-72 h-72 bg-emerald-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>

      <div className="w-full max-w-md relative animate-in fade-in zoom-in duration-700">
        {/* Logo Section */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-blue-600 shadow-xl shadow-blue-500/20 mb-4 transform rotate-6">
            <Building2 size={40} className="text-white" />
          </div>
          <h1 className="text-4xl font-black text-slate-800 dark:text-white tracking-tight">Rentals<span className="text-blue-600">.</span></h1>
        </div>

        {/* Card */}
        <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-2xl border border-white dark:border-slate-800 rounded-[2.5rem] shadow-2xl p-8 md:p-10">
          <h2 className="text-2xl font-bold text-slate-800 dark:text-white mb-8">{t('JoinRentals') || 'Join Rentals'}</h2>


          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-600 dark:text-slate-400 ml-1">Full Name</label>
              <div className="relative group">
                <User size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                <input 
                  type="text" 
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  placeholder="John Doe"
                  className="w-full pl-12 pr-4 py-3.5 rounded-2xl bg-slate-100/50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 focus:outline-none dark:text-white transition-all font-medium"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-600 dark:text-slate-400 ml-1">Email Address</label>
              <div className="relative group">
                <Mail size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                <input 
                  type="email" 
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  placeholder="name@company.com"
                  className="w-full pl-12 pr-4 py-3.5 rounded-2xl bg-slate-100/50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 focus:outline-none dark:text-white transition-all font-medium"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-600 dark:text-slate-400 ml-1">Password</label>
                <div className="relative group">
                  <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                  <input 
                    type={showPassword ? 'text' : 'password'}
                    value={formData.password}
                    onChange={(e) => setFormData({...formData, password: e.target.value})}
                    placeholder="••••••••"
                    className={`w-full pl-11 pr-4 py-3.5 rounded-2xl bg-slate-100/50 dark:bg-slate-800/50 border transition-all font-medium text-sm focus:ring-4 focus:outline-none dark:text-white ${
                      password ? (isStrong ? 'border-emerald-500 focus:border-emerald-500 focus:ring-emerald-500/10' : 'border-amber-500 focus:border-amber-500 focus:ring-amber-500/10') : 'border-slate-200 dark:border-slate-700 focus:border-blue-500 focus:ring-blue-500/10'
                    }`}
                    required
                  />
                  {password && (
                    <div className="absolute right-4 top-1/2 -translate-y-1/2">
                      {isStrong ? <ShieldCheck size={18} className="text-emerald-500" /> : <Lock size={18} className="text-amber-500" />}
                    </div>
                  )}
                </div>
                {password && (
                  <div className="mt-2 space-y-1.5">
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
                <label className="text-sm font-semibold text-slate-600 dark:text-slate-400 ml-1">Confirm</label>
                <div className="relative group">
                  <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                  <input 
                    type={showPassword ? 'text' : 'password'}
                    value={formData.confirmPassword}
                    onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})}
                    placeholder="••••••••"
                    className={`w-full pl-11 pr-10 py-3.5 rounded-2xl bg-slate-100/50 dark:bg-slate-800/50 border transition-all font-medium text-sm focus:ring-4 focus:outline-none dark:text-white ${
                      formData.confirmPassword ? (formData.password === formData.confirmPassword ? 'border-emerald-500 focus:border-emerald-500 focus:ring-emerald-500/10' : 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/10') : 'border-slate-200 dark:border-slate-700 focus:border-blue-500 focus:ring-blue-500/10'
                    }`}
                    required
                  />
                  {formData.confirmPassword && (
                    <div className="absolute right-4 top-1/2 -translate-y-1/2">
                      {formData.password === formData.confirmPassword ? <CheckCircle2 size={18} className="text-emerald-500" /> : <Eye size={18} className="text-rose-500" />}
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 px-1">
              <button 
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="text-xs font-bold text-slate-500 flex items-center gap-1 hover:text-blue-600 transition-colors"
              >
                {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                {showPassword ? 'Hide' : 'Show'} Passwords
              </button>
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="w-full py-4 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold rounded-2xl shadow-lg shadow-blue-500/25 transition-all flex items-center justify-center gap-2 group mt-2"
            >
              {loading ? (
                <div className="w-6 h-6 border-3 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <>
                  <span>{t('CreateAccount') || 'Create Account'}</span>
                  <UserPlus size={20} className="group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>

            <div className="mt-6">
              <div className="relative mb-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-slate-200 dark:border-slate-800"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-3 bg-white dark:bg-slate-900 text-slate-500 font-medium">Or continue with</span>
                </div>
              </div>
              <div className="flex justify-center w-full">
                <div className="w-full py-1 px-1 rounded-2xl bg-gradient-to-r from-blue-500/10 via-purple-500/10 to-emerald-500/10 dark:from-blue-500/5 dark:via-purple-500/5 dark:to-emerald-500/5 border border-slate-200/80 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/20 hover:shadow-lg hover:shadow-blue-500/5 dark:hover:shadow-blue-500/10 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200">
                  <GoogleLogin
                    onSuccess={handleGoogleSuccess}
                    onError={() => notify('Google authentication was cancelled or failed', 'error')}
                    theme="outline"
                    size="large"
                    text="signup_with"
                    shape="rectangular"
                    width="100%"
                  />
                </div>
              </div>
            </div>
          </form>

          <p className="mt-8 text-center text-slate-500 dark:text-slate-400 font-medium tracking-tight">
            {t('AlreadyHaveAccount') || 'Already have an account?'}{' '}
            <Link to="/login" className="text-blue-600 hover:text-blue-700 font-bold transition-colors inline-flex items-center gap-1 group">
              <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
              {t('SignInHere') || 'Sign in here'}
            </Link>
          </p>
        </div>

        {/* Footer */}
        <p className="mt-8 text-center text-slate-400 text-xs font-semibold uppercase tracking-widest">
          &copy; 2026 Rentals Management System
        </p>
      </div>
    </div>
  );
};

export default Register;
