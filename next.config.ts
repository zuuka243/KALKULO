import type { NextConfig } from 'next';

/**
 * Site exporté en fichiers statiques (dossier out/) pour Hostinger. Les
 * redirections, les en-têtes et le cache sont donc dans public/.htaccess.
 */
const nextConfig: NextConfig = {
  output: 'export',
  // /finance/calculateur-tva/ correspond au fichier finance/calculateur-tva/index.html.
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
  // Jour de la compilation : les annonces sponsorisées terminées ne sont plus affichées.
  env: { NEXT_PUBLIC_BUILD_DAY: new Date().toISOString().slice(0, 10) },
  // Pas de fichier AGENTS.md créé automatiquement par `next dev`.
  agentRules: false,
  // Évite que Next remonte à un lockfile situé dans un dossier parent.
  turbopack: { root: process.cwd() },
};

export default nextConfig;
