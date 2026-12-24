import { RefTable, ToolLayout } from '@/components/ToolLayout';
import { CompoundCalculator } from '@/components/tools/CompoundCalculator';
import { computeCompound, fireTarget } from '@/lib/calc/compound';
import { formatMoney, type Currency } from '@/lib/format';
import { toolMetadata, type Faq } from '@/lib/seo';
import { getTool } from '@/lib/tools';

const tool = getTool('interets-composes');
export const metadata = toolMetadata(tool);

const eur = (n: number) => formatMoney(n, 'EUR', 0);
const after = (years: number, monthly: number, annualRate: number, initial = 0) =>
  computeCompound({ initial, monthly, annualRate, years }).at(-1)!;

const rows = [10, 20, 30].map((y) => [
  `${y} ans`,
  eur(200 * 12 * y),
  ...[0.03, 0.05, 0.07].map((r) => eur(after(y, 200, r).total)),
]);

const fireRow = (country: string, monthly: number, currency: Currency) => [
  country,
  formatMoney(monthly, currency, 0),
  formatMoney(fireTarget(monthly), currency, 0),
];

const early = after(40, 200, 0.05);
const late = after(30, 200, 0.05);

const faqs: Faq[] = [
  {
    question: 'Quelle est la différence entre intérêts simples et intérêts composés ?',
    answer:
      "Les intérêts simples sont calculés uniquement sur la somme de départ. Les intérêts composés s'ajoutent au capital et produisent à leur tour des intérêts. Sur 1 000 € à 5 % pendant 10 ans, cela donne 1 500 € dans le premier cas et environ 1 629 € dans le second.",
  },
  {
    question: 'Que signifie FIRE ?',
    answer:
      "FIRE est l'abréviation de « Financial Independence, Retire Early ». L'idée est d'accumuler un capital suffisant pour couvrir ses dépenses avec les revenus de ses placements. La règle des 4 % sert de repère : 25 fois les dépenses annuelles.",
  },
  {
    question: 'La règle des 4 % est-elle fiable ?',
    answer:
      "C'est un repère, pas une garantie. Elle vient d'études sur les marchés américains, pour des retraites d'environ 30 ans. Une retraite plus longue, des frais élevés ou de mauvaises premières années peuvent justifier un taux de retrait plus prudent.",
  },
  {
    question: "Le calcul tient-il compte de l'inflation et des impôts ?",
    answer:
      "Non. Pour raisonner en pouvoir d'achat actuel, saisissez un rendement réel, c'est-à-dire diminué de l'inflation attendue. La fiscalité dépend du support : PEA ou assurance-vie en France, pilier 3a en Suisse, CELI ou REER au Québec.",
  },
];

export default function Page() {
  return (
    <ToolLayout
      tool={tool}
      calculator={<CompoundCalculator />}
      offer="savings"
      faqs={faqs}
      howItWorks={
        <>
          <p>
            Avec les intérêts composés, les gains de chaque période rejoignent le capital et rapportent à leur tour. La croissance
            est lente au début, puis elle accélère : c&apos;est le temps qui fait l&apos;essentiel du travail.
          </p>
          <p className="formula">Capital final = C × (1 + i)ⁿ + V × ((1 + i)ⁿ − 1) ÷ i</p>
          <ul>
            <li><strong>C</strong> est le capital initial et <strong>V</strong> le versement mensuel, effectué en fin de mois.</li>
            <li><strong>n</strong> est le nombre de mois.</li>
            <li><strong>i</strong> est le taux mensuel équivalent : (1 + taux annuel)^(1/12) − 1.</li>
          </ul>
          <p>
            Ce taux équivalent garantit que 12 mois de capitalisation redonnent exactement le rendement annuel saisi. Diviser
            simplement le taux par 12 gonflerait un peu le résultat.
          </p>
          <p>
            L&apos;<strong>objectif FIRE</strong> multiplie vos dépenses annuelles par 25, ce qui revient à retirer 4 % du capital la
            première année. L&apos;outil estime ensuite le temps nécessaire pour atteindre cette somme.
          </p>
        </>
      }
      examples={
        <>
          <p>
            Prenons 200 € par mois à 5 % par an. En commençant à 25 ans, on dispose de <strong>{eur(early.total)}</strong> à 65 ans.
            En commençant à 35 ans, on obtient <strong>{eur(late.total)}</strong>. Les dix années de décalage ne représentent que{' '}
            {eur(early.contributed - late.contributed)} de versements, mais {eur(early.total - late.total)} de capital final.
          </p>
          <RefTable caption="Épargner 200 € par mois, sans capital initial" head={['Durée', 'Versé', 'À 3 %', 'À 5 %', 'À 7 %']} rows={rows} />
          <RefTable
            caption="Capital FIRE selon les dépenses mensuelles"
            head={['Pays', 'Dépenses par mois', 'Capital visé']}
            rows={[fireRow('France', 2000, 'EUR'), fireRow('Suisse', 4500, 'CHF'), fireRow('Québec', 3000, 'CAD')]}
          />
          <p>
            Ces montants illustrent un rendement constant. Dans la réalité, un placement en actions varie fortement d&apos;une année
            à l&apos;autre et peut perdre de la valeur. Testez plusieurs taux, dont un scénario prudent, avant de fixer votre effort
            d&apos;épargne.
          </p>
        </>
      }
    />
  );
}
