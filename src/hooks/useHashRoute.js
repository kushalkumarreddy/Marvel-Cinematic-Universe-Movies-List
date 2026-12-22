import { useCallback, useEffect, useState } from 'react';

const VALID_PAGES = new Set(['home', 'collection', 'timeline', 'characters', 'progress']);

function parseRouteFromHash() {
  if (typeof window === 'undefined') return 'home';
  const hash = (window.location.hash || '').replace(/^#\/?/, '').split('?')[0].toLowerCase();
  if (VALID_PAGES.has(hash)) return hash;
  if (hash === 'dashboard') return 'progress';
  return 'home';
}

export function useHashRoute() {
  const [page, setPage] = useState(parseRouteFromHash);

  useEffect(() => {
    const onHashChange = () => setPage(parseRouteFromHash());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback((nextPage) => {
    const target = VALID_PAGES.has(nextPage) ? nextPage : 'home';
    const nextHash = target === 'home' ? '#/' : `#/${target}`;
    setPage(target);
    if (typeof window !== 'undefined') {
      if (window.location.hash !== nextHash) {
        window.location.hash = nextHash;
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  return { page, navigate };
}
