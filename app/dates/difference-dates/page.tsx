import { RefTable, ToolLayout } from '@/components/ToolLayout';
import { DateCalculator } from '@/components/tools/DateCalculator';
import { dateDiff, parseDate } from '@/lib/calc/dates';
import { formatNumber } from '@/lib/format';
import { toolMetadata, type Faq } from '@/lib/seo';
import { getTool } from '@/lib/tools';

const tool = getTool('difference-dates');
export const metadata = toolMetadata(tool);

const between = (a: string, b: string) => dateDiff(parseDate(a)!, parseDate(b)!, true);
const row = (label: string, a: string, b: string) => {
  const r = between(a, b);
  return [label, formatNumber(r.days), formatNumber(r.workdays), formatNumber(r.days - r.workdays)];
};
const lease = between('2027-01-15', '2027-04-14');

const faqs: Faq[] = [
  {
    question: 'Faut-il compter le jour de fin ?',
    answer:
      "Cela dépend de l'usage. Pour une durée écoulée, on ne le compte pas : du 1er au 3 mars, il s'écoule 2 jours. Pour des congés ou une location à la journée, on le compte souvent, ce qui donne 3 jours. Une case permet de choisir.",
  },
  {
    question: 'Quelle est la différence entre jours ouvrés et jours ouvrables ?',
    answer:
      "En France, les jours ouvrés sont ceux où l'on travaille en général, du lundi au vendredi. Les jours ouvrables incluent aussi le samedi. Au Québec, « jour ouvrable » désigne le plus souvent un jour du lundi au vendredi, hors jours fériés.",
  },
  {
    question: 'Pourquoi les jours fériés ne sont-ils pas retirés ?',
    answer:
      "Ils changent selon le pays, et même d'un canton suisse à l'autre. Le 14 juillet est férié en France, le 1er août en Suisse et le 24 juin au Québec. Retirez du résultat ceux qui tombent en semaine dans votre région.",
  },
  {
    question: "Comment l'âge est-il calculé pour une personne née un 29 février ?",
    answer:
      "Les années non bissextiles, l'outil retient le 28 février comme date anniversaire. Certaines règles juridiques ou administratives retiennent le 1er mars : vérifiez celle qui s'applique à votre situation.",
  },
];

export default function Page() {
  return (
    <ToolLayout
      tool={tool}
      calculator={<DateCalculator />}
      faqs={faqs}
      howItWorks={
        <>
          <p>
            L&apos;outil compte les jours réels du calendrier. Il tient compte de la longueur de chaque mois et des années
            bissextiles, et le changement d&apos;heure n&apos;a aucun effet sur le résultat.
          </p>
          <p className="formula">Nombre de jours = date de fin − date de début (+ 1 si le jour de fin est compté)</p>
          <h3>Jours ouvrés</h3>
          <p>
            Chaque semaine complète contient 5 jours du lundi au vendredi. L&apos;outil multiplie donc le nombre de semaines par 5,
            puis examine un à un les jours restants. Les samedis et les dimanches sont exclus, les jours fériés ne le sont pas.
          </p>
          <h3>Âge exact</h3>
          <p>
            On compte d&apos;abord les années entières, puis les mois entiers, puis les jours qui restent. L&apos;outil indique aussi
            le total de jours vécus et le délai avant le prochain anniversaire. Vous pouvez choisir une autre date que celle du jour,
            par exemple pour connaître l&apos;âge d&apos;un enfant à la rentrée.
          </p>
        </>
      }
      examples={
        <>
          <p>
            Un préavis de trois mois, du 15 janvier au 14 avril 2027 inclus, dure <strong>{lease.days} jours</strong>, dont{' '}
            <strong>{lease.workdays} jours</strong> du lundi au vendredi. En comptant trois mois de 30 jours, on arriverait au même
            total, mais ce n&apos;est pas toujours le cas : trois mois peuvent durer de 89 à 92 jours.
          </p>
          <RefTable
            caption="Jours par période, bornes incluses, jours fériés non retirés"
            head={['Période', 'Total', 'Lundi-vendredi', 'Week-end']}
            rows={[
              row('Année 2026', '2026-01-01', '2026-12-31'),
              row('Année 2027', '2027-01-01', '2027-12-31'),
              row('1er trimestre 2027', '2027-01-01', '2027-03-31'),
              row('2e trimestre 2027', '2027-04-01', '2027-06-30'),
              row('3e trimestre 2027', '2027-07-01', '2027-09-30'),
              row('4e trimestre 2027', '2027-10-01', '2027-12-31'),
            ]}
          />
          <h3>Quelques usages</h3>
          <ul>
            <li><strong>France :</strong> vérifier un délai de rétractation ou un préavis de logement.</li>
            <li><strong>Suisse :</strong> compter les jours d&apos;un délai de résiliation, souvent fixé en mois entiers.</li>
            <li><strong>Québec :</strong> planifier un avis de non-renouvellement de bail.</li>
          </ul>
          <p>
            Un délai légal obéit à ses propres règles sur le jour de départ, le jour de fin et les jours fériés. Pour une échéance
            importante, vérifiez le texte applicable ou demandez conseil.
          </p>
        </>
      }
    />
  );
}
