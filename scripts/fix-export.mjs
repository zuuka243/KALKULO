// Sous Windows, l'export de Next.js range les fichiers de préchargement en sous-dossiers
// (__next.finance/pret-immobilier/__PAGE__.txt) alors que le navigateur les demande avec des points
// (__next.finance.pret-immobilier.__PAGE__.txt). Ce script rétablit les bons noms ; sans effet ailleurs.
import { readdirSync, renameSync, rmdirSync } from 'node:fs';
import { join } from 'node:path';

let moved = 0;

function flatten(dir, target) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const from = join(dir, entry.name);
    const to = `${target}.${entry.name}`;
    if (entry.isDirectory()) flatten(from, to);
    else {
      renameSync(from, to);
      moved++;
    }
  }
  rmdirSync(dir);
}

function walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const path = join(dir, entry.name);
    if (entry.name.startsWith('__next.')) flatten(path, path);
    else walk(path);
  }
}

walk('out');
console.log(`Export vérifié : ${moved} fichier(s) de préchargement renommé(s).`);
