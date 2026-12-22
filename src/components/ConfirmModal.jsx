import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

export function ConfirmModal({ open, title, message, confirmLabel, cancelLabel = 'Cancel', onConfirm, onCancel }) {
  const confirmBtnRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    confirmBtnRef.current?.focus();

    const onKeyDown = (e) => {
      if (e.key === 'Escape') onCancel();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div
      className="char-modal-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <div
        className="char-modal confirm-modal"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirmModalTitle"
      >
        <button className="char-modal-close" type="button" aria-label="Close dialog" onClick={onCancel}>
          <X size={16} aria-hidden="true" />
        </button>
        <h3 className="char-modal-name" id="confirmModalTitle">{title}</h3>
        <p className="char-modal-desc" style={{ marginTop: 12 }}>{message}</p>
        <div className="confirm-actions">
          <button type="button" className="btn btn-ghost" onClick={onCancel}>
            {cancelLabel}
          </button>
          <button ref={confirmBtnRef} type="button" className="btn btn-primary" onClick={onConfirm}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
