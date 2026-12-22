import { Fragment, useMemo } from 'react';
import { PHASE_ORDER } from '../data/constants.js';
import { CHRONOLOGY_ERA_ORDER, getChronologyInfo } from '../data/chronology.js';
import { TitleCard } from './TitleCard.jsx';

export function Timeline({
  allTitles,
  filteredTitles,
  characters,
  viewMode,
  orderMode,
  sort,
  watched,
  titleFavorites,
  expandedTitles,
  recapOpenTitles,
  highlightedTitleId,
  spoilersHidden,
  onToggleExpand,
  onToggleWatch,
  onTogglePhaseWatched,
  onToggleTitleFavorite,
  onToggleRecap,
  onOpenCharacter,
  onOpenDetail,
  onResetFilters,
}) {
  const isChrono = orderMode === 'chronological';
  const isAlpha = sort === 'alpha-asc' || sort === 'alpha-desc';

  const charactersByTitle = useMemo(() => {
    const map = new Map();
    for (const c of characters) {
      for (const tid of c.appearances || []) {
        if (!map.has(tid)) map.set(tid, []);
        map.get(tid).push(c);
      }
    }
    return map;
  }, [characters]);

  const sections = useMemo(() => {
    if (isAlpha) {
      return [
        {
          key: 'alphabetical',
          label: sort === 'alpha-asc' ? 'Alphabetical (A – Z)' : 'Alphabetical (Z – A)',
          items: filteredTitles,
          allInGroupReleased: filteredTitles.filter((t) => t.status !== 'Upcoming' && !t.unreleased),
        },
      ];
    }

    if (isChrono) {
      const grouped = new Map();
      for (const item of filteredTitles) {
        const era = getChronologyInfo(item.id)?.era || 'Upcoming / Unplaced';
        if (!grouped.has(era)) grouped.set(era, []);
        grouped.get(era).push(item);
      }
      const keys = sort === 'asc' ? CHRONOLOGY_ERA_ORDER : [...CHRONOLOGY_ERA_ORDER].reverse();
      return keys
        .filter((k) => grouped.has(k))
        .map((k) => ({
          key: k,
          label: k,
          items: grouped.get(k),
          allInGroupReleased: allTitles.filter((t) => {
            const tEra = getChronologyInfo(t.id)?.era || 'Upcoming / Unplaced';
            return tEra === k && t.status !== 'Upcoming' && !t.unreleased;
          }),
        }));
    }

    // Default: Release Order grouped by Phase
    const grouped = new Map();
    for (const item of filteredTitles) {
      if (!grouped.has(item.phase)) grouped.set(item.phase, []);
      grouped.get(item.phase).push(item);
    }
    const keys = sort === 'asc' ? PHASE_ORDER : [...PHASE_ORDER].reverse();
    return keys
      .filter((k) => grouped.has(k))
      .map((k) => ({
        key: k,
        label: k,
        items: grouped.get(k),
        allInGroupReleased: allTitles.filter(
          (t) => t.phase === k && t.status !== 'Upcoming' && !t.unreleased
        ),
      }));
  }, [allTitles, filteredTitles, isAlpha, isChrono, sort]);

  let runningIndex = 0;

  return (
    <section className="timeline-section" id="timeline">
      <div className="section-inner">
        <p className="section-eyebrow reveal">
          {isChrono ? 'In-Universe Story Timeline · Disney+ Sacred Timeline' : 'Official Premiere Order · Grouped by Phase'}
        </p>
        <h2 className="section-title reveal">
          {isChrono ? 'Chronological Story Order' : 'The Release Chronology'}
        </h2>
        {isChrono && (
          <p className="chrono-banner">
            Entries are ordered by in-universe story chronology — separate from official release dates.
            Items labeled <strong>Approx</strong>, <strong>Disputed</strong>, or <strong>Multiverse</strong> span multiple eras, contain known continuity discrepancies, or occur outside the linear Sacred Timeline.
          </p>
        )}
      </div>

      <div className="timeline-container" id="timelineContainer">
        {filteredTitles.length === 0 ? (
          <div className="empty-state" id="emptyState">
            <p>No titles match your current search or filters.</p>
            <button type="button" className="btn btn-ghost" style={{ marginTop: 14 }} onClick={onResetFilters}>
              Reset All Filters
            </button>
          </div>
        ) : (
          sections.map((section, sectionIdx) => {
            const phaseWatched = section.allInGroupReleased.filter((t) => watched.has(t.id)).length;
            const phasePercent = section.allInGroupReleased.length
              ? Math.round((phaseWatched / section.allInGroupReleased.length) * 100)
              : 0;

            return (
              <Fragment key={section.key}>
                {sectionIdx > 0 && (
                  <div className="phase-divider" aria-hidden="true">
                    <span className="phase-divider-mark" />
                  </div>
                )}
                <div className="phase-group">
                  <div className="phase-header">
                    <span className="phase-header-title">{section.label}</span>
                    <span className="phase-header-count">
                      {section.items.length} title{section.items.length === 1 ? '' : 's'}
                    </span>
                    <div
                      className="phase-progress-track"
                      role="progressbar"
                      aria-valuenow={phasePercent}
                      aria-valuemin="0"
                      aria-valuemax="100"
                      aria-label={`${section.label} watched progress`}
                    >
                      <div className="phase-progress-fill" style={{ width: `${phasePercent}%` }} />
                    </div>
                    <span className="phase-header-count">{phasePercent}% watched</span>
                    {!isChrono && !isAlpha && section.allInGroupReleased.length > 0 && (
                      <button
                        type="button"
                        className="phase-bulk-btn"
                        onClick={() => onTogglePhaseWatched(section.key)}
                      >
                        {phasePercent === 100 ? 'Unmark Phase' : 'Mark Phase Watched'}
                      </button>
                    )}
                  </div>

                  <div className={viewMode === 'grid' ? 'poster-grid-wrap' : 'phase-body'}>
                    <div className={viewMode === 'grid' ? 'poster-grid' : 'card-list'}>
                      {section.items.map((item) => {
                        runningIndex += 1;
                        return (
                          <TitleCard
                            key={item.id}
                            item={item}
                            indexNumber={runningIndex}
                            viewMode={viewMode}
                            orderMode={orderMode}
                            chronoInfo={getChronologyInfo(item.id)}
                            isWatched={watched.has(item.id)}
                            isFavorite={titleFavorites.has(item.id)}
                            isExpanded={expandedTitles.has(item.id)}
                            isRecapOpen={recapOpenTitles.has(item.id)}
                            isHighlighted={highlightedTitleId === item.id}
                            spoilersHidden={spoilersHidden}
                            linkedCharacters={charactersByTitle.get(item.id) || []}
                            onToggleExpand={onToggleExpand}
                            onToggleWatch={onToggleWatch}
                            onToggleFavorite={onToggleTitleFavorite}
                            onToggleRecap={onToggleRecap}
                            onOpenCharacter={onOpenCharacter}
                            onOpenDetail={onOpenDetail}
                          />
                        );
                      })}
                    </div>
                  </div>
                </div>
              </Fragment>
            );
          })
        )}
      </div>
    </section>
  );
}
