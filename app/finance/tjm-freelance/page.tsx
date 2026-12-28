import Link from 'next/link';
import { RefTable, ToolLayout } from '@/components/ToolLayout';
import { FreelanceCalculator } from '@/components/tools/FreelanceCalculator';
import { MICRO, freelanceNet, revenueForNet, type FreelanceStatus } from '@/lib/calc/freelance';
import { formatMoney, formatPercent, type Currency } from '@/lib/format';
import { toolMetadata, type Faq } from '@/lib/seo';
import { getTool } from '@/lib/tools';

const tool = getTool('tjm-freelance');
export const metadata = toolMetadata(tool);

const money = (n: number, c: Currency = 'EUR') => formatMoney(n, c, 0);
const rate = (status: FreelanceStatus, net: number, expenses: number, days: number) => Math.ceil(revenueForNet(status, net, expenses) / days);
const netRow = (label: string, status: FreelanceStatus, revenue: number, expenses: number, c: Currency) => {
  const r = freelanceNet(status, revenue, expenses);
  return [label, money(revenue, c), money(r.contributions, c), money(r.net, c)];
};

const faqs: Faq[] = [
  {
    question: 'Combien de jours peut-on facturer par an ?',
    answer:
      "Une année compte environ 220 jours de travail après les week-ends, les congés et les jours fériés. La prospection, la comptabilité, la formation et les périodes creuses en prennent une bonne part. Prévoyez 130 à 160 jours facturés, moins la première année.",
  },
  {
    question: 'Le TJM se donne-t-il hors taxes ou toutes taxes comprises ?',
    answer:
      "Hors taxes entre entreprises. Si vous facturez la TVA, la TPS ou la TVQ, elle s'ajoute au tarif et vous la reversez à l'État. Elle ne fait donc pas partie de votre revenu.",
  },
  {
    question: 'Pourquoi le revenu affiché est-il avant impôt ?',
    answer:
      "L'impôt sur le revenu dépend de tout le foyer : autres salaires, enfants, déductions. Deux freelances au même tarif peuvent payer des montants très différents. Gardez une provision et estimez votre impôt à part.",
  },
  {
    question: 'EURL ou SASU : pourquoi un tel écart de cotisations ?',
    answer:
      "En EURL, la gérance majoritaire relève des indépendants, avec des cotisations d'environ 45 % du revenu net. En SASU, la présidence est assimilée salariée, avec près de 80 % du net versé en salaire. La protection diffère aussi, et une SASU peut verser des dividendes, que ce calcul ne simule pas.",
  },
  {
    question: 'Faut-il baisser son tarif pour une longue mission ?',
    answer:
      "Une remise modérée peut se justifier, car la mission réduit le temps de prospection. Calculez d'abord votre tarif minimum avec le nombre de jours réellement garantis, puis ne descendez pas en dessous.",
  },
];

