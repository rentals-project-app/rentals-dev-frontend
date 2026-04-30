import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Search, Key, CreditCard, ShieldCheck, HelpCircle, ChevronDown, CheckCircle2, Home, Star, PlayCircle } from 'lucide-react';
import { useTheme } from '../../../context/ThemeContext';
import PublicHeader from '../../ui/Header/PublicHeader';
import ChatBot from '../../ui/ChatBot/ChatBot';

export default function Guide() {
  const { theme } = useTheme();
  
  const STEPS = [
    {
      id: 1,
      icon: Search,
      title: "Find Your Perfect Match",
      desc: "Browse our premium listings, use advanced filters for location, budget, and amenities to find exactly what you need.",
      color: "from-blue-500 to-indigo-600"
    },
    {
      id: 2,
      icon: CreditCard,
      title: "Secure Booking & Payment",
      desc: "Reserve your room instantly or schedule a visit. Payments are handled securely with multiple digital options.",
      color: "from-emerald-500 to-teal-600"
    },
    {
      id: 3,
      icon: ShieldCheck,
      title: "Digital Contract Signing",
      desc: "No more paperwork. Review and sign your tenancy agreement electronically with full legal compliance.",
      color: "from-violet-500 to-purple-600"
    },
    {
      id: 4,
      icon: Key,
      title: "Move In & Manage",
      desc: "Get your digital keys (QR code) and manage your tenancy, utilities, and maintenance via the Tenant Portal.",
      color: "from-amber-500 to-orange-600"
    }
  ];

  const FAQS = [
    {
      q: "Do I need to pay a deposit upfront?",
      a: "Yes, standard security deposits are equivalent to 1-2 months of rent depending on the property. This is securely held and refundable upon move-out."
    },
    {
      q: "Can I move out before my contract ends?",
      a: "Early termination policies vary by contract. Generally, a 30-day notice is required, and there may be an early termination fee. Review your specific lease terms."
    },
    {
      q: "How do I report a maintenance issue?",
      a: "Log into your Tenant Portal and submit a maintenance request with photos. Our automated system will notify the landlord and track the resolution progress."
    },
    {
      q: "Are utility bills included in the rent?",
      a: "This depends on the property. Some premium units include utilities, while others are metered separately. Check the property listing details before booking."
    }
  ];

  const [openFaq, setOpenFaq] = useState(0);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 font-sans transition-colors duration-300">
      <PublicHeader />

      {/* Hero Section */}
      <section className="relative pt-24 pb-32 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-blue-100 via-transparent to-transparent dark:from-blue-900/20 opacity-70"></div>
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 text-white mb-6 shadow-xl shadow-blue-500/20">
            <BookOpen size={32} />
          </div>
          <h1 className="text-5xl md:text-6xl font-black text-slate-900 dark:text-white tracking-tight mb-6 mt-4">
            How RentFlow <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600">Works</span>
          </h1>
          <p className="text-xl text-slate-600 dark:text-slate-400 mb-10 max-w-2xl mx-auto leading-relaxed">
            The modern standard for renting properties. Discover how we've streamlined the entire process from searching to signing and settling in.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <a href="#steps" className="px-8 py-3.5 bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold rounded-xl shadow-lg hover:-translate-y-1 transition-all">
              See the Steps
            </a>
            <a href="#faq" className="px-8 py-3.5 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-bold rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm hover:shadow-md transition-all flex items-center gap-2">
              <HelpCircle size={18} /> Read FAQs
            </a>
          </div>
        </div>
      </section>

      {/* Process Steps */}
      <section id="steps" className="py-24 bg-white dark:bg-slate-900 border-y border-slate-200/50 dark:border-slate-800/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white mb-4">Your Journey to a New Home</h2>
            <p className="text-slate-600 dark:text-slate-400">Four simple steps to secure your premium rental property.</p>
          </div>

          <div className="grid md:grid-cols-4 gap-8">
            {STEPS.map((step, idx) => (
              <div key={idx} className="relative group">
                {/* Connecting Line (desktop) */}
                {idx < STEPS.length - 1 && (
                  <div className="hidden md:block absolute top-8 left-1/2 w-full h-0.5 bg-slate-100 dark:bg-slate-800 -z-10 group-hover:bg-blue-100 dark:group-hover:bg-blue-900/50 transition-colors"></div>
                )}
                
                <div className="flex flex-col items-center text-center">
                  <div className={`w-16 h-16 rounded-full flex items-center justify-center bg-gradient-to-br ${step.color} text-white shadow-lg mb-6 transform group-hover:scale-110 transition-transform duration-300`}>
                    <step.icon size={28} />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3">{step.title}</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed px-2">
                    {step.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Trust Elements */}
      <section className="py-20 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-3xl p-10 md:p-16 text-center text-white shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 left-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2"></div>
            <div className="absolute bottom-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl translate-x-1/2 translate-y-1/2"></div>
            
            <div className="relative z-10">
              <Star className="w-12 h-12 text-yellow-300 mx-auto mb-6" />
              <h2 className="text-3xl md:text-4xl font-bold mb-6">Tenant-First Philosophy</h2>
              <p className="text-blue-100 text-lg max-w-3xl mx-auto mb-10 leading-relaxed">
                We believe renting should be transparent, secure, and entirely digital. All landlords on our platform are verified, and your payments are protected.
              </p>
              <div className="flex flex-wrap justify-center gap-6">
                {['Verified Landlords', 'Secure Payments', 'Digital Contracts'].map(tag => (
                  <div key={tag} className="flex items-center gap-2 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-full text-sm font-semibold">
                    <CheckCircle2 size={16} className="text-emerald-400" />
                    {tag}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQs */}
      <section id="faq" className="py-24 bg-white dark:bg-slate-900">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white mb-4">Frequently Asked Questions</h2>
            <p className="text-slate-600 dark:text-slate-400">Everything you need to know about the rental process.</p>
          </div>

          <div className="space-y-4">
            {FAQS.map((faq, idx) => (
              <div 
                key={idx} 
                className={`border rounded-2xl overflow-hidden transition-all duration-300 ${openFaq === idx ? 'border-blue-500 shadow-md bg-blue-50/30 dark:bg-blue-900/10' : 'border-slate-200 dark:border-slate-800'}`}
              >
                <button 
                  onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                  className="w-full text-left px-6 py-5 flex items-center justify-between focus:outline-none"
                >
                  <span className="font-semibold text-slate-900 dark:text-white">{faq.q}</span>
                  <ChevronDown className={`w-5 h-5 text-slate-500 transition-transform duration-300 ${openFaq === idx ? 'rotate-180 text-blue-500' : ''}`} />
                </button>
                <div 
                  className={`overflow-hidden transition-all duration-300 ease-in-out ${openFaq === idx ? 'max-h-48 opacity-100' : 'max-h-0 opacity-0'}`}
                >
                  <p className="px-6 pb-5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {faq.a}
                  </p>
                </div>
              </div>
            ))}
          </div>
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
