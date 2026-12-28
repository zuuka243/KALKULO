import { RefTable, ToolLayout } from '@/components/ToolLayout';
import { RentalCalculator } from '@/components/tools/RentalCalculator';
import { computeRental, type RentalInput } from '@/lib/calc/rental';
import { formatMoney, formatPercent } from '@/lib/format';
import { toolMetadata, type Faq } from '@/lib/seo';
import { getTool } from '@/lib/tools';

const tool = getTool('rentabilite-locative');
export const metadata = toolMetadata(tool);

const eur = (n: number) => formatMoney(n, 'EUR', 0);
const base: RentalInput = {
  price: 150_000, fees: 12_000, works: 0, rent: 750, vacancy: 0.04, propertyTax: 900, charges: 600, insurance: 350, management: 1130, loanPayment: 854,
};
const r = computeRental(base);
const scenario = (label: string, change: Partial<RentalInput>) => {
  const s = computeRental({ ...base, ...change });
  return [label, formatPercent(s.grossYield ?? 0, 1), formatPercent(s.netYield ?? 0, 1), eur(s.monthlyCashflow)];
};

const faqs: Faq[] = [
  {
    question: 'Quelle est une bonne rentabilité locative ?',
    answer:
      "Il n'existe pas de seuil valable partout. Un rendement brut élevé accompagne souvent un marché plus risqué : loyers impayés, vacance longue, revente difficile. Comparez surtout la rentabilité nette au taux de votre crédit et au rendement d'un placement sans gestion.",
  },
  {
    question: 'Un cashflow négatif est-il forcément mauvais ?',
    answer:
      "Non, car une partie de la mensualité rembourse le capital et augmente votre patrimoine. Il faut en revanche pouvoir verser la différence chaque mois pendant des années, même en cas de travaux ou de perte de revenu.",
  },
  {
    question: 'Pourquoi le calcul ignore-t-il les impôts ?',
    answer:
      "La fiscalité dépend du pays, du régime choisi, du bien loué vide ou meublé et de vos autres revenus. Le même appartement peut donner des résultats très différents. L'outil s'arrête avant l'impôt pour rester exact et comparable.",
  },
  {
    question: 'Quel taux de vacance faut-il prévoir ?',
    answer:
      "Comptez 4 % pour un logement très demandé, soit deux semaines par an, et 8 % pour un mois vide. Pour une petite surface à forte rotation ou une ville peu demandée, essayez 10 % ou plus.",
  },
  {
    question: 'Que sont les charges non récupérables ?',
    answer:
      "Ce sont les charges de copropriété que vous ne pouvez pas demander à la personne qui loue : honoraires du syndic, gros entretien, assurance de l'immeuble. Le détail figure dans le décompte annuel de la copropriété.",
  },
];

