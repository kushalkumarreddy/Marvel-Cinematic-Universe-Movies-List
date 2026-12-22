import {
  ALL_SAGAS,
  CHAR_ROLE_FILTERS,
  DEFAULT_CHARACTER_FILTERS,
  DEFAULT_TIMELINE_FILTERS,
  MCU_PHASE_ORDER,
  PHASE_ORDER,
  VALID_CATEGORIES,
  VALID_ORDER_MODES,
  VALID_SORT_MODES,
  VALID_WATCH_STATUS_FILTERS,
} from '../data/constants.js';

const VALID_ROLE_IDS = CHAR_ROLE_FILTERS.map((r) => r.id);

export function readFiltersFromURL(validAffiliations) {
  const timeline = { ...DEFAULT_TIMELINE_FILTERS };
  const characters = { ...DEFAULT_CHARACTER_FILTERS };

  try {
    if (typeof window === 'undefined') return { timeline, characters };
    const params = new URLSearchParams(window.location.search);

    const q = params.get('q');
    const phase = params.get('phase');
    const saga = params.get('saga');
    const category = params.get('category');
    const status = params.get('status');
    const sort = params.get('sort');
    const order = params.get('order');

    if (q !== null) timeline.search = q;
    if (phase && PHASE_ORDER.includes(phase)) timeline.phase = phase;
    if (saga && ALL_SAGAS.includes(saga)) timeline.saga = saga;
    if (category && VALID_CATEGORIES.includes(category)) timeline.category = category;
    if (status && VALID_WATCH_STATUS_FILTERS.includes(status)) timeline.status = status;
    if (sort && VALID_SORT_MODES.includes(sort)) timeline.sort = sort;
    if (order && VALID_ORDER_MODES.includes(order)) timeline.orderMode = order;

    const cq = params.get('cq');
    const crole = params.get('crole');
    const caff = params.get('caff');
    const ctype = params.get('ctype');
    const cphase = params.get('cphase');

    if (cq !== null) characters.search = cq;
    if (crole && VALID_ROLE_IDS.includes(crole)) characters.role = crole;
    if (caff && validAffiliations.includes(caff)) characters.affiliation = caff;
    if (ctype && (ctype === 'all' || ctype === 'movie' || ctype === 'series')) {
      characters.appearanceType = ctype;
    }
    if (cphase && MCU_PHASE_ORDER.includes(cphase)) characters.phase = cphase;
  } catch {
    // Ignore malformed URLs or restricted environments
  }

  return { timeline, characters };
}

export function writeFiltersToURL(timeline, characters) {
  try {
    if (typeof window === 'undefined' || !window.history?.replaceState) return;
    const params = new URLSearchParams(window.location.search);

    // Clear obsolete legacy params from earlier phases
    params.delete('universe');
    params.delete('ccat');

    if (timeline.search) params.set('q', timeline.search);
    else params.delete('q');

    if (timeline.phase !== 'all') params.set('phase', timeline.phase);
    else params.delete('phase');

    if (timeline.saga && timeline.saga !== 'all') params.set('saga', timeline.saga);
    else params.delete('saga');

    if (timeline.category !== 'all') params.set('category', timeline.category);
    else params.delete('category');

    if (timeline.status && timeline.status !== 'all') params.set('status', timeline.status);
    else params.delete('status');

    if (timeline.sort !== 'asc') params.set('sort', timeline.sort);
    else params.delete('sort');

    if (timeline.orderMode && timeline.orderMode !== 'release') params.set('order', timeline.orderMode);
    else params.delete('order');

    if (characters.search) params.set('cq', characters.search);
    else params.delete('cq');

    if (characters.role && characters.role !== 'all') params.set('crole', characters.role);
    else params.delete('crole');

    if (characters.affiliation !== 'all') params.set('caff', characters.affiliation);
    else params.delete('caff');

    if (characters.appearanceType && characters.appearanceType !== 'all') {
      params.set('ctype', characters.appearanceType);
    } else {
      params.delete('ctype');
    }

    if (characters.phase !== 'all') params.set('cphase', characters.phase);
    else params.delete('cphase');

    const query = params.toString();
    const newUrl = window.location.pathname + (query ? `?${query}` : '') + window.location.hash;
    window.history.replaceState(null, '', newUrl);
  } catch {
    // Restricted origins may disallow history.replaceState
  }
}
