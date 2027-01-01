'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { AD_CLIENT, AD_PLACEMENTS, adMode, isAdFree, type AdPlacement } from '@/lib/ads';

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

/**
 * Emplacement AdSense. La hauteur est réservée dès le HTML serveur et l'annonce a
 * une hauteur fixe : aucun décalage (CLS) à son arrivée. Garder au moins 32 px
 * entre un emplacement et tout bouton.
 */
export function AdSlot({ placement, className = '' }: { placement: AdPlacement; className?: string }) {
  const mode = isAdFree(usePathname()) ? 'off' : adMode(placement);
  const { slot, height, box } = AD_PLACEMENTS[placement];
  const frame = useRef<HTMLDivElement>(null);
  const requested = useRef(false);
  const [mounted, setMounted] = useState(false);

  // Un emplacement masqué (barre latérale sur mobile) ne demande pas d'annonce.
  useEffect(() => {
    if (mode === 'live' && frame.current && frame.current.offsetWidth > 0) setMounted(true);
  }, [mode]);

  useEffect(() => {
    if (!mounted || requested.current) return;
    requested.current = true;
    try {
      (window.adsbygoogle ??= []).push({});
    } catch {
      // Bloqueur de publicité : l'emplacement reste vide, la page fonctionne.
    }
  }, [mounted]);

  if (mode === 'off') return null;
  return (
    <aside aria-label="Publicité" className={`print:hidden ${className}`}>
      <div className="mb-1 text-center text-[11px] leading-4 text-slate-500">Publicité</div>
      <div ref={frame} className={`${box} overflow-hidden rounded-xl ${mode === 'preview' ? 'border border-dashed border-slate-300 bg-white' : ''}`}>
        {mounted && (
          <ins className="adsbygoogle" style={{ display: 'block', width: '100%', height }} data-ad-client={AD_CLIENT} data-ad-slot={slot} />
        )}
      </div>
    </aside>
  );
}
