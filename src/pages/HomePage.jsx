import { useMemo, useRef } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  Film,
  Heart,
  Play,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import heroBackdrop from '../assets/hero-backdrop.jpg';
import { POPULAR_CHARACTER_IDS } from '../data/characters.js';
import { formatCategoryLabel } from '../utils/formatters.js';
import { getNextUnwatchedMcuTitle } from '../utils/filters.js';
import { AnimatedNumber } from '../components/AnimatedNumber.jsx';
import { PosterFallback } from '../components/PosterFallback.jsx';
import { CharacterCard } from '../components/CharacterCard.jsx';
import { ArchiveMilestone } from '../components/ArchiveMilestone.jsx';

const PHASE_GRADES = {
  'Phase One': 'col-grade-crimson',
  'Phase Two': 'col-grade-amber',
  'Phase Three': 'col-grade-gold',
  'The Defenders Saga': 'col-grade-slate',
  'Phase Four': 'col-grade-violet',
  'Phase Five': 'col-grade-cobalt',
  'Phase Six': 'col-grade-imperial',
};

function PosterCarouselRow({
  id,
  eyebrow,
  title,
  items,
  watched,
  titleFavorites,
  actionLabel,
  onAction,
  onOpenTitle,
  onToggleWatch,
  onToggleFavorite,
}) {
  const rowRef = useRef(null);

  const scrollRow = (dir) => {
    rowRef.current?.scrollBy({ left: dir * 560, behavior: 'smooth' });
  };

  if (items.length === 0) return null;

  return (
    <div className="carousel-group" id={id}>
      <div className="section-header-row carousel-group-head">
        <div>
          <p className="section-eyebrow">{eyebrow}</p>
          <h3 className="carousel-group-title">{title}</h3>
        </div>
        <div className="carousel-head-right">
          {actionLabel && onAction && (
            <button type="button" className="text-action-link" onClick={onAction}>
              {actionLabel} <ChevronRight size={14} aria-hidden="true" />
            </button>
          )}
          <div className="carousel-controls">
            <button
              type="button"
              className="carousel-btn"
              aria-label={`Scroll ${title} left`}
              onClick={() => scrollRow(-1)}
            >
              <ArrowLeft size={16} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="carousel-btn"
              aria-label={`Scroll ${title} right`}
              onClick={() => scrollRow(1)}
            >
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      <div className="featured-carousel" ref={rowRef}>
        {items.map((item) => {
          const isWatched = watched.has(item.id);
          const isFav = titleFavorites.has(item.id);
          const year = (item.releaseDate || item.date || '').slice(0, 4) || (item.announcedWindow || '').slice(-4);
          const isUpcoming = item.status === 'Upcoming' || Boolean(item.unreleased);
          return (
            <article key={item.id} className={`carousel-card${isWatched ? ' is-watched' : ''}`}>
              <div
                className="poster-card-media"
                role="button"
                tabIndex={0}
                aria-label={`Open details for ${item.title}`}
                onClick={() => onOpenTitle(item.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onOpenTitle(item.id);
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
                {isWatched && (
                  <span className="poster-watched-badge" aria-label="Watched">
                    <Check size={12} strokeWidth={3} aria-hidden="true" />
                  </span>
                )}
                {isUpcoming && <span className="poster-upcoming-badge">Upcoming</span>}
                <div className="poster-hover-overlay" aria-hidden="true">
                  <span className="poster-quick-pill">View Details</span>
                </div>
              </div>
              <div className="poster-card-body">
                <div className="poster-card-meta-top">
                  <span>{isUpcoming ? (item.dateConfirmed ? item.displayDate : item.displayDate) : year}</span>
                  <span className="meta-dot">·</span>
                  <span>{formatCategoryLabel(item.category)}</span>
                </div>
                <h4 className="poster-card-title">
                  <button type="button" className="poster-card-title-btn" onClick={() => onOpenTitle(item.id)}>
                    {item.title}
                  </button>
                </h4>
                <div className="poster-card-footer poster-card-footer-row" style={{ marginTop: 8 }}>
                  <button
                    type="button"
                    className={`poster-watch-btn${isWatched ? ' watched' : ''}${isUpcoming ? ' is-disabled' : ''}`}
                    disabled={isUpcoming}
                    aria-pressed={isWatched}
                    onClick={() => onToggleWatch(item.id)}
                  >
                    {isWatched && <Check size={12} strokeWidth={2.6} aria-hidden="true" />}
                    {isUpcoming ? 'Upcoming' : isWatched ? 'Watched' : 'Watch'}
                  </button>
                  <button
                    type="button"
                    className={`title-fav-btn${isFav ? ' is-favorite' : ''}`}
                    aria-pressed={isFav}
                    aria-label={isFav ? `Remove ${item.title} from favorites` : `Favorite ${item.title}`}
                    onClick={() => onToggleFavorite(item.id)}
                  >
                    <Heart size={14} fill={isFav ? 'currentColor' : 'none'} aria-hidden="true" />
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

export function HomePage({
  titles,
  characters,
  titleById,
  watched,
  titleFavorites,
  charFavorites,
  spoilersHidden,
  stats,
  onNavigate,
  onOpenCollectionCategory,
  onJumpToPhase,
  onOpenTitle,
  onOpenCharacter,
  onToggleWatch,
  onToggleTitleFavorite,
  onToggleCharFavorite,
}) {
  const nextTitle = useMemo(
    () => getNextUnwatchedMcuTitle(titles, watched),
    [titles, watched]
  );

  const releasedMovies = useMemo(
    () =>
      titles
        .filter((t) => t.category === 'movie' && t.status !== 'Upcoming' && !t.unreleased)
        .slice(-14)
        .reverse(),
    [titles]
  );

  const releasedSeries = useMemo(
    () =>
      titles
        .filter((t) => t.category === 'series' && t.status !== 'Upcoming' && !t.unreleased)
        .slice(-14)
        .reverse(),
    [titles]
  );

  const recentlyReleased = useMemo(
    () =>
      titles
        .filter((t) => t.status !== 'Upcoming' && !t.unreleased)
        .sort((a, b) => (b.releaseDate || '').localeCompare(a.releaseDate || ''))
        .slice(0, 12),
    [titles]
  );

  const upcomingTitles = useMemo(
    () => titles.filter((t) => t.status === 'Upcoming' || t.unreleased),
    [titles]
  );

  const spotlightCharacters = useMemo(() => {
    const byId = new Map(characters.map((c) => [c.id, c]));
    return POPULAR_CHARACTER_IDS.slice(0, 8).map((id) => byId.get(id)).filter(Boolean);
  }, [characters]);

  return (
    <div className="home-page">
      {/* SECTION 01: CINEMATIC HERO */}
      <section className="cinematic-hero" id="home">
        <div className="hero-media" aria-hidden="true">
          <img src={heroBackdrop} alt="" className="hero-backdrop-img" />
          <div className="hero-gradient-overlay" />
          <div className="hero-ambient-ring" />
        </div>

        <div className="section-inner hero-inner">
          <p className="hero-label">Official Movies &amp; Live-Action Series Archive</p>
          <h1 className="hero-display">
            <span>THE MARVEL</span>
            <span>CINEMATIC</span>
            <span className="hero-display-accent">UNIVERSE</span>
          </h1>
          <p className="hero-tagline">EVERY STORY. ONE JOURNEY.</p>
          <p className="hero-description">
            Explore the MCU through its movies and live-action series. Discover the stories, follow the timeline, and track your personal journey.
          </p>
          <div className="hero-cta-row">
            <button type="button" className="btn btn-primary" onClick={() => onOpenCollectionCategory('all')}>
              Explore the Collection
              <ArrowRight size={15} aria-hidden="true" />
            </button>
            <button type="button" className="btn btn-outline" onClick={() => onNavigate('progress')}>
              My Watch Progress
            </button>
          </div>
        </div>

        <a href="#archive-statistics" className="scroll-indicator" aria-label="Scroll to Archive Statistics">
          <span />
        </a>
      </section>

      {/* SECTION 02: ARCHIVE STATISTICS */}
      <section className="home-section" id="archive-statistics">
        <div className="section-inner">
          <div className="section-header-row">
            <div>
              <p className="section-eyebrow">Live Archive Statistics</p>
              <h2 className="section-title">Archive Overview</h2>
            </div>
            <span className="meta-pill">
              {stats.unreleasedCount} Upcoming · Excluded from completion
            </span>
          </div>

          <div className="overview-grid">
            <article className="overview-card">
              <div className="overview-icon"><Film size={18} aria-hidden="true" /></div>
              <span className="overview-value"><AnimatedNumber value={stats.releasedTotal} /></span>
              <span className="overview-label">Total Movies &amp; Series</span>
              <span className="overview-sub">
                {stats.byCategory.movie.total} movies · {stats.byCategory.series.total} live-action series
              </span>
            </article>
            <article className="overview-card overview-card-accent">
              <div className="overview-icon is-red"><CheckCircle2 size={18} aria-hidden="true" /></div>
              <span className="overview-value"><AnimatedNumber value={stats.watchedCount} /></span>
              <span className="overview-label">Watched</span>
              <span className="overview-sub">Tracked locally in your browser</span>
            </article>
            <article className="overview-card">
              <div className="overview-icon"><Clock size={18} aria-hidden="true" /></div>
              <span className="overview-value"><AnimatedNumber value={stats.remaining} /></span>
              <span className="overview-label">Remaining</span>
              <span className="overview-sub">Released titles left to watch</span>
            </article>
            <article className="overview-card">
              <div className="overview-icon is-gold"><TrendingUp size={18} aria-hidden="true" /></div>
              <span className="overview-value"><AnimatedNumber value={stats.releasedPercent} suffix="%" /></span>
              <span className="overview-label">Completion Percentage</span>
              <span className="overview-sub">Released MCU continuity</span>
            </article>
          </div>
        </div>
      </section>

      {/* SECTION 03: CONTINUE WATCHING */}
      <section className="home-section home-band" id="continue-watching">
        <div className="section-inner">
          <p className="section-eyebrow">
            {stats.watchedCount === 0
              ? 'Begin The Journey'
              : nextTitle
                ? 'Up Next in Release Order'
                : 'Archive Complete'}
          </p>
          <h2 className="section-title">Continue Watching</h2>

          {nextTitle ? (
            <div className="continue-spotlight">
              <div className="continue-spotlight-poster">
                <PosterFallback
                  title={nextTitle.title}
                  year={(nextTitle.releaseDate || nextTitle.date || '').slice(0, 4)}
                  phase={nextTitle.phase}
                  category={nextTitle.category}
                  posterUrl={nextTitle.poster}
                  size="lg"
                />
              </div>
              <div className="continue-spotlight-body">
                <div className="continue-spotlight-tags">
                  <span className="meta-pill is-gold">{formatCategoryLabel(nextTitle.category)}</span>
                  <span className="meta-pill">{nextTitle.phase}</span>
                  <span className="meta-pill">{nextTitle.displayDate}</span>
                </div>
                <h3 className="continue-spotlight-title">{nextTitle.title}</h3>
                {!spoilersHidden && (
                  <p className="continue-spotlight-desc">{nextTitle.synopsis}</p>
                )}
                <div className="continue-spotlight-progress">
                  <div className="continue-progress-meta">
                    <span>
                      {stats.watchedCount === 0
                        ? `Start your journey · 0 of ${stats.releasedTotal} watched`
                        : `${stats.watchedCount} of ${stats.releasedTotal} released watched (${stats.releasedPercent}%)`}
                    </span>
                    <span>{nextTitle.runtime || 'TBA'}</span>
                  </div>
                  <div className="progress-bar-track" style={{ height: 6 }}>
                    <div className="progress-bar-fill" style={{ width: `${stats.releasedPercent}%` }} />
                  </div>
                </div>
                <div className="continue-spotlight-actions">
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => onOpenTitle(nextTitle.id)}
                  >
                    <Play size={14} fill="currentColor" aria-hidden="true" />
                    {stats.watchedCount === 0 ? 'Start Watching' : 'Continue'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => onToggleWatch(nextTitle.id)}
                  >
                    <Check size={14} aria-hidden="true" />
                    Mark Watched
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="continue-spotlight is-complete">
              <Sparkles size={34} style={{ color: 'var(--gold-accent)', flexShrink: 0 }} aria-hidden="true" />
              <div className="continue-spotlight-body">
                <h3 className="continue-spotlight-title">You Have Watched Every Released Title</h3>
                <p className="continue-spotlight-desc">
                  All {stats.releasedTotal} released MCU movies and live-action series are complete.
                  {stats.unreleasedCount > 0 ? ` ${stats.unreleasedCount} upcoming entries remain on the slate.` : ''}
                </p>
                <div className="continue-spotlight-actions">
                  <button type="button" className="btn btn-primary" onClick={() => onNavigate('timeline')}>
                    Explore Timeline
                  </button>
                  <button type="button" className="btn btn-outline" onClick={() => onNavigate('progress')}>
                    View Full Progress
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* SECTION 04: MOVIES & SERIES COLLECTION */}
      <section className="home-section" id="movies-series-collection">
        <div className="section-inner">
          <div className="section-header-row" style={{ marginBottom: 32 }}>
            <div>
              <p className="section-eyebrow">Curated Archive Rows</p>
              <h2 className="section-title">Movies &amp; Series Collection</h2>
            </div>
            <button type="button" className="btn btn-outline" onClick={() => onOpenCollectionCategory('all')}>
              Browse Full Catalogue
              <ArrowRight size={14} aria-hidden="true" />
            </button>
          </div>

          <PosterCarouselRow
            id="row-mcu-movies"
            eyebrow="Theatrical Releases"
            title="MCU Movies"
            items={releasedMovies}
            watched={watched}
            titleFavorites={titleFavorites}
            actionLabel="All Movies"
            onAction={() => onOpenCollectionCategory('movie')}
            onOpenTitle={onOpenTitle}
            onToggleWatch={onToggleWatch}
            onToggleFavorite={onToggleTitleFavorite}
          />

          <PosterCarouselRow
            id="row-mcu-series"
            eyebrow="Verified Continuity"
            title="MCU Live-Action Series"
            items={releasedSeries}
            watched={watched}
            titleFavorites={titleFavorites}
            actionLabel="All Series"
            onAction={() => onOpenCollectionCategory('series')}
            onOpenTitle={onOpenTitle}
            onToggleWatch={onToggleWatch}
            onToggleFavorite={onToggleTitleFavorite}
          />

          <PosterCarouselRow
            id="row-recently-released"
            eyebrow="Latest Premieres"
            title="Recently Released"
            items={recentlyReleased}
            watched={watched}
            titleFavorites={titleFavorites}
            actionLabel="View Timeline"
            onAction={() => onNavigate('timeline')}
            onOpenTitle={onOpenTitle}
            onToggleWatch={onToggleWatch}
            onToggleFavorite={onToggleTitleFavorite}
          />

          <div className="carousel-group" id="row-upcoming">
            <div className="section-header-row carousel-group-head">
              <div>
                <p className="section-eyebrow">Officially Announced Slate · As of Dec 22, 2026</p>
                <h3 className="carousel-group-title">Upcoming MCU Releases</h3>
              </div>
              <span className="meta-pill is-gold">Excluded from completion</span>
            </div>
            <div className="upcoming-grid">
              {upcomingTitles.map((item) => (
                <article key={item.id} className="upcoming-card">
                  <PosterFallback
                    title={item.title}
                    year={(item.releaseDate || '').slice(0, 4) || '2027'}
                    phase={item.phase}
                    category={item.category}
                    posterUrl={item.poster}
                    size="md"
                  />
                  <div className="upcoming-card-body">
                    <div className="upcoming-card-tags">
                      <span className="unreleased-tag">Upcoming</span>
                      <span className="meta-pill">{formatCategoryLabel(item.category)}</span>
                    </div>
                    <h4 className="upcoming-card-title">{item.title}</h4>
                    <p className="upcoming-card-date">
                      <Calendar size={13} aria-hidden="true" />
                      {item.dateConfirmed ? item.displayDate : `${item.displayDate} (exact day TBA)`}
                    </p>
                    <button type="button" className="text-action-link" onClick={() => onOpenTitle(item.id)}>
                      View Details <ChevronRight size={14} aria-hidden="true" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 05: MCU PHASES */}
      <section className="home-section home-band" id="mcu-phases">
        <div className="section-inner">
          <div className="section-header-row">
            <div>
              <p className="section-eyebrow">Phase-by-Phase Progress</p>
              <h2 className="section-title">MCU Phases</h2>
            </div>
            <button type="button" className="text-action-link" onClick={() => onNavigate('timeline')}>
              Full Timeline <ChevronRight size={15} aria-hidden="true" />
            </button>
          </div>

          <div className="collections-grid">
            {stats.byPhase.map((p) => (
              <button
                key={p.phase}
                type="button"
                className={`collection-card ${PHASE_GRADES[p.phase] || 'col-grade-crimson'}`}
                onClick={() => onJumpToPhase(p.phase)}
              >
                <div className="collection-card-top">
                  <span className="collection-eyebrow">
                    {p.phase === 'The Defenders Saga' ? 'Street-Level Continuity' : 'MCU Phase'}
                  </span>
                  <span className="collection-pct">{p.percent}%</span>
                </div>
                <h3 className="collection-name">{p.phase}</h3>
                <p className="collection-meta">
                  {p.watched}/{p.total} released watched{p.upcoming > 0 ? ` · ${p.upcoming} upcoming` : ''}
                </p>
                <div className="collection-progress-track">
                  <div className="collection-progress-fill" style={{ width: `${p.percent}%` }} />
                </div>
                <span className="collection-action">
                  Explore Phase <ArrowRight size={13} aria-hidden="true" />
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 06: CHARACTER SPOTLIGHT */}
      <section className="home-section" id="character-spotlight">
        <div className="section-inner">
          <div className="section-header-row">
            <div>
              <p className="section-eyebrow">MCU Character Encyclopedia</p>
              <h2 className="section-title">Character Spotlight</h2>
            </div>
            <button type="button" className="text-action-link" onClick={() => onNavigate('characters')}>
              All {characters.length} Characters <ChevronRight size={15} aria-hidden="true" />
            </button>
          </div>

          <div className="char-grid char-portrait-grid">
            {spotlightCharacters.map((c) => (
              <CharacterCard
                key={c.id}
                character={c}
                firstAppearanceTitle={titleById.get(c.firstAppearance)?.title || null}
                isFavorite={charFavorites.has(c.id)}
                spoilersHidden={spoilersHidden}
                onToggleFavorite={onToggleCharFavorite}
                onOpenProfile={onOpenCharacter}
              />
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 07: MY JOURNEY */}
      <section className="home-section home-band" id="my-journey">
        <div className="section-inner">
          <div className="section-header-row">
            <div>
              <p className="section-eyebrow">Personal Watch Tracker</p>
              <h2 className="section-title">My Journey</h2>
            </div>
            <button type="button" className="btn btn-outline" onClick={() => onNavigate('progress')}>
              Open Full Tracker
              <ArrowRight size={14} aria-hidden="true" />
            </button>
          </div>

          <div className="journey-summary-grid">
            <div className="breakdown-panel">
              <p className="breakdown-heading">Movies &amp; Live-Action Series</p>
              <div className="breakdown-bars">
                <div className="breakdown-row">
                  <div className="breakdown-row-head">
                    <span>MCU Movies</span>
                    <span className="breakdown-row-val">
                      {stats.byCategory.movie.watched}/{stats.byCategory.movie.total} ({stats.byCategory.movie.percent}%)
                    </span>
                  </div>
                  <div className="progress-bar-track" style={{ height: 7 }}>
                    <div className="progress-bar-fill" style={{ width: `${stats.byCategory.movie.percent}%` }} />
                  </div>
                </div>
                <div className="breakdown-row">
                  <div className="breakdown-row-head">
                    <span>Live-Action Series</span>
                    <span className="breakdown-row-val">
                      {stats.byCategory.series.watched}/{stats.byCategory.series.total} ({stats.byCategory.series.percent}%)
                    </span>
                  </div>
                  <div className="progress-bar-track" style={{ height: 7 }}>
                    <div className="progress-bar-fill" style={{ width: `${stats.byCategory.series.percent}%` }} />
                  </div>
                </div>
                {stats.bySaga.map((s) => (
                  <div key={s.saga} className="breakdown-row">
                    <div className="breakdown-row-head">
                      <span>{s.saga}</span>
                      <span className="breakdown-row-val">{s.watched}/{s.total} ({s.percent}%)</span>
                    </div>
                    <div className="progress-bar-track" style={{ height: 6 }}>
                      <div
                        className="progress-bar-fill"
                        style={{
                          width: `${s.percent}%`,
                          background: 'linear-gradient(90deg, var(--gold-accent), var(--marvel-red))',
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="breakdown-panel">
              <p className="breakdown-heading">Personal Snapshot</p>
              <div className="journey-kpi-row">
                <div className="journey-kpi">
                  <span className="journey-kpi-val">{stats.byCategory.movie.watched}/{stats.byCategory.movie.total}</span>
                  <span className="journey-kpi-label">Movies Watched</span>
                </div>
                <div className="journey-kpi">
                  <span className="journey-kpi-val">{stats.byCategory.series.watched}/{stats.byCategory.series.total}</span>
                  <span className="journey-kpi-label">Series Watched</span>
                </div>
                <div className="journey-kpi">
                  <span className="journey-kpi-val">{titleFavorites.size}</span>
                  <span className="journey-kpi-label">Favorite Titles</span>
                </div>
                <div className="journey-kpi">
                  <span className="journey-kpi-val">{charFavorites.size}</span>
                  <span className="journey-kpi-label">Favorite Characters</span>
                </div>
              </div>
            </div>
          </div>

          <ArchiveMilestone
            watchedCount={stats.watchedCount}
            releasedTotal={stats.releasedTotal}
            remaining={stats.remaining}
            percent={stats.releasedPercent}
          />
        </div>
      </section>
    </div>
  );
}
