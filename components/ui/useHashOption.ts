'use client';

import { useCallback, useEffect, useState } from 'react';

/**
 * Onglet mémorisé dans l'ancre (#suisse) : un lien partagé rouvre le bon pays,
 * sans créer d'URL supplémentaire à indexer.
 */
export function useHashOption<T extends string>(options: Record<T, string>, initial: T) {
  const [value, setValue] = useState<T>(initial);

  useEffect(() => {
    const read = () => {
      const match = (Object.keys(options) as T[]).find((k) => `#${options[k]}` === window.location.hash);
      if (match) setValue(match);
    };
    read();
    window.addEventListener('hashchange', read);
    return () => window.removeEventListener('hashchange', read);
  }, [options]);

  const select = useCallback(
    (next: T) => {
      setValue(next);
      window.history.replaceState(window.history.state, '', `#${options[next]}`);
    },
    [options],
  );
  return [value, select] as const;
}
