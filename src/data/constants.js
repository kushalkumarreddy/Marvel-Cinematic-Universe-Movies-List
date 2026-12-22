export const MCU_PHASE_ORDER = [
  'Phase One',
  'Phase Two',
  'Phase Three',
  'The Defenders Saga',
  'Phase Four',
  'Phase Five',
  'Phase Six',
];

export const PHASE_ORDER = MCU_PHASE_ORDER;

export const VALID_CATEGORIES = ['movie', 'series'];

export const VALID_STATUSES = ['Released', 'Upcoming'];

export const ALL_SAGAS = ['Infinity Saga', 'Multiverse Saga'];

export const VALID_SORT_MODES = ['asc', 'desc', 'alpha-asc', 'alpha-desc'];

export const VALID_ORDER_MODES = ['release', 'chronological'];

export const VALID_WATCH_STATUS_FILTERS = ['all', 'watched', 'unwatched', 'upcoming', 'favorites'];

export const CHAR_ROLE_FILTERS = [
  { id: 'all', label: 'All Characters' },
  { id: 'favorites', label: 'Favorites' },
  { id: 'hero', label: 'Heroes' },
  { id: 'villain', label: 'Villains' },
  { id: 'supporting', label: 'Supporting Characters' },
  { id: 'cosmic', label: 'Cosmic Characters' },
];

export const STORAGE_SCHEMA_VERSION = '3.0.0';

export const STORAGE_KEYS = {
  SCHEMA_VERSION: 'mcu-archive-schema-version',
  WATCHED: 'mcu-archive-watched',
  TITLE_FAVORITES: 'mcu-archive-title-favorites',
  THEME: 'mcu-archive-theme',
  CHAR_FAVORITES: 'mcu-archive-character-favorites',
  SPOILER_MODE: 'mcu-archive-spoiler-mode',
  UI_PREFS: 'mcu-archive-ui-prefs',
};

export const THEMES = [
  { id: 'dark', label: 'Cinema Dark', tagline: 'Every Story. One Journey.' },
  { id: 'light', label: 'Cinema Light', tagline: 'Every Story. One Journey.' },
  { id: 'stark', label: 'Stark Tech', tagline: 'Forged in Innovation.' },
  { id: 'cap', label: 'First Avenger', tagline: 'Courage Above All.' },
  { id: 'spidey', label: 'Web-Slinger', tagline: 'With Great Power.' },
  { id: 'panther', label: 'Wakanda Forever', tagline: 'Legacy & Honor.' },
  { id: 'hulk', label: 'Gamma Green', tagline: 'Unstoppable Force.' },
];

export const VALID_THEME_IDS = THEMES.map((t) => t.id);

export const ARCHIVE_MILESTONES = [
  { id: 'first-chapter', label: 'First Chapter', target: 1, description: 'Watch your first MCU title.' },
  { id: 'hero-in-training', label: 'Hero in Training', target: 10, description: 'Complete 10 released titles.' },
  { id: 'universe-explorer', label: 'Universe Explorer', target: 25, description: 'Complete 25 released titles.' },
  { id: 'saga-master', label: 'Saga Master', target: 50, description: 'Complete 50 released titles.' },
  { id: 'mcu-legend', label: 'MCU Legend', target: 100, description: 'Future milestone — 100 released titles.' },
  { id: 'complete-archive', label: 'Complete Archive', target: null, description: 'Watch every currently released MCU title.' },
];

export const DEFAULT_TIMELINE_FILTERS = {
  search: '',
  phase: 'all',
  saga: 'all',
  category: 'all',
  status: 'all',
  sort: 'asc',
  orderMode: 'release',
};

export const DEFAULT_CHARACTER_FILTERS = {
  search: '',
  role: 'all',
  affiliation: 'all',
  appearanceType: 'all',
  phase: 'all',
};

export const POWER_STAT_LABELS = [
  { key: 'strength', label: 'Strength' },
  { key: 'speed', label: 'Speed' },
  { key: 'durability', label: 'Durability' },
  { key: 'intelligence', label: 'Intelligence' },
  { key: 'energy', label: 'Energy' },
  { key: 'combat', label: 'Combat' },
];
