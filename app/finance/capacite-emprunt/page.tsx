import { RefTable, ToolLayout } from '@/components/ToolLayout';
import { BorrowingCalculator } from '@/components/tools/BorrowingCalculator';
import { computeBorrowing, quebecMinDeposit, swissTheoreticalCost, type BorrowInput } from '@/lib/calc/borrowing';
import { formatMoney } from '@/lib/format';
import { toolMetadata, type Faq } from '@/lib/seo';
import { getTool } from '@/lib/tools';

const tool = getTool('capacite-emprunt');
export const metadata = toolMetadata(tool);

const eur = (n: number) => formatMoney(n, 'EUR', 0);
const chf = (n: number) => formatMoney(n, 'CHF', 0);
const cad = (n: number) => formatMoney(n, 'CAD', 0);

const france: BorrowInput = { country: 'FR', income: 4000, debts: 0, deposit: 0, years: 25, annualRate: 0.034, insuranceRate: 0.003, housingCosts: 0, feeRate: 0 };
const loanFor = (income: number, years: number, debts = 0) => eur(computeBorrowing({ ...france, income, years, debts }).loan);
const swiss = swissTheoreticalCost(1_000_000, 800_000);
const quebec = computeBorrowing({ ...france, country: 'QC', income: 100_000 / 12, annualRate: 0.045, housingCosts: 470, deposit: 200_000 });

const faqs: Faq[] = [
  {
    question: "Peut-on dépasser 35 % d'endettement en France ?",
    answer:
      "C'est possible, mais rare. Les banques peuvent s'écarter de la règle pour une part limitée de leurs nouveaux crédits, surtout pour l'achat d'une résidence principale. Elles réservent en général cette souplesse aux revenus élevés, avec un reste à vivre confortable.",
  },
  {
    question: 'Pourquoi la banque suisse calcule-t-elle avec un taux de 5 % ?',
    answer:
      "Pour vérifier que vous pourriez encore payer si les taux remontaient fortement. Ce taux théorique ne correspond pas à ce que vous payez : la mensualité réelle, calculée au taux de votre contrat, est souvent bien plus basse.",
  },
  {
    question: 'Quelle différence entre ABD et ATD au Québec ?',
    answer:
      "L'ABD, amortissement brut de la dette, ne compte que le logement : prêt, taxes, chauffage et moitié des frais de copropriété. L'ATD, amortissement total de la dette, y ajoute vos autres crédits. Les plafonds sont de 39 % et de 44 % du revenu brut pour un prêt assuré par la SCHL.",
  },
  {
    question: 'Quels revenus la banque retient-elle ?',
    answer:
      "Les revenus stables : salaires, retraites, et souvent la moyenne des deux ou trois dernières années pour une activité indépendante. Les primes irrégulières sont peu ou pas comptées. Les loyers perçus sont généralement retenus à environ 70 % en France.",
  },
  {
    question: 'Ce résultat garantit-il un prêt ?',
    answer:
      "Non. Il applique les règles générales. La banque examine aussi votre épargne, la stabilité de votre emploi, la tenue de vos comptes et la valeur du bien. Servez-vous du montant pour cadrer vos recherches, puis demandez une étude à plusieurs prêteurs.",
  },
];

