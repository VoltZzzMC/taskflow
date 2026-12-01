import { useEffect } from 'react';

export interface ToastMsg { msg: string; type: 'ok' | 'error'; }

export default function Toast({ toast, onClose }: { toast: ToastMsg | null; onClose: () => void }) {
  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(onClose, 2800);
    return () => clearTimeout(id);
  }, [toast, onClose]);

  return (
    <div className={`toast ${toast ? 'show' : ''} ${toast?.type === 'error' ? 'error' : ''}`} role="status" aria-live="polite">
      {toast?.msg}
    </div>
  );
}
