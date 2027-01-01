'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowRight, ChevronDown, Menu, X } from 'lucide-react';
import { CATEGORIES, LIVE_TOOLS, categoryHref, toolPath } from '@/lib/tools';
import { Logo } from './Logo';
import { ToolIcon } from './ToolIcon';

const GROUPS = CATEGORIES.map((c) => ({ ...c, tools: LIVE_TOOLS.filter((t) => t.category === c.slug) })).filter((g) => g.tools.length > 0);
const ITEM = 'flex items-center rounded-full px-3 py-2 text-sm font-medium transition-colors duration-150 hover:bg-slate-100 hover:text-navy';
const MOBILE_ITEM = 'block rounded-md px-2 py-3 font-medium text-slate-700 active:bg-slate-100';

/** Page sans « / » final, pour comparer les adresses. */
const clean = (path: string) => path.replace(/\/$/, '') || '/';

/**
 * Le menu mobile et sa liste d'outils sont des <details> natifs : ils s'ouvrent dès
 * l'affichage de la page, même si le JavaScript n'est pas encore chargé (réseau mobile lent).
 */
export function Header({ showBlog }: { showBlog: boolean }) {
  const menu = useRef<HTMLDetailsElement>(null);
  const tools = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const pathname = clean(usePathname());
  const inTools = pathname === '/outils' || CATEGORIES.some((c) => pathname === `/${c.slug}` || pathname.startsWith(`/${c.slug}/`));

  const after = [
    ...(showBlog ? [{ href: '/blog', name: 'Blog & Guides', active: pathname.startsWith('/blog') }] : []),
    { href: '/evenements', name: 'Événements', active: pathname.startsWith('/evenements') },
    { href: '/a-propos', name: 'À propos', active: pathname === '/a-propos' },
    { href: '/contact', name: 'Contact', active: pathname === '/contact' },
  ];
  const close = () => {
    setOpen(false);
    if (menu.current) menu.current.open = false;
  };

  useEffect(close, [pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      const inside = tools.current?.contains(document.activeElement);
      setOpen(false);
      if (inside) toggle.current?.focus();
      if (!menu.current?.open) return;
      menu.current.open = false;
      menu.current.querySelector('summary')?.focus();
    };
    const onPointer = (e: PointerEvent) => {
      if (!menu.current?.contains(e.target as Node) && menu.current) menu.current.open = false;
      if (!tools.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointer);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPointer);
    };
  }, []);

  const color = (active: boolean) => (active ? 'text-navy' : 'text-slate-700');
  const current = (active: boolean) => (active ? ('page' as const) : undefined);

  return (
    <header className="print:hidden sticky top-0 z-40 border-b border-line bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Logo />
        <nav aria-label="Navigation principale" className="hidden h-full items-center gap-1 lg:flex">
          <Link href="/" aria-current={current(pathname === '/')} className={`${ITEM} ${color(pathname === '/')}`}>Accueil</Link>
          <div
            ref={tools}
            className="flex h-full items-center"
            onPointerEnter={(e) => { if (e.pointerType === 'mouse') setOpen(true); }}
            onPointerLeave={(e) => { if (e.pointerType === 'mouse') setOpen(false); }}
            onBlur={(e) => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}
          >
            <Link href="/outils" onClick={close} aria-current={current(pathname === '/outils')} className={`${ITEM} pr-2 ${color(inTools)}`}>Nos outils</Link>
            <button
              ref={toggle}
              type="button"
              aria-label="Afficher la liste des outils"
              aria-expanded={open}
              aria-controls="menu-outils"
              // À la souris, le survol a déjà ouvert le panneau : le clic ne doit pas le refermer.
              onClick={(e) => setOpen(e.detail > 0 ? true : !open)}
              className="grid size-9 place-items-center rounded-full text-slate-600 hover:bg-slate-100 hover:text-navy"
            >
              <ChevronDown aria-hidden="true" className={`size-4 transition-transform duration-150 ${open ? 'rotate-180' : ''}`} />
            </button>
            <div id="menu-outils" hidden={!open} className="absolute inset-x-0 top-full max-h-[calc(100dvh-4rem)] overflow-y-auto border-y border-line bg-white shadow-lift">
              <div className="mx-auto max-w-6xl columns-3 gap-8 px-4 py-6">
                {GROUPS.map((g) => (
                  <div key={g.slug} className="mb-5 break-inside-avoid">
                    <Link href={categoryHref(g.slug)} onClick={close} className="px-2 text-sm font-semibold text-navy hover:underline">{g.name}</Link>
                    <ul className="mt-1">
                      {g.tools.map((t) => (
                        <li key={t.slug}>
                          <Link href={toolPath(t)} onClick={close} aria-current={current(pathname === clean(toolPath(t)))} className="flex items-center gap-3 rounded-lg px-2 py-2 text-sm text-slate-700 transition-colors duration-150 hover:bg-slate-100 hover:text-navy">
                            <ToolIcon slug={t.slug} className="size-4 shrink-0 text-trust" />
                            {t.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
              <div className="border-t border-line">
                <Link href="/outils" onClick={close} className="mx-auto flex max-w-6xl items-center gap-2 px-6 py-3 text-sm font-semibold text-trust hover:underline">
                  Voir les {LIVE_TOOLS.length} outils avec des exemples <ArrowRight aria-hidden="true" className="size-4" />
                </Link>
              </div>
            </div>
          </div>
          {after.map((l) => (
            <Link key={l.href} href={l.href} aria-current={current(l.active)} className={`${ITEM} ${color(l.active)}`}>{l.name}</Link>
          ))}
        </nav>

        <details ref={menu} className="group lg:hidden">
          <summary aria-label="Menu" className="-mr-2 grid size-11 touch-manipulation list-none place-items-center rounded-md text-navy [&::-webkit-details-marker]:hidden">
            <Menu aria-hidden="true" className="group-open:hidden" />
            <X aria-hidden="true" className="hidden group-open:block" />
          </summary>
          <nav aria-label="Navigation principale" className="absolute inset-x-0 top-full max-h-[calc(100dvh-4rem)] overflow-y-auto border-y border-line bg-white px-4 py-2 shadow-card">
            <Link href="/" onClick={close} className={MOBILE_ITEM}>Accueil</Link>
            <details className="group/tools">
              <summary className="flex cursor-pointer touch-manipulation list-none items-center justify-between rounded-md px-2 py-3 font-medium text-slate-700 active:bg-slate-100 [&::-webkit-details-marker]:hidden">
                Nos outils
                <ChevronDown aria-hidden="true" className="size-5 transition-transform duration-150 group-open/tools:rotate-180" />
              </summary>
              <div className="mb-2 ml-2 border-l border-line pl-3">
                <Link href="/outils" onClick={close} className="block rounded-md px-2 py-2.5 text-sm font-semibold text-trust">Voir les {LIVE_TOOLS.length} outils</Link>
                {GROUPS.map((g) => (
                  <div key={g.slug}>
                    <p className="px-2 pt-3 pb-1 text-sm font-semibold text-navy">{g.name}</p>
                    {g.tools.map((t) => (
                      <Link key={t.slug} href={toolPath(t)} onClick={close} className="flex min-h-11 items-center gap-3 rounded-md px-2 text-slate-700 active:bg-slate-100">
                        <ToolIcon slug={t.slug} className="size-4 shrink-0 text-trust" />
                        {t.name}
                      </Link>
                    ))}
                  </div>
                ))}
              </div>
            </details>
            {after.map((l) => <Link key={l.href} href={l.href} onClick={close} className={MOBILE_ITEM}>{l.name}</Link>)}
          </nav>
        </details>
      </div>
    </header>
  );
}
