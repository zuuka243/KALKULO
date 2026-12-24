'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Menu, X } from 'lucide-react';
import { CATEGORIES, categoryHref } from '@/lib/tools';
import { Logo } from './Logo';

export function Header() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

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
        <button
          type="button"
          aria-expanded={open}
          aria-controls="menu-mobile"
          aria-label={open ? 'Fermer le menu' : 'Ouvrir le menu'}
          onClick={() => setOpen(!open)}
          className="-mr-2 grid size-11 place-items-center rounded-md text-navy lg:hidden"
        >
          {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </button>
      </div>
      <nav id="menu-mobile" aria-label="Catégories" hidden={!open} className="border-t border-line px-4 py-2 lg:hidden">
        {CATEGORIES.map((c) => (
          <Link key={c.slug} href={categoryHref(c.slug)} onClick={close} className="block rounded-md px-2 py-3 font-medium text-slate-700">
            {c.name}
          </Link>
        ))}
      </nav>
    </header>
  );
}
