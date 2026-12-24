import { RefTable, ToolLayout } from '@/components/ToolLayout';
import { LifeCostCalculator } from '@/components/tools/LifeCostCalculator';
import { formatHours, lifeCost } from '@/lib/calc/lifetime';
import { formatMoney, formatNumber, type Currency } from '@/lib/format';
import { toolMetadata, type Faq } from '@/lib/seo';
import { getTool } from '@/lib/tools';

const tool = getTool('cout-en-heures-de-vie');
export const metadata = toolMetadata(tool);

const cost = (price: number, income: number, week: number) => lifeCost(price, income, 'month', week)!;

const country = (name: string, currency: Currency, income: number, week: number, price: number) => {
  const r = cost(price, income, week);
  return [name, `${formatMoney(income, currency, 0)}, ${week} h`, formatMoney(price, currency, 0), formatHours(r.hours)];
};

const rows = [5, 50, 150, 500, 1200].map((p) => [formatMoney(p, 'EUR', 0), ...[1500, 2000, 3000].map((i) => formatHours(cost(p, i, 35).hours))]);

const phone = cost(1200, 2000, 35);
const coffee = cost(4 * 220, 2000, 35);

const faqs: Faq[] = [
  {
    question: 'Pourquoi utiliser le revenu net plutôt que le brut ?',
    answer:
      "Le net correspond à ce que vous pouvez réellement dépenser. Avec le brut, le temps de travail nécessaire serait sous-estimé. Pour être plus précis encore, utilisez votre net après impôt.",
  },
  {
    question: 'Les congés payés sont-ils pris en compte ?',
    answer:
      "Le calcul répartit le revenu annuel sur 52 semaines, congés payés compris. Si vous ne comptez que les heures réellement travaillées, votre revenu horaire est un peu plus élevé et le coût en heures un peu plus faible.",
  },
  {
    question: 'Comment tenir compte des trajets et des frais professionnels ?',
    answer:
      "Ajoutez vos heures de trajet au temps de travail hebdomadaire et retirez de votre revenu les frais de transport, de repas ou de garde. Vous obtenez votre revenu horaire réel, souvent bien plus bas que prévu.",
  },
  {
    question: 'Quel revenu saisir si je suis indépendant ?',
    answer:
      "Prenez ce qu'il vous reste après les charges, les cotisations et les impôts, et non votre chiffre d'affaires. Comptez aussi les heures non facturées, comme la prospection et l'administration.",
  },
];

export default function Page() {
  return (
    <ToolLayout
      tool={tool}
      calculator={<LifeCostCalculator />}
      faqs={faqs}
      howItWorks={
        <>
          <p>
            Un prix en euros ou en dollars reste abstrait. Exprimé en heures de travail, il devient concret : c&apos;est le temps que
            vous échangez contre l&apos;objet. L&apos;outil calcule d&apos;abord ce que vous rapporte une heure de travail.
          </p>
          <p className="formula">Revenu horaire = revenu net mensuel × 12 ÷ (52 × heures par semaine)</p>
          <p>Il divise ensuite le prix de l&apos;achat par ce revenu horaire.</p>
          <p className="formula">Heures de travail = prix ÷ revenu horaire</p>
          <p>
            Le nombre de jours se base sur une semaine de 5 jours : avec 35 heures par semaine, une journée compte 7 heures. La part
            du revenu mensuel complète le résultat, pour voir ce que l&apos;achat pèse dans votre budget.
          </p>
          <p>
            Cette idée a été popularisée par le livre <em>Your Money or Your Life</em> de Vicki Robin et Joe Dominguez, qui invite à
            considérer l&apos;argent comme du temps de vie.
          </p>
        </>
      }
      examples={
        <>
          <p>
            Avec {formatMoney(2000, 'EUR', 0)} net par mois et 35 heures par semaine, un téléphone à {formatMoney(1200, 'EUR', 0)}{' '}
            représente <strong>{formatHours(phone.hours)} de travail</strong>, soit {formatNumber(phone.days)} jours. Les petites
            dépenses comptent aussi : un café à {formatMoney(4, 'EUR', 0)} chaque jour travaillé, 220 fois par an, coûte{' '}
            <strong>{formatHours(coffee.hours)}</strong> de travail.
          </p>
          <RefTable caption="Heures de travail selon le revenu net mensuel (35 h)" head={['Prix', '1 500 €', '2 000 €', '3 000 €']} rows={rows} />
          <RefTable
            caption="Le même type d'achat dans trois pays (montants fictifs)"
            head={['Pays', 'Net mensuel, semaine', 'Prix', 'Temps de travail']}
            rows={[country('France', 'EUR', 2200, 35, 1000), country('Suisse', 'CHF', 5500, 42, 1000), country('Québec', 'CAD', 3800, 40, 1400)]}
          />
          <h3>Comment utiliser ce résultat</h3>
          <p>
            Le but n&apos;est pas de renoncer à tout. Demandez-vous simplement si l&apos;objet vaut ces heures. Pour un achat important,
            attendez 48 heures avant de décider. Un article durable, utilisé tous les jours, peut très bien les valoir. Le calcul
            marche aussi pour un abonnement : saisissez son coût sur un an, et non le prix mensuel, pour voir ce qu&apos;il représente
            vraiment.
          </p>
        </>
      }
    />
  );
}
