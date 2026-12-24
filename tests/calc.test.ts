import { test } from 'node:test';
import assert from 'node:assert/strict';
import { computeVat, VAT_RATES, type VatCountry } from '../lib/calc/vat.ts';
import { computeLoan, monthlyLoanRate } from '../lib/calc/loan.ts';
import { computeCompound, fireTarget, monthsToTarget } from '../lib/calc/compound.ts';
import { computeFrance, computeQuebec, computeSwiss, progressiveTax, QC } from '../lib/calc/salary.ts';
import { formatMoney, formatPercent, parseAmount } from '../lib/format.ts';

const near = (actual: number, expected: number, tolerance = 0.01) =>
  assert.ok(Math.abs(actual - expected) <= tolerance, `${actual} ≠ ${expected}`);

test('TVA : TPS + TVQ sur le HT, taux combiné 14,975 %', () => {
  const r = computeVat(100, VAT_RATES.QC[0]!, 'ht-ttc');
  assert.deepEqual(r.parts.map((p) => p.amount), [5, 9.98]);
  const big = computeVat(1000, VAT_RATES.QC[0]!, 'ht-ttc');
  assert.equal(big.gross, 1149.75);
});

test('TVA : le TTC se recompose toujours au centime', () => {
  for (const country of Object.keys(VAT_RATES) as VatCountry[]) {
    for (const rate of VAT_RATES[country]) {
      for (const amount of [0, 0.01, 19.99, 114.98, 1234.56, 99999.99]) {
        for (const dir of ['ht-ttc', 'ttc-ht'] as const) {
          const r = computeVat(amount, rate, dir);
          near(r.net + r.tax, r.gross, 0.001);
          near(r.parts.reduce((s, p) => s + p.amount, 0), r.tax, 0.001);
          assert.equal(dir === 'ht-ttc' ? r.net : r.gross, amount);
        }
      }
    }
  }
});

test('Prêt : 200 000 à 3,5 % sur 20 ans', () => {
  const r = computeLoan({ principal: 200_000, annualRate: 0.035, years: 20, insuranceRate: 0.0036, compounding: 'monthly' });
  near(r.payment, 1159.92);
  near(r.monthlyInsurance, 60);
  near(r.totalInterest, r.payment * 240 - 200_000);
  assert.equal(r.schedule.length, 20);
  near(r.schedule.at(-1)!.balance, 0);
  near(r.schedule.reduce((s, y) => s + y.principalPaid, 0), 200_000);
});

test('Prêt : taux zéro et capitalisation semestrielle canadienne', () => {
  near(computeLoan({ principal: 12_000, annualRate: 0, years: 1, insuranceRate: 0, compounding: 'monthly' }).payment, 1000);
  near((1 + monthlyLoanRate(0.05, 'semiannual')) ** 12, 1.025 ** 2, 1e-9);
});

test('Intérêts composés : cohérence avec la formule fermée', () => {
  near(computeCompound({ initial: 1000, monthly: 0, annualRate: 0.05, years: 10 }).at(-1)!.total, 1628.89);
  near(computeCompound({ initial: 500, monthly: 100, annualRate: 0, years: 2 }).at(-1)!.total, 2900);
  const i = 1.07 ** (1 / 12) - 1;
  near(computeCompound({ initial: 0, monthly: 300, annualRate: 0.07, years: 20 }).at(-1)!.total, (300 * (1.07 ** 20 - 1)) / i);
});

test('FIRE : 25 fois les dépenses annuelles', () => {
  near(fireTarget(2000), 600_000);
  assert.equal(monthsToTarget(1200, { initial: 0, monthly: 100, annualRate: 0 }), 12);
  assert.equal(monthsToTarget(1200, { initial: 0, monthly: 0, annualRate: 0.05 }), null);
});

test('Salaire France', () => {
  const r = computeFrance(36_000, 'non-cadre', 0.1);
  near(r.netBeforeTax, 27_900);
  near(r.netAfterTax, 25_110);
});

test('Salaire Suisse : 84 000 CHF, 35-44 ans', () => {
  const r = computeSwiss(84_000, '35-44');
  near(r.coordinatedSalary, 57_540);
  near(r.contributions, 4452 + 924 + 1008 + 2877);
});

test('Salaire Suisse : seuils et plafonds', () => {
  assert.equal(computeSwiss(22_679, '25-34').coordinatedSalary, 0);
  assert.equal(computeSwiss(22_680, '25-34').coordinatedSalary, 3_780);
  assert.equal(computeSwiss(200_000, '55-65').coordinatedSalary, 64_260);
  assert.equal(computeSwiss(200_000, '55-65', true).coordinatedSalary, 173_540);
  near(computeSwiss(200_000, '55-65').lines[1]!.amount, 1630.2);
});

test('Québec : cotisations maximales officielles 2026', () => {
  const r = computeQuebec(150_000);
  near(r.lines[0]!.amount, 4479.3 + 416);
  near(r.lines[1]!.amount, 895.7);
  near(r.lines[2]!.amount, 442.9);
});

test('Québec : impôt progressif et salaire net croissant', () => {
  near(progressiveTax(60_000, QC.provincial.brackets), 54_345 * 0.14 + 5_655 * 0.19);
  assert.equal(computeQuebec(0).netAnnual, 0);
  assert.equal(computeQuebec(15_000).federalTax, 0);
  let previous = 0;
  for (let g = 1000; g <= 400_000; g += 1000) {
    const { netAnnual } = computeQuebec(g);
    assert.ok(netAnnual > previous, `net décroissant à ${g}`);
    previous = netAnnual;
  }
});

test('Québec : 60 000 $ recalculé à la main', () => {
  const r = computeQuebec(60_000);
  const base = 56_500 * 0.053;
  const enhanced = 565;
  const ei = 780;
  const qpip = 60_000 * QC.qpip.rate;
  const fed = (58_523 * 0.14 + (59_435 - 58_523) * 0.205 - 0.14 * (16_452 + 1_501 + base + ei + qpip)) * 0.835;
  const prov = 54_345 * 0.14 + (60_000 - 565 - 1_450 - 54_345) * 0.19 - 18_952 * 0.14;
  near(r.federalTax, fed);
  near(r.provincialTax, prov);
  near(r.netAnnual, 60_000 - base - enhanced - ei - qpip - fed - prov);
});

test('Formats et saisie', () => {
  assert.equal(formatMoney(1234.5, 'EUR'), '1\u00a0234,50\u00a0€');
  assert.equal(formatMoney(1234.5, 'CHF'), "CHF\u00a01'234.50");
  assert.equal(formatMoney(1234.5, 'CAD'), '1\u00a0234,50\u00a0$ CAD');
  assert.equal(formatPercent(0.14975), '14,975\u00a0%');
  assert.equal(formatPercent(0.2), '20\u00a0%');
  assert.equal(formatPercent(0.1, 0), '10\u00a0%');
  for (const s of ['1 234,56', "1'234.56", '1.234,56', '1,234.56', '1234.56 €']) assert.equal(parseAmount(s), 1234.56);
  assert.equal(parseAmount(''), 0);
  assert.equal(parseAmount('abc'), 0);
});
