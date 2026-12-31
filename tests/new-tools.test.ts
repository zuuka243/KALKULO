import { test } from 'node:test';
import assert from 'node:assert/strict';
import { computeBorrowing, quebecMinDeposit, stressRate, swissTheoreticalCost, type BorrowInput } from '../lib/calc/borrowing.ts';
import { computeRentOrBuy, type RentOrBuyInput } from '../lib/calc/rent-or-buy.ts';
import { freelanceNet, revenueForNet, swissSelfContribution, type FreelanceStatus } from '../lib/calc/freelance.ts';
import { computeRental } from '../lib/calc/rental.ts';
import { computeTrip } from '../lib/calc/trip.ts';
import { computeOffer, frenchIncomeTax } from '../lib/calc/job-offer.ts';
import { swissTaxRate } from '../lib/calc/swiss-tax.ts';

const near = (a: number, b: number, t = 0.01) => assert.ok(Math.abs(a - b) <= t, `${a} ≠ ${b}`);

const fr: BorrowInput = { country: 'FR', income: 4000, debts: 0, deposit: 0, years: 25, annualRate: 0.034, insuranceRate: 0.003, housingCosts: 0, feeRate: 0 };

test("Capacité d'emprunt : France, 35 % assurance comprise", () => {
  const r = computeBorrowing(fr);
  near(r.payment, 1400);
  near(r.loan, 269_000, 500);
  near(computeBorrowing({ ...fr, debts: 250 }).loan, 221_000, 500);
  near(r.debtRatio, 0.35, 1e-6);
  const withFees = computeBorrowing({ ...fr, deposit: 30_000, feeRate: 0.08 });
  near(withFees.budget, withFees.loan + 30_000);
  near(withFees.price * 1.08, withFees.budget);
  assert.equal(computeBorrowing({ ...fr, debts: 2000 }).loan, 0);
  assert.equal(computeBorrowing({ ...fr, income: 0 }).price, 0);
});

test("Capacité d'emprunt : Suisse, charges théoriques et 20 % de fonds propres", () => {
  near(swissTheoreticalCost(1_000_000, 800_000).total, 58_889, 1);
  const input: BorrowInput = { ...fr, country: 'CH', income: (58_888.89 * 3) / 12, deposit: 200_000 };
  const r = computeBorrowing(input);
  near(r.price, 1_000_000, 10);
  near(r.loan, 800_000, 10);
  const rich = computeBorrowing({ ...input, income: 50_000 });
  assert.equal(rich.limitedBy, 'deposit');
  near(rich.loan / rich.price, 0.8, 1e-6);
  assert.equal(computeBorrowing({ ...input, deposit: 0 }).price, 0);
});

test("Capacité d'emprunt : Québec, ABD, ATD et test de résistance", () => {
  near(stressRate(0.045), 0.065, 1e-9);
  assert.equal(stressRate(0.02), 0.0525);
  assert.equal(quebecMinDeposit(500_000), 25_000);
  assert.equal(quebecMinDeposit(800_000), 55_000);
  assert.equal(quebecMinDeposit(1_500_000), 300_000);
  const input: BorrowInput = { ...fr, country: 'QC', income: 100_000 / 12, annualRate: 0.045, housingCosts: 470, deposit: 200_000 };
  const r = computeBorrowing(input);
  near(r.loan, 415_000, 500);
  near(r.payment, 2297, 2);
  assert.ok(computeBorrowing({ ...input, debts: 1000 }).loan < r.loan);
});

const base: RentOrBuyInput = {
  price: 250_000, feeRate: 0.08, deposit: 50_000, annualRate: 0.034, years: 25, insuranceRate: 0.003,
  ownerCosts: 2800, rent: 1050, rentGrowth: 0.015, savingsRate: 0.03, priceGrowth: 0.01, saleFeeRate: 0.05,
};

test("Louer ou acheter : mêmes résultats que l'article", () => {
  const r = computeRentOrBuy(base);
  assert.equal(r.breakEven, 9);
  near(r.rows[9]!.owner, 108_900, 60);
  near(r.rows[9]!.tenant, 102_700, 60);
  assert.equal(computeRentOrBuy({ ...base, priceGrowth: 0.02 }).breakEven, 6);
  assert.equal(computeRentOrBuy({ ...base, priceGrowth: 0 }).breakEven, 16);
  assert.equal(computeRentOrBuy({ ...base, rent: 300, priceGrowth: 0 }).breakEven, null);
  // Achat comptant : pas de dette, et l'apport en trop reste placé.
  const cash = computeRentOrBuy({ ...base, deposit: 300_000 });
  assert.equal(cash.monthlyPayment, 0);
  near(cash.rows[0]!.owner, 250_000 * 1.01 * 0.95 + 30_000 * 1.03 + 1050 * 12 - 2800);
});

