import Link from 'next/link';
import { LEGAL_PAGES, SITE } from '@/lib/site';
import { LIVE_TOOLS, toolPath } from '@/lib/tools';
import { Logo } from './Logo';

export function Footer() {
  const legal = LEGAL_PAGES.filter((p) => p.live);
  return (
    <footer className="mt-24 border-t border-line bg-white text-slate-600">
      <div className="mx-auto max-w-6xl px-4 py-12">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-4 max-w-sm text-sm leading-6">
              Des calculateurs gratuits et sans inscription. Vos données restent dans votre navigateur.
            </p>
          </div>
          <nav aria-label="Outils">
            <p className="font-semibold text-navy">Outils</p>
            <ul className="mt-3 text-sm">
              {LIVE_TOOLS.map((t) => (
                <li key={t.slug}>
                  <Link href={toolPath(t)} className="inline-block py-1.5 hover:text-navy hover:underline">{t.name}</Link>
                </li>
              ))}
            </ul>
          </nav>
          {legal.length > 0 && (
            <nav aria-label="Informations">
              <p className="font-semibold text-navy">Informations</p>
              <ul className="mt-3 text-sm">
                {legal.map((p) => (
                  <li key={p.href}>
                    <Link href={p.href} className="inline-block py-1.5 hover:text-navy hover:underline">{p.label}</Link>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </div>
        <p className="mt-10 border-t border-line pt-6 text-xs leading-5 text-slate-600">
          © 2026 Kalkulo — Une plateforme éditée par {SITE.publisher}. Tous droits réservés. Les résultats sont fournis à
          titre indicatif et ne remplacent pas l&apos;avis d&apos;un professionnel.
        </p>
      </div>
    </footer>
  );
}