export default function Page() {
  return (
    <ToolLayout
      tool={tool}
      calculator={<FreelanceCalculator />}
      offer="invoicing"
      faqs={faqs}
      howItWorks={
        <>
          <p>
            Le TJM, ou taux journalier moyen, est le prix d&apos;une journée de travail facturée. L&apos;outil fonctionne dans les deux
            sens : il transforme un tarif en revenu net, ou il part du revenu que vous voulez pour trouver le tarif à demander.
          </p>
          <p className="formula">Revenu net = TJM × jours facturés − frais − cotisations</p>
          <p>
            Dans l&apos;autre sens, l&apos;outil cherche le chiffre d&apos;affaires qui laisse exactement le revenu souhaité, puis le divise
            par vos jours facturés et arrondit à l&apos;unité supérieure.
          </p>
          <h3>Les cotisations selon le statut</h3>
          <ul>
            <li>
              <strong>Micro-entreprise</strong> : un pourcentage du chiffre d&apos;affaires, soit {formatPercent(MICRO.liberal.rate)} en
              libéral, {formatPercent(MICRO.services.rate)} pour les autres services et {formatPercent(MICRO.vente.rate)} pour la vente.
              Vos frais réels ne réduisent pas les cotisations.
            </li>
            <li>
              <strong>EURL et SASU</strong> : un ordre de grandeur, 45 % et 80 % du revenu net, en supposant que tout le bénéfice est versé
              en rémunération.
            </li>
            <li>
              <strong>Raison individuelle suisse</strong> : 10 % d&apos;AVS, AI et APG à partir de {money(60_500, 'CHF')} de revenu, avec un
              taux dégressif en dessous. Le 2e pilier est facultatif et n&apos;est pas déduit.
            </li>
            <li>
              <strong>Sàrl</strong> : vous êtes salarié ou salariée de votre société. L&apos;outil retire les deux parts de cotisations, y
              compris la prévoyance professionnelle.
            </li>
            <li>
              <strong>Québec</strong> : les deux parts du RRQ et la cotisation RQAP des autonomes. Pour une société, tout le bénéfice est
              versé en salaire, avec les cotisations de l&apos;employeur et sans assurance-emploi.
            </li>
          </ul>
        </>
      }
      examples={
        <>
          <p>
            Une personne en micro-entreprise libérale veut {money(3000)} nets par mois, a {money(6000)} de frais par an et facture
            140 jours. Il lui faut <strong>{money(revenueForNet('fr-micro', 36_000, 6000))}</strong> de chiffre d&apos;affaires, soit
            un tarif d&apos;au moins <strong>{money(rate('fr-micro', 36_000, 6000, 140))}</strong> par jour. Diviser simplement{' '}
            {money(3000)} par 20 jours donnerait {money(150)} : c&apos;est l&apos;erreur la plus fréquente, et elle coûte cher.
          </p>
          <RefTable
            caption="TJM minimum en micro-entreprise libérale, avec 6 000 € de frais par an"
            head={['Net souhaité par mois', '120 jours', '140 jours', '160 jours']}
            rows={[2000, 2500, 3000, 4000].map((n) => [money(n), ...[120, 140, 160].map((d) => money(rate('fr-micro', n * 12, 6000, d)))])}
          />
          <p>
            Passer de 140 à 120 jours facturés augmente nettement le tarif nécessaire. Avant de fixer un prix, comptez donc vos jours
            avec prudence.
          </p>
          <h3>Le même chiffre d&apos;affaires selon le statut</h3>
          <RefTable
            caption="Revenu net annuel avant impôt, avec 10 000 de frais dans la monnaie locale"
            head={['Statut', "Chiffre d'affaires", 'Cotisations', 'Revenu net']}
            rows={[
              netRow('Micro-entreprise', 'fr-micro', 80_000, 10_000, 'EUR'),
              netRow('EURL', 'fr-eurl', 80_000, 10_000, 'EUR'),
              netRow('SASU, tout en salaire', 'fr-sasu', 80_000, 10_000, 'EUR'),
              netRow('Raison individuelle (Suisse)', 'ch-raison', 120_000, 10_000, 'CHF'),
              netRow('Sàrl (Suisse)', 'ch-sarl', 120_000, 10_000, 'CHF'),
              netRow('Travailleur autonome (Québec)', 'qc-autonome', 90_000, 10_000, 'CAD'),
              netRow('Incorporé (Québec)', 'qc-inc', 90_000, 10_000, 'CAD'),
            ]}
          />
          <p>
            Le net le plus élevé n&apos;est pas toujours le meilleur choix. Des cotisations plus fortes financent souvent une meilleure
            retraite ou des indemnités en cas de maladie. La micro-entreprise devient moins intéressante quand vos frais réels sont élevés.
          </p>
          <h3>Vérifier son tarif en quatre étapes</h3>
          <ul>
            <li>Notez le revenu net dont vous avez besoin, impôt compris.</li>
            <li>Additionnez les frais annuels : matériel, logiciels, assurance, comptabilité, déplacements.</li>
            <li>Estimez les jours facturés, puis retirez-en 10 % par sécurité.</li>
            <li>Comparez le tarif obtenu aux prix du marché pour votre métier et votre expérience.</li>
          </ul>
          <p>
            Si le marché paie moins que votre minimum, agissez sur les frais, la spécialisation ou le nombre de jours, plutôt que de
            travailler à perte. Notre guide{' '}
            <Link href="/blog/calculer-tjm-freelance-france-suisse-quebec/">comment fixer son TJM en freelance</Link> détaille chaque étape.
          </p>
          <h3>Les erreurs qui coûtent le plus cher</h3>
          <ul>
            <li>
              <strong>Diviser un ancien salaire par 220 jours.</strong> Un salaire inclut les congés payés, une partie des cotisations et le
              matériel. En indépendant, tout cela sort de votre tarif.
            </li>
            <li>
              <strong>Confondre chiffre d&apos;affaires et revenu.</strong> L&apos;argent qui arrive sur le compte contient les cotisations, les
              taxes et l&apos;impôt des mois suivants. Mettez cette part de côté dès l&apos;encaissement.
            </li>
            <li>
              <strong>Oublier les périodes sans mission.</strong> Une réserve de trois mois de dépenses évite d&apos;accepter un tarif trop bas
              dans l&apos;urgence.
            </li>
            <li>
              <strong>Garder le même prix pendant des années.</strong> Les cotisations et les frais augmentent : refaites ce calcul une fois
              par an.
            </li>
          </ul>
        </>
      }
    />
  );
}
