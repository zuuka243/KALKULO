import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { breadcrumbLd, type Crumb } from '@/lib/seo';
import { JsonLd } from './JsonLd';

export function Breadcrumb({ crumbs }: { crumbs: Crumb[] }) {
  return (
    <nav aria-label="Fil d'Ariane" className="text-sm text-slate-600">
      <ol className="flex flex-wrap items-center gap-1">
        {crumbs.map((c, i) => (
          <li key={c.path} className="flex items-center gap-1">
            {i > 0 && <ChevronRight aria-hidden="true" className="size-4 text-slate-400" />}
            {i === crumbs.length - 1 ? (
              <span aria-current="page" className="text-navy">{c.name}</span>
            ) : (
              <Link href={c.path} className="py-1 hover:text-trust hover:underline">{c.name}</Link>
            )}
          </li>
        ))}
      </ol>
      <JsonLd data={breadcrumbLd(crumbs)} />
    </nav>
  );
}
