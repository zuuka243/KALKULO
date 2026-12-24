import { RefTable, ToolLayout } from '@/components/ToolLayout';
import { PercentCalculator } from '@/components/tools/PercentCalculator';
import { discount } from '@/lib/calc/percent';
import { formatMoney, formatNumber } from '@/lib/format';
import { toolMetadata, type Faq } from '@/lib/seo';
import { getTool } from '@/lib/tools';

const tool = getTool('calculateur-pourcentage');
export const metadata = toolMetadata(tool);

const PRICES = [25, 50, 80, 120, 200];
const rows = PRICES.map((p) => [formatNumber(p), ...[10, 20, 30, 50].map((r) => formatNumber(discount(p, r).final, 2))]);

const faqs: Faq[] = [
  {
    question: 'Pourquoi une hausse de 20 % puis une baisse de 20 % ne redonne-t-elle pas le même prix ?',
    answer:
      'Les deux pourcentages ne portent pas sur la même base. 100 augmenté de 20 % donne 120. Une baisse de 20 % sur 120 retire 24, ce qui donne 96. Pour revenir à 100, il faut une baisse de 16,67 %.',
  },
  {
    question: 'Comment additionner deux remises successives ?',
    answer:
      "On ne les additionne pas, on les applique l'une après l'autre. Une remise de 30 %, puis de 20 % supplémentaires, revient à multiplier le prix par 0,70 puis par 0,80, soit 0,56. La remise totale est de 44 %, et non de 50 %.",
  },
  {
    question: 'Quelle est la différence entre un pourcentage et un point de pourcentage ?',
    answer:
      "Un taux qui passe de 2 % à 3 % augmente d'un point de pourcentage. En valeur relative, il augmente de 50 %. Les deux affirmations sont justes, mais elles ne disent pas la même chose.",
  },
  {
    question: 'Comment calculer un pourcentage de tête ?',
    answer:
      "Partez de 10 % : il suffit de décaler la virgule d'un rang. Pour 80, 10 % font 8, donc 5 % font 4 et 15 % font 12. Vous pouvez aussi inverser les nombres : 4 % de 75 est égal à 75 % de 4, soit 3.",
  },
];

export default function Page() {
  return (
    <ToolLayout
      tool={tool}
      calculator={<PercentCalculator />}
      faqs={faqs}
      howItWorks={
        <>
          <p>
            Un pourcentage est une fraction de 100 : 15 % signifie 15 pour 100, soit 0,15. Trois questions reviennent sans cesse,
            et chacune a sa formule.
          </p>
          <h3>Calculer X % d&apos;une valeur</h3>
          <p className="formula">Résultat = valeur × X ÷ 100</p>
          <p>Pour 15 % de 80, on calcule 80 × 15 ÷ 100, ce qui donne 12.</p>
          <h3>Mesurer une variation</h3>
          <p className="formula">Variation = (arrivée − départ) ÷ départ × 100</p>
          <p>
            Un résultat positif indique une hausse, un résultat négatif une baisse. La valeur de départ sert toujours de référence :
            c&apos;est l&apos;erreur la plus courante, et elle change complètement le résultat.
          </p>
          <h3>Appliquer une remise</h3>
          <p className="formula">Prix final = prix d&apos;origine × (1 − remise ÷ 100)</p>
          <p>Avec 30 % de remise, vous payez 70 % du prix. Un article à 60 revient donc à 42.</p>
        </>
      }
      examples={
        <>
          <ul>
            <li><strong>France :</strong> pendant les soldes, un manteau à {formatMoney(140, 'EUR')} remisé de 40 % coûte {formatMoney(discount(140, 40).final, 'EUR')}.</li>
            <li><strong>Suisse :</strong> un loyer qui passe de {formatMoney(1800, 'CHF')} à {formatMoney(1854, 'CHF')} augmente de 3 %.</li>
            <li><strong>Québec :</strong> un pourboire de 15 % sur une addition de {formatMoney(64, 'CAD')} avant taxes représente {formatMoney(9.6, 'CAD')}.</li>
          </ul>
          <RefTable caption="Prix à payer après remise" head={['Prix', '−10 %', '−20 %', '−30 %', '−50 %']} rows={rows} />
          <p>
            Au Québec, la remise d&apos;un commerçant s&apos;applique avant les taxes : calculez d&apos;abord le prix réduit, puis
            ajoutez la TPS et la TVQ. En France, en Suisse et en Belgique, le prix affiché comprend déjà la TVA, et la remise porte
            directement sur ce montant.
          </p>
          <p>
            Dans un tableur, la même logique s&apos;écrit <strong>=(B1-A1)/A1</strong> pour une variation, avec la cellule au
            format pourcentage.
          </p>
        </>
      }
    />
  );
}
