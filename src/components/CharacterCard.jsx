import { memo } from 'react';
import { ArrowRight, Film, Heart, Lock, Shield } from 'lucide-react';
import { formatCharRoleLabel } from '../utils/formatters.js';
import { CharacterArtwork } from './CharacterArtwork.jsx';

export const CharacterCard = memo(function CharacterCard({
  character,
  firstAppearanceTitle,
  isFavorite,
  spoilersHidden,
  onToggleFavorite,
  onOpenProfile,
}) {
  const handleKeyDown = (e) => {
    if (e.target.closest('.char-fav-btn')) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onOpenProfile(character.id);
    }
  };

  return (
    <article
      className="char-card char-portrait-card"
      role="button"
      tabIndex={0}
      aria-label={`View profile for ${character.name}`}
      onClick={() => onOpenProfile(character.id)}
      onKeyDown={handleKeyDown}
    >
      <div className="char-portrait-media">
        <CharacterArtwork
          name={character.name}
          category={character.category}
          imageUrl={character.image}
          size="portrait"
        />
        <span className="char-role-pill">{formatCharRoleLabel(character.roleGroup)}</span>
        <button
          className={`char-fav-btn char-portrait-fav${isFavorite ? ' is-favorite' : ''}`}
          type="button"
          aria-pressed={isFavorite}
          aria-label={isFavorite ? `Remove ${character.name} from favorites` : `Add ${character.name} to favorites`}
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite(character.id);
          }}
        >
          <Heart size={15} fill={isFavorite ? 'currentColor' : 'none'} aria-hidden="true" />
        </button>
        <div className="char-portrait-overlay" aria-hidden="true">
          <span className="poster-quick-pill">
            View Profile
            <ArrowRight size={12} />
          </span>
        </div>
      </div>

      <div className="char-portrait-body">
        <h3 className="char-name">{character.name}</h3>
        <p className="char-alias">{character.alias}</p>

        {spoilersHidden ? (
          <p className="char-card-spoiler-notice">
            <Lock size={12} aria-hidden="true" />
            Affiliation &amp; debut protected
          </p>
        ) : (
          <div className="char-portrait-meta">
            <span className="char-meta-line">
              <Shield size={12} aria-hidden="true" />
              {character.affiliation}
            </span>
            {firstAppearanceTitle && (
              <span className="char-meta-line">
                <Film size={12} aria-hidden="true" />
                Debut: {firstAppearanceTitle}
              </span>
            )}
          </div>
        )}
      </div>
    </article>
  );
});
