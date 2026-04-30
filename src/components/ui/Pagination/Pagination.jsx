import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useLanguage } from '../../../i18n/LanguageContext';

export default function Pagination({ currentPage, totalPages, onPageChange }) {
  const { t } = useLanguage();

  if (totalPages <= 1) return null;

  const pages = [];
  for (let i = 1; i <= totalPages; i++) {
    // Show first, last, and pages around current
    if (i === 1 || i === totalPages || (i >= currentPage - 1 && i <= currentPage + 1)) {
        pages.push(i);
    } else if (i === currentPage - 2 || i === currentPage + 2) {
        pages.push('...');
    }
  }

  // Remove duplicate dots
  const uniquePages = pages.filter((v, i, a) => v !== '...' || a[i - 1] !== '...');

  return (
    <div className="flex items-center justify-between px-6 py-4 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-[2.5rem] shadow-sm mt-8 transition-all animate-fade-in">
      
      {/* Mobile View: Simple Prev/Next */}
      <div className="flex flex-1 justify-between sm:hidden">
        <button
          onClick={() => onPageChange(Math.max(1, currentPage - 1))}
          disabled={currentPage === 1}
          className="flex items-center gap-2 px-5 py-2.5 text-xs font-black uppercase tracking-widest text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl hover:bg-slate-100 dark:hover:bg-slate-700 transition-all disabled:opacity-40 active:scale-95"
        >
          <ChevronLeft size={16} /> {t('Previous') || 'Prev'}
        </button>
        <button
          onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
          disabled={currentPage === totalPages}
          className="flex items-center gap-2 px-5 py-2.5 text-xs font-black uppercase tracking-widest text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl hover:bg-slate-100 dark:hover:bg-slate-700 transition-all disabled:opacity-40 active:scale-95"
        >
          {t('Next') || 'Next'} <ChevronRight size={16} />
        </button>
      </div>

      {/* Desktop View: Full Pagination */}
      <div className="hidden sm:flex sm:flex-1 sm:items-center sm:justify-between">
        <div className="flex flex-col">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">
             Navigation Control
          </p>
          <p className="text-sm font-black text-slate-700 dark:text-slate-200 tracking-tight">
            {t('Page') || 'Page'} <span className="text-blue-600 dark:text-blue-400">{currentPage}</span> {t('Of') || 'of'} <span className="text-slate-900 dark:text-white">{totalPages}</span>
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => onPageChange(Math.max(1, currentPage - 1))}
            disabled={currentPage === 1}
            className="w-10 h-10 flex items-center justify-center rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-400 dark:text-slate-500 border border-slate-200 dark:border-slate-700 hover:bg-white dark:hover:bg-slate-700 hover:text-blue-600 dark:hover:text-blue-400 hover:shadow-lg hover:shadow-blue-500/10 transition-all disabled:opacity-20 active:scale-90"
          >
            <ChevronLeft size={20} />
          </button>
          
          <div className="flex items-center gap-1.5 p-1 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-800">
            {uniquePages.map((p, i) => (
              p === '...' ? (
                <span key={`dots-${i}`} className="w-10 h-10 flex items-center justify-center text-sm font-black text-slate-400">
                  •••
                </span>
              ) : (
                <button
                  key={p}
                  onClick={() => onPageChange(p)}
                  className={`w-10 h-10 flex items-center justify-center text-sm font-black rounded-xl transition-all ${
                    currentPage === p
                      ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30 scale-105 z-10'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-white dark:hover:bg-slate-800 hover:text-blue-600 dark:hover:text-white transition-all active:scale-95'
                  }`}
                >
                  {p}
                </button>
              )
            ))}
          </div>

          <button
            onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
            disabled={currentPage === totalPages}
            className="w-10 h-10 flex items-center justify-center rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-400 dark:text-slate-500 border border-slate-200 dark:border-slate-700 hover:bg-white dark:hover:bg-slate-700 hover:text-blue-600 dark:hover:text-blue-400 hover:shadow-lg hover:shadow-blue-500/10 transition-all disabled:opacity-20 active:scale-90"
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </div>
    </div>
  );
}
