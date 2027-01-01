'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { AD_CLIENT, isAdFree } from '@/lib/ads';

/**
 * Script AdSense, absent des pages sans publicité (voir AD_FREE_PATHS).
 * Inséré à la main : next/script ajoute un attribut qu'AdSense refuse. L'insertion suit les effets
 * de la page, donc le nettoyage de l'adresse par useUrlState.
 */
export function AdsScript() {
  const blocked = isAdFree(usePathname());

  useEffect(() => {
    const loaded = document.querySelector('script[src*="adsbygoogle.js"]');
    if (blocked) {
      // Venu d'une autre page, le script reste en mémoire et pourrait lire l'adresse : on repart d'une page neuve.
      if (loaded) window.location.reload();
      return;
    }
    if (loaded) return;
    const script = document.createElement('script');
    script.async = true;
    script.crossOrigin = 'anonymous';
    script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${AD_CLIENT}`;
    document.head.appendChild(script);
  }, [blocked]);

  return null;
}
