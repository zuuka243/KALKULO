export type Energy = 'petrol' | 'diesel' | 'electric';

export interface TripInput {
  /** Distance d'un aller, en kilomètres. */
  distance: number;
  roundTrip: boolean;
  energy: Energy;
  /** Litres ou kWh aux 100 km. */
  consumption: number;
  /** Prix du litre ou du kWh. */
  unitPrice: number;
  /** Pertes de recharge, en part de l'énergie (électrique seulement). */
  chargingLoss: number;
  /** Péages pour tout le trajet. */
  tolls: number;
  /** Personnes dans la voiture, conduite comprise. */
  people: number;
}

export interface TripResult {
  totalDistance: number;
  /** Énergie payée : litres, ou kWh pertes comprises. */
  energyUsed: number;
  energyCost: number;
  total: number;
  perPerson: number;
  /** Coût de l'énergie aux 100 km. */
  per100Km: number;
}

export function computeTrip(o: TripInput): TripResult {
  const totalDistance = o.distance * (o.roundTrip ? 2 : 1);
  const per100 = o.consumption * (o.energy === 'electric' ? 1 + o.chargingLoss : 1);
  const energyUsed = (totalDistance / 100) * per100;
  const energyCost = energyUsed * o.unitPrice;
  const total = energyCost + o.tolls;
  return { totalDistance, energyUsed, energyCost, total, perPerson: total / Math.max(1, Math.round(o.people)), per100Km: per100 * o.unitPrice };
}

/** Prix indicatifs de décembre 2026, au litre ou au kWh à domicile. */
export const TRIP_PRICES: Record<'EUR' | 'CHF' | 'CAD', Record<Energy, number>> = {
  EUR: { petrol: 1.87, diesel: 1.89, electric: 0.2001 },
  CHF: { petrol: 1.7, diesel: 1.85, electric: 0.28 },
  CAD: { petrol: 1.6, diesel: 1.75, electric: 0.08 },
};