export default function Page() {
  return (
    <ToolLayout
      tool={tool}
      calculator={<BorrowingCalculator />}
      offer="credit"
      faqs={faqs}
      howItWorks={
        <>
          <p>
            La capacité d&apos;emprunt est la somme maximale qu&apos;un prêteur accepte de vous avancer. Elle dépend surtout de la part de
            votre revenu qui peut servir au logement. Chaque pays fixe cette part à sa façon : l&apos;outil change donc de méthode selon
            l&apos;onglet choisi.
          </p>
          <h3>France : 35 % du revenu net, assurance comprise</h3>
          <p>
            Le Haut Conseil de stabilité financière limite les mensualités de crédit à <strong>35 % des revenus</strong> et la durée à
            25 ans, ou 27 ans avec des travaux importants ou un achat sur plan. L&apos;assurance emprunteur entre dans les 35 %. L&apos;outil
            retire vos autres crédits de cette enveloppe, puis cherche le prêt dont la mensualité correspond au reste.
          </p>
          <h3>Suisse : un tiers du revenu brut, avec un taux théorique</h3>
          <p>
            La banque suppose un taux de 5 %, ajoute 1 % du prix pour l&apos;entretien, puis l&apos;amortissement de la part du prêt qui
            dépasse les deux tiers de la valeur, sur 15 ans. Ce total ne doit pas dépasser environ <strong>un tiers du revenu brut</strong>.
            Il faut aussi 20 % de fonds propres, dont la moitié au moins hors 2e pilier. Le résultat affiché respecte les deux conditions
            et vous indique laquelle vous limite.
          </p>
          <h3>Québec : 39 % et 44 % du revenu brut, avec un test de résistance</h3>
          <p>
            Deux ratios s&apos;appliquent : 39 % pour le logement seul, 44 % avec les autres dettes. Le paiement est calculé à un taux
            d&apos;admissibilité, soit votre taux plus 2 points, avec un minimum de 5,25 %. La mise de fonds minimale est de 5 % sur les
            premiers {cad(500_000)}, puis de 10 % sur la suite. Elle passe à 20 % à partir de {cad(1_500_000)}.
          </p>
          <h3>Du prêt au budget</h3>
          <p className="formula">Budget total = prêt + apport = prix du bien + frais d&apos;achat</p>
          <p>
            L&apos;outil retire les frais du budget pour vous donner le <strong>prix du bien</strong> à viser. C&apos;est ce chiffre
            qu&apos;il faut comparer aux annonces, et non le montant du prêt.
          </p>
        </>
      }
      examples={
        <>
          <p>
            En France, à 3,4 % et 0,3 % d&apos;assurance, un foyer qui gagne {eur(4000)} nets par mois dispose de {eur(1400)} de
            mensualité. Sur 25 ans, il peut emprunter <strong>{loanFor(4000, 25)}</strong>. Avec un crédit auto de {eur(250)} par mois, le
            montant tombe à <strong>{loanFor(4000, 25, 250)}</strong> : solder un petit crédit avant de déposer un dossier peut donc
            faire une vraie différence.
          </p>
          <RefTable
            caption="Prêt maximal en France, sans autre crédit, à 3,4 % et 0,3 % d'assurance"
            head={['Revenu net mensuel', '15 ans', '20 ans', '25 ans']}
            rows={[2500, 3000, 4000, 5000, 6000].map((i) => [eur(i), loanFor(i, 15), loanFor(i, 20), loanFor(i, 25)])}
          />
          <h3>Un logement à {chf(1_000_000)} en Suisse</h3>
          <p>
            Avec {chf(800_000)} d&apos;hypothèque, la banque retient {chf(swiss.interest)} d&apos;intérêts, {chf(swiss.maintenance)}{' '}
            d&apos;entretien et {chf(swiss.amortization)} d&apos;amortissement. Il faut donc gagner environ{' '}
            <strong>{chf(Math.round((swiss.total * 3) / 1000) * 1000)} bruts par an</strong>, même si l&apos;intérêt réel est bien plus bas.
          </p>
          <h3>Un foyer à {cad(100_000)} au Québec</h3>
          <p>
            Avec {cad(470)} de taxes et de chauffage par mois et un taux de 4,5 % sur 25 ans, le prêt est limité à environ{' '}
            <strong>{cad(Math.round(quebec.loan / 1000) * 1000)}</strong>. Le calcul se fait à 6,5 %, mais le paiement réel serait de{' '}
            {cad(quebec.payment)} par mois.
          </p>
          <RefTable
            caption="Mise de fonds minimale au Québec"
            head={['Prix du logement', 'Mise de fonds', 'Part du prix']}
            rows={[400_000, 500_000, 700_000, 1_000_000, 1_500_000].map((p) => [cad(p), cad(quebecMinDeposit(p)), `${((quebecMinDeposit(p) / p) * 100).toFixed(1).replace('.', ',')} %`])}
          />
          <h3>Trois façons d&apos;augmenter votre capacité</h3>
          <ul>
            <li><strong>Rembourser les petits crédits</strong> : chaque mensualité supprimée libère directement de la place.</li>
            <li><strong>Allonger la durée</strong> : le prêt possible augmente, mais le coût total des intérêts aussi.</li>
            <li><strong>Comparer l&apos;assurance</strong> : en France, un contrat moins cher laisse davantage de place au prêt.</li>
          </ul>
          <p>
            Emprunter le maximum n&apos;est pas un objectif. Gardez une épargne de précaution après l&apos;achat, car les réparations, la
            taxe foncière et les charges ne sont pas couvertes par le prêt.
          </p>
          <h3>Préparer son dossier</h3>
          <p>
            Trois mois avant de rencontrer un prêteur, évitez les découverts et les nouveaux crédits à la consommation. Rassemblez vos
            bulletins de paie, vos avis d&apos;impôt et vos relevés de compte, puis faites au moins deux demandes : les règles sont
            proches, mais les taux et les frais varient.
          </p>
        </>
      }
    />
  );
}
