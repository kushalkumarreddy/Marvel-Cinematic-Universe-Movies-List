import { useEffect, useRef } from 'react';
import { Clock, History, LayoutGrid, List, Search, X } from 'lucide-react';
import { ALL_SAGAS, PHASE_ORDER } from '../data/constants.js';
import { formatCategoryLabel } from '../utils/formatters.js';

const CATEGORY_QUICK_CHIPS = [
  { value: 'all', label: 'All' },
  { value: 'movie', label: 'Movies' },
  { value: 'series', label: 'Live-Action Series' },
];

const STATUS_QUICK_CHIPS = [
  { value: 'all', label: 'All Status' },
  { value: 'watched', label: 'Watched' },
  { value: 'unwatched', label: 'Unwatched' },
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'favorites', label: 'Favorites' },
];

export function TimelineFilters({
  filters,
  viewMode,
  onViewModeChange,
  onChange,
  onReset,
  filteredCount,
  totalCount,
}) {
  const searchRef = useRef(null);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key !== '/') return;
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
      e.preventDefault();
      searchRef.current?.focus();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, []);

  const isChrono = filters.orderMode === 'chronological';

  const activeChips = [];
  if (filters.search.trim()) {
    activeChips.push({
      key: 'search',
      label: `Search: "${filters.search.trim()}"`,
      onRemove: () => onChange('search', ''),
    });
  }
  if (isChrono) {
    activeChips.push({
      key: 'orderMode',
      label: 'Mode: Chronological Story Order',
      onRemove: () => onChange('orderMode', 'release'),
    });
  }
  if (filters.category !== 'all') {
    activeChips.push({
      key: 'category',
      label: `Content: ${formatCategoryLabel(filters.category)}`,
      onRemove: () => onChange('category', 'all'),
    });
  }
  if (filters.phase !== 'all') {
    activeChips.push({
      key: 'phase',
      label: `Phase: ${filters.phase}`,
      onRemove: () => onChange('phase', 'all'),
    });
  }
  if (filters.saga !== 'all') {
    activeChips.push({
      key: 'saga',
      label: `Saga: ${filters.saga}`,
      onRemove: () => onChange('saga', 'all'),
    });
  }
  if (filters.status !== 'all') {
    activeChips.push({
      key: 'status',
      label: `Status: ${filters.status[0].toUpperCase() + filters.status.slice(1)}`,
      onRemove: () => onChange('status', 'all'),
    });
  }
  if (filters.sort !== 'asc') {
    const sortLabels = {
      desc: isChrono ? 'Story Order ↓' : 'Release Date ↓',
      'alpha-asc': 'Title A–Z',
      'alpha-desc': 'Title Z–A',
    };
    activeChips.push({
      key: 'sort',
      label: `Sort: ${sortLabels[filters.sort] || filters.sort}`,
      onRemove: () => onChange('sort', 'asc'),
    });
  }

  const metaText = `Showing ${filteredCount} of ${totalCount} MCU movies & live-action series`;

  return (
    <section className="filters" id="filtersSection">
      <div className="section-inner">
        {/* Row 1: Order Mode Switch + View Toggle */}
        <div className="filters-top-row reveal">
          <div className="order-mode-toggle" role="group" aria-label="Timeline ordering mode">
            <button
              type="button"
              className={`order-mode-btn${!isChrono ? ' active' : ''}`}
              aria-pressed={!isChrono}
              onClick={() => onChange('orderMode', 'release')}
            >
              <History size={14} aria-hidden="true" />
              <span>Release Order</span>
            </button>
            <button
              type="button"
              className={`order-mode-btn${isChrono ? ' active' : ''}`}
              aria-pressed={isChrono}
              onClick={() => onChange('orderMode', 'chronological')}
            >
              <Clock size={14} aria-hidden="true" />
              <span>Chronological Story Order</span>
            </button>
          </div>

          <div className="view-mode-toggle" role="group" aria-label="Timeline layout view">
            <button
              type="button"
              className={`view-mode-btn${viewMode === 'grid' ? ' active' : ''}`}
              aria-pressed={viewMode === 'grid'}
              onClick={() => onViewModeChange('grid')}
            >
              <LayoutGrid size={15} aria-hidden="true" />
              <span>Posters</span>
            </button>
            <button
              type="button"
              className={`view-mode-btn${viewMode === 'list' ? ' active' : ''}`}
              aria-pressed={viewMode === 'list'}
              onClick={() => onViewModeChange('list')}
            >
              <List size={15} aria-hidden="true" />
              <span>Timeline</span>
            </button>
          </div>
        </div>

        {/* Row 2: Quick Category & Watch Status Chips */}
        <div className="quick-chip-rows reveal">
          <div className="quick-universe-toggle" role="group" aria-label="Quick category filter">
            {CATEGORY_QUICK_CHIPS.map((chip) => (
              <button
                key={chip.value}
                type="button"
                className={`quick-toggle-chip${filters.category === chip.value ? ' active' : ''}`}
                aria-pressed={filters.category === chip.value}
                onClick={() => onChange('category', chip.value)}
              >
                {chip.label}
              </button>
            ))}
          </div>

          <div className="quick-universe-toggle" role="group" aria-label="Quick watch status filter">
            {STATUS_QUICK_CHIPS.map((chip) => (
              <button
                key={chip.value}
                type="button"
                className={`quick-toggle-chip${filters.status === chip.value ? ' active' : ''}`}
                aria-pressed={filters.status === chip.value}
                onClick={() => onChange('status', chip.value)}
              >
                {chip.label}
              </button>
            ))}
          </div>
        </div>

        {/* Row 3: Search + Detailed Dropdown Controls */}
        <div className="filters-bar reveal">
          <div className="filter-field filter-search">
            <Search size={17} aria-hidden="true" />
            <input
              ref={searchRef}
              type="text"
              id="searchInput"
              placeholder="Search titles, characters, synopses, phases… (press /)"
              autoComplete="off"
              aria-label="Search titles and characters"
              value={filters.search}
              onChange={(e) => onChange('search', e.target.value)}
            />
            {filters.search && (
              <button
                type="button"
                className="clear-search-btn"
                aria-label="Clear search"
                onClick={() => onChange('search', '')}
              >
                <X size={14} aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="filter-field">
            <label htmlFor="phaseFilter">Phase / Group</label>
            <select
              id="phaseFilter"
              value={filters.phase}
              onChange={(e) => onChange('phase', e.target.value)}
            >
              <option value="all">All Phases</option>
              {PHASE_ORDER.map((phase) => (
                <option key={phase} value={phase}>{phase}</option>
              ))}
            </select>
          </div>

          <div className="filter-field">
            <label htmlFor="sagaFilter">Saga</label>
            <select
              id="sagaFilter"
              value={filters.saga}
              onChange={(e) => onChange('saga', e.target.value)}
            >
              <option value="all">All Sagas</option>
              {ALL_SAGAS.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          <div className="filter-field">
            <label htmlFor="categoryFilter">Content</label>
            <select
              id="categoryFilter"
              value={filters.category}
              onChange={(e) => onChange('category', e.target.value)}
            >
              <option value="all">All</option>
              <option value="movie">Movies</option>
              <option value="series">Live-Action Series</option>
            </select>
          </div>

          <div className="filter-field">
            <label htmlFor="sortFilter">Sort</label>
            <select
              id="sortFilter"
              value={filters.sort}
              onChange={(e) => onChange('sort', e.target.value)}
            >
              <option value="asc">{isChrono ? 'Story Order ↑' : 'Release Date ↑'}</option>
              <option value="desc">{isChrono ? 'Story Order ↓' : 'Release Date ↓'}</option>
              <option value="alpha-asc">Alphabetical A–Z</option>
              <option value="alpha-desc">Alphabetical Z–A</option>
            </select>
          </div>

          <button type="button" className="btn btn-ghost" id="resetFilters" onClick={onReset}>
            Reset All
          </button>
        </div>

        {/* Active Filter Chips */}
        {activeChips.length > 0 && (
          <div className="active-filters-row" aria-label="Active filters">
            {activeChips.map((chip) => (
              <button
                key={chip.key}
                type="button"
                className="active-filter-chip"
                onClick={chip.onRemove}
                aria-label={`Remove filter ${chip.label}`}
              >
                <span>{chip.label}</span>
                <X size={12} aria-hidden="true" />
              </button>
            ))}
          </div>
        )}

        <p className="filters-meta" id="resultsMeta">{metaText}</p>
      </div>
    </section>
  );
}
