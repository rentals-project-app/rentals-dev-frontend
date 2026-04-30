import { useState, useEffect } from 'react';
import { MessageCircle, Copy, CheckCircle2, AlertCircle, Send, Link2, Unlink, BellRing, BellOff, TestTube2, Loader2, Smartphone } from 'lucide-react';
import { useLanguage } from '../../../i18n/LanguageContext';
import config from '../../../config/config';

export default function TelegramSettings() {
  const { t } = useLanguage();
  const [telegramId, setTelegramId] = useState('');
  const [telegramUsername, setTelegramUsername] = useState('');
  const [isLinked, setIsLinked] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [copied, setCopied] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const fetchTelegramStatus = async () => {
      try {
        const res = await fetch(`${config.API_BASE_URL}/telegram/status`, {
          headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
        });
        const data = await res.json();
        if (res.ok) {
          setIsLinked(data.linked);
          setTelegramId(data.telegram_chat_id || '');
          setTelegramUsername(data.telegram_username || '');
          setNotificationsEnabled(data.notifications_enabled);
        }
      } catch (err) {
        console.error('Error fetching Telegram status:', err);
      } finally {
        setFetching(false);
      }
    };
    fetchTelegramStatus();
  }, []);

  const handleLinkTelegram = async () => {
    if (!telegramId.trim()) {
      setMessage({ type: 'error', text: t('EnterTelegramID') || 'Please enter your Telegram Chat ID' });
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`${config.API_BASE_URL}/telegram/link`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ telegram_chat_id: telegramId, telegram_username: telegramUsername })
      });
      const data = await res.json();
      if (res.ok) {
        setIsLinked(true);
        setNotificationsEnabled(true);
        setMessage({ type: 'success', text: t('Connected') || 'Telegram linked successfully!' });
      } else {
        setMessage({ type: 'error', text: data.error || 'Failed to link Telegram' });
      }
    } catch (err) {
      setMessage({ type: 'error', text: 'Connection error. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  const handleUnlinkTelegram = async () => {
    if (!window.confirm(t('UnlinkTelegram') + '?')) return;
    setLoading(true);
    try {
      const res = await fetch(`${config.API_BASE_URL}/telegram/unlink`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      const data = await res.json();
      if (res.ok) {
        setIsLinked(false);
        setNotificationsEnabled(false);
        setTelegramId('');
        setTelegramUsername('');
        setMessage({ type: 'success', text: t('UnlinkTelegram') || 'Telegram unlinked' });
      } else {
        setMessage({ type: 'error', text: data.error || 'Failed to unlink' });
      }
    } catch (err) {
      setMessage({ type: 'error', text: 'Connection error' });
    } finally {
      setLoading(false);
    }
  };

  const handleToggleNotifications = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${config.API_BASE_URL}/telegram/toggle-notifications`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ enabled: !notificationsEnabled })
      });
      const data = await res.json();
      if (res.ok) {
        setNotificationsEnabled(data.enabled);
        setMessage({
          type: 'success',
          text: data.enabled
            ? (t('Enabled') || 'Notifications enabled')
            : (t('Disabled') || 'Notifications disabled')
        });
      }
    } catch (err) {
      setMessage({ type: 'error', text: 'Failed to update settings' });
    } finally {
      setLoading(false);
    }
  };

  const handleSendTest = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${config.API_BASE_URL}/telegram/send-test`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      const data = await res.json();
      if (res.ok) {
        setMessage({ type: 'success', text: t('SendTestMessage') || 'Test message sent! Check Telegram.' });
      } else {
        setMessage({ type: 'error', text: data.error || 'Failed to send test' });
      }
    } catch (err) {
      setMessage({ type: 'error', text: 'Failed to send test message' });
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (fetching) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-slate-400">
        <Loader2 size={32} className="animate-spin mb-3 text-cyan-500" />
        <p className="text-sm font-bold">{t('Loading')}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">

      {/* ── Header ── */}
      <div className="flex items-center gap-3">
        <div className="p-2 bg-cyan-50 dark:bg-cyan-900/20 text-cyan-500 rounded-xl shadow-sm">
          <MessageCircle size={20} />
        </div>
        <div>
          <h3 className="text-base font-bold text-slate-800 dark:text-white">
            {t('TelegramNotifications') || 'Telegram Notifications'}
          </h3>
          <p className="text-xs text-slate-400 dark:text-slate-500 font-medium">
            {t('GetBookingUpdates') || 'Get booking updates on Telegram'}
          </p>
        </div>
        {/* Live status pill */}
        <div className="ml-auto">
          {isLinked ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 text-[10px] font-black uppercase tracking-widest rounded-full border border-emerald-200 dark:border-emerald-800">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              {t('Connected') || 'Connected'}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-slate-100 dark:bg-slate-800 text-slate-400 text-[10px] font-black uppercase tracking-widest rounded-full border border-slate-200 dark:border-slate-700">
              <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
              Not Linked
            </span>
          )}
        </div>
      </div>

      {/* ── Alert Message ── */}
      {message && (
        <div className={`flex items-center gap-3 p-3.5 rounded-2xl border text-sm font-semibold transition-all ${
          message.type === 'success'
            ? 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400'
            : 'bg-rose-50 dark:bg-rose-900/20 border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-400'
        }`}>
          {message.type === 'success'
            ? <CheckCircle2 size={16} className="shrink-0" />
            : <AlertCircle size={16} className="shrink-0" />
          }
          <span>{message.text}</span>
        </div>
      )}

      {/* ── NOT LINKED STATE ── */}
      {!isLinked ? (
        <div className="space-y-5">
          
          {/* How-to card */}
          <div className="p-5 rounded-2xl bg-gradient-to-br from-cyan-50 to-blue-50/50 dark:from-cyan-900/20 dark:to-blue-900/10 border border-cyan-100 dark:border-cyan-800/50">
            <p className="text-xs font-black uppercase tracking-widest text-cyan-600 dark:text-cyan-400 mb-3 flex items-center gap-2">
              <Smartphone size={12} /> {t('HowToLink') || 'How to Link'}
            </p>
            <ol className="space-y-2">
              {[
                <>Open Telegram and search for <code className="bg-cyan-100 dark:bg-cyan-900/50 text-cyan-700 dark:text-cyan-300 px-1.5 py-0.5 rounded-lg text-[11px] font-mono">@rentkh_bot</code></>,
                <>Send <code className="bg-cyan-100 dark:bg-cyan-900/50 text-cyan-700 dark:text-cyan-300 px-1.5 py-0.5 rounded-lg text-[11px] font-mono">/start</code> and copy your Chat ID</>,
                <>Paste your Chat ID below and click <strong>"Link Account"</strong></>
              ].map((step, i) => (
                <li key={i} className="flex items-start gap-3 text-sm text-slate-600 dark:text-slate-400">
                  <span className="shrink-0 w-5 h-5 rounded-full bg-cyan-500 text-white text-[10px] font-black flex items-center justify-center mt-0.5">{i + 1}</span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>

          {/* Chat ID input */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 ml-1 uppercase tracking-widest">
              {t('TelegramChatID') || 'Telegram Chat ID'} <span className="text-rose-400">*</span>
            </label>
            <div className="flex gap-2">
              <div className="relative flex-1 group">
                <MessageCircle size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-cyan-500 transition-colors" />
                <input
                  type="text"
                  placeholder={t('EnterTelegramID') || 'e.g. 123456789'}
                  value={telegramId}
                  onChange={(e) => setTelegramId(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 focus:ring-4 focus:ring-cyan-500/10 focus:border-cyan-500 focus:outline-none dark:text-white transition-all shadow-sm text-sm font-bold"
                />
              </div>
              {telegramId && (
                <button
                  onClick={() => copyToClipboard(telegramId)}
                  title="Copy"
                  className="px-3 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-400 hover:text-cyan-500 hover:border-cyan-300 transition-all shadow-sm"
                >
                  {copied ? <CheckCircle2 size={16} className="text-emerald-500" /> : <Copy size={16} />}
                </button>
              )}
            </div>
          </div>

          {/* Username input */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 ml-1 uppercase tracking-widest">
              {t('TelegramUsernameOptional') || 'Telegram Username (optional)'}
            </label>
            <div className="relative group">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm font-bold">@</span>
              <input
                type="text"
                placeholder="yourusername"
                value={telegramUsername}
                onChange={(e) => setTelegramUsername(e.target.value)}
                className="w-full pl-8 pr-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 focus:ring-4 focus:ring-cyan-500/10 focus:border-cyan-500 focus:outline-none dark:text-white transition-all shadow-sm text-sm font-bold"
              />
            </div>
          </div>

          {/* Link button */}
          <button
            onClick={handleLinkTelegram}
            disabled={loading}
            className="w-full py-3 bg-gradient-to-r from-cyan-500 to-cyan-600 hover:from-cyan-600 hover:to-cyan-700 disabled:opacity-50 text-white font-black text-xs uppercase tracking-widest rounded-xl shadow-xl shadow-cyan-500/20 transition-all active:scale-95 flex items-center justify-center gap-2"
          >
            {loading
              ? <><Loader2 size={14} className="animate-spin" /> {t('Processing') || 'Processing...'}</>
              : <><Link2 size={14} /> {t('LinkTelegramAccount') || 'Link Telegram Account'}</>
            }
          </button>
        </div>

      ) : (
        /* ── LINKED STATE ── */
        <div className="space-y-4">

          {/* Account info card */}
          <div className="p-5 rounded-2xl bg-gradient-to-br from-emerald-50 to-teal-50/50 dark:from-emerald-900/20 dark:to-teal-900/10 border border-emerald-100 dark:border-emerald-800/50 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-20 h-20 bg-emerald-400/10 rounded-full -translate-y-8 translate-x-8" />
            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-3">
                <CheckCircle2 size={16} className="text-emerald-500" />
                <span className="text-xs font-black uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
                  {t('Connected') || 'Account Linked'}
                </span>
              </div>
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest w-20">Chat ID</span>
                  <code className="bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300 px-2 py-0.5 rounded-lg text-xs font-mono font-bold">
                    {telegramId}
                  </code>
                </div>
                {telegramUsername && (
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest w-20">Username</span>
                    <code className="bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300 px-2 py-0.5 rounded-lg text-xs font-mono font-bold">
                      @{telegramUsername}
                    </code>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Notifications toggle */}
          <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-xl transition-colors ${notificationsEnabled ? 'bg-cyan-100 dark:bg-cyan-900/30 text-cyan-500' : 'bg-slate-100 dark:bg-slate-800 text-slate-400'}`}>
                {notificationsEnabled ? <BellRing size={16} /> : <BellOff size={16} />}
              </div>
              <div>
                <p className="text-sm font-bold text-slate-800 dark:text-white">
                  {t('ReceiveNotifications') || 'Receive Notifications'}
                </p>
                <p className="text-[10px] text-slate-400 font-medium">
                  {notificationsEnabled ? 'Active — you will receive Telegram messages' : 'Paused — notifications are off'}
                </p>
              </div>
            </div>
            <button
              onClick={handleToggleNotifications}
              disabled={loading}
              className={`relative w-11 h-6 rounded-full transition-all duration-300 ${notificationsEnabled ? 'bg-cyan-500' : 'bg-slate-200 dark:bg-slate-700'}`}
            >
              <span className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-md transition-transform duration-300 ${notificationsEnabled ? 'translate-x-5' : 'translate-x-0'}`} />
            </button>
          </div>

          {/* Action buttons */}
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={handleSendTest}
              disabled={loading}
              className="flex items-center justify-center gap-2 py-3 bg-white dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 hover:border-cyan-200 dark:hover:border-cyan-800 text-slate-600 dark:text-slate-300 hover:text-cyan-600 dark:hover:text-cyan-400 text-xs font-black uppercase tracking-widest rounded-2xl transition-all disabled:opacity-50"
            >
              {loading
                ? <Loader2 size={13} className="animate-spin" />
                : <TestTube2 size={13} />
              }
              {t('SendTestMessage') || 'Send Test'}
            </button>
            <button
              onClick={handleUnlinkTelegram}
              disabled={loading}
              className="flex items-center justify-center gap-2 py-3 bg-white dark:bg-slate-900 border-2 border-rose-100 dark:border-rose-900/30 hover:border-rose-300 dark:hover:border-rose-700 text-rose-400 hover:text-rose-600 text-xs font-black uppercase tracking-widest rounded-2xl transition-all disabled:opacity-50"
            >
              <Unlink size={13} />
              {t('UnlinkTelegram') || 'Unlink'}
            </button>
          </div>
        </div>
      )}

      {/* ── What you'll receive strip ── */}
      <div className="pt-4 border-t border-slate-100 dark:border-slate-700">
        <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-3 flex items-center gap-2">
          <Send size={10} /> {t('WhatYouWillReceive') || "What you'll receive"}
        </p>
        <div className="grid grid-cols-2 gap-2">
          {[
            { emoji: '✅', label: t('BookingConfirmations') || 'Booking confirmations' },
            { emoji: '💳', label: t('PaymentReceipts') || 'Payment receipts' },
            { emoji: '🔧', label: t('MaintenanceUpdates') || 'Maintenance updates' },
            { emoji: '📝', label: t('InvoiceNotifications') || 'Invoice notifications' },
          ].map((item, i) => (
            <div key={i} className="flex items-center gap-2 px-3 py-2.5 bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800 rounded-xl">
              <span className="text-sm">{item.emoji}</span>
              <span className="text-[11px] font-bold text-slate-600 dark:text-slate-400">{item.label}</span>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
