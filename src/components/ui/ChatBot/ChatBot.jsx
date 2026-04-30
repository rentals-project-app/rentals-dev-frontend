import React, { useState, useEffect, useRef } from 'react';
import { 
  MessageSquare, X, Send, Sparkles, User, Bot, 
  ChevronRight, ArrowRight, MessageCircle, HelpCircle
} from 'lucide-react';
import { useLanguage } from '../../../i18n/LanguageContext';
import { translations } from '../../../i18n/translations';

export default function ChatBot() {
  const { t, language: appLanguage } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { id: 1, type: 'bot', text: t('ChatBot_Welcome'), time: new Date() }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const clearChat = () => {
    setMessages([{ id: Date.now(), type: 'bot', text: t('ChatBot_Welcome'), time: new Date() }]);
  };

  const handleSend = async (text = inputValue) => {
    if (!text.trim()) return;

    // Add user message
    const userMsg = { id: Date.now(), type: 'user', text, time: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setIsTyping(true);

    const hasKhmer = /[\u1780-\u17FF]/.test(text);
    const hasEnglish = /[a-zA-Z]/.test(text);
    const chatLang = hasKhmer ? 'kh' : (hasEnglish ? 'en' : (appLanguage === 'kh' ? 'kh' : 'en'));

    // Simulate AI response
    setTimeout(() => {
      let botResponse = "";
      const lowerText = text.toLowerCase();
      const getT = (key) => translations[chatLang][key] || translations['en'][key] || key;

      if (lowerText.includes('price') || lowerText.includes('cost') || lowerText.includes('តម្លៃ')) {
        botResponse = getT('ChatBot_Response_Price');
      } else if (lowerText.includes('location') || lowerText.includes('where') || lowerText.includes('ទីតាំង')) {
        botResponse = getT('ChatBot_Response_Location');
      } else if (lowerText.includes('book') || lowerText.includes('visit') || lowerText.includes('កក់')) {
        botResponse = getT('ChatBot_Response_Booking');
      } else if (lowerText.includes('hello') || lowerText.includes('hi') || lowerText.includes('សួស្តី')) {
        botResponse = getT('ChatBot_Response_Greeting');
      } else {
        botResponse = getT('ChatBot_Response_Default');
      }

      const botMsg = { id: Date.now() + 1, type: 'bot', text: botResponse, time: new Date() };
      setMessages(prev => [...prev, botMsg]);
      setIsTyping(false);
    }, 1500);
  };

  const quickActions = [
    { label: t('ChatBot_CheckPrices'), query: t('ChatBot_CheckPrices_Query') },
    { label: t('ChatBot_Locations'), query: t('ChatBot_Locations_Query') },
    { label: t('ChatBot_HowToBook'), query: t('ChatBot_HowToBook_Query') }
  ];

  return (
    <div className="fixed bottom-6 right-6 z-[9999] font-sans">
      {/* ── Chat Toggle Button ── */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`w-16 h-16 rounded-full flex items-center justify-center shadow-[0_20px_50px_rgba(37,99,235,0.3)] transition-all duration-500 transform hover:scale-110 active:scale-95 group relative overflow-hidden ${
          isOpen 
            ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 rotate-90' 
            : 'bg-gradient-to-tr from-blue-600 via-blue-500 to-indigo-600 text-white animate-bounce-slow'
        }`}
      >
        <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-500" />
        {isOpen ? <X size={28} className="relative z-10" /> : <MessageCircle size={28} className="relative z-10" />}
        {!isOpen && (
          <span className="absolute top-3 right-3 w-3 h-3 bg-rose-500 rounded-full border-2 border-white dark:border-slate-900 animate-ping" />
        )}
      </button>

      {/* ── Chat Window ── */}
      {isOpen && (
        <div className="absolute bottom-[4.5rem] right-0 w-[400px] h-[620px] max-h-[85vh] flex flex-col rounded-[2.5rem] overflow-hidden
          border border-white/40 dark:border-white/10
          bg-white/95 dark:bg-[#060b18]/98
          backdrop-blur-3xl shadow-[0_40px_100px_rgba(0,0,0,0.15)] dark:shadow-[0_40px_100px_rgba(0,0,0,0.6)]
          transform transition-all duration-500 ease-out scale-100 origin-bottom-right animate-in fade-in zoom-in-95">
          
          {/* ── Premium Header ── */}
          <div className="p-4 relative overflow-hidden flex-shrink-0">
            {/* Mesh Background */}
            <div className="absolute inset-0 bg-gradient-to-br from-blue-600 via-indigo-700 to-violet-800" />
            <div className="absolute top-0 right-0 w-32 h-32 bg-sky-400/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
            <div className="absolute bottom-0 left-0 w-24 h-24 bg-pink-500/20 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />
            
            <div className="relative z-10 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-white/15 backdrop-blur-xl border border-white/20 flex items-center justify-center relative shadow-inner">
                  <Bot size={22} className="text-white drop-shadow-lg" />
                  <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-400 rounded-full border-2 border-indigo-900" />
                </div>
                <div>
                  <h3 className="font-black tracking-tight text-lg text-white leading-tight">{t('ChatBot_Title')}</h3>
                  <div className="flex items-center gap-1.5 text-blue-100/70 text-[9px] font-black uppercase tracking-[0.2em] mt-0.5">
                    <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
                    {t('ChatBot_Online')}
                  </div>
                </div>
              </div>
              <button 
                onClick={clearChat}
                className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white/70 hover:text-white transition-all backdrop-blur-md border border-white/5"
                title="Clear Chat"
              >
                <Sparkles size={16} />
              </button>
            </div>
          </div>

          {/* ── Messages Area ── */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar scroll-smooth">
            {messages.map((msg) => (
              <div key={msg.id} className={`flex flex-col ${msg.type === 'user' ? 'items-end' : 'items-start'} group`}>
                <div className={`max-w-[85%] relative rounded-[2rem] px-5 py-4 text-sm leading-relaxed shadow-sm transition-all duration-300
                  ${msg.type === 'user' 
                    ? 'bg-gradient-to-br from-blue-600 to-blue-700 text-white rounded-tr-none shadow-blue-500/10 hover:shadow-blue-500/20' 
                    : 'bg-white dark:bg-white/5 text-slate-800 dark:text-white rounded-tl-none border border-slate-100 dark:border-white/5 hover:bg-slate-50 dark:hover:bg-white/[0.07]'
                  }`}>
                  <p className="font-medium">{msg.text}</p>
                </div>
                <span className="mt-2 text-[10px] font-bold text-slate-400 dark:text-white/20 uppercase tracking-widest px-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  {msg.time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            ))}
            
            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-white dark:bg-white/5 rounded-[1.5rem] rounded-tl-none px-5 py-4 flex gap-1.5 items-center border border-slate-100 dark:border-white/5 shadow-sm">
                  <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce [animation-delay:-0.3s]" />
                  <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce [animation-delay:-0.15s]" />
                  <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce" />
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* ── Bottom Section ── */}
          <div className="p-4 pt-0 bg-transparent">
            {/* Quick Actions */}
            {messages.length < 12 && !isTyping && (
              <div className="flex gap-2 overflow-x-auto no-scrollbar mb-4 pb-1">
                {quickActions.map((action, i) => (
                  <button
                    key={i}
                    onClick={() => handleSend(action.query)}
                    className="whitespace-nowrap px-4 py-2.5 rounded-2xl bg-white dark:bg-white/5 text-blue-600 dark:text-blue-400 text-[11px] font-black uppercase tracking-wider border border-slate-100 dark:border-white/5 hover:border-blue-500 hover:bg-blue-600 hover:text-white transition-all shadow-sm active:scale-95"
                  >
                    {action.label}
                  </button>
                ))}
              </div>
            )}

            {/* Input Architecture */}
            <div className="relative group">
              <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-violet-600 rounded-[1.8rem] blur opacity-10 group-focus-within:opacity-25 transition duration-500" />
              <div className="relative flex items-center bg-white dark:bg-[#0f172a] rounded-[1.5rem] border border-slate-200 dark:border-white/10 shadow-xl overflow-hidden focus-within:border-blue-500/50 transition-all">
                <input
                  type="text"
                  placeholder={t('ChatBot_Placeholder')}
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                  className="flex-1 pl-5 pr-14 py-4 text-sm bg-transparent outline-none text-slate-800 dark:text-white placeholder-slate-400 dark:placeholder-white/20"
                />
                <button
                  onClick={() => handleSend()}
                  disabled={!inputValue.trim()}
                  className="absolute right-2.5 w-11 h-11 rounded-2xl bg-gradient-to-br from-blue-600 to-blue-700 text-white flex items-center justify-center hover:shadow-lg hover:shadow-blue-500/30 transition-all disabled:opacity-30 disabled:grayscale active:scale-90"
                >
                  <Send size={20} className="ml-0.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
