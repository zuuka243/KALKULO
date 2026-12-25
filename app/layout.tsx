import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import Script from 'next/script';
import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { JsonLd } from '@/components/JsonLd';
import { ADS_ENABLED, AD_CLIENT } from '@/lib/ads';
import { organizationLd, publisherRef } from '@/lib/seo';
import { SITE, absoluteUrl } from '@/lib/site';
import './globals.css';

// Inter (OFL) est servie par le site : ni le build ni le navigateur n'appellent Google.
const inter = localFont({
  src: '../node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2',
  weight: '100 900',
  display: 'swap',
  variable: '--font-inter',
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: 'Kalkulo : calculateurs et simulateurs gratuits', template: '%s | Kalkulo' },
  description: SITE.description,
  applicationName: SITE.name,
  // Suffit à faire valider le site par AdSense, avant même d'activer les annonces.
  ...(AD_CLIENT && { other: { 'google-adsense-account': AD_CLIENT } }),
};

export const viewport: Viewport = { themeColor: '#fafafa' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={inter.variable} data-scroll-behavior="smooth">
      <body className="bg-canvas font-sans text-navy antialiased">
        <a href="#contenu" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:p-3">
          Aller au contenu
        </a>
        <Header />
        <main id="contenu">{children}</main>
        <Footer />
        <JsonLd data={organizationLd} />
        <JsonLd
          data={{
            '@context': 'https://schema.org',
            '@type': 'WebSite',
            name: SITE.name,
            url: absoluteUrl('/'),
            inLanguage: 'fr',
            description: SITE.description,
            publisher: publisherRef,
            creator: publisherRef,
          }}
        />
        {ADS_ENABLED && (
          <Script
            id="adsense"
            async
            strategy="afterInteractive"
            crossOrigin="anonymous"
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${AD_CLIENT}`}
          />
        )}
      </body>
    </html>
  );
}
