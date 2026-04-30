import { useState, useEffect } from 'react';
import { Mail, Phone, MapPin, Send, MessageSquare, Clock, Building, User, Globe, Share2, Camera } from 'lucide-react';
import { useTheme } from '../../../context/ThemeContext';
import { useLanguage } from '../../../i18n/LanguageContext';
import config from '../../../config/config';
import PublicHeader from '../../ui/Header/PublicHeader';
import ChatBot from '../../ui/ChatBot/ChatBot';

const FacebookLogo = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
  </svg>
);

const TelegramLogo = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
    <path d="M20.665 3.717l-17.73 6.837c-1.21.486-1.203 1.161-.222 1.462l4.552 1.42 1.589 4.826c.19.524.097.731.643.731.424 0 .61-.193.847-.428l2.27-2.206 4.72 3.486c.87.48 1.497.233 1.715-.808l3.097-14.595c.317-1.272-.486-1.85-1.32-1.485z"/>
  </svg>
);

const InstagramLogo = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
  </svg>
);

export default function Contact() {
  const { theme } = useTheme();
  const { t, language } = useLanguage();
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
    target_owner_id: ''
  });
  const [activeContact, setActiveContact] = useState(null);
  
  const handleOwnerChange = (e) => {
    const id = e.target.value;
    setFormData(f => ({...f, target_owner_id: id}));
    const owner = owners.find(o => o.id == id);
    if (owner) setActiveContact(owner);
  };
  const [status, setStatus] = useState(null); // 'sending', 'success', 'error'
  const [owners, setOwners] = useState([]);
  const [loadingOwners, setLoadingOwners] = useState(true);

  useEffect(() => {
    const fetchOwners = async () => {
      try {
        const res = await fetch(`${config.API_BASE_URL}/owners/public`);
        const data = await res.json();
        const list = data.list || [];
        setOwners(list);
        if (list.length > 0) {
          setActiveContact(list[0]);
          setFormData(f => ({...f, target_owner_id: list[0].id || ''}));
        }
      } catch (err) {
        console.error("Failed to fetch owners:", err);
      } finally {
        setLoadingOwners(false);
      }
    };
    fetchOwners();
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    setStatus('sending');
    const targetOwner = owners.find(o => o.id == formData.target_owner_id)?.contact_name || 'Management';
    setTimeout(() => {
      setStatus('success');
      setFormData(f => ({ ...f, name: '', email: '', subject: '', message: '' }));
      setTimeout(() => setStatus(null), 5000);
    }, 1500);
  };

  const dynamicPhone = activeContact?.phone || "+855 (0) 23 456 789";
  const dynamicEmail = activeContact?.email || "support@rentkh.com";
  const dynamicAddress = activeContact?.address || "123 Rental Avenue, Phnom Penh, Cambodia";
  const dynamicOwnerName = activeContact?.contact_name || "Support Team";

  const CONTACT_INFO = [
    {
      icon: MapPin,
      title: activeContact?.company_name || "Our Headquarters",
      details: dynamicAddress,
      color: "from-blue-600 to-indigo-600",
      glow: "shadow-blue-500/20"
    },
    {
      icon: Phone,
      title: "Direct Support",
      details: `${dynamicPhone}\nContact: ${dynamicOwnerName}`,
      color: "from-emerald-600 to-teal-600",
      glow: "shadow-emerald-500/20"
    },
    {
      icon: Mail,
      title: "Email Us",
      details: `${dynamicEmail}\ncontact@rentkh.com`,
      color: "from-violet-600 to-purple-600",
      glow: "shadow-violet-500/20"
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 font-sans transition-colors duration-300">
      <PublicHeader />

      {/* Hero Section */}
      <section className="relative pt-32 pb-24 overflow-hidden">
        <div className="absolute inset-0 bg-slate-50 dark:bg-slate-950">
          <div className="absolute top-0 left-0 w-full h-[500px] bg-gradient-to-b from-blue-600/10 via-transparent to-transparent opacity-70"></div>
          <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-500/10 rounded-full blur-[120px] animate-pulse"></div>
          <div className="absolute bottom-[20%] right-[-5%] w-[30%] h-[30%] bg-indigo-500/10 rounded-full blur-[100px]"></div>
        </div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-white/50 dark:bg-slate-900/50 backdrop-blur-md border border-white dark:border-slate-800 shadow-sm text-blue-700 dark:text-blue-400 text-xs font-black uppercase tracking-widest mb-8 animate-bounce">
             <MessageSquare size={14} /> {t('HelpCenter') || "We're here to help"}
          </div>
          <h1 className="text-5xl md:text-7xl font-black text-slate-900 dark:text-white tracking-tight mb-8 leading-[1.1]">
            Let's Start a <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600">Conversation</span>
          </h1>
          <p className="text-xl text-slate-600 dark:text-slate-400 max-w-2xl mx-auto font-medium leading-relaxed">
            Have a question about our properties, billing, or tenant portal? Our support team is ready to assist you around the clock.
          </p>

          {/* Social Icons Row */}
          <div className="flex flex-wrap justify-center gap-4 mt-10">
            {[
              { icon: FacebookLogo, label: 'Facebook', color: 'bg-[#1877F2]', link: '#', glow: 'shadow-[#1877F2]/20' },
              { icon: TelegramLogo, label: 'Telegram', color: 'bg-[#0088cc]', link: '#', glow: 'shadow-[#0088cc]/20' },
              { icon: InstagramLogo, label: 'Instagram', color: 'bg-gradient-to-tr from-[#f9ce34] via-[#ee2a7b] to-[#6228d7]', link: '#', glow: 'shadow-[#ee2a7b]/20' },
              { icon: Mail, label: 'Email', color: 'bg-slate-900 dark:bg-white dark:text-slate-900', link: 'mailto:support@rentkh.com', glow: 'shadow-slate-500/10' },
            ].map((social, i) => (
              <a 
                key={i}
                href={social.link}
                className="flex items-center gap-3 px-5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group"
              >
                <div className={`w-8 h-8 rounded-lg ${social.color} text-white flex items-center justify-center shadow-md ${social.glow} group-hover:scale-110 transition-transform`}>
                  <social.icon size={14} />
                </div>
                <span className="text-xs font-black text-slate-800 dark:text-slate-200 uppercase tracking-widest">{social.label}</span>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Content */}
      <section className="pb-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-8 items-start">
            
            {/* Contact Info Grid */}
            <div className="grid sm:grid-cols-2 gap-5">
              {CONTACT_INFO.map((info, idx) => (
                <div key={idx} className="bg-white dark:bg-slate-900/80 backdrop-blur-xl rounded-3xl p-6 shadow-xl shadow-slate-200/40 dark:shadow-none border border-slate-100 dark:border-slate-800 flex flex-col gap-5 group hover:-translate-y-1 transition-all duration-300">
                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center bg-gradient-to-br ${info.color} text-white shadow-lg ${info.glow} group-hover:scale-110 transition-all duration-500`}>
                    <info.icon size={24} strokeWidth={2.5} />
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-slate-900 dark:text-white mb-2 uppercase tracking-tight">{info.title}</h3>
                    <p className="text-sm font-bold text-slate-500 dark:text-slate-400 whitespace-pre-line leading-relaxed italic">
                      {info.details}
                    </p>
                  </div>
                </div>
              ))}

              {/* Business Hours Graphic */}
              <div className="sm:col-span-2 bg-slate-900 rounded-3xl p-8 text-white relative overflow-hidden mt-2 border border-slate-800 shadow-xl">
                <div className="absolute -top-10 -right-10 w-48 h-48 bg-blue-600/10 rounded-full blur-3xl"></div>
                <div className="relative z-10">
                  <div className="flex items-center gap-4 mb-5">
                    <div className="w-10 h-10 rounded-xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center">
                      <Clock className="w-5 h-5 text-blue-400" />
                    </div>
                    <h3 className="text-xl font-black uppercase tracking-tight">Live Support</h3>
                  </div>
                  <p className="text-slate-400 font-medium mb-6 text-sm max-w-sm leading-relaxed">Our team is online during these hours. Urgent issues monitored <span className="text-blue-400">24/7</span>.</p>
                  <div className="flex items-center gap-3">
                     <span className="font-black text-[10px] bg-blue-600 text-white px-3 py-1 rounded-lg uppercase tracking-widest">GMT+7</span>
                     <p className="font-mono text-lg font-black tracking-tighter text-white/90">08:00 - 18:00</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Contact Form */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 md:p-10 shadow-xl border border-slate-100 dark:border-slate-800 relative overflow-hidden group/form">
              <div className="absolute -top-24 -right-24 w-64 h-64 bg-blue-500/5 rounded-full blur-[100px] pointer-events-none"></div>
              
              <div className="mb-10">
                <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-2 tracking-tight">Send a Message</h2>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Typically responds in <span className="text-blue-600">2 hours</span></p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Name</label>
                    <input 
                      type="text" 
                      required
                      value={formData.name}
                      onChange={e => setFormData({...formData, name: e.target.value})}
                      className="w-full px-5 py-3.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 rounded-2xl focus:bg-white dark:focus:bg-slate-800 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/5 outline-none transition-all text-slate-900 dark:text-white font-bold text-sm"
                      placeholder="e.g. John Doe"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Email</label>
                    <input 
                      type="email" 
                      required
                      value={formData.email}
                      onChange={e => setFormData({...formData, email: e.target.value})}
                      className="w-full px-5 py-3.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 rounded-2xl focus:bg-white dark:focus:bg-slate-800 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/5 outline-none transition-all text-slate-900 dark:text-white font-bold text-sm"
                      placeholder="john@example.com"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                   <label className="block text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Inquiry Category</label>
                   <select 
                     required
                     key={formData.target_owner_id}
                     value={formData.target_owner_id}
                     onChange={handleOwnerChange}
                     className="w-full px-5 py-3.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 rounded-2xl focus:bg-white dark:focus:bg-slate-800 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/5 outline-none transition-all text-slate-900 dark:text-white font-bold text-sm appearance-none cursor-pointer"
                   >
                     <option key="default" value="" disabled>Select Department</option>
                     <option key="general" value="general">General Support</option>
                     {owners.map((o, idx) => (
                       <option key={o.id || idx} value={o.id}>{o.company_name ? `${o.contact_name} (${o.company_name})` : o.contact_name}</option>
                     ))}
                   </select>
                </div>

                <div className="space-y-2">
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Subject</label>
                  <input 
                    type="text" 
                    required
                    value={formData.subject}
                    onChange={e => setFormData({...formData, subject: e.target.value})}
                    className="w-full px-5 py-3.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 rounded-2xl focus:bg-white dark:focus:bg-slate-800 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/5 outline-none transition-all text-slate-900 dark:text-white font-bold text-sm"
                    placeholder="How can we help?"
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Message</label>
                  <textarea 
                    required
                    rows="4"
                    value={formData.message}
                    onChange={e => setFormData({...formData, message: e.target.value})}
                    className="w-full px-5 py-3.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 rounded-2xl focus:bg-white dark:focus:bg-slate-800 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/5 outline-none transition-all text-slate-900 dark:text-white font-bold text-sm resize-none"
                    placeholder="Provide as much detail as possible..."
                  ></textarea>
                </div>

                <button 
                  type="submit" 
                  disabled={status === 'sending' || status === 'success'}
                  className={`w-full py-4 rounded-2xl text-white font-black text-sm uppercase tracking-[0.2em] flex items-center justify-center gap-3 transition-all duration-300 shadow-xl ${
                    status === 'success' 
                      ? 'bg-emerald-500 shadow-emerald-500/20 cursor-not-allowed'
                      : 'bg-blue-600 hover:shadow-blue-600/30 active:scale-[0.98]'
                  }`}
                >
                  {status === 'sending' ? (
                    <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                  ) : status === 'success' ? (
                    <>Sent Successfully!</>
                  ) : (
                    <>Send Inquiry <Send size={16} strokeWidth={3} /></>
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
      
      {/* Property Owners Section */}
      <section className="py-20 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-black text-slate-900 dark:text-white mb-4">Our Property <span className="text-blue-600">Owners</span></h2>
            <p className="text-slate-500 dark:text-slate-400 text-sm max-w-xl mx-auto">
              Direct contact information for our verified property owners. Feel free to reach out regarding specific listings.
            </p>
          </div>

          {loadingOwners ? (
            <div className="flex justify-center p-20">
              <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : owners.length > 0 ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {owners.map((owner, idx) => (
                <div key={idx} className="group relative bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-lg hover:shadow-2xl hover:-translate-y-1.5 transition-all duration-500 overflow-hidden">
                  {/* Decorative Background */}
                  <div className="absolute top-0 right-0 w-20 h-20 bg-blue-500/5 rounded-full -translate-y-1/2 translate-x-1/2 group-hover:scale-150 transition-transform duration-700"></div>
                  
                  <div className="relative z-10">
                    <div className="flex items-center gap-4 mb-6">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/20 group-hover:rotate-6 transition-transform">
                        <User size={24} strokeWidth={2.5} />
                      </div>
                      <div>
                        <h4 className="text-lg font-black text-slate-900 dark:text-white leading-none mb-1.5">{owner.contact_name}</h4>
                        <span className="inline-block text-[9px] font-black uppercase tracking-[0.15em] text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30 px-2 py-0.5 rounded-md">Verified</span>
                      </div>
                    </div>
                    
                    {owner.company_name && (
                      <div className="mb-6 flex items-center gap-3 text-[10px] font-black text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/50 px-3 py-2 rounded-lg border border-slate-100 dark:border-slate-700 uppercase tracking-tight">
                        <Building size={14} className="text-blue-500" /> {owner.company_name}
                      </div>
                    )}

                    <div className="space-y-3 pt-5 border-t border-slate-100 dark:border-slate-800">
                      <a href={`tel:${owner.phone}`} className="flex items-center gap-3 text-xs font-bold text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors group/link">
                        <div className="w-8 h-8 rounded-lg bg-slate-50 dark:bg-slate-800 flex items-center justify-center group-hover/link:bg-blue-50 dark:group-hover/link:bg-blue-900/30 transition-colors shadow-sm"><Phone size={14} /></div>
                        {owner.phone}
                      </a>
                      <a href={`mailto:${owner.email}`} className="flex items-center gap-3 text-xs font-bold text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors group/link">
                        <div className="w-8 h-8 rounded-lg bg-slate-50 dark:bg-slate-800 flex items-center justify-center group-hover/link:bg-blue-50 dark:group-hover/link:bg-blue-900/30 transition-colors shadow-sm"><Mail size={14} /></div>
                        <span className="truncate">{owner.email}</span>
                      </a>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 bg-slate-50 dark:bg-slate-800/50 rounded-3xl border-2 border-dashed border-slate-200 dark:border-slate-700">
              <p className="text-slate-500">No active property owners listed at the moment.</p>
            </div>
          )}
        </div>
      </section>

      {/* Footer minimal */}
      <footer className="py-8 text-center border-t border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 text-sm">
        <p>© {new Date().getFullYear()} RentFlow Platform. All rights reserved.</p>
      </footer>
      <ChatBot />
    </div>
  );
}
