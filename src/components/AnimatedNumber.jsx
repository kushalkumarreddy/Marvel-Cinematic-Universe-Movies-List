import { useEffect, useRef, useState } from 'react';

/**
 * Smoothly animates numerical transitions when archive stats change.
 * Respects `prefers-reduced-motion: reduce`.
 */
export function AnimatedNumber({ value, suffix = '' }) {
  const [display, setDisplay] = useState(value);
  const prevRef = useRef(value);

  useEffect(() => {
    const start = prevRef.current;
    const end = Number(value) || 0;
    if (start === end) return undefined;

    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      prevRef.current = end;
      setDisplay(end);
      return undefined;
    }

    const duration = 320;
    const startedAt = performance.now();
    let rafId;

    const tick = (now) => {
      const t = Math.min(1, (now - startedAt) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(Math.round(start + (end - start) * eased));
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        prevRef.current = end;
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [value]);

  return (
    <>
      {display}
      {suffix}
    </>
  );
}
