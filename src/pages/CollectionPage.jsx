import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { PHASE_ORDER } from '../data/constants.js';
import { filterAndSortTitles } from '../utils/filters.js';
import { TitleCard } from '../components/TitleCard.jsx';

const CONTENT_TABS = [
  { value: 'all', label: 'All Titles' },
  { value: 'movie', label: 'MCU Movies' },
  { value: 'series', label: 'Live-Action Series' },
];

const STATUS_TABS = [
  { value: 'all', label: 'All Status' },
  { value: 'watched', label: 'Watched' },
  { value: 'unwatched', label: 'Unwatched' },
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'favorites', label: 'Favorites' },
];

export function CollectionPage({
  archive,
  initialCategory = 'all',
  onOpenTitle,
}) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState(initialCategory);
  const [status, setStatus] = useState('all');
  const [phase, setPhase] = useState('all');
  const [sort, setSort] = useState('asc');

  const charactersByTitle = useMemo(() => {
    const map = new Map();
    for (const c of archive.characters) {
      for (const tid of c.appearances || []) {
        if (!map.has(tid)) map.set(tid, []);
        map.get(tid).push(c);
      }
    }
    return map;
  }, [archive.characters]);

  const filteredTitles = useMemo(
    () =>
      filterAndSortTitles(
        archive.titles,
        {
          search,
          category,
          status,
          phase,
          saga: 'all',
          sort,
          orderMode: 'release',
        },
        {
          watchedIds: archive.watched,
          titleFavorites: archive.titleFavorites,
          charactersByTitle,
        }
      ),
    [archive.titles, search, category, status, phase, sort, archive.watched, archive.titleFavorites, charactersByTitle]
  );

  const movieTotal = archive.titles.filter((t) => t.category === 'movie').length;
  const seriesTotal = archive.titles.filter((t) => t.category === 'series').length;

  const resetAll = () => {
    setSearch('');
    setCategory('all');
    setStatus('all');
    setPhase('all');
    setSort('asc');
  };

  return (
    <div className="subpage-wrap">
      <div className="subpage-header">
        <div className="section-inner">
          <p className="section-eyebrow">Official MCU Catalogue</p>
          <h1 className="subpage-title">Movies &amp; Live-Action Series</h1>
          <p className="subpage-subtitle">
            Browse all {movieTotal} theatrical films and {seriesTotal} verified live-action series in the MCU archive.
          </p>
        </div>
      </div>

      <section className="filters collection-filters">
        <div className="section-inner">
          <div className="quick-chip-rows">
            <div className="quick-universe-toggle" role="group" aria-label="Filter by content type">
              {CONTENT_TABS.map((tab) => (
                <button
                  key={tab.value}
                  type="button"
                  className={`quick-toggle-chip${category === tab.value ? ' active' : ''}`}
                  aria-pressed={category === tab.value}
                  onClick={() => setCategory(tab.value)}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="quick-universe-toggle" role="group" aria-label="Filter by status">
              {STATUS_TABS.map((tab) => (
                <button
                  key={tab.value}
                  type="button"
                  className={`quick-toggle-chip${status === tab.value ? ' active' : ''}`}
                  aria-pressed={status === tab.value}
                  onClick={() => setStatus(tab.value)}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="filters-bar">
            <div className="filter-field filter-search">
              <Search size={17} aria-hidden="true" />
              <input
                type="text"
                id="collectionSearchInput"
                placeholder="Search movies, series, characters, or phases…"
                autoComplete="off"
                aria-label="Search movies and series"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              {search && (
                <button
                  type="button"
                  className="clear-search-btn"
                  aria-label="Clear collection search"
                  onClick={() => setSearch('')}
                >
                  <X size={14} aria-hidden="true" />
                </button>
              )}
            </div>

            <div className="filter-field">
              <label htmlFor="collectionPhaseFilter">Phase</label>
              <select
                id="collectionPhaseFilter"
                value={phase}
                onChange={(e) => setPhase(e.target.value)}
              >
                <option value="all">All Phases</option>
                {PHASE_ORDER.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>

            <div className="filter-field">
              <label htmlFor="collectionSortFilter">Sort</label>
              <select
                id="collectionSortFilter"
                value={sort}
                onChange={(e) => setSort(e.target.value)}
              >
                <option value="asc">Release Date ↑</option>
                <option value="desc">Release Date ↓</option>
                <option value="alpha-asc">Alphabetical A–Z</option>
                <option value="alpha-desc">Alphabetical Z–A</option>
              </select>
            </div>

            <button type="button" className="btn btn-ghost" onClick={resetAll}>
              Reset Filters
            </button>
          </div>

          <p className="filters-meta">
            Showing {filteredTitles.length} of {archive.titles.length} MCU movies &amp; live-action series
          </p>
        </div>
      </section>

      <section className="timeline-section collection-grid-section">
        <div className="section-inner">
          {filteredTitles.length === 0 ? (
            <div className="empty-state">
              <p>No movies or live-action series match your current filters.</p>
              <button type="button" className="btn btn-ghost" style={{ marginTop: 14 }} onClick={resetAll}>
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="poster-grid collection-poster-grid">
              {filteredTitles.map((item, idx) => (
                <TitleCard
                  key={item.id}
                  item={item}
                  indexNumber={idx + 1}
                  viewMode="grid"
                  orderMode="release"
                  isWatched={archive.watched.has(item.id)}
                  isFavorite={archive.titleFavorites.has(item.id)}
                  isExpanded={false}
                  isRecapOpen={false}
                  isHighlighted={false}
                  spoilersHidden={archive.spoilersHidden}
                  linkedCharacters={charactersByTitle.get(item.id) || []}
                  onToggleExpand={() => {}}
                  onToggleWatch={archive.toggleWatched}
                  onToggleFavorite={archive.toggleTitleFavorite}
                  onToggleRecap={() => {}}
                  onOpenCharacter={archive.setActiveCharacterId}
                  onOpenDetail={onOpenTitle}
                />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
