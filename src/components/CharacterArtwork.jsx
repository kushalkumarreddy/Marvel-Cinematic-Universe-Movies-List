import { useState } from 'react';
import { User } from 'lucide-react';
import { getCharTextureClass, isValidImageUrl } from '../utils/formatters.js';

function getNameLengthClass(name = '') {
  const len = name.trim().length;
  if (len <= 9) return 'is-short';
  if (len <= 16) return 'is-medium';
  return 'is-long';
}

/**
 * Reusable lazy-loaded character portrait component.
 * Renders verified image URLs with `loading="lazy"` and gracefully falls back
 * to a Marvel-inspired bold condensed typographic portrait showing the FULL name.
 */
export function CharacterArtwork({ name, category, imageUrl, size = 'card' }) {
  const [failed, setFailed] = useState(false);
  const canRenderImg = isValidImageUrl(imageUrl) && !failed;
  const texture = getCharTextureClass(category);
  const lengthClass = getNameLengthClass(name);

  const sizeClass =
    size === 'modal'
      ? 'char-modal-avatar'
      : size === 'small'
        ? 'char-avatar small'
        : size === 'portrait'
          ? 'char-portrait-art'
          : 'char-avatar';

  if (canRenderImg) {
    return (
      <span className={`${sizeClass} has-img`} aria-hidden="true">
        <img src={imageUrl} alt="" loading="lazy" onError={() => setFailed(true)} />
      </span>
    );
  }

  // Compact chips/rows already display the full character name immediately beside the badge
  if (size === 'small') {
    return (
      <span className={`${sizeClass} ${texture} char-avatar-icon`} aria-hidden="true">
        <User size={13} strokeWidth={2.2} />
      </span>
    );
  }

  return (
    <span className={`${sizeClass} ${texture}`} aria-hidden="true">
      {size === 'portrait' && <span className="char-portrait-frame" />}
      <span className={`char-art-full-name ${lengthClass}`}>{name}</span>
      {size === 'portrait' && <span className="char-art-rule" />}
    </span>
  );
}
