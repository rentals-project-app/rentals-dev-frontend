import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2, Users, Bell, BarChart3, CreditCard, Wrench,
  Star, ArrowRight, Check, Menu, X, Play, Globe,
  FileText, Smartphone, TrendingUp, Award,
  Home, MapPin, Phone, Mail, Share2, MessageCircle, Camera, Link2
} from 'lucide-react';

/* ─── Data ─── */
const NAV_LINKS = [
  { label: 'Features', href: '#features' },
  { label: 'How It Works', href: '#how-it-works' },
  { label: 'Pricing', href: '#pricing' },
  { label: 'Testimonials', href: '#testimonials' },
];

const STATS = [
  { value: '12,000+', label: 'Units Managed', icon: Home },
  { value: '98%', label: 'Tenant Satisfaction', icon: Star },
  { value: '3×', label: 'Faster Collections', icon: TrendingUp },
  { value: '150+', label: 'Properties Live', icon: Building2 },
];

const FEATURES = [
  {
    icon: BarChart3,
    gradient: 'from-blue-500 to-indigo-600',
    glow: 'shadow-blue-500/20',
    title: 'Smart Dashboard',
    desc: 'Real-time analytics, vacancy rates, revenue forecasts, and occupancy trends — all in one beautiful command centre.',
  },
  {
    icon: CreditCard,
    gradient: 'from-emerald-500 to-teal-600',
    glow: 'shadow-emerald-500/20',
    title: 'Instant Payments',
    desc: 'Accept ABA, ACLEDA, Wing, bank transfers, and cash. Auto-reconcile invoices and send payment confirmations instantly.',
  },
  {
    icon: Bell,
    gradient: 'from-violet-500 to-purple-600',
    glow: 'shadow-violet-500/20',
    title: 'Smart Notifications',
    desc: 'Automated rent reminders, maintenance updates, and lease renewal alerts keep everyone in the loop without manual effort.',
  },
  {
    icon: Wrench,
    gradient: 'from-amber-500 to-orange-600',
    glow: 'shadow-amber-500/20',
    title: 'Maintenance Hub',
    desc: 'Tenants submit requests in seconds. Track progress, assign staff, and close tickets — all from your phone.',
  },
  {
    icon: FileText,
    gradient: 'from-rose-500 to-pink-600',
    glow: 'shadow-rose-500/20',
    title: 'Digital Contracts',
    desc: 'Generate, send, and store lease contracts electronically. Full audit trail and printable PDFs on demand.',
  },
  {
    icon: Smartphone,
    gradient: 'from-cyan-500 to-sky-600',
    glow: 'shadow-cyan-500/20',
    title: 'Tenant Portal',
    desc: 'A mobile-first portal where tenants view invoices, track maintenance, upload payment slips, and manage their tenancy.',
  },
];

const STEPS = [
  {
    step: '01',
    title: 'Add Your Properties',
    desc: 'Import buildings and rooms in minutes. Configure rent, utilities, and lease terms for each unit.',
    color: 'from-blue-600 to-blue-500',
  },
  {
    step: '02',
    title: 'Onboard Tenants',
    desc: 'Invite tenants to their personal portal. They receive a unique login and can view their lease, invoices, and more.',
    color: 'from-violet-600 to-violet-500',
  },
  {
    step: '03',
    title: 'Automate Billing',
    desc: 'Set monthly billing cycles. Invoices generate automatically and tenants are notified when payment is due.',
    color: 'from-emerald-600 to-emerald-500',
  },
  {
    step: '04',
    title: 'Collect & Track',
    desc: 'Payments come in via multiple channels. Every transaction is recorded, reconciled, and ready for reporting.',
    color: 'from-amber-600 to-amber-500',
  },
];

