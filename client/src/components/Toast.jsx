import { useEffect } from 'react';
import { AlertIcon, CheckIcon, CloseIcon } from './Icons.jsx';

export function Toast({ toast, onClose }) {
  useEffect(() => {
    const timer = setTimeout(onClose, 4200);
    return () => clearTimeout(timer);
  }, [toast, onClose]);

  const isError = toast.type === 'error';

  return (
    <div className={`toast${isError ? ' toast--error' : ''}`} role={isError ? 'alert' : 'status'}>
      <span className="toast__icon">
        {isError ? <AlertIcon size={18} /> : <CheckIcon size={18} />}
      </span>
      <p>{toast.message}</p>
      <button type="button" onClick={onClose} aria-label="Dismiss notification">
        <CloseIcon size={16} />
      </button>
    </div>
  );
}
