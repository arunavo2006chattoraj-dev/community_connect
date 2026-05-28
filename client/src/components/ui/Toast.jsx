import React, { useEffect } from 'react';
import { X, CheckCircle, AlertCircle, Info } from 'lucide-react';

export const Toast = ({
  message,
  type = 'success', // 'success' | 'error' | 'info'
  onClose,
  duration = 4000
}) => {
  useEffect(() => {
    if (duration > 0) {
      const timer = setTimeout(() => {
        onClose();
      }, duration);
      return () => clearTimeout(timer);
    }
  }, [duration, onClose]);

  const icons = {
    success: <CheckCircle className="w-5 h-5 text-emerald-500" />,
    error: <AlertCircle className="w-5 h-5 text-rose-500" />,
    info: <Info className="w-5 h-5 text-blue-500" />
  };

  const colors = {
    success: 'border-emerald-500/30 bg-emerald-500/5 text-slate-800 dark:text-slate-200',
    error: 'border-rose-500/30 bg-rose-500/5 text-slate-800 dark:text-slate-200',
    info: 'border-blue-500/30 bg-blue-500/5 text-slate-800 dark:text-slate-200'
  };

  return (
    <div
      className={`
        fixed bottom-6 right-6 z-50 flex items-center gap-3 px-4 py-3 rounded-2xl border backdrop-blur-md shadow-2xl animate-float max-w-sm
        ${colors[type]}
      `}
    >
      {icons[type]}
      <p className="text-sm font-medium">{message}</p>
      <button
        onClick={onClose}
        className="p-1 hover:bg-slate-200/50 dark:hover:bg-slate-800/50 rounded-lg transition-all"
      >
        <X className="w-4 h-4 text-slate-500" />
      </button>
    </div>
  );
};

export default Toast;
