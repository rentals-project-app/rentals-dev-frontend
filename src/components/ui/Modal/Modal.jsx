import { X } from 'lucide-react';
import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Modal({ isOpen, onClose, title, children, size = "max-w-2xl" }) {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    const handleEsc = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handleEsc);
    return () => { 
      document.body.style.overflow = ''; 
      window.removeEventListener('keydown', handleEsc);
    };
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 overflow-hidden">
          {/* Backdrop with enhanced blur */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-[8px]"
            onClick={onClose}
          />

          {/* Modal Container */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 20, filter: 'blur(10px)' }}
            animate={{ opacity: 1, scale: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, scale: 0.95, y: 10, filter: 'blur(10px)' }}
            transition={{ 
              type: "spring",
              damping: 25,
              stiffness: 300,
              mass: 1,
              opacity: { duration: 0.2 },
              filter: { duration: 0.3 }
            }}
            className={`
              relative z-10 w-full ${size} bg-white/95 dark:bg-slate-800/95 backdrop-blur-xl
              rounded-[2.5rem] shadow-[0_32px_64px_-12px_rgba(0,0,0,0.3)]
              border border-white/20 dark:border-slate-700/50
              max-h-[90vh] flex flex-col
            `}
          >
            {/* Header - Fixed */}
            <div className="flex items-center justify-between p-6 sm:p-8 border-b border-slate-100 dark:border-slate-700/50">
              <h2 className="text-xl sm:text-2xl font-black text-slate-800 dark:text-white tracking-tight leading-none">
                {title}
              </h2>
              <button
                onClick={onClose}
                className="group p-2.5 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-2xl bg-slate-100/50 dark:bg-slate-700/50 hover:bg-rose-500 hover:text-white dark:hover:bg-rose-600 transition-all duration-300"
              >
                <X size={20} className="transition-transform duration-300 group-hover:rotate-90" />
              </button>
            </div>

            {/* Content - Scrollable */}
            <div className="flex-1 overflow-y-auto p-6 sm:p-8 custom-scrollbar scroll-smooth">
              {children}
            </div>
          </motion.div>

          <style>{`
            .custom-scrollbar::-webkit-scrollbar {
              width: 6px;
            }
            .custom-scrollbar::-webkit-scrollbar-track {
              background: transparent;
            }
            .custom-scrollbar::-webkit-scrollbar-thumb {
              background: #e2e8f0;
              border-radius: 10px;
            }
            .dark .custom-scrollbar::-webkit-scrollbar-thumb {
              background: #334155;
            }
            .custom-scrollbar::-webkit-scrollbar-thumb:hover {
              background: #cbd5e1;
            }
          `}</style>
        </div>
      )}
    </AnimatePresence>
  );
}
