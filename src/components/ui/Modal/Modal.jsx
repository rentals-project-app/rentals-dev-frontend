import { X } from 'lucide-react';

export default function Modal({ isOpen, onClose, title, children, size = "max-w-lg" }) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm animate-modal-backdrop"
        onClick={onClose}
      />
      {/* Panel */}
      <div className={`relative z-10 bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full ${size} mx-4 p-6 animate-modal-panel transition-colors`}>
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-bold text-slate-800 dark:text-white">{title}</h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-400 transition-colors"
          >
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
