'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import Script from 'next/script';
import { AD_CLIENT, isAdFree } from '@/lib/ads';

/** Script AdSense, absent des pages sans publicité (voir AD_FREE_PATHS). */
export function AdsScript() {
  const blocked = isAdFree(usePathname());

  // Venu d'une autre page, le script reste en mémoire et pourrait lire l'adresse : on repart d'une page neuve.
  useEffect(() => {
    if (blocked && document.querySelector('script[src*="adsbygoogle.js"]')) window.location.reload();
  }, [blocked]);

  if (blocked) return null;
  return (
    <Script
      id="adsense"
      async
      strategy="afterInteractive"
      crossOrigin="anonymous"
      src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${AD_CLIENT}`}
    />
  );
}
