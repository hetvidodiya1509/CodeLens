import React, { useEffect } from "react";
import { X, CheckCircle, AlertCircle, Info } from "lucide-react";

const Toast = ({ message, type = "info", onClose, duration = 4000 }) => {
  useEffect(() => {
    if (duration > 0) {
      const timer = setTimeout(() => {
        onClose();
      }, duration);
      return () => clearTimeout(timer);
    }
  }, [duration, onClose]);

  const typeStyles = {
    success: {
      bg: "bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900/50",
      text: "text-emerald-800 dark:text-emerald-200",
      icon: <CheckCircle className="w-5 h-5 text-emerald-500" />
    },
    error: {
      bg: "bg-rose-50 dark:bg-rose-950/30 border-rose-200 dark:border-rose-900/50",
      text: "text-rose-800 dark:text-rose-200",
      icon: <AlertCircle className="w-5 h-5 text-rose-500" />
    },
    info: {
      bg: "bg-brand-50 dark:bg-brand-950/30 border-brand-200 dark:border-brand-900/50",
      text: "text-brand-800 dark:text-brand-200",
      icon: <Info className="w-5 h-5 text-brand-500" />
    }
  };

  const style = typeStyles[type] || typeStyles.info;

  return (
    <div className={`fixed bottom-5 right-5 z-50 flex items-center gap-3 p-4 rounded-xl border shadow-lg max-w-sm w-full animate-slide-in ${style.bg} ${style.text}`}>
      <div className="flex-shrink-0">{style.icon}</div>
      <div className="flex-1 text-sm font-medium">{message}</div>
      <button 
        onClick={onClose} 
        className="flex-shrink-0 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};

export default Toast;
