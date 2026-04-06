import { useState, useEffect } from 'react';
import { Mail, Phone, MapPin, Send, MessageSquare, Clock, Building, User } from 'lucide-react';
import { useTheme } from '../../../context/ThemeContext';
import config from '../../../config/config';
import PublicHeader from '../../ui/Header/PublicHeader';

export default function Contact() {
  const { theme } = useTheme();
  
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
      color: "from-blue-500 to-indigo-500"
    },
    {
      icon: Phone,
      title: "Direct Support",
      details: `${dynamicPhone}\nContact: ${dynamicOwnerName}`,
      color: "from-emerald-500 to-teal-500"
    },
    {
      icon: Mail,
      title: "Email Us",
      details: `${dynamicEmail}\ncontact@rentkh.com`,
      color: "from-violet-500 to-purple-500"
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 font-sans transition-colors duration-300">
      <PublicHeader />

      {/* Hero Section */}
      <section className="relative pt-20 pb-16 overflow-hidden bg-gradient-to-b from-blue-50/50 to-transparent dark:from-slate-900 dark:to-transparent">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,_var(--tw-gradient-stops))] from-blue-400/20 via-transparent to-transparent opacity-50"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 text-sm font-bold mb-6">
            <MessageSquare size={16} /> We're here to help
          </span>
          <h1 className="text-4xl md:text-6xl font-black text-slate-900 dark:text-white tracking-tight mb-6 mt-2">
            Get in <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">Touch</span>
          </h1>
          <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
            Have a question about our properties, billing, or tenant portal? Our support team is ready to assist you.
          </p>
        </div>
      </section>

      {/* Contact Content */}
      <section className="pb-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-8 items-start">
            
            {/* Contact Info Grid */}
            <div className="grid sm:grid-cols-2 lg:grid-cols-1 gap-6">
              {CONTACT_INFO.map((info, idx) => (
                <div key={idx} className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-sm border border-slate-100 dark:border-slate-800 flex items-start gap-5 group hover:shadow-md transition-shadow">
                  <div className={`w-14 h-14 rounded-xl flex items-center justify-center bg-gradient-to-br ${info.color} text-white shrink-0 group-hover:scale-110 transition-transform`}>
                    <info.icon size={24} />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">{info.title}</h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400 whitespace-pre-line leading-relaxed">
                      {info.details}
                    </p>
                  </div>
                </div>
              ))}

              {/* Business Hours Graphic */}
              <div className="sm:col-span-2 lg:col-span-1 bg-gradient-to-br from-slate-900 to-slate-800 rounded-2xl p-8 text-white relative overflow-hidden mt-2 border border-slate-700">
                <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl"></div>
                <div className="relative z-10">
                  <Clock className="w-8 h-8 text-blue-400 mb-4" />
                  <h3 className="text-xl font-bold mb-2">Live Support Hours</h3>
                  <p className="text-slate-400 text-sm mb-4">Our technical support team is online during these hours. Urgent maintenance issues are monitored 24/7.</p>
                  <p className="font-mono text-sm bg-black/30 w-fit px-3 py-1.5 rounded-lg border border-white/10">08:00 - 18:00 (GMT+7)</p>
                </div>
              </div>
            </div>

            {/* Contact Form */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 md:p-10 shadow-xl border border-slate-100 dark:border-slate-800 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/5 rounded-full blur-3xl pointer-events-none"></div>
              
              <div className="mb-8">
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Send a Message</h2>
                <p className="text-slate-500 dark:text-slate-400 text-sm">We'll get back to you within 24 hours.</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Your Name</label>
                    <input 
                      type="text" 
                      required
                      value={formData.name}
                      onChange={e => setFormData({...formData, name: e.target.value})}
                      className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 rounded-xl focus:border-blue-500 focus:ring-0 outline-none transition-colors text-slate-900 dark:text-white"
                      placeholder="John Doe"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Email Address</label>
                    <input 
                      type="email" 
                      required
                      value={formData.email}
                      onChange={e => setFormData({...formData, email: e.target.value})}
                      className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 rounded-xl focus:border-blue-500 focus:ring-0 outline-none transition-colors text-slate-900 dark:text-white"
                      placeholder="john@example.com"
                    />
                  </div>
                </div>

                <div>
                   <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Who would you like to contact?</label>
                   <select 
                     required
                     value={formData.target_owner_id}
                     onChange={handleOwnerChange}
                     className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 rounded-xl focus:border-blue-500 focus:ring-0 outline-none transition-colors text-slate-900 dark:text-white font-medium"
                   >
                     <option value="" disabled>Select a Property Owner or Department</option>
                     <option value="general">General Support / Management</option>
                     {owners.map(o => (
                       <option key={o.id} value={o.id}>{o.company_name ? `${o.contact_name} (${o.company_name})` : o.contact_name}</option>
                     ))}
                   </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Subject</label>
                  <input 
                    type="text" 
                    required
                    value={formData.subject}
                    onChange={e => setFormData({...formData, subject: e.target.value})}
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 rounded-xl focus:border-blue-500 focus:ring-0 outline-none transition-colors text-slate-900 dark:text-white"
                    placeholder="How can we help?"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Message</label>
                  <textarea 
                    required
                    rows="5"
                    value={formData.message}
                    onChange={e => setFormData({...formData, message: e.target.value})}
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 rounded-xl focus:border-blue-500 focus:ring-0 outline-none transition-colors text-slate-900 dark:text-white resize-none"
                    placeholder="Provide as much detail as possible..."
                  ></textarea>
                </div>

                <button 
                  type="submit" 
                  disabled={status === 'sending' || status === 'success'}
                  className={`w-full py-4 rounded-xl text-white font-bold text-base flex items-center justify-center gap-2 transition-all ${
                    status === 'success' 
                      ? 'bg-emerald-500 cursor-not-allowed'
                      : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:shadow-lg hover:shadow-blue-500/30 hover:-translate-y-0.5'
                  }`}
                >
                  {status === 'sending' ? (
                    <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                  ) : status === 'success' ? (
                    <>Message Sent Successfully!</>
                  ) : (
                    <>Send Message <Send size={18} /></>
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
            <div className="flex justify-center p-12">
              <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : owners.length > 0 ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {owners.map((owner, idx) => (
                <div key={idx} className="group p-6 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-700 hover:border-blue-500/30 hover:shadow-xl hover:shadow-blue-500/5 transition-all duration-300">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/20 group-hover:scale-110 transition-transform">
                      <User size={24} />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900 dark:text-white leading-tight">{owner.contact_name}</h4>
                      <p className="text-[10px] uppercase tracking-wider font-black text-blue-600 dark:text-blue-400 mt-1">Verified Owner</p>
                    </div>
                  </div>
                  
                  {owner.company_name && (
                    <div className="mb-4 flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-lg w-fit">
                      <Building size={14} /> {owner.company_name}
                    </div>
                  )}

                  <div className="space-y-3 pt-2 border-t border-slate-200/50 dark:border-slate-700/50">
                    <a href={`tel:${owner.phone}`} className="flex items-center gap-3 text-sm text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                      <div className="p-1.5 rounded-lg bg-white dark:bg-slate-800 shadow-sm"><Phone size={14} /></div>
                      {owner.phone}
                    </a>
                    <a href={`mailto:${owner.email}`} className="flex items-center gap-3 text-sm text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                      <div className="p-1.5 rounded-lg bg-white dark:bg-slate-800 shadow-sm"><Mail size={14} /></div>
                      <span className="truncate">{owner.email}</span>
                    </a>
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
    </div>
  );
}
