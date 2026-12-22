import { PHASE_ORDER, VALID_CATEGORIES, VALID_STATUSES } from '../data/constants.js';

function isValidIsoDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value || '')) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

function sortableKey(item) {
  if (item.releaseDate && isValidIsoDate(item.releaseDate)) return item.releaseDate;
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

/**
 * Strict Phase 9 validator: ONLY official MCU movies and verified live-action series.
 */
export function validateArchiveData(
  titles,
  characters,
  popularIds = [],
  chronology = {},
  referenceDate = '2026-12-22'
) {
  const errors = [];
  const warnings = [];
  const titleIds = new Set();
  const titleNames = new Set();

  for (const t of titles) {
    if (!t.id || typeof t.id !== 'string') {
      errors.push(`Title missing valid id: ${JSON.stringify(t.title)}`);
      continue;
    }
    if (titleIds.has(t.id)) errors.push(`Duplicate title id: ${t.id}`);
    titleIds.add(t.id);

    if (!t.title || typeof t.title !== 'string') {
      errors.push(`Title ${t.id} missing title text`);
    } else if (titleNames.has(t.title)) {
      errors.push(`Duplicate title name: ${t.title}`);
    } else {
      titleNames.add(t.title);
    }

    if (!VALID_CATEGORIES.includes(t.category)) {
      errors.push(`Title ${t.id} has disallowed category (only movie/series allowed): ${t.category}`);
    }
    if (!PHASE_ORDER.includes(t.phase)) {
      errors.push(`Title ${t.id} has invalid phase: ${t.phase}`);
    }
    if (!VALID_STATUSES.includes(t.status)) {
      errors.push(`Title ${t.id} has invalid status: ${t.status}`);
    }
    if (t.universe !== 'MCU') {
      errors.push(`Non-MCU title present in catalogue: ${t.id} (${t.universe})`);
    }
    if (t.releaseDate !== null && !isValidIsoDate(t.releaseDate)) {
      errors.push(`Title ${t.id} has invalid ISO releaseDate: ${t.releaseDate}`);
    }
    if (t.dateConfirmed && !t.releaseDate) {
      errors.push(`Title ${t.id} marked dateConfirmed=true without releaseDate`);
    }
    if (t.status === 'Released' && t.releaseDate && t.releaseDate > referenceDate) {
      errors.push(`Title ${t.id} marked Released with future date ${t.releaseDate} > ${referenceDate}`);
    }
    if (t.status === 'Upcoming' && !t.unreleased) {
      errors.push(`Title ${t.id} status=Upcoming must have unreleased=true`);
    }
    if (t.status === 'Released' && t.unreleased) {
      errors.push(`Title ${t.id} status=Released must have unreleased=false`);
    }
    if (!chronology[t.id]) {
      errors.push(`Title ${t.id} missing chronology map entry`);
    }
  }

  for (const id of Object.keys(chronology)) {
    if (!titleIds.has(id)) errors.push(`Orphan chronology entry: ${id}`);
  }

  for (let i = 0; i < titles.length; i += 1) {
    if (titles[i].sortOrder !== i + 1) {
      errors.push(`sortOrder mismatch at ${titles[i].id}: expected ${i + 1}, got ${titles[i].sortOrder}`);
    }
    if (i > 0 && sortableKey(titles[i]) < sortableKey(titles[i - 1])) {
      errors.push(`Release order error: ${titles[i - 1].id} before ${titles[i].id}`);
    }
  }

  const charIds = new Set();
  for (const c of characters) {
    if (!c.id || typeof c.id !== 'string') {
      errors.push(`Character missing valid id: ${JSON.stringify(c.name)}`);
      continue;
    }
    if (charIds.has(c.id)) errors.push(`Duplicate character id: ${c.id}`);
    charIds.add(c.id);

    if (!titleIds.has(c.firstAppearance)) {
      errors.push(`Character ${c.id} has broken firstAppearance ref: ${c.firstAppearance}`);
    }

    const seenApps = new Set();
    for (const appId of c.appearances || []) {
      if (!titleIds.has(appId)) {
        errors.push(`Character ${c.id} has broken/excluded appearance ref: ${appId}`);
      }
      if (seenApps.has(appId)) {
        errors.push(`Character ${c.id} has duplicate appearance ref: ${appId}`);
      }
      seenApps.add(appId);
    }

    if (seenApps.size === 0) {
      errors.push(`Character ${c.id} has 0 appearances in active catalogue`);
    }
  }

  for (const pid of popularIds) {
    if (!charIds.has(pid)) errors.push(`POPULAR_CHARACTER_IDS contains unknown character id: ${pid}`);
  }

  const movies = titles.filter((t) => t.category === 'movie');
  const series = titles.filter((t) => t.category === 'series');
  const released = titles.filter((t) => t.status === 'Released');
  const upcoming = titles.filter((t) => t.status === 'Upcoming');

  return {
    valid: errors.length === 0,
    errors,
    warnings,
    summary: {
      referenceDate,
      total: titles.length,
      released: released.length,
      upcoming: upcoming.length,
      movies: movies.length,
      moviesReleased: movies.filter((t) => t.status === 'Released').length,
      series: series.length,
      seriesReleased: series.filter((t) => t.status === 'Released').length,
      characters: characters.length,
    },
  };
}
