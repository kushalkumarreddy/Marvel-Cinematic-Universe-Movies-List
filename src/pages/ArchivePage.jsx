import { useMemo, useState } from 'react';
import { useArchiveState } from '../hooks/useArchiveState.js';
import { useHashRoute } from '../hooks/useHashRoute.js';
import { filterAndSortTitles } from '../utils/filters.js';
import { Navbar } from '../components/Navbar.jsx';
import { Footer } from '../components/Footer.jsx';
import { ScrollToTop } from '../components/ScrollToTop.jsx';
import { TitleDetailModal } from '../components/TitleDetailModal.jsx';
import { CharacterModal } from '../components/CharacterModal.jsx';
import { ConfirmModal } from '../components/ConfirmModal.jsx';
import { UndoToast } from '../components/UndoToast.jsx';
import { HomePage } from './HomePage.jsx';
import { CollectionPage } from './CollectionPage.jsx';
import { TimelinePage } from './TimelinePage.jsx';
import { CharactersPage } from './CharactersPage.jsx';
import { ProgressPage } from './ProgressPage.jsx';

export function ArchivePage() {
  const archive = useArchiveState();
  const { page, navigate } = useHashRoute();
  const [activeTitleId, setActiveTitleId] = useState(null);
  const [collectionCategory, setCollectionCategory] = useState('all');
  const [collectionKey, setCollectionKey] = useState(0);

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
      filterAndSortTitles(archive.titles, archive.timelineFilters, {
        watchedIds: archive.watched,
        titleFavorites: archive.titleFavorites,
        charactersByTitle,
      }),
    [archive.titles, archive.timelineFilters, archive.watched, archive.titleFavorites, charactersByTitle]
  );

  const activeCharacter = useMemo(
    () => archive.characters.find((c) => c.id === archive.activeCharacterId) || null,
    [archive.characters, archive.activeCharacterId]
  );

  const activeTitle = useMemo(
    () => (activeTitleId ? archive.titleById.get(activeTitleId) || null : null),
    [activeTitleId, archive.titleById]
  );

  const activeTitleCharacters = useMemo(() => {
    if (!activeTitle) return [];
    return archive.characters.filter((c) => (c.appearances || []).includes(activeTitle.id));
  }, [activeTitle, archive.characters]);

  const handleJumpToTitle = (titleId, options = {}) => {
    navigate('timeline');
    archive.jumpToTitle(titleId, options);
    if (archive.viewMode === 'grid' && options.expand) {
      setActiveTitleId(titleId);
    }
  };

  const handleJumpToPhase = (phaseName) => {
    archive.jumpToPhase(phaseName, navigate);
  };

  const handleOpenCollectionCategory = (cat = 'all') => {
    setCollectionCategory(cat);
    setCollectionKey((k) => k + 1);
    navigate('collection');
  };

  return (
    <>
      <a href="#main-content" className="skip-link">Skip to content</a>

      <Navbar
        activePage={page}
        onNavigate={navigate}
        searchValue={archive.timelineFilters.search}
        onSearchChange={(val) => archive.updateTimelineFilter('search', val)}
        onSearchSubmit={() => navigate('timeline')}
        theme={archive.theme}
        onThemeChange={archive.setTheme}
        spoilersHidden={archive.spoilersHidden}
        onToggleSpoilerSafe={archive.toggleSpoilerSafe}
      />

      <main id="main-content">
        {page === 'home' && (
          <HomePage
            titles={archive.titles}
            characters={archive.characters}
            titleById={archive.titleById}
            watched={archive.watched}
            titleFavorites={archive.titleFavorites}
            charFavorites={archive.charFavorites}
            spoilersHidden={archive.spoilersHidden}
            stats={archive.dashboardStats}
            onNavigate={navigate}
            onOpenCollectionCategory={handleOpenCollectionCategory}
            onJumpToPhase={handleJumpToPhase}
            onOpenTitle={setActiveTitleId}
            onOpenCharacter={archive.setActiveCharacterId}
            onToggleWatch={archive.toggleWatched}
            onToggleTitleFavorite={archive.toggleTitleFavorite}
            onToggleCharFavorite={archive.toggleCharFavorite}
          />
        )}

        {page === 'collection' && (
          <CollectionPage
            key={collectionKey}
            archive={archive}
            initialCategory={collectionCategory}
            onOpenTitle={setActiveTitleId}
          />
        )}

        {page === 'timeline' && (
          <TimelinePage
            archive={archive}
            filteredTitles={filteredTitles}
            onOpenTitle={setActiveTitleId}
          />
        )}

        {page === 'characters' && <CharactersPage archive={archive} />}

        {page === 'progress' && (
          <ProgressPage
            archive={archive}
            onOpenTitle={setActiveTitleId}
            onJumpToTitle={handleJumpToTitle}
            onJumpToPhase={handleJumpToPhase}
          />
        )}
      </main>

      <Footer tagline={archive.themeMeta.tagline} onNavigate={navigate} />
      <ScrollToTop />

      <UndoToast
        banner={archive.undoBanner}
        onUndo={archive.undoLastBulkAction}
        onDismiss={archive.dismissUndo}
      />

      <TitleDetailModal
        item={activeTitle}
        isWatched={activeTitle ? archive.watched.has(activeTitle.id) : false}
        isFavorite={activeTitle ? archive.titleFavorites.has(activeTitle.id) : false}
        isRecapOpen={activeTitle ? archive.recapOpenTitles.has(activeTitle.id) : false}
        spoilersHidden={archive.spoilersHidden}
        linkedCharacters={activeTitleCharacters}
        onClose={() => setActiveTitleId(null)}
        onToggleWatch={archive.toggleWatched}
        onToggleFavorite={archive.toggleTitleFavorite}
        onToggleRecap={archive.toggleTitleRecap}
        onOpenCharacter={archive.setActiveCharacterId}
      />

      <CharacterModal
        character={activeCharacter}
        titleById={archive.titleById}
        watched={archive.watched}
        isFavorite={activeCharacter ? archive.charFavorites.has(activeCharacter.id) : false}
        spoilersHidden={archive.spoilersHidden}
        onClose={() => archive.setActiveCharacterId(null)}
        onToggleFavorite={archive.toggleCharFavorite}
        onSetWatchedBulk={(ids, val) =>
          archive.setWatchedState(
            ids,
            val,
            val
              ? `Marked all ${ids.length} released appearances for ${activeCharacter?.name || 'character'} watched.`
              : `Unmarked all released appearances for ${activeCharacter?.name || 'character'}.`
          )
        }
        onJumpToTitle={handleJumpToTitle}
      />

      <ConfirmModal
        open={Boolean(archive.confirmDialog)}
        title={archive.confirmDialog?.title || ''}
        message={archive.confirmDialog?.message || ''}
        confirmLabel={archive.confirmDialog?.confirmLabel || 'Confirm'}
        cancelLabel="Cancel"
        onConfirm={archive.confirmActiveDialog}
        onCancel={archive.cancelActiveDialog}
      />
    </>
  );
}
