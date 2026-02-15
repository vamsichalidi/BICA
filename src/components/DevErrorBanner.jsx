import React, { useEffect, useState } from 'react';
import { AlertCircle, X } from 'lucide-react';

export default function DevErrorBanner() {
  const [errors, setErrors] = useState([]);
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (process.env.NODE_ENV !== 'development') return;

    const handleError = (event) => {
      setErrors(prev => [...prev, {
        id: Date.now(),
        message: event.message || 'Unknown error',
        stack: event.filename ? `${event.filename}:${event.lineno}` : 'Unknown'
      }]);
      setShow(true);
    };

    window.addEventListener('error', handleError);
    return () => window.removeEventListener('error', handleError);
  }, []);

  if (process.env.NODE_ENV !== 'development' || !show || errors.length === 0) {
    return null;
  }

  return (
    <div className="fixed top-14 left-0 right-0 z-50 pointer-events-none">
      <div className="max-w-lg mx-auto px-4 space-y-2 pointer-events-auto">
        {errors.slice(-3).map(error => (
          <div 
            key={error.id}
            className="bg-red-500 text-white px-4 py-3 rounded-lg flex items-start gap-3 shadow-lg"
          >
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold break-words">{error.message}</p>
              <p className="text-xs opacity-80 mt-1">{error.stack}</p>
              <p className="text-xs opacity-70 mt-2">👉 Check browser console for details</p>
            </div>
            <button
              onClick={() => setErrors(prev => prev.filter(e => e.id !== error.id))}
              className="shrink-0 hover:opacity-80 mt-0.5"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}