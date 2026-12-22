import { useRef, useState } from 'react';
import { Download, RotateCcw, ShieldCheck, Trash2, Upload } from 'lucide-react';

export function DataManagementPanel({
  storageAvailable,
  onExportJson,
  onImportJson,
  onRestoreDefaults,
  onResetProgress,
}) {
  const fileInputRef = useRef(null);
  const [feedback, setFeedback] = useState(null);

  const handleExport = () => {
    const payload = onExportJson();
    setFeedback({
      type: 'success',
      text: `Exported backup (${payload.data.watched.length} watched, ${payload.data.titleFavorites.length} favorite titles, ${payload.data.characterFavorites.length} favorite characters).`,
    });
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const result = onImportJson(String(reader.result || ''));
      if (!result.valid) {
        setFeedback({ type: 'error', text: result.error });
        return;
      }
      const { normalized, ignoredCount } = result;
      setFeedback({
        type: 'success',
        text: `Imported ${normalized.watched.size} watched, ${normalized.titleFavorites.size} favorite titles, and ${normalized.characterFavorites.size} favorite characters.${ignoredCount > 0 ? ` (${ignoredCount} invalid/unknown entries ignored.)` : ''}`,
      });
    };
    reader.onerror = () => {
      setFeedback({ type: 'error', text: 'Unable to read the selected file.' });
    };
    reader.readAsText(file);
  };

  return (
    <div className="data-panel reveal">
      <div className="data-panel-head">
        <div>
          <p className="data-panel-label">Local Backup &amp; Controls</p>
          <h3 className="data-panel-title">Manage Your Progress</h3>
          <p className="data-panel-privacy">
            <ShieldCheck size={14} aria-hidden="true" />
            Stored locally in your browser only — no accounts, backend, or tracking.
            {!storageAvailable ? ' (Warning: browser storage is unavailable in this session.)' : ''}
          </p>
        </div>

        <div className="data-panel-actions">
          <button type="button" className="btn btn-ghost" onClick={handleExport}>
            <Download size={14} aria-hidden="true" />
            Export JSON
          </button>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload size={14} aria-hidden="true" />
            Import JSON
          </button>
          <button type="button" className="btn btn-ghost" onClick={onRestoreDefaults}>
            <RotateCcw size={14} aria-hidden="true" />
            Restore Defaults
          </button>
          <button type="button" className="btn btn-danger-ghost" onClick={onResetProgress}>
            <Trash2 size={14} aria-hidden="true" />
            Reset Progress
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            hidden
            aria-label="Import backup JSON file"
            onChange={handleFileChange}
          />
        </div>
      </div>

      {feedback && (
        <p className={`data-feedback is-${feedback.type}`} role="status">
          {feedback.text}
        </p>
      )}
    </div>
  );
}
