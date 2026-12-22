import { STORAGE_KEYS, STORAGE_SCHEMA_VERSION, VALID_THEME_IDS } from '../data/constants.js';

/**
 * Safe, versioned browser storage helpers.
 * Non-destructively preserves compatible watch progress & favorites across migrations.
 */
export function safeGetItem(key) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function safeSetItem(key, value) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return false;
    window.localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

export function safeRemoveItem(key) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return false;
    window.localStorage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}

export function ensureStorageSchema() {
  const existing = safeGetItem(STORAGE_KEYS.SCHEMA_VERSION);
  if (existing !== STORAGE_SCHEMA_VERSION) {
    safeSetItem(STORAGE_KEYS.SCHEMA_VERSION, STORAGE_SCHEMA_VERSION);
  }
}

export function loadIdSet(key, validIdsSet) {
  const raw = safeGetItem(key);
  if (!raw) return new Set();

  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return new Set();

    const result = new Set();
    for (const item of parsed) {
      if (typeof item === 'string' && (!validIdsSet || validIdsSet.has(item))) {
        result.add(item);
      }
    }
    return result;
  } catch {
    return new Set();
  }
}

export function saveIdSet(key, idSet) {
  const uniqueIds = [...new Set([...idSet].filter((id) => typeof id === 'string'))];
  return safeSetItem(key, JSON.stringify(uniqueIds));
}

export function loadUiPrefs() {
  const defaults = { viewMode: 'grid', orderMode: 'release' };
  const raw = safeGetItem(STORAGE_KEYS.UI_PREFS);
  if (!raw) return defaults;

  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return defaults;
    return {
      viewMode: parsed.viewMode === 'list' ? 'list' : 'grid',
      orderMode: parsed.orderMode === 'chronological' ? 'chronological' : 'release',
    };
  } catch {
    return defaults;
  }
}

export function saveUiPrefs(prefs) {
  return safeSetItem(
    STORAGE_KEYS.UI_PREFS,
    JSON.stringify({
      viewMode: prefs.viewMode === 'list' ? 'list' : 'grid',
      orderMode: prefs.orderMode === 'chronological' ? 'chronological' : 'release',
    })
  );
}

export function buildExportPayload({
  watched,
  titleFavorites,
  charFavorites,
  theme,
  spoilersHidden,
  uiPrefs,
}) {
  return {
    app: 'MCU Archive',
    schemaVersion: STORAGE_SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    data: {
      watched: [...new Set([...watched])],
      titleFavorites: [...new Set([...titleFavorites])],
      characterFavorites: [...new Set([...charFavorites])],
      theme: VALID_THEME_IDS.includes(theme) ? theme : 'dark',
      spoilersHidden: Boolean(spoilersHidden),
      uiPrefs: {
        viewMode: uiPrefs?.viewMode === 'list' ? 'list' : 'grid',
        orderMode: uiPrefs?.orderMode === 'chronological' ? 'chronological' : 'release',
      },
    },
  };
}

export function validateImportPayload(rawText, { releasedTitleIds, validTitleIds, validCharIds }) {
  let parsed;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return { valid: false, error: 'Invalid JSON file. Please choose a valid MCU Archive export file.' };
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { valid: false, error: 'Backup file format is invalid (expected a JSON object).' };
  }

  const payload = parsed.data && typeof parsed.data === 'object' ? parsed.data : parsed;
  const hasKnownKey =
    Array.isArray(payload.watched) ||
    Array.isArray(payload.titleFavorites) ||
    Array.isArray(payload.characterFavorites);

  if (!hasKnownKey) {
    return {
      valid: false,
      error: 'No valid progress arrays found (expected watched, titleFavorites, or characterFavorites).',
    };
  }

  let ignoredCount = 0;

  const cleanIds = (arr, allowedSet) => {
    const out = new Set();
    if (!Array.isArray(arr)) return out;
    for (const id of arr) {
      if (typeof id === 'string' && allowedSet.has(id)) {
        out.add(id);
      } else {
        ignoredCount += 1;
      }
    }
    return out;
  };

  const watched = cleanIds(payload.watched, releasedTitleIds);
  const titleFavorites = cleanIds(payload.titleFavorites, validTitleIds);
  const characterFavorites = cleanIds(payload.characterFavorites, validCharIds);

  const theme = VALID_THEME_IDS.includes(payload.theme) ? payload.theme : null;
  const spoilersHidden = typeof payload.spoilersHidden === 'boolean' ? payload.spoilersHidden : null;
  const uiPrefs =
    payload.uiPrefs && typeof payload.uiPrefs === 'object'
      ? {
          viewMode: payload.uiPrefs.viewMode === 'list' ? 'list' : 'grid',
          orderMode: payload.uiPrefs.orderMode === 'chronological' ? 'chronological' : 'release',
        }
      : null;

  return {
    valid: true,
    error: null,
    ignoredCount,
    normalized: {
      watched,
      titleFavorites,
      characterFavorites,
      theme,
      spoilersHidden,
      uiPrefs,
    },
  };
}
