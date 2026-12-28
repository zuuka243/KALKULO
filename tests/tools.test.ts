import { test } from 'node:test';
import assert from 'node:assert/strict';
import { discount, percentOf, variation } from '../lib/calc/percent.ts';
import { basalMetabolism, bmi, bmiCategory, normalWeightRange } from '../lib/calc/health.ts';
import { addMonths, dateDiff, daysBetween, daysToBirthday, calendarSpan, formatSpan, parseDate, weekdays } from '../lib/calc/dates.ts';
import { analyzeText, formatReadingTime, xLength } from '../lib/calc/text.ts';
import { analyzePassword, charsets, formatCrackTime, generatePassword, type GeneratorOptions } from '../lib/calc/password.ts';
import { searchTools } from '../lib/search.ts';
import { formatHours, lifeCost } from '../lib/calc/lifetime.ts';

const near = (a: number, b: number, t = 0.01) => assert.ok(Math.abs(a - b) <= t, `${a} ≠ ${b}`);
const d = (s: string) => parseDate(s)!;

test('Pourcentages', () => {
  assert.equal(percentOf(15, 80), 12);
  assert.equal(variation(80, 100), 0.25);
  assert.equal(variation(100, 80), -0.2);
  assert.equal(variation(0, 5), null);
  assert.deepEqual(discount(60, 30), { saved: 18, final: 42 });
  assert.equal(discount(60, 130).final, 0);
});

test('IMC et métabolisme', () => {
  near(bmi(70, 170), 24.22);
  assert.equal(bmiCategory(18.4).id, 'under');
  assert.equal(bmiCategory(18.5).id, 'normal');
  assert.equal(bmiCategory(24.94).id, 'normal');
  assert.equal(bmiCategory(24.96).id, 'over');
  assert.equal(bmiCategory(40).id, 'ob3');
  near(normalWeightRange(170).min, 53.47);
  assert.equal(basalMetabolism('male', 70, 170, 35), 1592.5);
  assert.equal(basalMetabolism('female', 60, 165, 30), 1320.25);
});

test('Dates : validité, écarts, bissextiles', () => {
  assert.equal(parseDate('2026-02-30'), null);
  assert.equal(parseDate(''), null);
  assert.equal(daysBetween(d('2026-01-01'), d('2026-12-31')), 364);
  assert.equal(daysBetween(d('2028-02-28'), d('2028-03-01')), 2);
  assert.equal(addMonths(d('2026-01-31'), 1).toISOString().slice(0, 10), '2026-02-28');
  assert.deepEqual(calendarSpan(d('1990-05-20'), d('2026-12-23')), { years: 36, months: 7, days: 3 });
  assert.equal(formatSpan(calendarSpan(d('2026-01-01'), d('2027-02-03'))), '1 an, 1 mois et 2 jours');
  assert.equal(dateDiff(d('2026-12-31'), d('2026-01-01'), true).days, 365);
  assert.equal(formatSpan(dateDiff(d('2026-01-01'), d('2026-12-31'), true).span), '1 an');
});

test('Dates : jours ouvrés identiques à un comptage jour par jour', () => {
  for (let offset = 0; offset < 7; offset++) {
    const start = new Date(d('2026-03-02').getTime() + offset * 86_400_000);
    for (let n = 0; n <= 40; n++) {
      let expected = 0;
      for (let i = 0; i < n; i++) if (![0, 6].includes(new Date(start.getTime() + i * 86_400_000).getUTCDay())) expected++;
      assert.equal(weekdays(start, n), expected);
    }
  }
  assert.equal(dateDiff(d('2026-01-01'), d('2026-12-31'), true).workdays, 261);
});

test('Anniversaire', () => {
  assert.equal(daysToBirthday(d('1990-12-23'), d('2026-12-23')), 0);
  assert.equal(daysToBirthday(d('1990-12-24'), d('2026-12-23')), 1);
  assert.equal(daysToBirthday(d('1990-12-22'), d('2026-12-23')), 364);
  assert.equal(daysToBirthday(d('2000-02-29'), d('2026-02-28')), 0);
});

test('Texte', () => {
  const s = analyzeText("Bonjour ! Comment ça va ?\n\nL'été arrive.");
  assert.equal(s.words, 6);
  assert.equal(s.sentences, 3);
  assert.equal(s.paragraphs, 2);
  assert.equal(analyzeText('👨‍👩‍👧').characters, 1);
  assert.equal(analyzeText('').words, 0);
  assert.equal(analyzeText(' a b ').charactersNoSpaces, 2);
  assert.equal(xLength('été 👨‍👩‍👧'), 6);
  assert.equal(xLength('voir https://kalkulo.com/finance/calculateur-tva'), 28);
  assert.equal(formatReadingTime(90), '1 min 30 s');
});

test('Mot de passe : les motifs prévisibles sont pénalisés', () => {
  const bits = (p: string) => analyzePassword(p).bits;
  assert.equal(bits(''), 0);
  assert.ok(bits('Azerty2024') < 25);
  assert.ok(bits('M0tdepasse') < 20);
  assert.ok(bits('aaaaaaaaaaaaaaaa') < 12);
  assert.ok(bits('abcdefgh') < 12);
  assert.ok(bits('v9#Kq2!xRt7&Lp4z') > 95);
  assert.ok(analyzePassword('Azerty2024').weaknesses.includes('year'));
  assert.equal(formatCrackTime(0.2), "moins d'une seconde");
  assert.equal(formatCrackTime(7200), '2\u00a0heures');
});

test('Générateur : longueur, types présents, caractères ambigus exclus', () => {
  const o: GeneratorOptions = { length: 8, lower: true, upper: true, digits: true, symbols: true, readable: true };
  for (let i = 0; i < 300; i++) {
    const p = generatePassword(o);
    assert.equal(p.length, 8);
    assert.doesNotMatch(p, /[Il1O0o]/);
    assert.ok(charsets(o).every((s) => [...p].some((c) => s.includes(c))));
  }
  assert.equal(generatePassword({ ...o, lower: false, upper: false, digits: false, symbols: false }), '');
});

test('Coût en temps de vie', () => {
  const r = lifeCost(1200, 2000, 'month', 35)!;
  near(r.hourly, 13.187);
  near(r.hours, 91);
  near(r.days, 13);
  near(r.monthShare, 0.6);
  near(lifeCost(100, 20, 'hour', 40)!.hours, 5);
  assert.equal(lifeCost(100, 0, 'month', 35), null);
  assert.equal(lifeCost(100, 2000, 'month', 0), null);
  assert.equal(formatHours(1.5), '1\u00a0h\u00a030');
  assert.equal(formatHours(0.75), '45\u00a0min');
  assert.equal(formatHours(1.999), '2\u00a0h');
});

test('Recherche instantanée', () => {
  assert.equal(searchTools('').length, 16);
  assert.ok(searchTools('suisse').some((t) => t.slug === 'capacite-emprunt'));
  assert.ok(!searchTools('quebec').some((t) => t.slug === 'mot-de-passe'));
  assert.equal(searchTools('loyer appartement')[0]?.slug, 'louer-ou-acheter');
  assert.equal(searchTools('pret')[0]?.slug, 'pret-immobilier');
  assert.equal(searchTools('  PRÊT ')[0]?.slug, 'pret-immobilier');
  assert.equal(searchTools('avs lpp')[0]?.slug, 'salaire-brut-net');
  assert.equal(searchTools('mot')[0]?.slug, 'compteur-mots');
  assert.deepEqual(searchTools('zzz'), []);
});
