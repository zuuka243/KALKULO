import Link from 'next/link';
import { RefTable, ToolLayout } from '@/components/ToolLayout';
import { RentOrBuyCalculator } from '@/components/tools/RentOrBuyCalculator';
import { computeRentOrBuy, type RentOrBuyInput } from '@/lib/calc/rent-or-buy';
import { formatMoney } from '@/lib/format';
import { toolMetadata, type Faq } from '@/lib/seo';
import { getTool } from '@/lib/tools';

const tool = getTool('louer-ou-acheter');
export const metadata = toolMetadata(tool);

const eur = (n: number) => formatMoney(n, 'EUR', 0);
const base: RentOrBuyInput = {
  price: 250_000, feeRate: 0.08, deposit: 50_000, annualRate: 0.034, years: 25, insuranceRate: 0.003,
  ownerCosts: 2800, rent: 1050, rentGrowth: 0.015, savingsRate: 0.03, priceGrowth: 0.01, saleFeeRate: 0.05,
};
const run = (change: Partial<RentOrBuyInput>) => computeRentOrBuy({ ...base, ...change });
const point = (change: Partial<RentOrBuyInput>) => {
  const y = run(change).breakEven;
  return y ? `${y} ans` : 'Plus de 30 ans';
};
const result = run({});

const faqs: Faq[] = [
  {
    question: "Qu'est-ce que le point mort entre louer et acheter ?",
    answer:
      "C'est la première année où la personne qui a acheté possède un patrimoine plus élevé que celle qui a loué et placé la différence. Si vous pensez déménager avant cette date, louer est en général le meilleur choix financier.",
  },
  {
    question: 'Un loyer, est-ce de l’argent perdu ?',
    answer:
      "Pas plus que les intérêts, l'assurance, la taxe foncière, l'entretien et les frais de notaire. Ces dépenses ne construisent aucun patrimoine non plus. La bonne comparaison oppose toutes les dépenses à fonds perdus des deux solutions.",
  },
  {
    question: 'Quelle hausse des prix faut-il choisir ?',
    answer:
      "Personne ne la connaît. Faites au moins trois essais : 0 %, 1 % et 2 % par an. Si acheter reste gagnant à 0 % sur la durée prévue, le projet est solide. S'il faut 3 % ou plus, il repose sur un pari.",
  },
  {
    question: 'Pourquoi le rendement de l’épargne change-t-il le résultat ?',
    answer:
      "En louant, vous gardez votre apport et vous pouvez le placer. Plus ce placement rapporte, plus la location devient avantageuse. Indiquez un rendement net d'impôt et de frais, et réaliste pour le risque que vous acceptez.",
  },
  {
    question: 'Que se passe-t-il si je ne place pas la différence ?',
    answer:
      "L'avantage de la location disparaît en grande partie. Le remboursement du capital est une épargne forcée : il profite aux personnes qui ne mettraient pas la même somme de côté chaque mois. Tenez compte de vos habitudes réelles.",
  },
];

