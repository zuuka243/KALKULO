'use client';

import { useEffect, useRef } from 'react';

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

const CLIENT = process.env.NEXT_PUBLIC_ADSENSE_CLIENT;

const PLACEMENTS = {
  top: { slot: process.env.NEXT_PUBLIC_ADSENSE_SLOT_TOP, height: 90, box: 'min-h-[90px]' },
  result: { slot: process.env.NEXT_PUBLIC_ADSENSE_SLOT_RESULT, height: 100, box: 'min-h-[100px]' },
} as const;

/**
 * Emplacement AdSense à hauteur réservée : l'espace existe dès le HTML serveur
 * et l'annonce a une hauteur fixe, donc aucun décalage (CLS) à son arrivée.
 *
 * Consentement : pour l'EEE et la Suisse, activer dans AdSense « Confidentialité
 * et messages » (CMP certifiée par Google) avant de renseigner l'identifiant.
 */
export function AdBanner({ placement, className = '' }: { placement: keyof typeof PLACEMENTS; className?: string }) {
  const { slot, height, box } = PLACEMENTS[placement];
  const requested = useRef(false);
  const active = Boolean(CLIENT && slot);

  useEffect(() => {
    if (!active || requested.current) return;
    requested.current = true;
    try {
      (window.adsbygoogle ??= []).push({});
    } catch {
      // Bloqueur de publicité : l'emplacement reste vide, la page fonctionne.
    }
  }, [active]);

  return (
    <aside aria-label="Publicité" className={className}>
      <p className="mb-1 text-center text-[11px] text-slate-500">Publicité</p>
      <div className={`${box} overflow-hidden rounded-xl ${active ? '' : 'border border-dashed border-slate-300 bg-white'}`}>
        {active && (
          <ins
            className="adsbygoogle"
            style={{ display: 'block', width: '100%', height }}
            data-ad-client={CLIENT}
            data-ad-slot={slot}
          />
        )}
      </div>
    </aside>
  );
}
