import { useState, useEffect } from 'react';
import { MessageCircle, Copy, CheckCircle, AlertCircle } from 'lucide-react';
import config from '../../../config/config';

export default function TelegramSettings() {
  const [telegramId, setTelegramId] = useState('');
  const [telegramUsername, setTelegramUsername] = useState('');
  const [isLinked, setIsLinked] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [message, setMessage] = useState('');

  // Fetch current Telegram status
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
      }
    };

    fetchTelegramStatus();
  }, []);

  const handleLinkTelegram = async () => {
    if (!telegramId.trim()) {
      setMessage({ type: 'error', text: 'Please enter your Telegram Chat ID' });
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
        body: JSON.stringify({
          telegram_chat_id: telegramId,
          telegram_username: telegramUsername
        })
      });

      const data = await res.json();
      if (res.ok) {
        setIsLinked(true);
        setNotificationsEnabled(true);
        setMessage({ type: 'success', text: '✅ Telegram account linked successfully!' });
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
    if (!window.confirm('Are you sure you want to unlink your Telegram account?')) return;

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
        setMessage({ type: 'success', text: 'Telegram account unlinked' });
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
          text: data.enabled ? 'Notifications enabled' : 'Notifications disabled' 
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
        setMessage({ type: 'success', text: 'Test message sent! Check Telegram.' });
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

  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-md">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-cyan-100 dark:bg-cyan-900/30 rounded-lg">
          <MessageCircle className="w-6 h-6 text-cyan-600 dark:text-cyan-400" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Telegram Notifications</h2>
          <p className="text-sm text-gray-600 dark:text-gray-400">Get booking updates on Telegram</p>
        </div>
      </div>

      {/* Message */}
      {message && (
        <div className={`mb-4 p-3 rounded-lg flex items-center gap-2 ${
          message.type === 'success' 
            ? 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400' 
            : 'bg-rose-50 dark:bg-rose-900/20 text-rose-700 dark:text-rose-400'
        }`}>
          {message.type === 'success' ? (
            <CheckCircle className="w-5 h-5 flex-shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
          )}
          <span className="text-sm">{message.text}</span>
        </div>
      )}

      {/* Not Linked State */}
      {!isLinked ? (
        <div className="space-y-4">
          <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg border border-blue-200 dark:border-blue-800">
            <h3 className="font-semibold text-blue-900 dark:text-blue-300 mb-2">How to Link:</h3>
            <ol className="text-sm text-blue-800 dark:text-blue-400 space-y-2 list-decimal list-inside">
              <li>Open Telegram and search for <code className="bg-blue-100 dark:bg-blue-900/50 px-1 rounded">@BotFather</code></li>
              <li>Send <code className="bg-blue-100 dark:bg-blue-900/50 px-1 rounded">/start</code> command</li>
              <li>Create a new bot with <code className="bg-blue-100 dark:bg-blue-900/50 px-1 rounded">/newbot</code></li>
              <li>Message <code className="bg-blue-100 dark:bg-blue-900/50 px-1 rounded">@rentkh_bot</code> on Telegram</li>
              <li>Send <code className="bg-blue-100 dark:bg-blue-900/50 px-1 rounded">/start</code> and copy your ID</li>
              <li>Paste your ID below and click "Link Telegram"</li>
            </ol>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Telegram Chat ID *
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Enter your Telegram Chat ID"
                value={telegramId}
                onChange={(e) => setTelegramId(e.target.value)}
                className="flex-1 px-4 py-2 border border-gray-200 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 outline-none"
              />
              {telegramId && (
                <button
                  onClick={() => copyToClipboard(telegramId)}
                  className="px-3 py-2 bg-gray-100 dark:bg-slate-700 hover:bg-gray-200 dark:hover:bg-slate-600 rounded-lg transition"
                  title="Copy"
                >
                  <Copy className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                </button>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Telegram Username (optional)
            </label>
            <input
              type="text"
              placeholder="@yourusername"
              value={telegramUsername}
              onChange={(e) => setTelegramUsername(e.target.value)}
              className="w-full px-4 py-2 border border-gray-200 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>

          <button
            onClick={handleLinkTelegram}
            disabled={loading}
            className="w-full py-2 bg-cyan-600 hover:bg-cyan-700 disabled:opacity-50 text-white rounded-lg font-medium transition"
          >
            {loading ? 'Linking...' : 'Link Telegram Account'}
          </button>
        </div>
      ) : (
        /* Linked State */
        <div className="space-y-4">
          {/* Account Info */}
          <div className="bg-emerald-50 dark:bg-emerald-900/20 p-4 rounded-lg border border-emerald-200 dark:border-emerald-800">
            <div className="flex items-center gap-2 mb-2">
              <CheckCircle className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              <span className="font-semibold text-emerald-900 dark:text-emerald-300">Connected</span>
            </div>
            <p className="text-sm text-emerald-800 dark:text-emerald-400">
              Chat ID: <code className="bg-emerald-100 dark:bg-emerald-900/50 px-1 rounded">{telegramId}</code>
            </p>
            {telegramUsername && (
              <p className="text-sm text-emerald-800 dark:text-emerald-400">
                Username: <code className="bg-emerald-100 dark:bg-emerald-900/50 px-1 rounded">{telegramUsername}</code>
              </p>
            )}
          </div>

          {/* Notifications Toggle */}
          <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-slate-700 rounded-lg">
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Receive Notifications
            </span>
            <button
              onClick={handleToggleNotifications}
              disabled={loading}
              className={`px-4 py-2 rounded-lg font-medium transition ${
                notificationsEnabled
                  ? 'bg-blue-600 hover:bg-blue-700 text-white'
                  : 'bg-gray-200 dark:bg-slate-600 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-slate-500'
              }`}
            >
              {notificationsEnabled ? 'Enabled' : 'Disabled'}
            </button>
          </div>

          {/* Test Button */}
          <button
            onClick={handleSendTest}
            disabled={loading}
            className="w-full py-2 border border-gray-300 dark:border-slate-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-700 font-medium transition"
          >
            Send Test Message
          </button>

          {/* Unlink Button */}
          <button
            onClick={handleUnlinkTelegram}
            disabled={loading}
            className="w-full py-2 border border-rose-300 dark:border-rose-800 text-rose-600 dark:text-rose-400 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-900/20 font-medium transition"
          >
            Unlink Telegram
          </button>
        </div>
      )}

      {/* Info Box */}
      <div className="mt-6 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg text-sm text-blue-800 dark:text-blue-400">
        <p className="font-semibold mb-1">📱 What you'll receive:</p>
        <ul className="space-y-1 text-xs">
          <li>• ✅ Booking confirmations</li>
          <li>• 💳 Payment receipts</li>
          <li>• 🔧 Maintenance updates</li>
          <li>• 📝 Invoice notifications</li>
        </ul>
      </div>
    </div>
  );
}