export default function Page() {
  return (
    <ToolLayout
      tool={tool}
      calculator={<RentOrBuyCalculator />}
      offer="credit"
      faqs={faqs}
      howItWorks={
        <>
          <p>
            Le simulateur suit deux foyers identiques. Ils disposent du même apport et dépensent la même somme chaque année. Le premier
            achète. Le second loue le même type de logement et place ce qu&apos;il économise. L&apos;outil compare ensuite leur patrimoine,
            année après année, pendant 30 ans.
          </p>
          <h3>Le foyer qui achète</h3>
          <p className="formula">Patrimoine = valeur du bien − frais de revente − capital restant dû</p>
          <p>
            Il paie les frais d&apos;achat, la mensualité, la taxe foncière, l&apos;entretien et les charges réservées aux propriétaires. La
            valeur du bien évolue au rythme que vous choisissez. Les frais de revente comptent aussi, car un logement n&apos;est disponible
            en argent qu&apos;une fois vendu.
          </p>
          <h3>Le foyer qui loue</h3>
          <p className="formula">Patrimoine = apport placé + différence de dépense placée chaque année</p>
          <p>
            Il conserve son apport et le place. Si acheter coûte plus cher que louer cette année-là, il ajoute la différence à son
            épargne. Si le loyer devient plus élevé, c&apos;est l&apos;autre foyer qui place l&apos;écart. Aucun des deux n&apos;est donc
            avantagé par une dépense oubliée.
          </p>
          <h3>Le point mort</h3>
          <p>
            Au départ, l&apos;achat est toujours en retard, à cause des frais de notaire ou de mutation. Il se rattrape ensuite, à mesure que
            le prêt est remboursé. Le <strong>point mort</strong> est la première année où il passe devant. Comparez-la à la durée pendant
            laquelle vous pensez vraiment rester.
          </p>
        </>
      }
      examples={
        <>
          <p>
            Prenons un appartement à {eur(250_000)}, avec 8 % de frais, {eur(50_000)} d&apos;apport et un prêt sur 25 ans à 3,4 %. La
            mensualité est de {eur(result.monthlyPayment)}, assurance comprise, et le même logement se loue {eur(1050)}. Avec une hausse
            des prix de 1 % par an et une épargne placée à 3 %, l&apos;achat devient gagnant au bout de{' '}
            <strong>{result.breakEven} ans</strong>.
          </p>
          <RefTable
            caption="Patrimoine net selon la durée, dans cet exemple"
            head={['Durée', 'En achetant', 'En louant', 'Écart']}
            rows={[5, 10, 15, 20].map((y) => {
              const r = result.rows[y - 1]!;
              return [`${y} ans`, eur(r.owner), eur(r.tenant), eur(r.owner - r.tenant)];
            })}
          />
          <h3>Ce qui fait bouger le résultat</h3>
          <p>Le tableau suivant ne modifie qu&apos;une hypothèse à la fois. Il montre à quel point une prévision peut tout changer.</p>
          <RefTable
            caption="Point mort selon l'hypothèse modifiée"
            head={['Hypothèse', 'Point mort']}
            rows={[
              ['Prix stables (0 % par an)', point({ priceGrowth: 0 })],
              ['Prix en hausse de 1 % par an', point({})],
              ['Prix en hausse de 2 % par an', point({ priceGrowth: 0.02 })],
              [`Loyer de ${eur(850)} au lieu de ${eur(1050)}`, point({ rent: 850 })],
              ['Épargne placée à 5 %', point({ savingsRate: 0.05 })],
              ['Prêt à 4,5 %', point({ annualRate: 0.045 })],
            ]}
          />
          <h3>Des réalités différentes selon le pays</h3>
          <p>
            En <strong>France</strong>, les frais d&apos;achat sont élevés dans l&apos;ancien, environ 7 à 8 % du prix : un achat pour
            deux ou trois ans est rarement rentable. En <strong>Suisse</strong>, les prix sont élevés par rapport aux loyers et
            l&apos;hypothèque n&apos;est souvent remboursée qu&apos;en partie. Notre calcul suppose un remboursement complet : la dépense
            mensuelle affichée y est donc plus haute que dans la pratique. Au <strong>Québec</strong>, les droits de mutation sont plus
            faibles, mais les taxes municipale et scolaire et l&apos;entretien d&apos;une maison pèsent chaque année.
          </p>
          <h3>Ce que le calcul ne mesure pas</h3>
          <p>
            La liberté de déménager, la stabilité pour les enfants, le plaisir d&apos;aménager son logement ou le risque de travaux
            imprévus n&apos;ont pas de prix dans le tableau. L&apos;impôt sur la valeur locative en Suisse et la fiscalité de votre épargne
            peuvent aussi modifier le résultat. Pour la méthode détaillée, lisez notre guide{' '}
            <Link href="/blog/acheter-ou-louer-residence-principale-2026/">acheter ou louer sa résidence principale</Link>.
          </p>
          <h3>Bien remplir le simulateur</h3>
          <ul>
            <li>
              <strong>Comparez des logements équivalents.</strong> Opposer un studio loué à une maison achetée mesure surtout un changement
              de confort, pas l&apos;intérêt de l&apos;achat.
            </li>
            <li>
              <strong>N&apos;oubliez pas l&apos;entretien.</strong> Prévoyez chaque année environ 1 % du prix pour une maison, un peu moins
              pour un appartement récent, en plus de la taxe foncière.
            </li>
            <li>
              <strong>Laissez de côté les charges communes.</strong> L&apos;eau, le chauffage ou l&apos;ascenseur se paient dans les deux
              cas : les ajouter d&apos;un seul côté fausserait la comparaison.
            </li>
            <li>
              <strong>Utilisez un vrai loyer.</strong> Cherchez trois annonces comparables dans le même quartier et prenez la valeur du
              milieu.
            </li>
          </ul>
          <p>
            Refaites ensuite le calcul avec une hypothèse défavorable : des prix stables et une revente plus rapide que prévu. Si la perte
            possible vous paraît supportable, vous pouvez décider sereinement.
          </p>
        </>
      }
    />
  );
}