const TESTIMONIALS = [
  {
    name: 'Sophea Chan',
    role: 'Portfolio Manager · 3 Buildings',
    avatar: 'SC',
    avatarBg: 'from-blue-500 to-indigo-600',
    rating: 5,
    text: '"Before this platform, collecting rent was a monthly nightmare. Now I get notified the moment a tenant pays. My overdue rate dropped from 28% to under 3% in the first quarter."',
  },
  {
    name: 'Ratha Nguon',
    role: 'Landlord · 47 Units',
    avatar: 'RN',
    avatarBg: 'from-emerald-500 to-teal-600',
    rating: 5,
    text: '"The tenant portal is a game-changer. My tenants love being able to submit maintenance requests and track them from their phone. I have far fewer calls now."',
  },
  {
    name: 'Dara Kim',
    role: 'Property Developer · 200+ Units',
    avatar: 'DK',
    avatarBg: 'from-violet-500 to-purple-600',
    rating: 5,
    text: '"The analytics dashboard gives me a clear picture of revenue and vacancy across all my properties. I make faster, smarter decisions with real data instead of spreadsheets."',
  },
];

const PLANS = [
  {
    name: 'Starter',
    price: '$29',
    period: '/mo',
    desc: 'Perfect for individual landlords getting started.',
    color: 'from-slate-700 to-slate-800',
    highlight: false,
    perks: [
      'Up to 15 units',
      'Tenant portal',
      'Automated invoicing',
      'Payment tracking',
      'Email support',
    ],
  },
  {
    name: 'Professional',
    price: '$79',
    period: '/mo',
    desc: 'Built for growing property portfolios.',
    color: 'from-blue-600 to-indigo-700',
    highlight: true,
    badge: 'Most Popular',
    perks: [
      'Up to 100 units',
      'Everything in Starter',
      'Multi-building management',
      'Advanced analytics',
      'Maintenance hub',
      'Digital contracts',
      'Priority support',
    ],
  },
  {
    name: 'Enterprise',
    price: 'Custom',
    period: '',
    desc: 'For large portfolios and property companies.',
    color: 'from-violet-600 to-purple-700',
    highlight: false,
    perks: [
      'Unlimited units',
      'Everything in Professional',
      'Custom integrations',
      'Dedicated account manager',
      'SLA guarantee',
      'On-site training',
    ],
  },
];

/* ─── Helpers ─── */
function useScrollSpy() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 30);
    window.addEventListener('scroll', handler);
    return () => window.removeEventListener('scroll', handler);
  }, []);
  return scrolled;
}

function CountUp({ target, duration = 2000 }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const started = useRef(false);

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') {
      setCount(target);
      return;
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !started.current) {
        started.current = true;
        const isNumeric = /^\d+/.test(target);
        if (!isNumeric) { setCount(target); return; }
        const numeric = parseInt(target.replace(/\D/g, ''), 10);
        const suffix = target.replace(/[\d,]/g, '');
        const start = Date.now();
        const tick = () => {
          const elapsed = Date.now() - start;
          const progress = Math.min(elapsed / duration, 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          const current = Math.round(eased * numeric);
          setCount(current.toLocaleString() + suffix);
          if (progress < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }
    }, { threshold: 0.5 });
    
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [target, duration]);

  return <span ref={ref}>{count || '0'}</span>;
}

