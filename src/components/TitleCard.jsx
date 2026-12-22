import { memo } from 'react';
import { Check, ChevronDown, Heart, Info, Lock, ScrollText } from 'lucide-react';
import { formatCategoryLabel } from '../utils/formatters.js';
import { PosterFallback } from './PosterFallback.jsx';

function accuracyLabel(accuracy) {
  if (accuracy === 'approximate') return 'Approx';
  if (accuracy === 'disputed') return 'Disputed';
  if (accuracy === 'multiverse') return 'Multiverse';
  return null;
}

export const TitleCard = memo(function TitleCard({
  item,
  indexNumber,
  viewMode = 'grid',
  orderMode = 'release',
  chronoInfo = null,
  isWatched,
  isFavorite = false,
  isExpanded,
  isRecapOpen,
  isHighlighted,
  spoilersHidden,
  linkedCharacters,
  onToggleExpand,
  onToggleWatch,
  onToggleFavorite,
  onToggleRecap,
  onOpenCharacter,
  onOpenDetail,
}) {
  const isUpcoming = item.status === 'Upcoming' || Boolean(item.unreleased);
  const year = (item.releaseDate || item.date || '').slice(0, 4) || (item.announcedWindow || '').slice(-4);
  const isChrono = orderMode === 'chronological';
  const chronoBadge = isChrono && chronoInfo ? accuracyLabel(chronoInfo.chronologyAccuracy) : null;

  if (viewMode === 'grid') {
    return (
      <article
        id={`title-card-${item.id}`}
        className={`poster-card${isWatched ? ' is-watched' : ''}${isHighlighted ? ' is-highlighted' : ''}`}
      >
        <div
          className="poster-card-media"
          role="button"
          tabIndex={0}
          aria-label={`View details for ${item.title}`}
          onClick={() => onOpenDetail(item.id)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onOpenDetail(item.id);
            }
          }}
        >
          <PosterFallback
            title={item.title}
            year={year}
            phase={item.phase}
            category={item.category}
            posterUrl={item.poster}
            size="card"
          />

          <span className="poster-index-badge">#{indexNumber}</span>

          {isWatched && (
            <span className="poster-watched-badge" aria-label="Watched">
              <Check size={12} strokeWidth={3} aria-hidden="true" />
            </span>
          )}

          {isUpcoming && <span className="poster-upcoming-badge">Upcoming</span>}
          {!isUpcoming && chronoBadge && (
            <span className={`poster-chrono-badge is-${chronoInfo.chronologyAccuracy}`}>
              {chronoBadge}
            </span>
          )}

          <div className="poster-hover-overlay" aria-hidden="true">
            <span className="poster-quick-pill">
              <Info size={13} />
              Quick Details
            </span>
          </div>
        </div>

        <div className="poster-card-body">
          <div className="poster-card-meta-top">
            <span>{isChrono && chronoInfo ? chronoInfo.timelineYear : (year || item.displayDate)}</span>
            <span className="meta-dot">·</span>
            <span>{formatCategoryLabel(item.category)}</span>
          </div>
          <h3 className="poster-card-title">
            <button
              type="button"
              className="poster-card-title-btn"
              onClick={() => onOpenDetail(item.id)}
            >
              {item.title}
            </button>
          </h3>
          <p className="poster-card-phase">
            {item.phase}
            {item.runtime ? ` · ${item.runtime}` : ''}
          </p>

          <div className="poster-card-footer poster-card-footer-row">
            {isUpcoming ? (
              <button type="button" className="poster-watch-btn is-disabled" disabled aria-disabled="true">
                Upcoming
              </button>
            ) : (
              <button
                type="button"
                className={`poster-watch-btn${isWatched ? ' watched' : ''}`}
                data-id={item.id}
                aria-pressed={isWatched}
                aria-label={isWatched ? `Mark ${item.title} as not watched` : `Mark ${item.title} as watched`}
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleWatch(item.id);
                }}
              >
                {isWatched && <Check size={13} strokeWidth={2.5} aria-hidden="true" />}
                {isWatched ? 'Watched' : 'Mark Watched'}
              </button>
            )}
            <button
              type="button"
              className={`title-fav-btn${isFavorite ? ' is-favorite' : ''}`}
              aria-pressed={isFavorite}
              aria-label={isFavorite ? `Remove ${item.title} from favorites` : `Add ${item.title} to favorites`}
              onClick={(e) => {
                e.stopPropagation();
                onToggleFavorite(item.id);
              }}
            >
              <Heart size={14} fill={isFavorite ? 'currentColor' : 'none'} aria-hidden="true" />
            </button>
          </div>
        </div>
      </article>
    );
  }

  // Timeline List View
  const handleCardKeyDown = (e) => {
    if (
      e.target.closest('.watch-btn') ||
      e.target.closest('.title-fav-btn') ||
      e.target.closest('.card-character-chip') ||
      e.target.closest('.card-recap-toggle')
    ) {
      return;
    }
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onToggleExpand(item.id);
    }
  };

  return (
    <article
      id={`title-card-${item.id}`}
      className={`card${isWatched ? ' is-watched' : ''}${isExpanded ? ' is-expanded' : ''}${isHighlighted ? ' is-highlighted' : ''}`}
      role="button"
      tabIndex={0}
      aria-expanded={isExpanded}
      aria-label={`${item.title}, ${isExpanded ? 'expanded' : 'collapsed'}. Press Enter for details.`}
      onClick={() => onToggleExpand(item.id)}
      onKeyDown={handleCardKeyDown}
    >
      <div className="card-row">
        <span className="card-index">{indexNumber}</span>
        <PosterFallback
          title={item.title}
          year={year}
          phase={item.phase}
          category={item.category}
          posterUrl={item.poster}
          size="sm"
        />
        <div className="card-main">
          <h3 className="card-title">{item.title}</h3>
          <div className="card-info-row">
            {isChrono && chronoInfo && (
              <span className="chrono-year-pill">In-Universe: {chronoInfo.timelineYear}</span>
            )}
            <span>{item.displayDate}</span>
            <span>{formatCategoryLabel(item.category)}</span>
            {item.runtime && <span>{item.runtime}</span>}
            {item.saga && <span className="universe-badge">{item.saga}</span>}
            {chronoBadge && (
              <span className={`chrono-accuracy-tag is-${chronoInfo.chronologyAccuracy}`}>
                {chronoBadge}
              </span>
            )}
            {isUpcoming && <span className="unreleased-tag">Upcoming</span>}
          </div>
        </div>
        <span className="card-chevron" aria-hidden="true">
          <ChevronDown size={15} />
        </span>
        <button
          type="button"
          className={`title-fav-btn${isFavorite ? ' is-favorite' : ''}`}
          aria-pressed={isFavorite}
          aria-label={isFavorite ? `Remove ${item.title} from favorites` : `Add ${item.title} to favorites`}
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite(item.id);
          }}
        >
          <Heart size={14} fill={isFavorite ? 'currentColor' : 'none'} aria-hidden="true" />
        </button>
        {isUpcoming ? (
          <button
            className="watch-btn"
            type="button"
            disabled
            aria-disabled="true"
            style={{ opacity: 0.55, cursor: 'not-allowed' }}
            onClick={(e) => e.stopPropagation()}
          >
            <span>Upcoming</span>
          </button>
        ) : (
          <button
            className={`watch-btn${isWatched ? ' watched' : ''}`}
            type="button"
            data-id={item.id}
            aria-pressed={isWatched}
            aria-label={isWatched ? `Mark ${item.title} as not watched` : `Mark ${item.title} as watched`}
            onClick={(e) => {
              e.stopPropagation();
              onToggleWatch(item.id);
            }}
          >
            {isWatched && <Check size={14} strokeWidth={2.5} aria-hidden="true" />}
            <span>{isWatched ? 'Watched' : 'Mark as Watched'}</span>
          </button>
        )}
      </div>

      {isExpanded && (
        <div className="card-desc-wrap">
          {spoilersHidden ? (
            <p className="card-spoiler-notice">
              <Lock size={14} aria-hidden="true" />
              Spoiler-Safe Mode is on — synopsis, characters, and recap are hidden.
            </p>
          ) : (
            <>
              <p className="card-desc">{item.synopsis || 'Synopsis not available.'}</p>
              <p className="filters-meta" style={{ marginTop: 10 }}>
                {item.dateConfirmed
                  ? `Premiered: ${item.displayDate} (${item.releaseDate}) · ${item.dateConvention || 'Official Release'}`
                  : `Announced Window: ${item.displayDate} · Exact date not yet confirmed`}
                {item.season ? ` · Season ${item.season}` : ''}
                {item.episodes ? ` · ${item.episodes} Episodes` : ''}
                {` · ${item.status || 'Released'}`}
              </p>
              {chronoInfo?.chronologyNote && (
                <p className="chrono-note-text">
                  <strong>Chronology Note ({chronoInfo.timelineYear}):</strong> {chronoInfo.chronologyNote}
                </p>
              )}

              {linkedCharacters.length > 0 && (
                <div className="card-characters">
                  <p className="card-characters-label">Characters in this title</p>
                  {linkedCharacters.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      className="card-character-chip"
                      onClick={(e) => {
                        e.stopPropagation();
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
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleRecap(item.id);
                    }}
                  >
                    <ScrollText size={14} aria-hidden="true" />
                    <span>
                      {isRecapOpen
                        ? 'Hide full recap'
                        : 'Show full recap — what happens, for remembering'}
                    </span>
                  </button>
                  {isRecapOpen && <p className="card-recap">{item.recap}</p>}
                </div>
              )}
            </>
          )}
        </div>
      )}
    </article>
  );
});
