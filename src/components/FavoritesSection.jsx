import { useMemo, useState } from 'react';
import { ArrowRight, Heart } from 'lucide-react';
import { formatCategoryLabel, formatCharRoleLabel } from '../utils/formatters.js';
import { PosterFallback } from './PosterFallback.jsx';
import { CharacterArtwork } from './CharacterArtwork.jsx';

const FAV_TABS = [
  { id: 'all', label: 'All Favorites' },
  { id: 'movie', label: 'Movies' },
  { id: 'series', label: 'Live-Action Series' },
  { id: 'character', label: 'Characters' },
];

export function FavoritesSection({
  titles,
  characters,
  titleFavorites,
  charFavorites,
  spoilersHidden,
  onToggleTitleFavorite,
  onToggleCharFavorite,
  onOpenTitle,
  onOpenCharacter,
}) {
  const [activeTab, setActiveTab] = useState('all');

  const favTitles = useMemo(
    () => titles.filter((t) => titleFavorites.has(t.id)),
    [titles, titleFavorites]
  );

  const favChars = useMemo(
    () => characters.filter((c) => charFavorites.has(c.id)),
    [characters, charFavorites]
  );

  const visibleTitles = useMemo(() => {
    if (activeTab === 'character') return [];
    if (activeTab === 'all') return favTitles;
    return favTitles.filter((t) => t.category === activeTab);
  }, [activeTab, favTitles]);

  const visibleChars = useMemo(() => {
    if (activeTab === 'all' || activeTab === 'character') return favChars;
    return [];
  }, [activeTab, favChars]);

  const totalCount = favTitles.length + favChars.length;

  return (
    <section className="favorites-section" id="favorites">
      <div className="section-inner">
        <p className="section-eyebrow reveal">Personal Collection</p>
        <div className="dashboard-heading-row reveal" style={{ marginBottom: 18 }}>
          <h2 className="section-title" style={{ marginBottom: 0 }}>Favorites</h2>
          <span className="fan-rank-badge">{totalCount} Saved</span>
        </div>

        <div className="char-chip-group" role="tablist" aria-label="Filter favorites" style={{ marginTop: 0 }}>
          {FAV_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              className={`char-chip${activeTab === tab.id ? ' active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {visibleTitles.length === 0 && visibleChars.length === 0 ? (
          <div className="empty-state" style={{ marginTop: 20 }}>
            <p>
              {totalCount === 0
                ? 'No favorites saved yet. Tap the heart icon on any movie, live-action series, or character to build your personal list.'
                : 'No saved favorites match this category.'}
            </p>
          </div>
        ) : (
          <div className="favorites-grid">
            {visibleTitles.map((item) => {
              const year = (item.releaseDate || item.date || '').slice(0, 4);
              return (
                <article key={`title-${item.id}`} className="fav-item-card">
                  <button
                    type="button"
                    className="fav-item-main"
                    onClick={() => onOpenTitle(item.id)}
                  >
                    <PosterFallback
                      title={item.title}
                      year={year}
                      phase={item.phase}
                      category={item.category}
                      posterUrl={item.poster}
                      size="sm"
                    />
                    <div className="fav-item-text">
                      <span className="fav-item-kicker">
                        {formatCategoryLabel(item.category)} · {year || item.displayDate}
                      </span>
                      <span className="fav-item-title">{item.title}</span>
                      <span className="fav-item-sub">{item.phase}</span>
                    </div>
                  </button>
                  <button
                    type="button"
                    className="char-fav-btn is-favorite"
                    aria-label={`Remove ${item.title} from favorites`}
                    onClick={() => onToggleTitleFavorite(item.id)}
                  >
                    <Heart size={15} fill="currentColor" aria-hidden="true" />
                  </button>
                </article>
              );
            })}

            {visibleChars.map((c) => (
              <article key={`char-${c.id}`} className="fav-item-card">
                <button
                  type="button"
                  className="fav-item-main"
                  onClick={() => onOpenCharacter(c.id)}
                >
                  <CharacterArtwork
                    name={c.name}
                    category={c.category}
                    imageUrl={c.image}
                    size="small"
                  />
                  <div className="fav-item-text">
                    <span className="fav-item-kicker">
                      Character · {formatCharRoleLabel(c.roleGroup)}
                    </span>
                    <span className="fav-item-title">{c.name}</span>
                    <span className="fav-item-sub">
                      {spoilersHidden ? c.alias : `${c.alias} · ${c.affiliation}`}
                    </span>
                  </div>
                  <ArrowRight size={14} style={{ color: 'var(--marvel-red)', flexShrink: 0 }} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="char-fav-btn is-favorite"
                  aria-label={`Remove ${c.name} from favorites`}
                  onClick={() => onToggleCharFavorite(c.id)}
                >
                  <Heart size={15} fill="currentColor" aria-hidden="true" />
                </button>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