export default function Page() {
  return (
    <ToolLayout
      tool={tool}
      calculator={<RentalCalculator />}
      offer="credit"
      faqs={faqs}
      howItWorks={
        <>
          <p>
            Un investissement locatif se juge avec trois chiffres. Chacun répond à une question différente, et le premier, celui des
            annonces, est aussi le plus flatteur.
          </p>
          <h3>La rentabilité brute</h3>
          <p className="formula">Rentabilité brute = loyer annuel hors charges ÷ prix d&apos;achat</p>
          <p>
            Elle sert à trier rapidement des annonces. Elle oublie les frais d&apos;achat, les charges, la taxe foncière et les périodes sans
            locataire : ne prenez jamais une décision avec elle seule.
          </p>
          <h3>La rentabilité nette de charges</h3>
          <p className="formula">Rentabilité nette = (loyers − vacance − charges) ÷ (prix + frais + travaux)</p>
          <p>
            Elle tient compte de tout ce que vous dépensez pour acheter et louer le bien. C&apos;est elle qui permet de comparer deux
            logements, ou un logement et un autre placement.
          </p>
          <h3>Le cashflow mensuel</h3>
          <p className="formula">Cashflow = revenu net de charges ÷ 12 − mensualité du crédit</p>
          <p>
            Il indique ce qui entre ou sort de votre compte chaque mois. Il dépend fortement de l&apos;apport et de la durée du prêt :
            un même bien peut avoir une bonne rentabilité et un cashflow négatif.
          </p>
          <p>
            Les trois résultats sont calculés <strong>avant impôt</strong>. Demandez conseil sur le régime fiscal une fois le projet
            sélectionné, car il peut changer le résultat final.
          </p>
        </>
      }
      examples={
        <>
          <p>
            Un appartement coûte {eur(150_000)}, plus {eur(12_000)} de frais. Il se loue {eur(750)} hors charges. La rentabilité brute est
            de <strong>{formatPercent(r.grossYield ?? 0, 1)}</strong>. Après {eur(r.vacancyLoss)} de vacance et {eur(r.expenses)} de taxe,
            charges, assurance et gestion, il reste {eur(r.netIncome)} par an, soit{' '}
            <strong>{formatPercent(r.netYield ?? 0, 1)} net</strong>. Avec une mensualité de {eur(854)}, il faut ajouter{' '}
            {eur(-r.monthlyCashflow)} par mois.
          </p>
          <RefTable
            caption="Le même bien, en changeant un seul élément"
            head={['Scénario', 'Brute', 'Nette', 'Cashflow mensuel']}
            rows={[
              scenario('Situation de départ', {}),
              scenario('Prix négocié de 10 %', { price: 135_000 }),
              scenario('Loyer augmenté de 100 €', { rent: 850 }),
              scenario('Un mois vide par an', { vacancy: 1 / 12 }),
              scenario('Gestion par vos soins', { management: 500 }),
              scenario('Achat comptant', { loanPayment: 0 }),
            ]}
          />
          <p>
            Négocier le prix améliore les deux rentabilités, mais ce tableau garde la même mensualité : en réalité, un prix plus bas
            réduit aussi le prêt. L&apos;achat comptant ne change pas la rentabilité, seulement le cashflow.
          </p>
          <h3>Les postes le plus souvent oubliés</h3>
          <ul>
            <li><strong>Les frais d&apos;agence et de garantie</strong>, qui s&apos;ajoutent aux frais de notaire.</li>
            <li><strong>Les travaux de copropriété votés</strong> avant la vente ou à venir : lisez les trois derniers procès-verbaux.</li>
            <li><strong>Le remplacement des équipements</strong> : chaudière, électroménager, peinture entre deux locations.</li>
            <li><strong>La performance énergétique</strong> : en France, un logement trop mal classé ne peut plus être loué.</li>
          </ul>
          <h3>France, Suisse, Québec : ce qui change</h3>
          <p>
            En <strong>France</strong>, l&apos;assurance propriétaire non occupant, dite PNO, couvre le bien entre deux locations et la taxe
            foncière reste à votre charge. En <strong>Suisse</strong>, l&apos;impôt foncier n&apos;existe pas dans tous les cantons : indiquez
            0 s&apos;il ne s&apos;applique pas. Les loyers y sont encadrés par un taux de référence. Au <strong>Québec</strong>, les taxes
            municipale et scolaire pèsent lourd, et la hausse des loyers suit une méthode de calcul publiée par le Tribunal administratif du
            logement.
          </p>
          <p>
            Testez toujours un scénario pessimiste : un mois vide, un loyer plus bas de 5 % et {eur(1000)} de réparations. Si vous pouvez
            encore payer la différence, le projet est robuste.
          </p>
          <h3>Comment lire vos résultats</h3>
          <ul>
            <li>
              <strong>Rentabilité nette supérieure au taux du crédit</strong> : le bien rapporte plus que ne coûte l&apos;argent emprunté.
              L&apos;emprunt travaille alors en votre faveur.
            </li>
            <li>
              <strong>Rentabilité nette inférieure au taux</strong> : le projet repose surtout sur la hausse future du prix. C&apos;est un pari
              qu&apos;il faut accepter en connaissance de cause.
            </li>
            <li>
              <strong>Cashflow proche de zéro</strong> : le loyer finance presque tout, et vous construisez un patrimoine sans effort
              mensuel important.
            </li>
            <li>
              <strong>Grand écart entre brut et net</strong> : cherchez le poste responsable. Il s&apos;agit souvent de charges de copropriété
              trop lourdes ou d&apos;une taxe foncière élevée.
            </li>
          </ul>
          <p>
            Vérifiez enfin le loyer retenu. Une estimation trop optimiste fausse tous les résultats : appuyez-vous sur des biens
            réellement loués dans la même rue ou le même quartier.
          </p>
        </>
      }
    />
  );
}
