import { formatCharCategoryLabel, formatCharRoleLabel } from './formatters.js';
import { getChronologyInfo } from '../data/chronology.js';

function getSortableDateKey(item) {
  const iso = item.releaseDate || item.date;
  if (iso && /^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso;
  if (typeof item.announcedWindow === 'string') {
    const m = item.announcedWindow.match(/^([A-Za-z]+)\s+(\d{4})$/);
    if (m) {
      const monthIdx = {
        january: '01', february: '02', march: '03', april: '04', may: '05', june: '06',
        july: '07', august: '08', september: '09', october: '10', november: '11', december: '12',
      }[m[1].toLowerCase()];
      if (monthIdx) return `${m[2]}-${monthIdx}-99`;
    }
  }
  return '9999-99-99';
}

export function filterAndSortTitles(
  titles,
  filters,
  { watchedIds = new Set(), titleFavorites = new Set(), charactersByTitle = new Map() } = {}
) {
  const q = (filters.search || '').trim().toLowerCase();

  const filtered = titles.filter((item) => {
    const linkedChars = charactersByTitle.get(item.id) || [];
    const matchesSearch =
      !q ||
      [
        item.title,
        item.synopsis,
        item.phase,
        item.saga,
        item.category === 'series' ? 'live-action series tv show' : 'movie film',
        ...linkedChars.flatMap((c) => [c.name, c.alias]),
      ].some((field) => typeof field === 'string' && field.toLowerCase().includes(q));

    const matchesPhase = filters.phase === 'all' || item.phase === filters.phase;
    const matchesSaga = !filters.saga || filters.saga === 'all' || item.saga === filters.saga;
    const matchesCategory = filters.category === 'all' || item.category === filters.category;

    const isUpcoming = item.status === 'Upcoming' || Boolean(item.unreleased);
    const isWatched = watchedIds.has(item.id);
    const matchesStatus =
      !filters.status ||
      filters.status === 'all' ||
      (filters.status === 'watched' && isWatched && !isUpcoming) ||
      (filters.status === 'unwatched' && !isWatched && !isUpcoming) ||
      (filters.status === 'upcoming' && isUpcoming) ||
      (filters.status === 'favorites' && titleFavorites.has(item.id));

    return matchesSearch && matchesPhase && matchesSaga && matchesCategory && matchesStatus;
  });

  filtered.sort((a, b) => {
    if (filters.sort === 'alpha-asc') return a.title.localeCompare(b.title);
    if (filters.sort === 'alpha-desc') return b.title.localeCompare(a.title);

    if (filters.orderMode === 'chronological') {
      const ca = getChronologyInfo(a.id)?.chronologicalOrder ?? 9000;
      const cb = getChronologyInfo(b.id)?.chronologicalOrder ?? 9000;
      if (ca !== cb) return filters.sort === 'asc' ? ca - cb : cb - ca;
      return getSortableDateKey(a).localeCompare(getSortableDateKey(b));
    }

    const ka = getSortableDateKey(a);
    const kb = getSortableDateKey(b);
    return filters.sort === 'asc' ? ka.localeCompare(kb) : kb.localeCompare(ka);
  });

  return filtered;
}

export function getCharacterPhases(character, titleById) {
  const phases = (character.appearances || [])
    .map((id) => titleById.get(id)?.phase)
    .filter(Boolean);
  return [...new Set(phases)];
}

export function getCharacterAffiliations(characters) {
  return [...new Set(characters.map((c) => c.affiliation).filter(Boolean))].sort();
}

export function filterCharacters(
  characters,
  filters,
  favoriteIds,
  titleById,
  { spoilersHidden = false } = {}
) {
  const q = (filters.search || '').trim().toLowerCase();

  return characters.filter((c) => {
    const searchableFields = [
      c.name,
      c.alias,
      formatCharRoleLabel(c.roleGroup),
      formatCharCategoryLabel(c.category),
      c.species,
      ...(spoilersHidden ? [] : [c.affiliation]),
      ...(c.powers || []),
      ...(c.abilities || []),
    ];
    const matchesSearch =
      !q || searchableFields.some((field) => typeof field === 'string' && field.toLowerCase().includes(q));

    const matchesRole =
      !filters.role ||
      filters.role === 'all' ||
      (filters.role === 'favorites' ? favoriteIds.has(c.id) : c.roleGroup === filters.role);

    const matchesAffiliation =
      spoilersHidden || filters.affiliation === 'all' || c.affiliation === filters.affiliation;

    const matchesAppearanceType =
      !filters.appearanceType ||
      filters.appearanceType === 'all' ||
      (c.appearances || []).some((id) => titleById.get(id)?.category === filters.appearanceType);

    const matchesPhase =
      filters.phase === 'all' || getCharacterPhases(c, titleById).includes(filters.phase);

    return (
      matchesSearch &&
      matchesRole &&
      matchesAffiliation &&
      matchesAppearanceType &&
      matchesPhase
    );
  });
}

export function getCharacterWatchProgress(character, watchedIds, titleById) {
  const appearances = (character.appearances || []).map((id) => titleById?.get(id)).filter(Boolean);
  const released = titleById
    ? appearances.filter((t) => t.status !== 'Upcoming' && !t.unreleased)
    : (character.appearances || []).map((id) => ({ id }));
  const total = released.length;
  const seen = released.filter((t) => watchedIds.has(t.id)).length;
  const remaining = total - seen;
  const percent = total > 0 ? Math.round((seen / total) * 100) : 0;
  return { seen, remaining, total, percent };
}

export function getNextUnwatchedMcuTitle(titles, watchedIds) {
  return (
    titles
      .filter((item) => item.status !== 'Upcoming' && !item.unreleased)
      .sort((a, b) => getSortableDateKey(a).localeCompare(getSortableDateKey(b)))
      .find((item) => !watchedIds.has(item.id)) || null
  );
}

export function ensureTitleVisibleInFilters(currentFilters, targetTitle) {
  if (!targetTitle) return currentFilters;
  const next = { ...currentFilters };
  const q = (next.search || '').trim().toLowerCase();

  if (next.phase !== 'all' && next.phase !== targetTitle.phase) next.phase = 'all';
  if (next.saga && next.saga !== 'all' && next.saga !== targetTitle.saga) next.saga = 'all';
  if (next.category !== 'all' && next.category !== targetTitle.category) next.category = 'all';
  if (next.status && next.status !== 'all') next.status = 'all';
  if (q && !targetTitle.title.toLowerCase().includes(q)) next.search = '';

  return next;
}
