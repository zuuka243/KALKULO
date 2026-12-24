import {
  Banknote, Calculator, CalendarDays, HeartPulse, Hourglass, House, KeyRound, Percent, ReceiptText, TrendingUp, Type,
  type LucideIcon,
} from 'lucide-react';

const ICONS: Record<string, LucideIcon> = {
  'salaire-brut-net': Banknote,
  'pret-immobilier': House,
  'interets-composes': TrendingUp,
  'calculateur-tva': ReceiptText,
  'calculateur-pourcentage': Percent,
  'imc-calories': HeartPulse,
  'difference-dates': CalendarDays,
  'compteur-mots': Type,
  'mot-de-passe': KeyRound,
  'cout-en-heures-de-vie': Hourglass,
};

export function ToolIcon({ slug, className }: { slug: string; className?: string }) {
  const Icon = ICONS[slug] ?? Calculator;
  return <Icon aria-hidden="true" className={className} />;
}
