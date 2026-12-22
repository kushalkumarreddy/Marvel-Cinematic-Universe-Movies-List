import { useEffect, useState } from 'react';

/**
 * Lightweight, non-blocking boot curtain that dismisses immediately
 * after first client paint (never waits on external assets or images).
 * Skips transition completely when `prefers-reduced-motion: reduce` is set.
 */
export function BootScreen() {
  const [phase, setPhase] = useState(() => {
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return 'done';
    }
    return 'show';
  });

  useEffect(() => {
    if (phase === 'done') return undefined;

    const fadeTimer = window.setTimeout(() => setPhase('fading'), 280);
    const removeTimer = window.setTimeout(() => setPhase('done'), 620);

    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(removeTimer);
    };
  }, [phase]);

  if (phase === 'done') return null;

  return (
    <div
      className={`boot-screen${phase === 'fading' ? ' is-fading' : ''}`}
      aria-hidden="true"
    >
      <div className="boot-mark">
        <span className="boot-badge">MCU</span>
        <span className="boot-text">ARCHIVE</span>
      </div>
      <div className="boot-track">
        <div className="boot-fill" />
      </div>
    </div>
  );
}
