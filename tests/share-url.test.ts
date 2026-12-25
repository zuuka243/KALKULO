import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildQuery, nextUrl, parseUrlNumber, urlReader } from '../lib/share-url.ts';
import { LIVE_TOOLS, similarTools } from '../lib/tools.ts';

test('une valeur vide est omise et le texte est encodé', () => {
  assert.equal(buildQuery({ prix: '1200', region: 'FR', nom: '' }), 'prix=1200&region=FR');
  assert.equal(urlReader(`?${buildQuery({ nom: 'Vélo & casque' })}`, '')('nom'), 'Vélo & casque');
});

test('les paramètres se lisent après ? et après #', () => {
  const read = urlReader('?prix=1200', '#poids=70');
  assert.deepEqual([read('prix'), read('poids'), read('taux')], ['1200', '70', null]);
});

test('un nombre invalide dans un lien est ignoré', () => {
  assert.equal(parseUrlNumber('1200'), 1200);
  assert.equal(parseUrlNumber('3,5'), 3.5);
  for (const bad of ['', 'abc', '-5', '1e9', '1 200', '<b>', '99999999999999999']) assert.equal(parseUrlNumber(bad), null);
});

test("l'adresse garde les paramètres inconnus et remplace ceux de l'outil", () => {
  const base = { path: '/x', keys: ['prix', 'poids'], confidential: false };
  assert.equal(nextUrl({ ...base, search: '?utm_source=a&prix=1', hash: '#guide', query: 'prix=2' }), '/x?utm_source=a&prix=2#guide');
  assert.equal(nextUrl({ ...base, search: '', hash: '#poids=70', query: 'prix=2' }), '/x?prix=2');
});

test('une simulation confidentielle ne laisse rien avant le #', () => {
  assert.equal(nextUrl({ path: '/x', search: '?poids=70', hash: '', keys: ['poids'], query: 'poids=71', confidential: true }), '/x#poids=71');
});

test('chaque outil recommande trois autres outils publiés', () => {
  for (const tool of LIVE_TOOLS) {
    const slugs = similarTools(tool).map((t) => t.slug);
    assert.equal(new Set(slugs).size, 3);
    assert.ok(!slugs.includes(tool.slug));
  }
});

test('une date de naissance lue dans un lien est effacée de l\'adresse, le reste est gardé', () => {
  assert.equal(
    nextUrl({ path: '/d/', search: '?utm_source=x', hash: '#calcul=age&naissance=1985-04-12&au=2026-12-25', keys: ['calcul', 'naissance', 'au'], query: 'calcul=age', confidential: false }),
    '/d/?utm_source=x&calcul=age',
  );
});
