import Link from 'next/link';
import { getPublishedPosts } from '@/lib/blog';
import { COMPANY_INFO } from '@/lib/company';
import { LEGAL_PAGES } from '@/lib/site';
import { LIVE_TOOLS, toolPath } from '@/lib/tools';
import { Logo } from './Logo';

const identifiers = [
  ['RCCM', COMPANY_INFO.rccm],
  ['ID NAT', COMPANY_INFO.idNat],
  ['N° Impôt', COMPANY_INFO.taxId],
];

/** Chiffres proportionnels : les chiffres tabulaires du site écartent les tirets (numéros officiels, « tout-en-un »). */
export function Footer() {
  const blog = getPublishedPosts().length > 0 ? [{ href: '/blog', label: 'Blog & Guides' }] : [];
  const more = [{ href: '/evenements', label: 'Événements' }, { href: '/partenaires-b2b', label: 'Annonceurs & B2B' }];
  const legal = [...blog, ...more, ...LEGAL_PAGES.filter((p) => p.live)];
  return (
    <footer className="print:hidden mt-24 border-t border-line bg-white text-slate-600 proportional-nums">
      <div className="mx-auto max-w-6xl px-4 py-12">
        <div className="grid gap-10 md:grid-cols-[1fr_1.8fr_1fr]">
          <div>
            <Logo />
            <p className="mt-4 max-w-sm text-sm leading-6">
              Des calculateurs gratuits et sans inscription. Les calculs se font dans votre navigateur.
            </p>
          </div>
          <nav aria-label="Outils">
            <p className="font-semibold text-navy"><Link href="/outils" className="hover:underline">Nos outils</Link></p>
            <ul className="mt-3 grid text-sm sm:grid-cols-2 sm:gap-x-6">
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
        <div className="mt-10 flex flex-col items-center gap-5 border-t border-line pt-8 text-center text-xs leading-5">
          <p className="text-balance">
            © {COMPANY_INFO.copyrightYear} {COMPANY_INFO.brandName} — Une plateforme éditée par{' '}
            <strong className="font-semibold text-navy">{COMPANY_INFO.legalName}</strong> ({COMPANY_INFO.acronym}). Tous droits
            réservés.
          </p>
          <dl className="flex flex-col gap-2 sm:flex-row sm:gap-0 sm:divide-x sm:divide-line">
            {identifiers.map(([label, value]) => (
              <div key={label} className="flex justify-center gap-1.5 whitespace-nowrap sm:px-4">
                <dt>{label} :</dt>
                <dd className="font-medium text-navy">{value}</dd>
              </div>
            ))}
          </dl>
          <p className="text-balance">
            Les résultats sont fournis à titre indicatif et ne remplacent pas l&apos;avis d&apos;un professionnel.
          </p>
        </div>
      </div>
    </footer>
  );
}
