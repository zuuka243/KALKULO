import {
  Banknote, BriefcaseBusiness, Building2, Calculator, CalendarDays, Car, HeartPulse, Hourglass, House, KeyRound, Landmark, Laptop,
  Percent, ReceiptText, Scale, TrendingUp, Type,
  type LucideIcon,
} from 'lucide-react';

const ICONS: Record<string, LucideIcon> = {
  'salaire-brut-net': Banknote,
  'pret-immobilier': House,
  'capacite-emprunt': Landmark,
  'louer-ou-acheter': Scale,
  'rentabilite-locative': Building2,
  'tjm-freelance': Laptop,
  'comparateur-offre-emploi': BriefcaseBusiness,
  'interets-composes': TrendingUp,
  'calculateur-tva': ReceiptText,
  'calculateur-pourcentage': Percent,
  'imc-calories': HeartPulse,
  'difference-dates': CalendarDays,
  'compteur-mots': Type,
  'mot-de-passe': KeyRound,
  'cout-en-heures-de-vie': Hourglass,
  'cout-trajet': Car,
};

export function ToolIcon({ slug, className }: { slug: string; className?: string }) {
  const Icon = ICONS[slug] ?? Calculator;
  return <Icon aria-hidden="true" className={className} />;
}
