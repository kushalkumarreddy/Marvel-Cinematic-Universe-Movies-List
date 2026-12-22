import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  DEFAULT_CHARACTER_FILTERS,
  DEFAULT_TIMELINE_FILTERS,
  MCU_PHASE_ORDER,
  STORAGE_KEYS,
  THEMES,
  VALID_THEME_IDS,
} from '../data/constants.js';
import { TITLES } from '../data/titles.js';
import { CHARACTERS } from '../data/characters.js';
import {
  buildExportPayload,
  ensureStorageSchema,
  loadIdSet,
  loadUiPrefs,
  safeGetItem,
  safeRemoveItem,
  safeSetItem,
  saveIdSet,
  saveUiPrefs,
  validateImportPayload,
} from '../utils/storage.js';
import { readFiltersFromURL, writeFiltersToURL } from '../utils/urlState.js';
import { ensureTitleVisibleInFilters, getCharacterAffiliations } from '../utils/filters.js';

export function useArchiveState() {
  const validTitleIds = useMemo(() => new Set(TITLES.map((t) => t.id)), []);
  const releasedTitleIds = useMemo(
    () => new Set(TITLES.filter((t) => t.status !== 'Upcoming' && !t.unreleased).map((t) => t.id)),
    []
  );
  const validCharIds = useMemo(() => new Set(CHARACTERS.map((c) => c.id)), []);
  const titleById = useMemo(() => new Map(TITLES.map((t) => [t.id, t])), []);
  const validAffiliations = useMemo(() => getCharacterAffiliations(CHARACTERS), []);

  useEffect(() => {
    ensureStorageSchema();
  }, []);

  const initialUiPrefs = useMemo(() => loadUiPrefs(), []);
  const initialUrlState = useMemo(() => {
    const fromUrl = readFiltersFromURL(validAffiliations);
    const hasExplicitOrder =
      typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('order');
    if (!hasExplicitOrder) {
      fromUrl.timeline.orderMode = initialUiPrefs.orderMode;
    }
    return fromUrl;
  }, [validAffiliations, initialUiPrefs.orderMode]);

  // Compatible existing watch progress & favorites retained; excluded/removed IDs filtered out safely
  const [watched, setWatched] = useState(() => loadIdSet(STORAGE_KEYS.WATCHED, releasedTitleIds));
  const [titleFavorites, setTitleFavorites] = useState(() =>
    loadIdSet(STORAGE_KEYS.TITLE_FAVORITES, validTitleIds)
  );
  const [charFavorites, setCharFavorites] = useState(() =>
    loadIdSet(STORAGE_KEYS.CHAR_FAVORITES, validCharIds)
  );
  const [theme, setThemeState] = useState(() => {
    const saved = safeGetItem(STORAGE_KEYS.THEME);
    return VALID_THEME_IDS.includes(saved) ? saved : 'dark';
  });
  const [spoilersHidden, setSpoilersHidden] = useState(() => {
    const saved = safeGetItem(STORAGE_KEYS.SPOILER_MODE);
    return saved === 'off';
  });
  const [viewMode, setViewModeState] = useState(initialUiPrefs.viewMode);

  const [timelineFilters, setTimelineFilters] = useState(initialUrlState.timeline);
  const [charFilters, setCharFilters] = useState(initialUrlState.characters);
  const [expandedTitles, setExpandedTitles] = useState(() => new Set());
  const [recapOpenTitles, setRecapOpenTitles] = useState(() => new Set());
  const [activeCharacterId, setActiveCharacterId] = useState(null);
  const [highlightedTitleId, setHighlightedTitleId] = useState(null);
  const [confirmDialog, setConfirmDialog] = useState(null);
  const [undoBanner, setUndoBanner] = useState(null);
  const [storageAvailable] = useState(() => {
    try {
      const k = '__mcu_storage_probe__';
      window.localStorage.setItem(k, '1');
      window.localStorage.removeItem(k);
      return true;
    } catch {
      return false;
    }
  });

  const highlightTimerRef = useRef(null);

  useEffect(() => {
    const classesToRemove = VALID_THEME_IDS.filter((id) => id !== 'dark').map((id) => `theme-${id}`);
    document.body.classList.remove(...classesToRemove);
    if (theme !== 'dark') document.body.classList.add(`theme-${theme}`);
  }, [theme]);

  useEffect(() => {
    document.body.classList.toggle('spoiler-safe', spoilersHidden);
  }, [spoilersHidden]);

  useEffect(() => {
    writeFiltersToURL(timelineFilters, charFilters);
  }, [timelineFilters, charFilters]);

  useEffect(() => {
    saveUiPrefs({ viewMode, orderMode: timelineFilters.orderMode });
  }, [viewMode, timelineFilters.orderMode]);

  useEffect(() => {
    return () => {
      if (highlightTimerRef.current) clearTimeout(highlightTimerRef.current);
    };
  }, []);

  const setTheme = useCallback((nextTheme) => {
    if (!VALID_THEME_IDS.includes(nextTheme)) return;
    setThemeState(nextTheme);
    safeSetItem(STORAGE_KEYS.THEME, nextTheme);
  }, []);

  const setViewMode = useCallback((nextMode) => {
    setViewModeState(nextMode === 'list' ? 'list' : 'grid');
  }, []);

  const toggleSpoilerSafe = useCallback(() => {
    setSpoilersHidden((prev) => {
      const next = !prev;
      safeSetItem(STORAGE_KEYS.SPOILER_MODE, next ? 'off' : 'on');
      return next;
    });
  }, []);

  const toggleWatched = useCallback((id) => {
    setWatched((prev) => {
      if (!releasedTitleIds.has(id)) return prev;
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      saveIdSet(STORAGE_KEYS.WATCHED, next);
      return next;
    });
  }, [releasedTitleIds]);

  const setWatchedState = useCallback((ids, value, actionLabel = null) => {
    setWatched((prev) => {
      const prevCopy = new Set(prev);
      const next = new Set(prev);
      for (const id of ids) {
        if (!releasedTitleIds.has(id)) continue;
        if (value) next.add(id);
        else next.delete(id);
      }
      saveIdSet(STORAGE_KEYS.WATCHED, next);
      if (actionLabel) {
        setUndoBanner({
          label: actionLabel,
          watched: prevCopy,
          titleFavorites: null,
          charFavorites: null,
        });
      }
      return next;
    });
  }, [releasedTitleIds]);

  const togglePhaseWatched = useCallback((phaseName) => {
    const phaseReleasedIds = TITLES.filter(
      (t) => t.phase === phaseName && t.status !== 'Upcoming' && !t.unreleased
    ).map((t) => t.id);
    if (phaseReleasedIds.length === 0) return;

    const allWatched = phaseReleasedIds.every((id) => watched.has(id));
    setWatchedState(
      phaseReleasedIds,
      !allWatched,
      allWatched
        ? `Unmarked all ${phaseReleasedIds.length} released titles in ${phaseName}.`
        : `Marked all ${phaseReleasedIds.length} released titles in ${phaseName} as watched.`
    );
  }, [watched, setWatchedState]);

  const toggleTitleFavorite = useCallback((id) => {
    setTitleFavorites((prev) => {
      if (!validTitleIds.has(id)) return prev;
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      saveIdSet(STORAGE_KEYS.TITLE_FAVORITES, next);
      return next;
    });
  }, [validTitleIds]);

  const toggleCharFavorite = useCallback((id) => {
    setCharFavorites((prev) => {
      if (!validCharIds.has(id)) return prev;
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      saveIdSet(STORAGE_KEYS.CHAR_FAVORITES, next);
      return next;
    });
  }, [validCharIds]);

  const undoLastBulkAction = useCallback(() => {
    if (!undoBanner) return;
    if (undoBanner.watched) {
      setWatched(undoBanner.watched);
      saveIdSet(STORAGE_KEYS.WATCHED, undoBanner.watched);
    }
    if (undoBanner.titleFavorites) {
      setTitleFavorites(undoBanner.titleFavorites);
      saveIdSet(STORAGE_KEYS.TITLE_FAVORITES, undoBanner.titleFavorites);
    }
    if (undoBanner.charFavorites) {
      setCharFavorites(undoBanner.charFavorites);
      saveIdSet(STORAGE_KEYS.CHAR_FAVORITES, undoBanner.charFavorites);
    }
    setUndoBanner(null);
  }, [undoBanner]);

  const dismissUndo = useCallback(() => setUndoBanner(null), []);

  const toggleTitleExpanded = useCallback((id) => {
    setExpandedTitles((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const toggleTitleRecap = useCallback((id) => {
    setRecapOpenTitles((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const updateTimelineFilter = useCallback((key, value) => {
    setTimelineFilters((prev) => ({ ...prev, [key]: value }));
  }, []);

  const resetTimelineFilters = useCallback(() => {
    setTimelineFilters((prev) => ({
      ...DEFAULT_TIMELINE_FILTERS,
      orderMode: prev.orderMode,
    }));
  }, []);

  const updateCharFilter = useCallback((key, value) => {
    setCharFilters((prev) => ({ ...prev, [key]: value }));
  }, []);

  const resetCharFilters = useCallback(() => {
    setCharFilters({ ...DEFAULT_CHARACTER_FILTERS });
  }, []);

  const jumpToTitle = useCallback((titleId, options = {}) => {
    const { expand = false } = options;
    const target = titleById.get(titleId);
    if (!target) return;

    setTimelineFilters((prev) => ensureTitleVisibleInFilters(prev, target));
    if (expand) {
      setExpandedTitles((prev) => {
        const next = new Set(prev);
        next.add(titleId);
        return next;
      });
    }

    setHighlightedTitleId(titleId);
    if (highlightTimerRef.current) clearTimeout(highlightTimerRef.current);

    window.setTimeout(() => {
      const el = document.getElementById(`title-card-${titleId}`);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      else document.getElementById('timeline')?.scrollIntoView({ behavior: 'smooth' });
    }, 90);

    highlightTimerRef.current = window.setTimeout(() => {
      setHighlightedTitleId((curr) => (curr === titleId ? null : curr));
    }, 2400);
  }, [titleById]);

  const jumpToPhase = useCallback((phaseName, navigate) => {
    setTimelineFilters({
      ...DEFAULT_TIMELINE_FILTERS,
      orderMode: 'release',
      phase: phaseName,
    });
    if (typeof navigate === 'function') navigate('timeline');
  }, []);

  const jumpToSaga = useCallback((sagaName, navigate) => {
    setTimelineFilters({
      ...DEFAULT_TIMELINE_FILTERS,
      orderMode: 'release',
      saga: sagaName,
    });
    if (typeof navigate === 'function') navigate('timeline');
  }, []);

  const requestResetProgress = useCallback(() => {
    setConfirmDialog({
      type: 'reset-progress',
      title: 'Reset All Watch Progress & Favorites?',
      message:
        'This will clear all watched titles, favorite titles, and favorite characters stored in this browser. An Undo option will remain available for this session.',
      confirmLabel: 'Reset Progress',
    });
  }, []);

  const requestRestoreDefaults = useCallback(() => {
    setConfirmDialog({
      type: 'restore-defaults',
      title: 'Restore Default Preferences?',
      message:
        'This resets theme (Cinema Dark), Spoiler-Safe Mode (OFF), view mode (Posters), and timeline order (Release Order) without erasing your watched progress or favorites.',
      confirmLabel: 'Restore Defaults',
    });
  }, []);

  const confirmActiveDialog = useCallback(() => {
    if (!confirmDialog) return;
    const { type } = confirmDialog;
    setConfirmDialog(null);

    if (type === 'reset-progress') {
      const prevW = new Set(watched);
      const prevTF = new Set(titleFavorites);
      const prevCF = new Set(charFavorites);

      const empty = new Set();
      setWatched(empty);
      setTitleFavorites(empty);
      setCharFavorites(empty);
      saveIdSet(STORAGE_KEYS.WATCHED, empty);
      saveIdSet(STORAGE_KEYS.TITLE_FAVORITES, empty);
      saveIdSet(STORAGE_KEYS.CHAR_FAVORITES, empty);

      setUndoBanner({
        label: 'All watch progress and favorites were cleared.',
        watched: prevW,
        titleFavorites: prevTF,
        charFavorites: prevCF,
      });
      return;
    }

    if (type === 'restore-defaults') {
      setThemeState('dark');
      safeRemoveItem(STORAGE_KEYS.THEME);
      setSpoilersHidden(false);
      safeSetItem(STORAGE_KEYS.SPOILER_MODE, 'on');
      setViewModeState('grid');
      setTimelineFilters({ ...DEFAULT_TIMELINE_FILTERS });
      setCharFilters({ ...DEFAULT_CHARACTER_FILTERS });
      saveUiPrefs({ viewMode: 'grid', orderMode: 'release' });
    }
  }, [confirmDialog, watched, titleFavorites, charFavorites]);

  const cancelActiveDialog = useCallback(() => setConfirmDialog(null), []);

  const exportBackupJson = useCallback(() => {
    const payload = buildExportPayload({
      watched,
      titleFavorites,
      charFavorites,
      theme,
      spoilersHidden,
      uiPrefs: { viewMode, orderMode: timelineFilters.orderMode },
    });
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `mcu-archive-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    return payload;
  }, [watched, titleFavorites, charFavorites, theme, spoilersHidden, viewMode, timelineFilters.orderMode]);

  const importBackupJson = useCallback((rawText) => {
    const check = validateImportPayload(rawText, {
      releasedTitleIds,
      validTitleIds,
      validCharIds,
    });
    if (!check.valid) return check;

    const { normalized } = check;
    setUndoBanner({
      label: `Imported backup (${normalized.watched.size} watched, ${normalized.titleFavorites.size} favorite titles, ${normalized.characterFavorites.size} favorite characters).`,
      watched: new Set(watched),
      titleFavorites: new Set(titleFavorites),
      charFavorites: new Set(charFavorites),
    });

    setWatched(normalized.watched);
    setTitleFavorites(normalized.titleFavorites);
    setCharFavorites(normalized.characterFavorites);
    saveIdSet(STORAGE_KEYS.WATCHED, normalized.watched);
    saveIdSet(STORAGE_KEYS.TITLE_FAVORITES, normalized.titleFavorites);
    saveIdSet(STORAGE_KEYS.CHAR_FAVORITES, normalized.characterFavorites);

    if (normalized.theme) setTheme(normalized.theme);
    if (normalized.spoilersHidden !== null) {
      setSpoilersHidden(normalized.spoilersHidden);
      safeSetItem(STORAGE_KEYS.SPOILER_MODE, normalized.spoilersHidden ? 'off' : 'on');
    }
    if (normalized.uiPrefs) {
      setViewModeState(normalized.uiPrefs.viewMode);
      setTimelineFilters((prev) => ({ ...prev, orderMode: normalized.uiPrefs.orderMode }));
      saveUiPrefs(normalized.uiPrefs);
    }

    return check;
  }, [releasedTitleIds, validTitleIds, validCharIds, watched, titleFavorites, charFavorites, setTheme]);

  const dashboardStats = useMemo(() => {
    const released = TITLES.filter((t) => t.status !== 'Upcoming' && !t.unreleased);
    const total = TITLES.length;
    const releasedTotal = released.length;
    const unreleasedCount = total - releasedTotal;
    const watchedCount = released.filter((t) => watched.has(t.id)).length;
    const remaining = releasedTotal - watchedCount;
    const percent = releasedTotal ? Math.round((watchedCount / releasedTotal) * 100) : 0;

    const calcBucket = (items) => {
      const done = items.filter((t) => watched.has(t.id)).length;
      return {
        watched: done,
        total: items.length,
        percent: items.length ? Math.round((done / items.length) * 100) : 0,
      };
    };

    const byCategory = {
      movie: calcBucket(released.filter((t) => t.category === 'movie')),
      series: calcBucket(released.filter((t) => t.category === 'series')),
    };

    const bySaga = ['Infinity Saga', 'Multiverse Saga'].map((saga) => {
      const sagaReleased = released.filter((t) => t.saga === saga);
      const upcoming = TITLES.filter((t) => t.saga === saga && (t.status === 'Upcoming' || t.unreleased)).length;
      return { saga, ...calcBucket(sagaReleased), upcoming };
    });

    const byPhase = MCU_PHASE_ORDER.map((phase) => {
      const phaseReleased = released.filter((t) => t.phase === phase);
      const upcoming = TITLES.filter((t) => t.phase === phase && (t.status === 'Upcoming' || t.unreleased)).length;
      return { phase, ...calcBucket(phaseReleased), upcoming };
    });

    return {
      total,
      releasedTotal,
      unreleasedCount,
      watchedCount,
      remaining,
      percent,
      releasedPercent: percent,
      byCategory,
      bySaga,
      byPhase,
    };
  }, [watched]);

  const themeMeta = useMemo(() => THEMES.find((t) => t.id === theme) || THEMES[0], [theme]);

  return {
    titles: TITLES,
    characters: CHARACTERS,
    titleById,
    validAffiliations,
    watched,
    titleFavorites,
    charFavorites,
    theme,
    themeMeta,
    spoilersHidden,
    viewMode,
    storageAvailable,
    confirmDialog,
    undoBanner,
    timelineFilters,
    charFilters,
    expandedTitles,
    recapOpenTitles,
    activeCharacterId,
    highlightedTitleId,
    dashboardStats,
    setTheme,
    setViewMode,
    toggleSpoilerSafe,
    toggleWatched,
    setWatchedState,
    togglePhaseWatched,
    toggleTitleFavorite,
    toggleCharFavorite,
    undoLastBulkAction,
    dismissUndo,
    toggleTitleExpanded,
    toggleTitleRecap,
    updateTimelineFilter,
    resetTimelineFilters,
    updateCharFilter,
    resetCharFilters,
    setActiveCharacterId,
    jumpToTitle,
    jumpToPhase,
    jumpToSaga,
    requestResetProgress,
    requestRestoreDefaults,
    confirmActiveDialog,
    cancelActiveDialog,
    exportBackupJson,
    importBackupJson,
  };
}
