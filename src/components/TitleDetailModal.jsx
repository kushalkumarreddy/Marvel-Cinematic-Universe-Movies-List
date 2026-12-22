import { useEffect, useRef } from 'react';
import { Check, Heart, Lock, ScrollText, X } from 'lucide-react';
import { formatCategoryLabel } from '../utils/formatters.js';
import { getChronologyInfo } from '../data/chronology.js';
import { PosterFallback } from './PosterFallback.jsx';

export function TitleDetailModal({
  item,
  isWatched,
  isFavorite = false,
  isRecapOpen,
  spoilersHidden,
  linkedCharacters,
  onClose,
  onToggleWatch,
  onToggleFavorite,
  onToggleRecap,
  onOpenCharacter,
}) {
  const modalRef = useRef(null);

  useEffect(() => {
    if (!item) return undefined;
    const prevOverflow = document.body.style.overflow;
    const prevFocused = document.activeElement;
    document.body.style.overflow = 'hidden';
    modalRef.current?.focus();

    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKeyDown);
      if (prevFocused && typeof prevFocused.focus === 'function') {
        prevFocused.focus();
      }
    };
  }, [item, onClose]);

  if (!item) return null;

  const isUpcoming = item.status === 'Upcoming' || Boolean(item.unreleased);
  const year = (item.releaseDate || item.date || '').slice(0, 4) || (item.announcedWindow || '').slice(-4);
  const chronoInfo = getChronologyInfo(item.id);

  return (
    <div
      className="char-modal-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={modalRef}
        className="char-modal title-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="titleModalHeading"
        tabIndex={-1}
      >
        <button className="char-modal-close" type="button" aria-label="Close title details" onClick={onClose}>
          <X size={16} aria-hidden="true" />
        </button>

        <div className="title-modal-header">
          <PosterFallback
            title={item.title}
            year={year}
            phase={item.phase}
            category={item.category}
            posterUrl={item.poster}
            size="lg"
          />
          <div className="title-modal-meta">
            <div className="char-modal-tags" style={{ marginTop: 0 }}>
              <span className="char-category-tag">{formatCategoryLabel(item.category)}</span>
              <span className="char-affiliation-tag">{item.phase}</span>
              {item.saga && <span className="char-affiliation-tag">{item.saga}</span>}
              {isUpcoming && <span className="unreleased-tag">Upcoming</span>}
            </div>
            <h3 className="char-modal-name" id="titleModalHeading" style={{ marginTop: 10 }}>
              {item.title}
            </h3>
            <p className="char-modal-alias">
              {item.displayDate}
              {item.runtime ? ` · ${item.runtime}` : ''}
              {item.season ? ` · Season ${item.season}` : ''}
            </p>
            <p className="filters-meta" style={{ marginTop: 6 }}>
              {item.dateConfirmed
                ? `Official Premiere: ${item.releaseDate} (${item.dateConvention || 'Official Release'})`
                : `Announced Window: ${item.displayDate} · Exact date not yet confirmed`}
            </p>
            {chronoInfo && (
              <p className="chrono-note-text" style={{ marginTop: 8 }}>
                <strong>Story Timeline:</strong> {chronoInfo.timelineYear}
                {chronoInfo.chronologyAccuracy !== 'exact' ? ` (${chronoInfo.chronologyAccuracy})` : ''}
                {chronoInfo.chronologyNote ? ` — ${chronoInfo.chronologyNote}` : ''}
              </p>
            )}

            <div style={{ marginTop: 16, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              {isUpcoming ? (
                <button type="button" className="btn btn-ghost" disabled style={{ opacity: 0.6, cursor: 'not-allowed' }}>
                  Upcoming Release
                </button>
              ) : (
                <button
                  type="button"
                  className={`btn ${isWatched ? 'btn-primary' : 'btn-outline'}`}
                  aria-pressed={isWatched}
                  onClick={() => onToggleWatch(item.id)}
                >
                  {isWatched && <Check size={15} strokeWidth={2.5} aria-hidden="true" />}
                  {isWatched ? 'Watched' : 'Mark as Watched'}
                </button>
              )}
              <button
                type="button"
                className={`btn btn-ghost${isFavorite ? ' is-fav-active' : ''}`}
                aria-pressed={isFavorite}
                onClick={() => onToggleFavorite(item.id)}
              >
                <Heart size={15} fill={isFavorite ? 'currentColor' : 'none'} aria-hidden="true" />
                {isFavorite ? 'Favorited' : 'Favorite'}
              </button>
            </div>
          </div>
        </div>

        <div className="char-modal-section">
          <p className="char-modal-section-title">Overview</p>
          {spoilersHidden ? (
            <p className="card-spoiler-notice">
              <Lock size={15} aria-hidden="true" />
              Spoiler-Safe Mode is on — synopsis, characters, and recap are hidden.
            </p>
          ) : (
            <>
              <p className="char-modal-desc">{item.synopsis || 'Synopsis not available.'}</p>

              {linkedCharacters.length > 0 && (
                <div className="card-characters">
                  <p className="card-characters-label">Characters in this title</p>
                  {linkedCharacters.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      className="card-character-chip"
                      onClick={() => {
                        onClose();
                        onOpenCharacter(c.id);
                      }}
                    >
                      {c.name}
                    </button>
                  ))}
                </div>
              )}

              {item.recap && !isUpcoming && (
                <div className="card-recap-wrap">
                  <button
                    type="button"
                    className="card-recap-toggle"
                    aria-expanded={isRecapOpen}
                    onClick={() => onToggleRecap(item.id)}
                  >
                    <ScrollText size={14} aria-hidden="true" />
                    <span>
                      {isRecapOpen ? 'Hide full recap' : 'Show full recap — what happens, for remembering'}
                    </span>
                  </button>
                  {isRecapOpen && <p className="card-recap">{item.recap}</p>}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
