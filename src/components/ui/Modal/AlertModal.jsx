import React from 'react';
import { AlertCircle, Trash2, Info, CheckCircle2, X } from 'lucide-react';
import Modal from './Modal';

export default function AlertModal({ 
  isOpen, 
  onClose, 
  onConfirm, 
  title, 
  message, 
  type = 'danger', // danger, warning, success, info
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  loading = false
}) {
  
  const icons = {
    danger: {
      bg: 'bg-rose-50 dark:bg-rose-900/30',
      text: 'text-rose-600 dark:text-rose-400',
      border: 'border-rose-100 dark:border-rose-800/50',
      btn: 'bg-rose-600 hover:bg-rose-700 shadow-rose-600/20',
      icon: <Trash2 size={40} />
    },
    warning: {
      bg: 'bg-amber-50 dark:bg-amber-900/30',
      text: 'text-amber-600 dark:text-amber-400',
      border: 'border-amber-100 dark:border-amber-800/50',
      btn: 'bg-amber-600 hover:bg-amber-700 shadow-amber-600/20',
      icon: <AlertCircle size={40} />
    },
    success: {
      bg: 'bg-emerald-50 dark:bg-emerald-900/30',
      text: 'text-emerald-600 dark:text-emerald-400',
      border: 'border-emerald-100 dark:border-emerald-800/50',
      btn: 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/20',
      icon: <CheckCircle2 size={40} />
    },
    info: {
      bg: 'bg-blue-50 dark:bg-blue-900/30',
      text: 'text-blue-600 dark:text-blue-400',
      border: 'border-blue-100 dark:border-blue-800/50',
      btn: 'bg-blue-600 hover:bg-blue-700 shadow-blue-600/20',
      icon: <Info size={40} />
    }
  }[type];

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} size="max-w-md">
      <div className="flex flex-col items-center text-center py-2">
        {/* Animated Icon Container */}
        <div className={`
          w-24 h-24 rounded-[2rem] ${icons.bg} ${icons.text} ${icons.border} border-4
          flex items-center justify-center mb-8
          shadow-[0_20px_40px_-12px_rgba(0,0,0,0.1)]
          animate-in zoom-in-50 duration-500
        `}>
          <div className="animate-bounce-subtle">
            {icons.icon}
          </div>
        </div>

        {/* Message Content */}
        <h3 className="text-2xl font-black text-slate-800 dark:text-white mb-3 tracking-tight">
          {title}
        </h3>
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-10 leading-relaxed font-medium px-4">
          {message}
        </p>

        {/* Action Buttons */}
        <div className="flex gap-4 w-full">
          <button 
            onClick={onClose} 
            disabled={loading}
            className="flex-1 py-4 bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 font-black rounded-2xl transition-all active:scale-95 disabled:opacity-50"
          >
            {cancelText}
          </button>
          <button 
            onClick={onConfirm} 
            disabled={loading}
            className={`
              flex-[1.8] py-4 ${icons.btn} text-white font-black rounded-2xl 
              shadow-2xl active:scale-95 transition-all
              flex items-center justify-center gap-2 disabled:opacity-50
            `}
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              confirmText
            )}
          </button>
        </div>
      </div>

      <style>{`
        @keyframes bounceSubtle {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-5px); }
        }
        .animate-bounce-subtle {
          animation: bounceSubtle 3s ease-in-out infinite;
        }
      `}</style>
    </Modal>
  );
}
