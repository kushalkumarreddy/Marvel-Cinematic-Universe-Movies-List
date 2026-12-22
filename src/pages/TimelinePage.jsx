import { TimelineFilters } from '../components/TimelineFilters.jsx';
import { Timeline } from '../components/Timeline.jsx';

export function TimelinePage({
  archive,
  filteredTitles,
  onOpenTitle,
}) {
  return (
    <div className="subpage-wrap">
      <div className="subpage-header">
        <div className="section-inner">
          <p className="section-eyebrow">Official Release &amp; Story Order</p>
          <h1 className="subpage-title">The Complete MCU Timeline</h1>
          <p className="subpage-subtitle">Every film. Every series. Every chapter.</p>
        </div>
      </div>

      <TimelineFilters
        filters={archive.timelineFilters}
        viewMode={archive.viewMode}
        onViewModeChange={archive.setViewMode}
        onChange={archive.updateTimelineFilter}
        onReset={archive.resetTimelineFilters}
        filteredCount={filteredTitles.length}
        totalCount={archive.titles.length}
      />

      <Timeline
        allTitles={archive.titles}
        filteredTitles={filteredTitles}
        characters={archive.characters}
        viewMode={archive.viewMode}
        orderMode={archive.timelineFilters.orderMode}
        sort={archive.timelineFilters.sort}
        watched={archive.watched}
        titleFavorites={archive.titleFavorites}
        expandedTitles={archive.expandedTitles}
        recapOpenTitles={archive.recapOpenTitles}
        highlightedTitleId={archive.highlightedTitleId}
        spoilersHidden={archive.spoilersHidden}
        onToggleExpand={archive.toggleTitleExpanded}
        onToggleWatch={archive.toggleWatched}
        onTogglePhaseWatched={archive.togglePhaseWatched}
        onToggleTitleFavorite={archive.toggleTitleFavorite}
        onToggleRecap={archive.toggleTitleRecap}
        onOpenCharacter={archive.setActiveCharacterId}
        onOpenDetail={onOpenTitle}
        onResetFilters={archive.resetTimelineFilters}
      />
    </div>
  );
}
