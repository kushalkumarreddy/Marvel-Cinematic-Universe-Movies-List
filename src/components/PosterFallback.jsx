import { useMemo, useState } from 'react';
import { isValidImageUrl } from '../utils/formatters.js';

const PHASE_GRADIENT_MAP = {
  'Phase One': 'poster-grade-crimson',
  'Phase Two': 'poster-grade-amber',
  'Phase Three': 'poster-grade-gold',
  'The Defenders Saga': 'poster-grade-noir',
  'Phase Four': 'poster-grade-violet',
  'Phase Five': 'poster-grade-cobalt',
  'Phase Six': 'poster-grade-imperial',
};

const PHASE_STAMP_MAP = {
  'Phase One': 'PHASE I',
  'Phase Two': 'PHASE II',
  'Phase Three': 'PHASE III',
  'The Defenders Saga': 'DEFENDERS',
  'Phase Four': 'PHASE IV',
  'Phase Five': 'PHASE V',
  'Phase Six': 'PHASE VI',
};

function hashSeed(input = '') {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function getTitleLengthClass(title = '') {
  const len = title.trim().length;
  if (len <= 10) return 'is-short';
  if (len <= 20) return 'is-medium';
  if (len <= 34) return 'is-long';
  return 'is-xlong';
}

/**
 * 2:3 editorial poster component.
 * - Renders verified image URLs with lazy loading, object-fit: cover, descriptive alt text, and onError fallback.
 * - Otherwise produces a deterministic, Marvel-inspired typographic poster displaying the FULL title.
 */
export function PosterFallback({
  title,
  year,
  phase,
  category,
  posterUrl,
  size = 'sm',
}) {
  const [failed, setFailed] = useState(false);
  const canRenderImg = isValidImageUrl(posterUrl) && !failed;
  const gradeClass = PHASE_GRADIENT_MAP[phase] || 'poster-grade-noir';
  const phaseStamp = PHASE_STAMP_MAP[phase] || 'MCU';

  const variantClass = useMemo(() => {
    const idx = hashSeed(title) % 4;
    return `poster-geo-${idx}`;
  }, [title]);

  const lengthClass = getTitleLengthClass(title);
  const shortCategory = category === 'series' ? 'SERIES' : 'FILM';

  return (
    <div className={`poster-frame poster-${size}`}>
      {canRenderImg ? (
        <img
          src={posterUrl}
          alt={`${title} poster`}
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
        />
      ) : (
        <div
          className={`poster-art ${gradeClass} ${variantClass}`}
          role="img"
          aria-label={`${title} poster artwork`}
        >
          <div className="poster-art-geo" aria-hidden="true" />
          <div className="poster-art-frame" aria-hidden="true" />
          <span className="poster-art-top" aria-hidden="true">{shortCategory}</span>
          <div className="poster-art-center" aria-hidden="true">
            <span className={`poster-art-full-title ${lengthClass}`}>{title}</span>
            {size !== 'sm' && <span className="poster-art-rule" />}
          </div>
          <div className="poster-art-bottom" aria-hidden="true">
            {size !== 'sm' && size !== 'md' && (
              <span className="poster-art-phase-stamp">{phaseStamp}</span>
            )}
            {year && <span className="poster-art-year">{year}</span>}
          </div>
        </div>
      )}
    </div>
  );
}
