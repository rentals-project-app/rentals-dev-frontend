const variants = {
  // Room / general statuses
  Available:   'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300',
  Booked:      'bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300',
  Occupied:    'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300',
  Maintenance: 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300',
  // Property
  Active:      'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300',
  Inactive:    'bg-slate-100 text-slate-500 dark:bg-slate-700 dark:text-slate-300',
  // Contract
  Expired:     'bg-orange-100 text-orange-700 dark:bg-orange-500/20 dark:text-orange-300',
  Terminated:  'bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-300',
  // Invoice
  Paid:        'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300',
  Unpaid:      'bg-slate-100 text-slate-500 dark:bg-slate-700 dark:text-slate-300',
  Overdue:     'bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-300',
};

export default function StatusBadge({ status }) {
  const normalized = status ? status.charAt(0).toUpperCase() + status.slice(1).toLowerCase() : 'Unknown';
  const cls = variants[normalized] ?? 'bg-slate-100 text-slate-500 dark:bg-slate-700 dark:text-slate-300';
  
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-widest leading-none ${cls}`}>
      {normalized}
    </span>
  );
}
