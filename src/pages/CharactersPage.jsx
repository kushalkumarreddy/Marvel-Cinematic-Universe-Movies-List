import { CharacterSection } from '../components/CharacterSection.jsx';

export function CharactersPage({ archive }) {
  return (
    <div className="subpage-wrap">
      <div className="subpage-header">
        <div className="section-inner">
          <p className="section-eyebrow">Verified On-Screen Profiles</p>
          <h1 className="subpage-title">MCU Character Encyclopedia</h1>
          <p className="subpage-subtitle">
            The heroes, villains and legends behind the MCU.
          </p>
        </div>
      </div>

      <CharacterSection
        characters={archive.characters}
        affiliations={archive.validAffiliations}
        filters={archive.charFilters}
        favorites={archive.charFavorites}
        titleById={archive.titleById}
        spoilersHidden={archive.spoilersHidden}
        showHeader={false}
        onFilterChange={archive.updateCharFilter}
        onResetFilters={archive.resetCharFilters}
        onToggleFavorite={archive.toggleCharFavorite}
        onOpenProfile={archive.setActiveCharacterId}
      />
    </div>
  );
}
