'use client';

import { useEffect, useLayoutEffect, useRef } from 'react';
import { formatNumber } from '@/lib/format';
import { buildQuery, nextUrl, parseUrlNumber, urlReader, type UrlReader } from '@/lib/share-url';
import { withSlash } from '@/lib/site';
import type { NumberState } from './fields';

export interface UrlParam {
  /** Valeur à écrire ; vide, le paramètre est omis. */
  value: string;
  set: (raw: string, read: UrlReader) => void;
  /** Valeur absente de l'adresse affichée : elle ne figure que dans le lien copié. */
  linkOnly?: boolean;
}

export const numberParam = (state: NumberState): UrlParam => ({
  value: state.text.trim() ? String(state.value) : '',
  set: (raw) => {
    const n = parseUrlNumber(raw);
    if (n !== null) state.setText(formatNumber(n, Math.min((String(n).split('.')[1] ?? '').length, 4)));
  },
});

/** `codes` associe chaque choix à son écriture dans l'adresse. */
export const choiceParam = <T extends string>(value: T, set: (v: T) => void, codes: Record<T, string>): UrlParam => ({
  value: codes[value],
  set: (raw) => {
    const match = (Object.keys(codes) as T[]).find((k) => codes[k].toLowerCase() === raw.toLowerCase());
    if (match) set(match);
  },
});

export const flagParam = (value: boolean, set: (v: boolean) => void): UrlParam => ({
  value: value ? '1' : '',
  set: (raw) => set(raw === '1'),
});

export const textParam = (value: string, set: (v: string) => void, max: number): UrlParam => ({
  value: value.trim(),
  set: (raw) => set(raw.slice(0, max)),
});

export const dateParam = (value: string, set: (v: string) => void): UrlParam => ({
  value,
  set: (raw) => { if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) set(raw); },
});

/** Donnée personnelle : lue dans un lien partagé, puis effacée de l'adresse, que les scripts tiers peuvent lire. */
export const linkOnly = (param: UrlParam): UrlParam => ({ ...param, linkOnly: true });

/** Un paramètre masqué est encore lu à l'ouverture, mais n'est plus écrit. */
export const when = (active: boolean, param: UrlParam): UrlParam => (active ? param : { ...param, value: '' });

/**
 * Synchronise la simulation avec l'adresse et renvoie le chemin à partager.
 *
 * Le HTML généré à la compilation contient les valeurs par défaut. Le premier
 * rendu du navigateur est donc identique (pas d'erreur d'hydratation), puis les
 * paramètres sont appliqués avant l'affichage suivant. L'adresse reste propre
 * tant que rien n'a changé. `path` se termine par « / », comme les pages exportées.
 *
 * `confidential` écrit après « # » : cette partie n'est pas envoyée au serveur.
 * Un lien qui contient une valeur `linkOnly` place aussi toute la simulation après « # ».
 */
export function useUrlState(path: string, params: Record<string, UrlParam>, confidential = false): string {
  const entries = Object.entries(params);
  const toQuery = (list: typeof entries) => buildQuery(Object.fromEntries(list.map(([k, p]) => [k, p.value])));
  const query = toQuery(entries.filter(([, p]) => !p.linkOnly));
  const shared = toQuery(entries);
  const keys = Object.keys(params).join(' ');
  const written = useRef(query);

  useLayoutEffect(() => {
    const load = (search: string, hash: string) => {
      const read = urlReader(search, hash);
      const found = entries.flatMap(([key, param]) => {
        const raw = read(key);
        return raw === null ? [] : [{ key, param, raw }];
      });
      for (const { param, raw } of found) param.set(raw, read);
      if (!found.some(({ param }) => param.linkOnly)) return;
      // Avant tout effet, donc avant l'insertion du script publicitaire (voir AdsScript).
      const visible = buildQuery(Object.fromEntries(found.filter(({ param }) => !param.linkOnly).map(({ key, raw }) => [key, raw])));
      window.history.replaceState(window.history.state, '', nextUrl({ path, search: window.location.search, hash, keys: keys.split(' '), query: visible, confidential: false }));
    };
    load(window.location.search, window.location.hash);
    // Lien de simulation collé alors que l'outil est déjà ouvert : la page n'est pas rechargée.
    const onHash = () => load('', window.location.hash);
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
    // Lecture à l'ouverture d'un lien : ensuite, c'est l'outil qui pilote l'adresse.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (query === written.current) return;
    // Regroupe les écritures : Safari bloque au-delà de 100 par 30 secondes.
    const timer = setTimeout(() => {
      const { pathname, search, hash } = window.location;
      if (withSlash(pathname) !== path) return;
      written.current = query;
      window.history.replaceState(window.history.state, '', nextUrl({ path, search, hash, keys: keys.split(' '), query, confidential }));
    }, 350);
    return () => clearTimeout(timer);
  }, [path, query, keys, confidential]);

  return shared ? `${path}${confidential || shared !== query ? '#' : '?'}${shared}` : path;
}
