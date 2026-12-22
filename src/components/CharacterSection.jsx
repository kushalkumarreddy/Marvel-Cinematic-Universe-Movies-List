import { useMemo } from 'react';
import { Search, X } from 'lucide-react';
import { CHAR_ROLE_FILTERS, MCU_PHASE_ORDER } from '../data/constants.js';
import { POPULAR_CHARACTER_IDS } from '../data/characters.js';
import { formatCharRoleLabel } from '../utils/formatters.js';
import { filterCharacters } from '../utils/filters.js';
import { CharacterArtwork } from './CharacterArtwork.jsx';
import { CharacterCard } from './CharacterCard.jsx';

export function CharacterSection({
  characters,
  affiliations,
  filters,
  favorites,
  titleById,
  spoilersHidden,
  showHeader = true,
  onFilterChange,
  onResetFilters,
  onToggleFavorite,
  onOpenProfile,
}) {
  const stats = useMemo(() => {
    const counts = { total: characters.length, hero: 0, villain: 0, supporting: 0, cosmic: 0 };
    for (const c of characters) {
      if (counts[c.roleGroup] !== undefined) counts[c.roleGroup] += 1;
    }
    return [
      ['Characters', counts.total],
      ['Heroes', counts.hero],
      ['Villains', counts.villain],
      ['Supporting', counts.supporting],
      ['Cosmic', counts.cosmic],
    ];
  }, [characters]);

  const popularCharacters = useMemo(() => {
    const byId = new Map(characters.map((c) => [c.id, c]));
    return POPULAR_CHARACTER_IDS.map((id) => byId.get(id)).filter(Boolean);
  }, [characters]);

  const filteredCharacters = useMemo(
    () => filterCharacters(characters, filters, favorites, titleById, { spoilersHidden }),
    [characters, filters, favorites, titleById, spoilersHidden]
  );

  const activeChips = [];
  if (filters.search.trim()) {
    activeChips.push({
      key: 'search',
      label: `Search: "${filters.search.trim()}"`,
      onRemove: () => onFilterChange('search', ''),
    });
  }
  if (filters.role !== 'all') {
    const roleLabel = filters.role === 'favorites' ? 'Favorites' : formatCharRoleLabel(filters.role);
    activeChips.push({
      key: 'role',
      label: `Role: ${roleLabel}`,
      onRemove: () => onFilterChange('role', 'all'),
    });
  }
  if (filters.affiliation !== 'all' && !spoilersHidden) {
    activeChips.push({
      key: 'affiliation',
      label: `Affiliation: ${filters.affiliation}`,
      onRemove: () => onFilterChange('affiliation', 'all'),
    });
  }
  if (filters.appearanceType !== 'all') {
    activeChips.push({
      key: 'appearanceType',
      label: `Appearances: ${filters.appearanceType === 'movie' ? 'Movies' : 'Live-Action Series'}`,
      onRemove: () => onFilterChange('appearanceType', 'all'),
    });
  }
  if (filters.phase !== 'all') {
    activeChips.push({
      key: 'phase',
      label: `Phase: ${filters.phase}`,
      onRemove: () => onFilterChange('phase', 'all'),
    });
  }

  return (
    <section className="characters-section" id="characters">
      <div className="section-inner">
        {showHeader && (
          <>
            <p className="section-eyebrow reveal">The Heroes, Villains and Legends Behind the MCU</p>
            <h2 className="section-title reveal">MCU Character Encyclopedia</h2>
            <p className="characters-subtitle reveal">
              Verified profiles featuring only characters with on-screen appearances across the MCU movies and live-action series catalogue.
            </p>
          </>
        )}

        <div className="char-stats-row reveal" id="charStatsRow" style={showHeader ? undefined : { marginTop: 0 }}>
          {stats.map(([label, value]) => (
            <div key={label} className="char-stat">
              <div className="char-stat-value">{value}</div>
              <div className="char-stat-label">{label}</div>
            </div>
          ))}
        </div>

        <div className="char-popular reveal">
          <p className="char-popular-title">Spotlight Characters</p>
          <div className="char-popular-row" id="charPopularRow">
            {popularCharacters.map((c) => (
              <button
                key={c.id}
                type="button"
                className="char-popular-chip"
                onClick={() => onOpenProfile(c.id)}
              >
                <CharacterArtwork
                  name={c.name}
                  category={c.category}
                  imageUrl={c.image}
                  size="small"
                />
                {c.name}
              </button>
            ))}
          </div>
        </div>

        <div className="filters-bar reveal">
          <div className="filter-field filter-search">
            <Search size={17} aria-hidden="true" />
            <input
              type="text"
              id="charSearchInput"
              placeholder="Search characters, aliases, species, powers…"
              autoComplete="off"
              aria-label="Search characters"
              value={filters.search}
              onChange={(e) => onFilterChange('search', e.target.value)}
            />
            {filters.search && (
              <button
                type="button"
                className="clear-search-btn"
                aria-label="Clear character search"
                onClick={() => onFilterChange('search', '')}
              >
                <X size={14} aria-hidden="true" />
              </button>
            )}
          </div>

          {!spoilersHidden && (
            <div className="filter-field">
              <label htmlFor="charAffiliationFilter">Affiliation</label>
              <select
                id="charAffiliationFilter"
                value={filters.affiliation}
                onChange={(e) => onFilterChange('affiliation', e.target.value)}
              >
                <option value="all">All Affiliations</option>
                {affiliations.map((aff) => (
                  <option key={aff} value={aff}>{aff}</option>
                ))}
              </select>
            </div>
          )}

          <div className="filter-field">
            <label htmlFor="charAppearanceTypeFilter">Appearances</label>
            <select
              id="charAppearanceTypeFilter"
              value={filters.appearanceType}
              onChange={(e) => onFilterChange('appearanceType', e.target.value)}
            >
              <option value="all">Movies &amp; Series</option>
              <option value="movie">Movie Appearances</option>
              <option value="series">Series Appearances</option>
            </select>
          </div>

          <div className="filter-field">
            <label htmlFor="charPhaseFilter">Phase / Group</label>
            <select
              id="charPhaseFilter"
              value={filters.phase}
              onChange={(e) => onFilterChange('phase', e.target.value)}
            >
              <option value="all">All Phases</option>
              {MCU_PHASE_ORDER.map((phase) => (
                <option key={phase} value={phase}>{phase}</option>
              ))}
            </select>
          </div>

          <button type="button" className="btn btn-ghost" id="charResetFilters" onClick={onResetFilters}>
            Reset Filters
          </button>
        </div>

        <div className="char-chip-group reveal" role="group" aria-label="Filter characters by role">
          {CHAR_ROLE_FILTERS.map((role) => (
            <button
              key={role.id}
              type="button"
              className={`char-chip${filters.role === role.id ? ' active' : ''}`}
              aria-pressed={filters.role === role.id}
              onClick={() => onFilterChange('role', role.id)}
            >
              {role.label}
            </button>
          ))}
        </div>

        {activeChips.length > 0 && (
          <div className="active-filters-row" aria-label="Active character filters">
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

        <p className="filters-meta" id="charResultsMeta">
          Showing {filteredCharacters.length} of {characters.length} characters
          {spoilersHidden ? ' · Spoiler-Safe Mode hides affiliations, bios, debut & appearance lists' : ''}
        </p>

        {filteredCharacters.length === 0 ? (
          <div className="char-empty-state" id="charEmptyState">
            <p>
              {filters.role === 'favorites' && favorites.size === 0
                ? 'You have no favorite characters yet. Click the heart icon on any character portrait to save them.'
                : 'No characters match your search or filters.'}
            </p>
            <button type="button" className="btn btn-ghost" style={{ marginTop: 14 }} onClick={onResetFilters}>
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="char-grid char-portrait-grid" id="charGrid">
            {filteredCharacters.map((character) => (
              <CharacterCard
                key={character.id}
                character={character}
                firstAppearanceTitle={titleById.get(character.firstAppearance)?.title || null}
                isFavorite={favorites.has(character.id)}
                spoilersHidden={spoilersHidden}
                onToggleFavorite={onToggleFavorite}
                onOpenProfile={onOpenProfile}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
