import Link from 'next/link';
import { getCategory, toolPath, type Tool } from '@/lib/tools';
import { ToolIcon } from './ToolIcon';

/** Carte Bento. `children` accueille un aperçu chiffré ; `dark` reprend la carte de résultat. */
export function ToolCard({ tool, children, dark = false, large = false }: {
  tool: Tool; children?: React.ReactNode; dark?: boolean; large?: boolean;
}) {
  return (
    <Link
      href={toolPath(tool)}
      className={`group flex h-full flex-col rounded-2xl border p-5 transition duration-150 ${
        dark
          ? 'border-slate-800 bg-navy text-white shadow-ticket hover:border-slate-600'
          : 'border-line bg-white shadow-card hover:border-slate-300 hover:shadow-lift'
      } ${large ? 'sm:p-7' : ''}`}
    >
      <span className="flex items-center justify-between gap-3">
        <ToolIcon slug={tool.slug} className={`size-6 shrink-0 ${dark ? 'text-action' : 'text-trust'}`} />
        <span className={`rounded-md border px-2 py-0.5 text-xs ${dark ? 'border-slate-700 text-slate-300' : 'border-line text-slate-600'}`}>
          {getCategory(tool.category).name}
        </span>
      </span>
      <span className={`mt-4 block font-semibold tracking-tight ${large ? 'text-2xl' : ''}`}>{tool.name}</span>
      <span className={`mt-1 block text-sm leading-6 ${dark ? 'text-slate-300' : 'text-slate-600'}`}>{tool.tagline}</span>
      {children && <span className="mt-auto block pt-6">{children}</span>}
    </Link>
  );
}
