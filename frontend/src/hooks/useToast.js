import { useState, useCallback } from 'react';

// Create a simple event bus for global toasts without context wrapper
let toastListeners = [];

export const toast = {
  show: (message, type = 'info') => {
    toastListeners.forEach(listener => listener({ id: Date.now(), message, type }));
  },
  success: (message) => toast.show(message, 'success'),
  error: (message) => toast.show(message, 'error'),
  warning: (message) => toast.show(message, 'warning'),
};

export const useToast = () => {
  const [toasts, setToasts] = useState([]);

  // Subscribe to toast events
  useState(() => {
    const listener = (newToast) => {
      setToasts(prev => [...prev, newToast]);
      // Auto dismiss after 3s
      setTimeout(() => {
        setToasts(prev => prev.filter(t => t.id !== newToast.id));
      }, 3000);
    };
    toastListeners.push(listener);
    return () => {
      toastListeners = toastListeners.filter(l => l !== listener);
    };
  });

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  return { toasts, removeToast };
};
