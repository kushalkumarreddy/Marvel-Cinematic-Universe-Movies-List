import { useEffect, useRef } from 'react';
import { ArrowRight, Film, Heart, Lock, Tv, X } from 'lucide-react';
import { POWER_STAT_LABELS } from '../data/constants.js';
import { formatCharRoleLabel } from '../utils/formatters.js';
import { getCharacterWatchProgress } from '../utils/filters.js';
import { CharacterArtwork } from './CharacterArtwork.jsx';

export function CharacterModal({
  character,
  titleById,
  watched,
  isFavorite,
  spoilersHidden,
  onClose,
  onToggleFavorite,
  onSetWatchedBulk,
  onJumpToTitle,
}) {
  const modalRef = useRef(null);

  useEffect(() => {
    if (!character) return undefined;
    const prevOverflow = document.body.style.overflow;
    const prevFocused = document.activeElement;
    document.body.style.overflow = 'hidden';
    modalRef.current?.focus();

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (e.key === 'Tab' && modalRef.current) {
        const focusable = modalRef.current.querySelectorAll(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKeyDown);
      if (prevFocused && typeof prevFocused.focus === 'function') {
        prevFocused.focus();
      }
    };
  }, [character, onClose]);

  if (!character) return null;

  const firstApp = titleById.get(character.firstAppearance);
  const allAppearances = (character.appearances || [])
    .map((id) => titleById.get(id))
    .filter(Boolean);
  const movieAppearances = allAppearances.filter((t) => t.category === 'movie');
  const seriesAppearances = allAppearances.filter((t) => t.category === 'series');
  const releasedAppearanceIds = allAppearances
    .filter((t) => t.status !== 'Upcoming' && !t.unreleased)
    .map((t) => t.id);

  const { seen, remaining, total, percent } = getCharacterWatchProgress(character, watched, titleById);
  const allWatched = total > 0 && seen === total;

  return (
    <div
      className="char-modal-backdrop"
      id="charModalBackdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={modalRef}
        className="char-modal"
        id="charModal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="charModalName"
        tabIndex={-1}
      >
        <button
          className="char-modal-close"
          type="button"
          aria-label="Close character profile"
          onClick={onClose}
        >
          <X size={16} aria-hidden="true" />
        </button>

        <div className="char-modal-header">
          <CharacterArtwork
            name={character.name}
            category={character.category}
            imageUrl={character.image}
            size="modal"
          />
          <div>
            <h3 className="char-modal-name" id="charModalName">{character.name}</h3>
            <p className="char-modal-alias">{character.alias}</p>
            <div className="char-modal-tags">
              <span className="char-category-tag">{formatCharRoleLabel(character.roleGroup)}</span>
              {!spoilersHidden && (
                <span className="char-affiliation-tag">{character.affiliation}</span>
              )}
            </div>
          </div>
        </div>

        {/* IDENTITY */}
        <div className="char-modal-section">
          <p className="char-modal-section-title">Identity</p>
          <div className="char-facts-grid">
            <div>
              <p className="char-fact-label">Character Name</p>
              <p className="char-fact-value">{character.name}</p>
            </div>
            <div>
              <p className="char-fact-label">Known Alias</p>
              <p className="char-fact-value">{character.alias}</p>
            </div>
            <div>
              <p className="char-fact-label">Species</p>
              <p className="char-fact-value">{character.species}</p>
            </div>
            {!spoilersHidden && (
              <>
                <div>
                  <p className="char-fact-label">Affiliation</p>
                  <p className="char-fact-value">{character.affiliation}</p>
                </div>
                <div>
                  <p className="char-fact-label">Status</p>
                  <p className="char-fact-value">{character.status}</p>
                </div>
              </>
            )}
          </div>
        </div>

        {/* PROFILE */}
        <div className="char-modal-section">
          <p className="char-modal-section-title">Profile</p>
          {spoilersHidden ? (
            <p className="card-spoiler-notice" style={{ paddingTop: 0 }}>
              <Lock size={15} aria-hidden="true" />
              Biography, affiliations, debut, and MCU history are hidden while Spoiler-Safe Mode is on.
            </p>
          ) : (
            <p className="char-modal-desc">{character.fullDescription}</p>
          )}

          {character.powers?.length > 0 && (
            <div className="char-profile-sub">
              <p className="char-fact-label" style={{ marginBottom: 8 }}>Powers</p>
              <div className="char-pill-list">
                {character.powers.map((p) => (
                  <span key={p} className="char-pill">{p}</span>
                ))}
              </div>
            </div>
          )}

          {character.abilities?.length > 0 && (
            <div className="char-profile-sub">
              <p className="char-fact-label" style={{ marginBottom: 8 }}>Abilities</p>
              <div className="char-pill-list">
                {character.abilities.map((a) => (
                  <span key={a} className="char-pill">{a}</span>
                ))}
              </div>
            </div>
          )}

          {character.powerProfile && (
            <div className="char-profile-sub">
              <p className="char-fact-label" style={{ marginBottom: 8 }}>Attribute Overview</p>
              <div className="power-grid">
                {POWER_STAT_LABELS.map(({ key, label }) => {
                  const value = Math.max(0, Math.min(100, Number(character.powerProfile[key]) || 0));
                  return (
                    <div key={key} className="power-row">
                      <div className="power-row-head">
                        <span>{label}</span>
                        <span>{value}</span>
                      </div>
                      <div className="power-track">
                        <div className="power-fill" style={{ width: `${value}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* MCU HISTORY */}
        {!spoilersHidden && allAppearances.length > 0 && (
          <div className="char-modal-section">
            <p className="char-modal-section-title">MCU History</p>

            {firstApp && (
              <div className="char-debut-row">
                <span className="char-fact-label">First MCU Appearance</span>
                <button
                  type="button"
                  className="char-fact-value linkable"
                  onClick={() => {
                    onClose();
                    onJumpToTitle(firstApp.id, { expand: true });
                  }}
                >
                  {firstApp.title}
                </button>
              </div>
            )}

            {movieAppearances.length > 0 && (
              <div className="char-history-group">
                <p className="char-history-label">
                  <Film size={13} aria-hidden="true" />
                  Movies Featuring ({movieAppearances.length})
                </p>
                <div className="char-pill-list">
                  {movieAppearances.map((t) => {
                    const isWatched = watched.has(t.id);
                    return (
                      <button
                        key={t.id}
                        type="button"
                        className={`char-appearance-chip${isWatched ? ' is-watched' : ''}`}
                        onClick={() => {
                          onClose();
                          onJumpToTitle(t.id, { expand: true });
                        }}
                      >
                        {isWatched && <span className="char-appearance-dot" aria-hidden="true" />}
                        {t.title}
                        <ArrowRight size={11} aria-hidden="true" />
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {seriesAppearances.length > 0 && (
              <div className="char-history-group">
                <p className="char-history-label">
                  <Tv size={13} aria-hidden="true" />
                  Live-Action Series Featuring ({seriesAppearances.length})
                </p>
                <div className="char-pill-list">
                  {seriesAppearances.map((t) => {
                    const isWatched = watched.has(t.id);
                    return (
                      <button
                        key={t.id}
                        type="button"
                        className={`char-appearance-chip${isWatched ? ' is-watched' : ''}`}
                        onClick={() => {
                          onClose();
                          onJumpToTitle(t.id, { expand: true });
                        }}
                      >
                        {isWatched && <span className="char-appearance-dot" aria-hidden="true" />}
                        {t.title}
                        <ArrowRight size={11} aria-hidden="true" />
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* WATCH PROGRESS */}
        {!spoilersHidden && total > 0 && (
          <div className="char-modal-section">
            <div className="char-appearances-head">
              <p className="char-modal-section-title" style={{ marginBottom: 0 }}>
                Watch Progress
              </p>
              <span className="filters-meta" style={{ marginTop: 0 }}>
                {percent}% complete
              </span>
            </div>

            <div className="char-progress-stats">
              <div className="char-progress-stat">
                <strong>{seen}</strong>
                <span>Watched</span>
              </div>
              <div className="char-progress-stat">
                <strong>{remaining}</strong>
                <span>Remaining</span>
              </div>
              <div className="char-progress-stat">
                <strong>{total}</strong>
                <span>Released</span>
              </div>
            </div>

            <div
              className="progress-bar-track"
              style={{ height: 6, margin: '12px 0 14px' }}
              role="progressbar"
              aria-valuenow={percent}
              aria-valuemin="0"
              aria-valuemax="100"
              aria-label={`${character.name} appearance watch progress`}
            >
              <div className="progress-bar-fill" style={{ width: `${percent}%` }} />
            </div>

            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => onSetWatchedBulk(releasedAppearanceIds, !allWatched)}
            >
              {allWatched ? 'Unmark All Released Appearances' : `Mark All ${total} Released Appearances Watched`}
            </button>
          </div>
        )}

        <button
          type="button"
          className={`btn btn-outline char-modal-fav${isFavorite ? ' is-favorite' : ''}`}
          aria-pressed={isFavorite}
          onClick={() => onToggleFavorite(character.id)}
        >
          <Heart size={15} fill={isFavorite ? 'currentColor' : 'none'} aria-hidden="true" />
          {isFavorite ? 'Favorited' : 'Add to Favorites'}
        </button>
      </div>
    </div>
  );
}
