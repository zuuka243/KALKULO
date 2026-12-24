export type Sex = 'female' | 'male';

/** Seuils OMS pour les adultes. `max` est exclu de la catégorie. */
export const BMI_CATEGORIES = [
  { id: 'under', label: 'Insuffisance pondérale', max: 18.5, range: 'moins de 18,5' },
  { id: 'normal', label: 'Corpulence normale', max: 25, range: '18,5 à 24,9' },
  { id: 'over', label: 'Surpoids', max: 30, range: '25 à 29,9' },
  { id: 'ob1', label: 'Obésité, classe 1', max: 35, range: '30 à 34,9' },
  { id: 'ob2', label: 'Obésité, classe 2', max: 40, range: '35 à 39,9' },
  { id: 'ob3', label: 'Obésité, classe 3', max: Infinity, range: '40 et plus' },
] as const;

export type BmiCategory = (typeof BMI_CATEGORIES)[number];

export const ADULT_AGE = 18;

export const ACTIVITY = {
  sedentary: { label: 'Sédentaire, peu ou pas de sport', factor: 1.2 },
  light: { label: 'Légère, sport 1 à 3 fois par semaine', factor: 1.375 },
  moderate: { label: 'Modérée, sport 3 à 5 fois par semaine', factor: 1.55 },
  active: { label: 'Intense, sport 6 à 7 fois par semaine', factor: 1.725 },
} as const;

export type ActivityId = keyof typeof ACTIVITY;

export const bmi = (kg: number, cm: number) => (cm > 0 ? kg / (cm / 100) ** 2 : 0);

/** La catégorie suit la valeur affichée (une décimale), pour éviter « 25,0 : normal ». */
export function bmiCategory(value: number): BmiCategory {
  const shown = Math.round(value * 10) / 10;
  return BMI_CATEGORIES.find((c) => shown < c.max) ?? BMI_CATEGORIES[BMI_CATEGORIES.length - 1]!;
}

/** Poids correspondant à un IMC de 18,5 à 24,9. */
export const normalWeightRange = (cm: number) => {
  const m2 = (cm / 100) ** 2;
  return { min: 18.5 * m2, max: 24.9 * m2 };
};

/** Équation de Mifflin-St Jeor (kcal par jour), pour adultes. */
export const basalMetabolism = (sex: Sex, kg: number, cm: number, age: number) =>
  Math.max(0, 10 * kg + 6.25 * cm - 5 * age + (sex === 'male' ? 5 : -161));

export const LB_TO_KG = 0.45359237;
export const IN_TO_CM = 2.54;
