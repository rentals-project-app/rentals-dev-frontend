import React from 'react';
import { useToast } from '../../../context/ToastContext';
import { CheckCircle2, AlertCircle, XCircle, Info, X } from 'lucide-react';

const ToastItem = ({ id, message, type, hideToast, duration }) => {
  const styles = {
    success: {
      bg: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500',
      icon: <CheckCircle2 className="w-5 h-5" />,
      progress: 'bg-emerald-500'
    },
    error: {
      bg: 'bg-rose-500/10 border-rose-500/20 text-rose-500',
      icon: <XCircle className="w-5 h-5" />,
      progress: 'bg-rose-500'
    },
    warning: {
      bg: 'bg-amber-500/10 border-amber-500/20 text-amber-500',
      icon: <AlertCircle className="w-5 h-5" />,
      progress: 'bg-amber-500'
    },
    info: {
      bg: 'bg-blue-500/10 border-blue-500/20 text-blue-500',
      icon: <Info className="w-5 h-5" />,
      progress: 'bg-blue-500'
    }
  }[type];

  return (
    <div className="animate-in slide-in-from-top-10 fade-in duration-500 mb-4 w-full flex justify-center">
      <div className={`relative flex items-center gap-3 px-4 py-3 min-w-[300px] rounded-2xl border backdrop-blur-3xl shadow-2xl shadow-black/10 transition-all ${styles.bg}`}>
        <div className="flex-shrink-0">{styles.icon}</div>
        <div className="flex-1 text-sm font-black tracking-tight leading-none uppercase pr-4">
          {message}
        </div>
        <button 
          onClick={() => hideToast(id)}
          className="p-1.5 opacity-40 hover:opacity-100 transition-opacity rounded-lg hover:bg-black/5"
        >
          <X size={14} strokeWidth={3} />
        </button>

        {/* Progress Bar Animation */}
        <div className="absolute bottom-0 left-0 w-full h-[3px] bg-black/5 rounded-b-2xl overflow-hidden">
          <div 
            className={`h-full animate-progress ease-linear origin-left ${styles.progress}`} 
            style={{ animationDuration: `${duration}ms` }}
          />
        </div>
      </div>
    </div>
  );
};

const Toast = () => {
  const { toasts, hideToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed top-10 left-1/2 -translate-x-1/2 z-[9999] flex flex-col items-center pointer-events-none w-full max-w-md px-4">
      <div className="pointer-events-auto w-full flex flex-col items-center">
        {toasts.map((toast) => (
          <ToastItem 
            key={toast.id} 
            {...toast} 
            hideToast={hideToast} 
          />
        ))}
      </div>
    </div>
  );
};

export default Toast;
