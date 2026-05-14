import React from 'react';
import { useToast } from '../../../context/ToastContext';
import { CheckCircle2, AlertCircle, XCircle, Info, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const ToastItem = ({ id, message, type, hideToast }) => {
  const styles = {
    success: {
      bg: 'bg-emerald-50/80 dark:bg-emerald-950/40 border-emerald-200/50 dark:border-emerald-500/20 text-emerald-600 dark:text-emerald-400',
      icon: <CheckCircle2 className="w-5 h-5" />
    },
    error: {
      bg: 'bg-rose-50/80 dark:bg-rose-950/40 border-rose-200/50 dark:border-rose-500/20 text-rose-600 dark:text-rose-400',
      icon: <XCircle className="w-5 h-5" />
    },
    warning: {
      bg: 'bg-amber-50/80 dark:bg-amber-950/40 border-amber-200/50 dark:border-amber-500/20 text-amber-600 dark:text-amber-400',
      icon: <AlertCircle className="w-5 h-5" />
    },
    info: {
      bg: 'bg-blue-50/80 dark:bg-blue-950/40 border-blue-200/50 dark:border-blue-500/20 text-blue-600 dark:text-blue-400',
      icon: <Info className="w-5 h-5" />
    }
  }[type];

  return (
    <motion.div 
      initial={{ opacity: 0, y: -20, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
      layout
      className="mb-3 w-full flex justify-center"
    >
      <div className={`
        relative flex items-center gap-3.5 px-5 py-4 min-w-[320px] max-w-md
        rounded-[1.5rem] border backdrop-blur-2xl shadow-[0_20px_40px_-12px_rgba(0,0,0,0.15)]
        transition-all hover:scale-[1.02] active:scale-95 group ${styles.bg}
        hover:shadow-[0_24px_48px_-12px_rgba(0,0,0,0.2)]
      `}>
        <div className="flex-shrink-0 drop-shadow-sm">{styles.icon}</div>
        
        <div className="flex-1 text-[13px] font-black tracking-tight leading-snug pr-2">
          {message}
        </div>

        <button 
          onClick={() => hideToast(id)}
          className="p-1.5 opacity-30 group-hover:opacity-100 transition-all rounded-xl hover:bg-black/5 dark:hover:bg-white/5"
        >
          <X size={16} strokeWidth={2.5} />
        </button>
      </div>
    </motion.div>
  );
};

const Toast = () => {
  const { toasts, hideToast } = useToast();

  return (
    <div className="fixed top-6 left-1/2 -translate-x-1/2 z-[10000] flex flex-col items-center pointer-events-none w-full max-w-lg px-4">
      <div className="pointer-events-auto w-full flex flex-col items-center">
        <AnimatePresence mode="popLayout">
          {toasts.map((toast) => (
            <ToastItem 
              key={toast.id} 
              {...toast} 
              hideToast={hideToast} 
            />
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default Toast;

