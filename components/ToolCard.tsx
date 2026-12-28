import Link from 'next/link';
import { getCategory, toolPath, type Tool } from '@/lib/tools';
import { ToolIcon } from './ToolIcon';

/** `children` accueille un exemple chiffré. */
export function ToolCard({ tool, children }: { tool: Tool; children?: React.ReactNode }) {
  return (
    <Link
      href={toolPath(tool)}
      className="flex h-full flex-col rounded-2xl border border-line bg-white p-5 shadow-card transition duration-150 hover:border-slate-300 hover:shadow-lift"
    >
      <span className="flex items-center justify-between gap-3">
        <ToolIcon slug={tool.slug} className="size-6 shrink-0 text-trust" />
        <span className="rounded-md border border-line px-2 py-0.5 text-xs text-slate-600">
          {getCategory(tool.category).name}
        </span>
      </span>
      <span className="mt-4 block font-semibold tracking-tight">{tool.name}</span>
      <span className="mt-1 block text-sm leading-6 text-slate-600">{tool.tagline}</span>
      {children && <span className="mt-auto block pt-4">{children}</span>}
    </Link>
  );
}
