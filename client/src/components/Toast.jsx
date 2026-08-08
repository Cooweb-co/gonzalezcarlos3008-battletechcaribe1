import { useEffect } from 'react';
import { useCloset } from '../context/ClosetContext.jsx';

export default function Toast() {
  const { notice, dismissNotice } = useCloset();

  useEffect(() => {
    if (!notice) return undefined;
    const timer = setTimeout(dismissNotice, 3500);
    return () => clearTimeout(timer);
  }, [notice, dismissNotice]);

  if (!notice) return null;

  const isError = notice.type === 'error';

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-4 right-4 z-50 max-w-sm rounded-xl border px-4 py-3 text-sm font-medium shadow-lg transition-all animate-in ${
        isError
          ? 'border-red-200 bg-red-50 text-red-700'
          : 'border-emerald-200 bg-emerald-50 text-emerald-700'
      }`}
    >
      <div className="flex items-start gap-2">
        <span>{isError ? '⚠️' : '✅'}</span>
        <p className="flex-1">{notice.message}</p>
        <button
          type="button"
          onClick={dismissNotice}
          className="text-current/60 hover:text-current"
          aria-label="Cerrar notificación"
        >
          ✕
        </button>
      </div>
    </div>
  );
}
