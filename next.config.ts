import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  // Pas de fichier AGENTS.md créé automatiquement par `next dev`.
  agentRules: false,
  // Évite que Next remonte à un lockfile situé dans un dossier parent.
  turbopack: { root: process.cwd() },
  async redirects() {
    return [{ source: '/confidentialite', destination: '/politique-de-confidentialite', permanent: true }];
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
        ],
      },
    ];
  },
};

export default nextConfig;
