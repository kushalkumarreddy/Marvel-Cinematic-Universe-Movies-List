import { Dashboard } from '../components/Dashboard.jsx';
import { FavoritesSection } from '../components/FavoritesSection.jsx';

export function ProgressPage({ archive, onOpenTitle, onJumpToTitle, onJumpToPhase }) {
  return (
    <div className="subpage-wrap">
      <div className="subpage-header">
        <div className="section-inner">
          <p className="section-eyebrow">Local Watch Tracker</p>
          <h1 className="subpage-title">Your MCU Journey</h1>
          <p className="subpage-subtitle">
            Track every released MCU movie and live-action series — stored privately in your browser.
          </p>
        </div>
      </div>

      <Dashboard
        titles={archive.titles}
        watched={archive.watched}
        stats={archive.dashboardStats}
        storageAvailable={archive.storageAvailable}
        onJumpToTitle={onJumpToTitle}
        onJumpToPhase={onJumpToPhase}
        onExportJson={archive.exportBackupJson}
        onImportJson={archive.importBackupJson}
        onRestoreDefaults={archive.requestRestoreDefaults}
        onResetProgress={archive.requestResetProgress}
      />

      <FavoritesSection
        titles={archive.titles}
        characters={archive.characters}
        titleFavorites={archive.titleFavorites}
        charFavorites={archive.charFavorites}
        spoilersHidden={archive.spoilersHidden}
        onToggleTitleFavorite={archive.toggleTitleFavorite}
        onToggleCharFavorite={archive.toggleCharFavorite}
        onOpenTitle={onOpenTitle}
        onOpenCharacter={archive.setActiveCharacterId}
      />
    </div>
  );
}
