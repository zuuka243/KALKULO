export const percentOf = (percent: number, value: number) => (percent / 100) * value;

/** Variation relative (0.25 = +25 %), ou null si la valeur de départ est nulle. */
export const variation = (from: number, to: number) => (from === 0 ? null : (to - from) / from);

export function discount(price: number, percent: number) {
  const saved = percentOf(Math.min(percent, 100), price);
  return { saved, final: price - saved };
}
