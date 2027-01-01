import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { isAdFree } from '../lib/ads.ts';

test('AdSense : ads.txt autorise le compte utilisé par le site en ligne', () => {
  const id = readFileSync('.github/workflows/build-for-hostinger.yml', 'utf8').match(/ADSENSE_CLIENT_ID: "?ca-(pub-\d{16})/)?.[1];
  assert.ok(id, 'identifiant ca-pub- absent du workflow');
  assert.equal(readFileSync('public/ads.txt', 'utf8').trim(), `google.com, ${id}, DIRECT, f08c47fec0942fa0`);
});

test('AdSense : aucun script sur la page santé', () => {
  assert.ok(isAdFree('/sante/imc-calories') && isAdFree('/sante/imc-calories/'));
  assert.ok(!isAdFree('/') && !isAdFree('/finance/calculateur-tva/'));
});
