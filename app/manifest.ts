import type { MetadataRoute } from 'next';
import { SITE } from '@/lib/site';

export const dynamic = 'force-static';

/** Nom et icônes utilisés quand on ajoute le site à l'écran d'accueil. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Kalkulo : calculateurs gratuits',
    short_name: SITE.name,
    description: SITE.description,
    lang: 'fr',
    start_url: '/',
    display: 'minimal-ui',
    background_color: '#fafafa',
    theme_color: '#0f172a',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
