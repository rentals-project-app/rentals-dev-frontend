import { AlertTriangle } from 'lucide-react';
import Modal from './Modal';

export default function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title = 'Confirm Action',
  message = 'Are you sure you want to proceed?',
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  variant = 'danger',
  loading = false,
}) {
  const variants = {
    danger: {
      icon: 'bg-rose-50 dark:bg-rose-900/20 text-rose-500',
      btn: 'bg-rose-600 hover:bg-rose-700 text-white',
      border: 'border-rose-100 dark:border-rose-800',
    },
    warning: {
      icon: 'bg-amber-50 dark:bg-amber-900/20 text-amber-500',
      btn: 'bg-amber-600 hover:bg-amber-700 text-white',
      border: 'border-amber-100 dark:border-amber-800',
    },
    info: {
      icon: 'bg-blue-50 dark:bg-blue-900/20 text-blue-500',
      btn: 'bg-blue-600 hover:bg-blue-700 text-white',
      border: 'border-blue-100 dark:border-blue-800',
    },
  };

  const style = variants[variant] || variants.danger;

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="max-w-sm">
      <div className="text-center">
        <div className={`w-14 h-14 rounded-2xl ${style.icon} flex items-center justify-center mx-auto mb-4`}>
          <AlertTriangle size={24} />
        </div>
        <h3 className="text-base font-bold text-slate-800 dark:text-white mb-2">{title}</h3>
        <p className="text-sm text-slate-500 dark:text-slate-400 font-medium leading-relaxed">{message}</p>
      </div>

      <div className={`mt-6 pt-4 border-t ${style.border} flex gap-3`}>
        <button
          onClick={onClose}
          disabled={loading}
          className="flex-1 py-3 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-bold text-sm hover:bg-slate-50 dark:hover:bg-slate-700 transition-all disabled:opacity-50"
        >
          {cancelText}
        </button>
        <button
          onClick={onConfirm}
          disabled={loading}
          className={`flex-1 py-3 rounded-xl font-bold text-sm transition-all active:scale-95 disabled:opacity-50 disabled:active:scale-100 flex items-center justify-center gap-2 ${style.btn}`}
        >
          {loading ? (
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            confirmText
          )}
        </button>
      </div>
    </Modal>
  );
}