test("TJM : exemples de l'article et aller-retour pour chaque statut", () => {
  near(revenueForNet('fr-micro', 36_000, 6000), 56_452, 1);
  near(revenueForNet('ch-raison', 96_000, 15_000), 121_667, 1);
  near(revenueForNet('qc-autonome', 60_000, 10_000), 78_750, 60);
  near(freelanceNet('fr-micro', 80_000, 10_000).net, 49_520);
  near(freelanceNet('fr-eurl', 80_000, 10_000).net, 48_276, 1);
  near(freelanceNet('fr-sasu', 80_000, 10_000).net, 38_889, 1);
  near(swissSelfContribution(80_000), 8000);
  assert.equal(swissSelfContribution(5000), 541);
  const all: FreelanceStatus[] = ['fr-micro', 'fr-eurl', 'fr-sasu', 'ch-raison', 'ch-sarl', 'qc-autonome', 'qc-inc'];
  for (const s of all) {
    for (const net of [20_000, 60_000, 150_000]) near(freelanceNet(s, revenueForNet(s, net, 5000), 5000).net, net, 0.5);
    const r = freelanceNet(s, 90_000, 8000);
    near(r.revenue - r.expenses - r.contributions, r.net);
    assert.ok(r.contributions > 0, s);
    assert.ok(freelanceNet(s, 1000, 8000).net < 0);
  }
});

test("Rentabilité locative : exemple de l'article", () => {
  const r = computeRental({ price: 150_000, fees: 12_000, works: 0, rent: 750, vacancy: 375 / 9000, propertyTax: 900, charges: 600, insurance: 350, management: 1130, loanPayment: 10_250 / 12 });
  assert.equal(r.grossYield, 0.06);
  near(r.netIncome, 5645);
  near(r.netYield!, 0.0348, 0.0001);
  near(r.monthlyCashflow, -383.75);
  assert.equal(computeRental({ price: 0, fees: 0, works: 0, rent: 0, vacancy: 0, propertyTax: 0, charges: 0, insurance: 0, management: 0, loanPayment: 0 }).netYield, null);
});

test("Coût d'un trajet : exemples de l'article", () => {
  const trip = { distance: 100, roundTrip: false, chargingLoss: 0.1, tolls: 0, people: 1 };
  near(computeTrip({ ...trip, energy: 'electric', consumption: 17, unitPrice: 0.2001 }).total, 3.74);
  near(computeTrip({ ...trip, energy: 'petrol', consumption: 6.5, unitPrice: 1.87 }).total, 12.16);
  const shared = computeTrip({ ...trip, distance: 465, roundTrip: true, energy: 'diesel', consumption: 5.3, unitPrice: 1.89, tolls: 80, people: 4 });
  near(shared.energyUsed, 49.29);
  near(shared.perPerson, (49.29 * 1.89 + 80) / 4);
  assert.equal(computeTrip({ ...trip, energy: 'petrol', consumption: 6.5, unitPrice: 2, people: 0 }).perPerson, 13);
});

test("Offres d'emploi : impôts et familles", () => {
  near(frenchIncomeTax(34_875, 'single'), 2368.5, 1);
  near(frenchIncomeTax(23_250, 'single'), 534.2, 1);
  near(frenchIncomeTax(46_500, 'single'), 5507.25, 1);
  // Plafond du quotient familial : 1 847 € par demi-part, donc 3 694 € pour deux enfants.
  near(frenchIncomeTax(150_000, 'couple') - frenchIncomeTax(150_000, 'couple2'), 3694);
  near(swissTaxRate('GE', 0, 96_000), 0.1285, 1e-9);
  near(swissTaxRate('ZH', 3, 120_000), 0.0395, 1e-9);
  const offer = { canton: 'GE', executive: false } as const;
  near(computeOffer({ ...offer, country: 'QC', gross: 75_000, family: 'single' }).net, 54_253, 1);
  for (const country of ['FR', 'CH', 'QC'] as const) {
    let previous = -Infinity;
    for (const family of ['single', 'couple'] as const) for (let gross = 30_000; gross <= 300_000; gross += 5000) {
      const r = computeOffer({ ...offer, country, gross, family });
      near(r.gross - r.contributions - r.tax - r.health, r.net);
      if (gross > 30_000) assert.ok(r.net > previous, `${country} ${family} ${gross}`);
      previous = r.net;
    }
  }
});
