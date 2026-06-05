import React from 'react';
import { useToast } from '../../hooks/useToast';
import { CheckCircle, AlertCircle, Info, X } from 'lucide-react';

const Toast = () => {
  const { toasts, removeToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-20 md:bottom-6 right-0 left-0 md:left-auto md:right-6 z-50 flex flex-col items-center md:items-end gap-2 px-4 md:px-0 pointer-events-none">
      {toasts.map((toast) => {
        const Icon = toast.type === 'success' ? CheckCircle :
                     toast.type === 'error' ? AlertCircle : Info;
                     
        const bgClasses = toast.type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' :
                          toast.type === 'error' ? 'bg-red-50 border-red-200 text-red-800' :
                          'bg-blue-50 border-blue-200 text-blue-800';
                          
        const iconClasses = toast.type === 'success' ? 'text-emerald-500' :
                            toast.type === 'error' ? 'text-red-500' :
                            'text-blue-500';

        return (
          <div 
            key={toast.id}
            className={`pointer-events-auto flex items-center gap-3 p-4 rounded-xl border shadow-lg max-w-sm w-full animate-slide-up ${bgClasses}`}
          >
            <Icon className={`w-5 h-5 flex-shrink-0 ${iconClasses}`} />
            <p className="text-sm font-medium flex-1">{toast.message}</p>
            <button 
              onClick={() => removeToast(toast.id)}
              className="text-slate-400 hover:text-slate-600 focus:outline-none"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};

export default Toast;
