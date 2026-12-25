'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import { CATEGORIES, categoryHref } from '@/lib/tools';
import { Logo } from './Logo';

/**
 * Le menu mobile est un <details> natif : il s'ouvre dès l'affichage de la page,
 * même si le JavaScript n'est pas encore chargé (réseau mobile lent).
 */
export function Header() {
  const menu = useRef<HTMLDetailsElement>(null);
  const pathname = usePathname();
  const close = () => {
    if (menu.current) menu.current.open = false;
  };

  useEffect(close, [pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || !menu.current?.open) return;
      close();
      menu.current.querySelector('summary')?.focus();
    };
    const onPointer = (e: PointerEvent) => {
      if (!menu.current?.contains(e.target as Node)) close();
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointer);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPointer);
    };
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Logo />
        <nav aria-label="Catégories" className="hidden gap-1 lg:flex">
          {CATEGORIES.map((c) => (
            <Link key={c.slug} href={categoryHref(c.slug)} className="rounded-full px-3 py-2 text-sm font-medium text-slate-700 transition-colors duration-150 hover:bg-slate-100 hover:text-navy">
              {c.name}
            </Link>
          ))}
        </nav>
        <details ref={menu} className="group lg:hidden">
          <summary aria-label="Menu" className="-mr-2 grid size-11 touch-manipulation list-none place-items-center rounded-md text-navy [&::-webkit-details-marker]:hidden">
            <Menu aria-hidden="true" className="group-open:hidden" />
            <X aria-hidden="true" className="hidden group-open:block" />
          </summary>
          <nav aria-label="Catégories" className="absolute inset-x-0 top-full max-h-[calc(100dvh-4rem)] overflow-y-auto border-y border-line bg-white px-4 py-2 shadow-card">
            {CATEGORIES.map((c) => (
              <Link key={c.slug} href={categoryHref(c.slug)} onClick={close} className="block rounded-md px-2 py-3 font-medium text-slate-700 active:bg-slate-100">
                {c.name}
              </Link>
            ))}
          </nav>
        </details>
      </div>
    </header>
  );
}
