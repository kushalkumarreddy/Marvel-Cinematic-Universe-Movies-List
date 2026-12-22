import { RotateCcw, X } from 'lucide-react';

export function UndoToast({ banner, onUndo, onDismiss }) {
  if (!banner) return null;

  return (
    <div className="undo-toast" role="status" aria-live="polite">
      <span className="undo-toast-text">{banner.label}</span>
      <button type="button" className="undo-toast-btn" onClick={onUndo}>
        <RotateCcw size={13} aria-hidden="true" />
        Undo
      </button>
      <button type="button" className="undo-toast-close" aria-label="Dismiss notification" onClick={onDismiss}>
        <X size={14} aria-hidden="true" />
      </button>
    </div>
  );
}
