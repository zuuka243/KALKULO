import { RefTable, ToolLayout } from '@/components/ToolLayout';
import { LoanCalculator } from '@/components/tools/LoanCalculator';
import { computeLoan, type Compounding } from '@/lib/calc/loan';
import { formatMoney, type Currency } from '@/lib/format';
import { toolMetadata, type Faq } from '@/lib/seo';
import { getTool } from '@/lib/tools';

const tool = getTool('pret-immobilier');
export const metadata = toolMetadata(tool);

const loan = (principal: number, annualRate: number, years: number, compounding: Compounding = 'monthly') =>
  computeLoan({ principal, annualRate, years, insuranceRate: 0, compounding });

const DURATIONS = [15, 20, 25, 30];
const durationRows = DURATIONS.map((y) => {
  const r = loan(200_000, 0.035, y);
  return [`${y} ans`, formatMoney(r.payment, 'EUR', 0), formatMoney(r.totalInterest, 'EUR', 0)];
});

const countryRow = (name: string, principal: number, rate: number, years: number, currency: Currency, c?: Compounding) => {
  const r = loan(principal, rate, years, c);
  return [
    name,
    formatMoney(principal, currency, 0),
    `${String(rate * 100).replace('.', ',')} % sur ${years} ans`,
    formatMoney(r.payment, currency, 0),
  ];
};

const short = loan(200_000, 0.035, 20);
const long = loan(200_000, 0.035, 25);
const eur = (n: number) => formatMoney(n, 'EUR', 0);

const faqs: Faq[] = [
  {
    question: 'Pourquoi paie-t-on surtout des intérêts au début du prêt ?',
    answer:
      "Les intérêts se calculent chaque mois sur le capital restant dû. Il est maximal au départ : la part d'intérêts l'est donc aussi. Elle diminue ensuite à chaque mensualité, au profit du capital remboursé.",
  },
  {
    question: "L'assurance emprunteur est-elle obligatoire ?",
    answer:
      "En France, la loi ne l'impose pas, mais les banques l'exigent presque toujours, et vous pouvez choisir un autre assureur que le leur. Au Québec, l'assurance vie hypothécaire est facultative. À ne pas confondre avec l'assurance prêt hypothécaire, exigée en général quand la mise de fonds est inférieure à 20 %.",
  },
  {
    question: 'Pourquoi le résultat diffère-t-il pour le Québec à taux égal ?',
    answer:
      "Au Canada, le taux des prêts hypothécaires fixes est généralement capitalisé deux fois par an, et non chaque mois. Le taux mensuel équivalent est donc un peu plus bas, et la mensualité aussi. L'outil applique cette règle dans l'onglet Québec.",
  },
  {
    question: 'Quels frais ne sont pas inclus dans cette simulation ?',
    answer:
      "Les frais de notaire ou de mutation, les frais de dossier, la garantie, les taxes foncières et les charges de copropriété ne sont pas comptés. Pour comparer des offres françaises, appuyez-vous sur le TAEG, qui réunit les frais obligatoires du crédit.",
  },
];

export default function Page() {
  return (
    <ToolLayout
      tool={tool}
      calculator={<LoanCalculator />}
      offer="credit"
      faqs={faqs}
      howItWorks={
        <>
          <p>
            Le simulateur calcule un prêt amortissable à taux fixe et à mensualités constantes. Chaque mois, vous payez les intérêts
            dus sur le capital restant, et le reste de la mensualité rembourse ce capital.
          </p>
          <p className="formula">Mensualité = C × t ÷ (1 − (1 + t)⁻ⁿ)</p>
          <ul>
            <li><strong>C</strong> est le capital emprunté.</li>
            <li><strong>t</strong> est le taux mensuel : le taux annuel divisé par 12 en France et en Suisse.</li>
            <li><strong>n</strong> est le nombre de mensualités, soit 240 pour un prêt de 20 ans.</li>
          </ul>
          <p>
            L&apos;assurance s&apos;ajoute à cette mensualité. Elle est calculée ici sur le capital initial, la formule la plus
            courante des contrats de groupe : son montant reste donc identique pendant toute la durée du prêt.
          </p>
          <p>
            Le <strong>coût total du crédit</strong> additionne les intérêts et l&apos;assurance. C&apos;est ce que vous payez en plus
            de la somme empruntée.
          </p>
        </>
      }
      examples={
        <>
          <p>
            La durée pèse souvent plus lourd que le taux. Pour {eur(200_000)} à 3,5 %, passer de 20 à 25 ans allège la mensualité de{' '}
            <strong>{eur(short.payment - long.payment)}</strong>, mais ajoute{' '}
            <strong>{eur(long.totalInterest - short.totalInterest)}</strong> d&apos;intérêts.
          </p>
          <RefTable caption="Prêt de 200 000 € à 3,5 %, hors assurance" head={['Durée', 'Mensualité', 'Intérêts totaux']} rows={durationRows} />
          <RefTable
            caption="Exemples par pays, hors assurance (taux fictifs)"
            head={['Pays', 'Montant', 'Conditions', 'Mensualité']}
            rows={[
              countryRow('France', 250_000, 0.035, 25, 'EUR'),
              countryRow('Suisse', 600_000, 0.02, 25, 'CHF'),
              countryRow('Québec', 400_000, 0.045, 25, 'CAD', 'semiannual'),
            ]}
          />
          <h3>Des usages différents selon le pays</h3>
          <p>
            En <strong>France</strong>, le taux est le plus souvent fixe jusqu&apos;à la fin du prêt, et la durée ne dépasse
            généralement pas 25 ans. En <strong>Suisse</strong>, on ne rembourse souvent qu&apos;une partie de l&apos;hypothèque : la
            simulation d&apos;un remboursement complet donne alors une mensualité supérieure à la réalité. Au{' '}
            <strong>Québec</strong>, le taux est fixé pour un terme, souvent de 5 ans, puis renégocié. Le calcul suppose qu&apos;il
            reste le même pendant tout l&apos;amortissement.
          </p>
        </>
      }
    />
  );
}
