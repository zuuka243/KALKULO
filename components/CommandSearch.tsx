'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { CornerDownLeft, Search } from 'lucide-react';
import { searchTools } from '@/lib/search';
import { getCategory, toolPath, type Tool } from '@/lib/tools';
import { ToolIcon } from './ToolIcon';

/** Palette de commandes : Ctrl+K ou Cmd+K, flèches, Entrée, Échap. */
export function CommandSearch() {
  const router = useRouter();
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [shortcut, setShortcut] = useState('Ctrl K');

  const results = searchTools(query);
  const current = results[active];

  useEffect(() => {
    if (/Mac|iPhone|iPad/.test(navigator.userAgent)) setShortcut('⌘ K');
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        input.current?.focus();
        input.current?.select();
        setOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const go = (tool: Tool) => {
    setOpen(false);
    router.push(toolPath(tool));
  };

  const move = (to: number) => {
    setOpen(true);
    if (!results.length) return;
    const next = (to + results.length) % results.length;
    setActive(next);
    // Défile dans la liste seulement, sans déplacer la page.
    const box = list.current;
    const row = box?.children[next] as HTMLElement | undefined;
    if (!box || !row) return;
    if (row.offsetTop < box.scrollTop) box.scrollTop = row.offsetTop;
    else if (row.offsetTop + row.offsetHeight > box.scrollTop + box.clientHeight) box.scrollTop = row.offsetTop + row.offsetHeight - box.clientHeight;
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.nativeEvent.isComposing) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); move(open ? active + 1 : active); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); move(active - 1); }
    else if (e.key === 'Enter' && open && current) { e.preventDefault(); go(current); }
    else if (e.key === 'Escape') { e.preventDefault(); if (open) setOpen(false); else setQuery(''); }
  };

  return (
    <div role="search" className="relative z-20 text-left" onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}>
      <div className="flex h-14 items-center gap-3 rounded-xl bg-white pr-3 pl-4 shadow-palette transition-shadow duration-150 focus-within:outline-2 focus-within:outline-trust">
        <Search aria-hidden="true" className="size-5 shrink-0 text-slate-500" />
        <input
          ref={input}
          type="text"
          role="combobox"
          aria-label="Rechercher un outil"
          aria-expanded={open}
          aria-controls={`${id}-list`}
          aria-autocomplete="list"
          aria-activedescendant={open && current ? `${id}-${current.slug}` : undefined}
          autoComplete="off"
          spellCheck={false}
          enterKeyHint="go"
          value={query}
          onChange={(e) => { setQuery(e.target.value); setActive(0); setOpen(true); if (list.current) list.current.scrollTop = 0; }}
          onFocus={() => setOpen(true)}
          onClick={() => setOpen(true)}
          onKeyDown={onKeyDown}
          placeholder="Salaire, TVA, crédit…"
          className="h-full min-w-0 flex-1 bg-transparent text-lg outline-none placeholder:text-slate-500"
        />
        <kbd className="hidden w-14 shrink-0 rounded-md border border-line bg-canvas py-1 text-center font-sans text-xs text-slate-600 sm:block">{shortcut}</kbd>
      </div>

      <div hidden={!open} className="absolute inset-x-0 top-full mt-2 overflow-hidden rounded-xl bg-white shadow-palette">
        <ul ref={list} id={`${id}-list`} role="listbox" aria-label="Outils" className="relative max-h-80 overflow-y-auto p-2">
          {results.map((t, i) => (
            <li
              key={t.slug}
              id={`${id}-${t.slug}`}
              role="option"
              aria-selected={i === active}
              onPointerMove={() => i !== active && setActive(i)}
              // Garde le focus dans le champ : sinon la liste se ferme avant le clic.
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => go(t)}
              className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-lg px-3 ${i === active ? 'bg-slate-100' : ''}`}
            >
              <ToolIcon slug={t.slug} className={`size-5 shrink-0 ${i === active ? 'text-trust' : 'text-slate-500'}`} />
              <span className="min-w-0 flex-1 truncate font-medium">{t.name}</span>
              <span className="hidden text-sm text-slate-600 sm:block">{getCategory(t.category).name}</span>
              <CornerDownLeft aria-hidden="true" className={`hidden size-4 text-slate-500 sm:block ${i === active ? '' : 'invisible'}`} />
            </li>
          ))}
        </ul>
        {!results.length && <p className="px-5 pb-5 text-slate-600">Aucun outil ne correspond. Essayez « salaire », « prêt » ou « TVA ».</p>}
      </div>
      <p role="status" className="sr-only">{open && query && `${results.length} outil${results.length > 1 ? 's' : ''} trouvé${results.length > 1 ? 's' : ''}`}</p>
    </div>
  );
}
