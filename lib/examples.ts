import { computeBorrowing } from './calc/borrowing.ts';
import { computeCompound } from './calc/compound.ts';
import { revenueForNet } from './calc/freelance.ts';
import { computeOffer } from './calc/job-offer.ts';
import { formatHours, lifeCost } from './calc/lifetime.ts';
import { computeLoan } from './calc/loan.ts';
import { computeRentOrBuy } from './calc/rent-or-buy.ts';
import { computeRental } from './calc/rental.ts';
import { computeFrance } from './calc/salary.ts';
import { TRIP_PRICES, computeTrip } from './calc/trip.ts';
import { formatMoney, formatPercent } from './format.ts';

/** Exemples des cartes, calculés à la compilation par les mêmes moteurs que les outils. */
const eur = (n: number, decimals = 0) => formatMoney(n, 'EUR', decimals);

const loan = { annualRate: 0.034, years: 25, insuranceRate: 0.003 };
const borrow = computeBorrowing({ ...loan, country: 'FR', income: 4000, debts: 0, deposit: 0, housingCosts: 0, feeRate: 0 }).loan;
const buy = computeRentOrBuy({ ...loan, price: 250_000, feeRate: 0.08, deposit: 50_000, ownerCosts: 2800, rent: 1050, rentGrowth: 0.015, savingsRate: 0.03, priceGrowth: 0.01, saleFeeRate: 0.05 });
const rental = computeRental({ price: 150_000, fees: 12_000, works: 0, rent: 750, vacancy: 0.04, propertyTax: 900, charges: 600, insurance: 350, management: 1130, loanPayment: 854 });
const offer = (country: 'FR' | 'CH', gross: number) => computeOffer({ country, gross, family: 'single', canton: 'GE', executive: false }).realNet;
const trip = computeTrip({ distance: 465, roundTrip: false, energy: 'petrol', consumption: 6.5, unitPrice: TRIP_PRICES.EUR.petrol, chargingLoss: 0, tolls: 0, people: 3 });

export const TOOL_EXAMPLES: Record<string, string> = {
  'salaire-brut-net': `${eur(3000)} brut par mois → ${eur(computeFrance(36_000, 'non-cadre', 0).netBeforeTax / 12)} net avant impôt`,
  'pret-immobilier': `${eur(250_000)} sur 20 ans à 3,5 % → ${eur(computeLoan({ principal: 250_000, annualRate: 0.035, years: 20, insuranceRate: 0.0034, compounding: 'monthly' }).totalMonthly)} par mois`,
  'capacite-emprunt': `${eur(4000)} net par mois → ${eur(Math.round(borrow / 1000) * 1000)} sur 25 ans`,
  'louer-ou-acheter': `Bien à ${eur(250_000)} ou loyer de ${eur(1050)} → achat gagnant après ${buy.breakEven} ans`,
  'rentabilite-locative': `${eur(150_000)} loué ${eur(750)} → ${formatPercent(rental.grossYield ?? 0, 1)} brut, ${formatPercent(rental.netYield ?? 0, 1)} net`,
  'interets-composes': `${eur(200)} par mois à 5 % → ${eur(computeCompound({ initial: 0, monthly: 200, annualRate: 0.05, years: 20 }).at(-1)!.total)} en 20 ans`,
  'calculateur-tva': `${eur(100)} HT avec 20 % de TVA → ${eur(120)} TTC`,
  'tjm-freelance': `${eur(3000)} net par mois en micro-entreprise → TJM de ${eur(Math.ceil(revenueForNet('fr-micro', 36_000, 6000) / 140))}`,
  'comparateur-offre-emploi': `${formatMoney(90_000, 'CHF', 0)} à Genève ou ${eur(45_000)} en France → +${formatPercent(offer('CH', 90_000) / offer('FR', 45_000) - 1, 0)} de pouvoir d'achat`,
  'calculateur-pourcentage': `${eur(80)} avec 25 % de remise → ${eur(60)}`,
  'imc-calories': '70 kg pour 1,75 m → IMC de 22,9',
  'difference-dates': 'Du 1er janvier au 14 juillet 2026 → 194 jours',
  'compteur-mots': '1 000 mots → environ 4 min de lecture',
  'mot-de-passe': '16 caractères variés → plus de 100 bits de sécurité',
  'cout-en-heures-de-vie': `Achat de ${eur(1200)} avec ${eur(2000)} net par mois → ${formatHours(lifeCost(1200, 2000, 'month', 35)!.hours)} de travail`,
  'cout-trajet': `465 km en essence à 3 → ${eur(trip.perPerson, 2)} par personne`,
};