/* ─── Component ─── */
export default function Landing() {
  const [menuOpen, setMenuOpen] = useState(false);
  const scrolled = useScrollSpy();

  const scrollTo = (href) => {
    setMenuOpen(false);
    const el = document.querySelector(href);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="min-h-screen bg-[#020817] text-white overflow-x-hidden" style={{ fontFamily: "'Inter', sans-serif" }}>

      {/* ── Navbar ── */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${scrolled ? 'bg-[#020817]/90 backdrop-blur-xl border-b border-white/5 shadow-xl shadow-black/20' : 'bg-transparent'}`}>
        <div className="max-w-7xl mx-auto px-5 lg:px-8 h-16 flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/30">
              <Building2 size={16} className="text-white" />
            </div>
            <span className="font-black text-white tracking-tight text-lg">RentFlow</span>
          </div>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-1">
            {NAV_LINKS.map(({ label, href }) => (
              <button key={href} onClick={() => scrollTo(href)}
                className="px-4 py-2 text-sm font-medium text-slate-400 hover:text-white transition-colors rounded-xl hover:bg-white/5">
                {label}
              </button>
            ))}
          </div>

          {/* CTA */}
          <div className="hidden md:flex items-center gap-3">
            <Link to="/browse" className="text-sm font-semibold text-slate-400 hover:text-white transition-colors px-4 py-2">
              Browse Rentals
            </Link>
            <Link to="/login" className="text-sm font-semibold text-slate-400 hover:text-white transition-colors px-4 py-2">
              Sign In
            </Link>
            <Link to="/register"
              className="flex items-center gap-1.5 px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-sm font-bold rounded-xl shadow-lg shadow-blue-600/30 transition-all active:scale-95">
              Get Started <ArrowRight size={14} />
            </Link>
          </div>

          {/* Mobile menu toggle */}
          <button onClick={() => setMenuOpen(v => !v)}
            className="md:hidden p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/5 transition-colors">
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <div className="md:hidden bg-[#020817]/95 backdrop-blur-xl border-b border-white/5 px-5 pb-6 space-y-1 animate-fade-in-down">
            {NAV_LINKS.map(({ label, href }) => (
              <button key={href} onClick={() => scrollTo(href)}
                className="block w-full text-left px-4 py-3 text-sm font-medium text-slate-300 hover:text-white hover:bg-white/5 rounded-xl transition-colors">
                {label}
              </button>
            ))}
            <div className="pt-3 flex flex-col gap-2">
              <Link to="/browse" onClick={() => setMenuOpen(false)}
                className="text-center px-4 py-3 text-sm font-semibold text-slate-300 border border-white/10 rounded-xl hover:bg-white/5 transition-colors">
                Browse Rentals
              </Link>
              <Link to="/login" onClick={() => setMenuOpen(false)}
                className="text-center px-4 py-3 text-sm font-semibold text-slate-300 border border-white/10 rounded-xl hover:bg-white/5 transition-colors">
                Sign In
              </Link>
              <Link to="/register" onClick={() => setMenuOpen(false)}
                className="text-center px-4 py-3 bg-blue-600 text-white text-sm font-bold rounded-xl shadow-lg shadow-blue-600/30">
                Get Started Free
              </Link>
            </div>
          </div>
        )}
      </nav>

      {/* ── Hero ── */}
      <section className="relative min-h-screen flex flex-col items-center justify-center pt-16 px-5 overflow-hidden">
        {/* Radial glow bg */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[800px] h-[800px] rounded-full bg-blue-600/10 blur-[120px]" />
          <div className="absolute top-1/3 left-1/4 w-[400px] h-[400px] rounded-full bg-violet-600/8 blur-[100px]" />
          <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] rounded-full bg-indigo-600/8 blur-[120px]" />
          {/* Grid overlay */}
          <div className="absolute inset-0 opacity-[0.03]"
            style={{ backgroundImage: 'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)', backgroundSize: '60px 60px' }} />
        </div>

        <div className="relative z-10 max-w-5xl mx-auto text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-blue-500/30 bg-blue-500/10 text-blue-400 text-xs font-bold uppercase tracking-widest mb-8 animate-fade-in">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />
            Next-gen Property Management
          </div>

          {/* Headline */}
          <h1 className="text-5xl md:text-7xl lg:text-8xl font-black tracking-tight leading-[0.9] mb-6 animate-fade-in-up">
            Manage Rentals<br />
            <span style={{
              background: 'linear-gradient(135deg, #60a5fa, #a78bfa, #34d399)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text'
            }}>Like a Pro.</span>
          </h1>

          {/* Sub */}
          <p className="text-lg md:text-xl text-slate-400 max-w-2xl mx-auto leading-relaxed mb-10 animate-fade-in-up stagger-1">
            The all-in-one platform for modern landlords. Automate billing, streamline maintenance, and give tenants a world-class portal experience.
          </p>

          {/* CTA buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16 animate-fade-in-up stagger-2">
            <Link to="/register"
              className="flex items-center gap-2 px-8 py-4 bg-blue-600 hover:bg-blue-500 text-white font-bold text-base rounded-2xl shadow-2xl shadow-blue-600/30 transition-all active:scale-95 hover:shadow-blue-500/40 hover:-translate-y-0.5">
              Start Free Trial <ArrowRight size={18} />
            </Link>
            <button onClick={() => scrollTo('#how-it-works')}
              className="flex items-center gap-2 px-8 py-4 border border-white/10 bg-white/5 hover:bg-white/10 text-white font-bold text-base rounded-2xl transition-all">
              <Play size={16} className="text-blue-400" /> See How It Works
            </button>
          </div>

          {/* Social proof */}
          <div className="flex items-center justify-center gap-3 animate-fade-in-up stagger-3">
            <div className="flex -space-x-2">
              {['bg-gradient-to-br from-blue-500 to-indigo-600', 'bg-gradient-to-br from-emerald-500 to-teal-600', 'bg-gradient-to-br from-violet-500 to-purple-600', 'bg-gradient-to-br from-amber-500 to-orange-600'].map((bg, i) => (
                <div key={i} className={`w-9 h-9 rounded-full ${bg} border-2 border-[#020817] flex items-center justify-center text-[10px] font-bold text-white`}>
                  {['SC', 'RN', 'DK', 'LH'][i]}
                </div>
              ))}
            </div>
            <div className="text-left">
              <div className="flex text-amber-400 text-xs">{'★★★★★'}</div>
              <p className="text-[11px] text-slate-400 font-medium">Trusted by <strong className="text-white">150+</strong> property managers</p>
            </div>
          </div>
        </div>

        {/* Dashboard Preview */}
        <div className="relative z-10 w-full max-w-5xl mx-auto mt-16 px-4 animate-fade-in-up stagger-4">
          <div className="relative rounded-2xl border border-white/10 bg-slate-900/80 backdrop-blur-sm shadow-2xl shadow-black/60 overflow-hidden p-1">
            {/* Browser bar */}
            <div className="flex items-center gap-2 px-3 py-2 border-b border-white/5">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-rose-500/60" />
                <div className="w-3 h-3 rounded-full bg-amber-500/60" />
                <div className="w-3 h-3 rounded-full bg-emerald-500/60" />
              </div>
              <div className="flex-1 mx-3 bg-white/5 rounded-lg h-6 flex items-center px-3">
                <Globe size={10} className="text-slate-500 mr-2" />
                <span className="text-[10px] text-slate-500 font-mono">rentflow.app/dashboard</span>
              </div>
            </div>
            {/* Mock Dashboard */}
            <div className="p-4 grid grid-cols-12 gap-3">
              {/* Sidebar mock */}
              <div className="col-span-2 hidden md:flex flex-col gap-2">
                {[Building2, BarChart3, Users, CreditCard, Wrench, Bell].map((Icon, i) => (
                  <div key={i} className={`h-8 rounded-xl flex items-center justify-center ${i === 1 ? 'bg-blue-600' : 'bg-white/5'}`}>
                    <Icon size={14} className={i === 1 ? 'text-white' : 'text-slate-500'} />
                  </div>
                ))}
              </div>
              {/* Main content mock */}
              <div className="col-span-12 md:col-span-10 space-y-3">
                <div className="grid grid-cols-4 gap-3">
                  {[
                    { label: 'Revenue', val: '$24,850', color: 'text-emerald-400' },
                    { label: 'Occupancy', val: '96%', color: 'text-blue-400' },
                    { label: 'Pending', val: '3', color: 'text-amber-400' },
                    { label: 'Units', val: '48', color: 'text-violet-400' },
                  ].map(({ label, val, color }) => (
                    <div key={label} className="bg-white/5 rounded-xl p-3">
                      <p className="text-[9px] text-slate-500 font-bold uppercase tracking-wider mb-1">{label}</p>
                      <p className={`text-base font-black ${color}`}>{val}</p>
                    </div>
                  ))}
                </div>
                {/* Fake chart bars */}
                <div className="bg-white/5 rounded-xl p-3">
                  <p className="text-[9px] text-slate-500 font-bold uppercase tracking-wider mb-3">Monthly Revenue</p>
                  <div className="flex items-end gap-2 h-16">
                    {[40, 65, 55, 80, 70, 90, 75, 95, 85, 100, 88, 92].map((h, i) => (
                      <div key={i} className="flex-1 rounded-t-md"
                        style={{ height: `${h}%`, background: `linear-gradient(to top, #3b82f6, #6366f1)`, opacity: i === 11 ? 1 : 0.4 }} />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
          {/* Glow under preview */}
          <div className="h-24 -mt-4 bg-gradient-to-t from-[#020817] to-transparent relative z-10" />
        </div>
      </section>

      {/* ── Stats ── */}
      <section className="py-16 px-5 relative">
        <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6">
          {STATS.map(({ value, label, icon: Icon }) => (
            <div key={label} className="text-center group">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-blue-600/10 border border-blue-500/20 text-blue-400 mb-3 group-hover:scale-110 transition-transform">
                <Icon size={22} />
              </div>
              <p className="text-3xl md:text-4xl font-black text-white mb-1">
                <CountUp target={value} />
              </p>
              <p className="text-sm text-slate-500 font-medium">{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Features ── */}
      <section id="features" className="py-24 px-5 relative">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-violet-600/6 blur-[100px]" />
        </div>

        <div className="max-w-6xl mx-auto relative z-10">
          <div className="text-center mb-16">
            <span className="inline-block px-3 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-400 text-xs font-bold uppercase tracking-widest mb-4">
              Everything You Need
            </span>
            <h2 className="text-4xl md:text-5xl font-black tracking-tight mb-4">
              A complete rentals<br />
              <span style={{ background: 'linear-gradient(135deg, #a78bfa, #60a5fa)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
                operating system.
              </span>
            </h2>
            <p className="text-slate-400 text-lg max-w-xl mx-auto">
              Every tool a modern property manager needs, beautifully integrated in one platform.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map(({ icon: Icon, gradient, glow, title, desc }) => (
              <div key={title}
                className="group relative bg-slate-900/60 border border-white/5 rounded-2xl p-6 hover:border-white/15 transition-all duration-300 hover:-translate-y-1 cursor-default overflow-hidden">
                {/* hover glow */}
                <div className={`absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none`}
                  style={{ background: 'radial-gradient(ellipse at top left, rgba(99,102,241,0.08), transparent 60%)' }} />
                <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${gradient} flex items-center justify-center mb-5 shadow-xl ${glow} group-hover:scale-110 transition-transform duration-300`}>
                  <Icon size={22} className="text-white" />
                </div>
                <h3 className="text-base font-black text-white mb-2">{title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How It Works ── */}
      <section id="how-it-works" className="py-24 px-5">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <span className="inline-block px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold uppercase tracking-widest mb-4">
              Simple Setup
            </span>
            <h2 className="text-4xl md:text-5xl font-black tracking-tight mb-4">
              Up and running<br />
              <span style={{ background: 'linear-gradient(135deg, #34d399, #60a5fa)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
                in 4 easy steps.
              </span>
            </h2>
            <p className="text-slate-400 text-lg max-w-lg mx-auto">
              No complex setup, no technical skills needed. Be live in under an hour.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-5">
            {STEPS.map(({ step, title, desc, color }, idx) => (
              <div key={step}
                className="group relative bg-slate-900/60 border border-white/5 rounded-2xl p-7 hover:border-white/15 transition-all duration-300 hover:-translate-y-1 overflow-hidden">
                <div className={`absolute top-0 right-0 text-[120px] font-black leading-none opacity-[0.04] select-none pointer-events-none translate-x-4 -translate-y-4`}
                  style={{ background: 'linear-gradient(135deg, #60a5fa, #a78bfa)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
                  {step}
                </div>
                <div className={`inline-flex px-3 py-1 rounded-xl bg-gradient-to-r ${color} text-white text-xs font-black mb-4 shadow-lg`}>
                  Step {step}
                </div>
                <h3 className="text-lg font-black text-white mb-2">{title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Testimonials ── */}
      <section id="testimonials" className="py-24 px-5 relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] rounded-full bg-blue-600/5 blur-[120px]" />
        </div>

        <div className="max-w-6xl mx-auto relative z-10">
          <div className="text-center mb-16">
            <span className="inline-block px-3 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-bold uppercase tracking-widest mb-4">
              Real Stories
            </span>
            <h2 className="text-4xl md:text-5xl font-black tracking-tight mb-4">
              Loved by landlords<br />
              <span style={{ background: 'linear-gradient(135deg, #fbbf24, #f59e0b)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
                everywhere.
              </span>
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-5">
            {TESTIMONIALS.map(({ name, role, avatar, avatarBg, rating, text }) => (
              <div key={name} className="bg-slate-900/60 border border-white/5 rounded-2xl p-6 hover:border-white/15 transition-all duration-300 hover:-translate-y-1 flex flex-col">
                {/* Stars */}
                <div className="flex gap-0.5 mb-4">
                  {Array.from({ length: rating }).map((_, i) => (
                    <Star key={i} size={14} className="text-amber-400 fill-amber-400" />
                  ))}
                </div>
                <p className="text-sm text-slate-300 leading-relaxed flex-1 mb-5 italic">{text}</p>
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${avatarBg} flex items-center justify-center text-xs font-black text-white flex-shrink-0`}>
                    {avatar}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white">{name}</p>
                    <p className="text-[11px] text-slate-500 font-medium">{role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Pricing ── */}
      <section id="pricing" className="py-24 px-5">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <span className="inline-block px-3 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-bold uppercase tracking-widest mb-4">
              Transparent Pricing
            </span>
            <h2 className="text-4xl md:text-5xl font-black tracking-tight mb-4">
              Plans for every<br />
              <span style={{ background: 'linear-gradient(135deg, #60a5fa, #6366f1)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
                portfolio size.
              </span>
            </h2>
            <p className="text-slate-400 text-lg">Start free, upgrade when you're ready. No lock-in contracts.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 items-center">
            {PLANS.map(({ name, price, period, desc, color, highlight, badge, perks }) => (
              <div key={name}
                className={`relative rounded-2xl overflow-hidden transition-all duration-300 hover:-translate-y-1 ${
                  highlight
                    ? 'ring-2 ring-blue-500/50 scale-105 shadow-2xl shadow-blue-600/20'
                    : 'border border-white/5 bg-slate-900/60 hover:border-white/15'
                }`}>
                {highlight && (
                  <div className={`absolute inset-0 bg-gradient-to-br ${color} opacity-10 pointer-events-none`} />
                )}
                {badge && (
                  <div className="absolute top-4 right-4">
                    <span className="px-3 py-1 text-[10px] font-black uppercase tracking-widest rounded-full bg-blue-600 text-white shadow-lg">
                      {badge}
                    </span>
                  </div>
                )}
                <div className={`p-7 ${highlight ? 'bg-slate-900/80' : ''}`}>
                  <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2">{name}</p>
                  <div className="flex items-end gap-1 mb-2">
                    <span className="text-4xl font-black text-white">{price}</span>
                    {period && <span className="text-slate-400 font-medium mb-1">{period}</span>}
                  </div>
                  <p className="text-sm text-slate-400 mb-6">{desc}</p>
                  <ul className="space-y-2.5 mb-7">
                    {perks.map(p => (
                      <li key={p} className="flex items-center gap-2.5 text-sm">
                        <div className={`w-4 h-4 rounded-full bg-gradient-to-br ${color} flex items-center justify-center flex-shrink-0`}>
                          <Check size={10} className="text-white" strokeWidth={3} />
                        </div>
                        <span className="text-slate-300">{p}</span>
                      </li>
                    ))}
                  </ul>
                  <Link to={name === 'Enterprise' ? '#contact' : '/register'}
                    className={`block text-center py-3 rounded-xl text-sm font-bold transition-all active:scale-95 ${
                      highlight
                        ? `bg-gradient-to-r ${color} text-white shadow-xl hover:opacity-90`
                        : 'border border-white/10 bg-white/5 hover:bg-white/10 text-white'
                    }`}>
                    {name === 'Enterprise' ? 'Contact Sales' : 'Get Started Free'}
                  </Link>
                </div>
              </div>
            ))}
          </div>

          <p className="text-center text-slate-500 text-sm mt-8">
            All plans include a <strong className="text-slate-300">14-day free trial</strong>. No credit card required.
          </p>
        </div>
      </section>

      {/* ── CTA Banner ── */}
      <section className="py-20 px-5">
        <div className="max-w-4xl mx-auto">
          <div className="relative rounded-3xl overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-600 via-indigo-700 to-violet-700" />
            <div className="absolute inset-0 pointer-events-none">
              <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
              <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2" />
            </div>
            <div className="relative z-10 text-center py-16 px-8">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/15 text-white text-xs font-bold uppercase tracking-widest mb-6">
                <Award size={12} /> Limited Early Access
              </div>
              <h2 className="text-4xl md:text-5xl font-black text-white mb-4 tracking-tight">
                Ready to take control<br />of your properties?
              </h2>
              <p className="text-blue-100 text-lg mb-8 max-w-lg mx-auto">
                Join 150+ property managers who've transformed their operations with RentFlow.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link to="/register"
                  className="flex items-center gap-2 px-8 py-4 bg-white text-blue-700 font-black text-base rounded-2xl shadow-2xl hover:shadow-3xl transition-all active:scale-95 hover:-translate-y-0.5">
                  Start Free Trial <ArrowRight size={18} />
                </Link>
                <Link to="/login"
                  className="flex items-center gap-2 px-8 py-4 border border-white/30 bg-white/10 hover:bg-white/20 text-white font-bold text-base rounded-2xl transition-all">
                  Sign In
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-white/5 py-16 px-5">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-4 gap-10 mb-12">
            {/* Brand */}
            <div className="md:col-span-1">
              <div className="flex items-center gap-2.5 mb-4">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
                  <Building2 size={15} className="text-white" />
                </div>
                <span className="font-black text-white">RentFlow</span>
              </div>
              <p className="text-sm text-slate-500 leading-relaxed mb-5">
                The modern way to manage rental properties. Built for landlords who mean business.
              </p>
              <div className="flex gap-3">
                {[Share2, MessageCircle, Camera, Link2].map((Icon, i) => (
                  <a key={i} href="#" className="w-8 h-8 rounded-lg bg-white/5 border border-white/5 flex items-center justify-center text-slate-500 hover:text-white hover:bg-white/10 transition-colors">
                    <Icon size={14} />
                  </a>
                ))}
              </div>
            </div>

            {/* Links */}
            {[
              { title: 'Product', links: ['Features', 'Pricing', 'Changelog', 'Roadmap'] },
              { title: 'Company', links: ['About', 'Blog', 'Careers', 'Press'] },
              { title: 'Support', links: ['Documentation', 'Help Center', 'Status', 'Contact'] },
            ].map(({ title, links }) => (
              <div key={title}>
                <p className="text-xs font-black text-slate-300 uppercase tracking-widest mb-4">{title}</p>
                <ul className="space-y-2.5">
                  {links.map(link => (
                    <li key={link}>
                      <a href="#" className="text-sm text-slate-500 hover:text-white transition-colors">{link}</a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Contact strip */}
          <div className="border-t border-white/5 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex flex-col sm:flex-row items-center gap-5 text-sm text-slate-500">
              <a href="mailto:hello@rentflow.app" className="flex items-center gap-2 hover:text-white transition-colors">
                <Mail size={14} /> hello@rentflow.app
              </a>
              <a href="tel:+85523000000" className="flex items-center gap-2 hover:text-white transition-colors">
                <Phone size={14} /> +855 23 000 000
              </a>
              <span className="flex items-center gap-2">
                <MapPin size={14} /> Phnom Penh, Cambodia
              </span>
            </div>
            <p className="text-xs text-slate-600">
              © {new Date().getFullYear()} RentFlow. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
