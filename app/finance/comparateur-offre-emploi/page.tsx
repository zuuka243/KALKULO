import Link from 'next/link';
import { RefTable, ToolLayout } from '@/components/ToolLayout';
import { JobOfferCalculator } from '@/components/tools/JobOfferCalculator';
import { LAMAL, computeOffer, type Family, type OfferCountry } from '@/lib/calc/job-offer';
import { CANTONS, type Canton } from '@/lib/calc/swiss-tax';
import { formatMoney, type Currency } from '@/lib/format';
import { toolMetadata, type Faq } from '@/lib/seo';
import { getTool } from '@/lib/tools';

const tool = getTool('comparateur-offre-emploi');
export const metadata = toolMetadata(tool);

const CURRENCY: Record<OfferCountry, Currency> = { FR: 'EUR', CH: 'CHF', QC: 'CAD' };
const NAME: Record<OfferCountry, string> = { FR: 'France', CH: 'Suisse (Genève)', QC: 'Québec' };
const offer = (country: OfferCountry, gross: number, family: Family = 'single', canton: Canton = 'GE') =>
  computeOffer({ country, gross, family, canton, executive: false });
const row = (country: OfferCountry, gross: number, family: Family = 'single') => {
  const r = offer(country, gross, family);
  const local = (n: number) => formatMoney(n, CURRENCY[country], 0);
  return [NAME[country], local(gross), local(r.net / 12), formatMoney(r.realNet / 12, 'EUR', 0)];
};
const OFFERS: [OfferCountry, number][] = [['FR', 45_000], ['CH', 90_000], ['QC', 75_000]];
const eur = (n: number) => formatMoney(n, 'EUR', 0);
const chf = (n: number, d = 0) => formatMoney(n, 'CHF', d);

const faqs: Faq[] = [
  {
    question: 'Pourquoi ne pas comparer au simple taux de change ?',
    answer:
      "Le change indique combien d'euros vous obtenez, pas ce que vous achetez sur place. Un loyer, un repas ou une coupe de cheveux coûte plus cher en Suisse qu'en France. La parité de pouvoir d'achat corrige cet écart de prix.",
  },
  {
    question: 'Le calcul convient-il à une personne frontalière ?',
    answer:
      "Pas directement. Une personne qui vit en France et travaille en Suisse dépense surtout aux prix français, et son impôt dépend du canton et de la convention fiscale. Regardez alors le net converti en euros, plutôt que le pouvoir d'achat local.",
  },
  {
    question: "Quel impôt l'outil applique-t-il en Suisse ?",
    answer:
      "Le barème officiel 2027 de l'impôt à la source du canton choisi, sans impôt ecclésiastique : barème A pour une personne seule, B pour un couple avec un seul revenu. L'impôt ordinaire peut différer selon la commune et vos déductions.",
  },
  {
    question: 'Les allocations familiales sont-elles comptées ?',
    answer:
      "Non. Elles dépendent de l'âge des enfants, du canton ou du revenu du foyer. Avec des enfants, ajoutez-les à la main au résultat de chaque pays, car elles peuvent changer le verdict quand les offres sont proches.",
  },
  {
    question: 'Que faut-il négocier en plus du salaire ?',
    answer:
      "Le nombre de semaines de congé, le télétravail, l'aide au déménagement, la caisse de pension, l'assurance complémentaire et la prise en charge du permis de travail. Une semaine de congé vaut environ 2 % du salaire annuel.",
  },
];

export default function Page() {
  return (
    <ToolLayout
      tool={tool}
      calculator={<JobOfferCalculator />}
      faqs={faqs}
      howItWorks={
        <>
          <p>
            Deux salaires bruts de pays différents ne se comparent pas directement. Les cotisations, l&apos;impôt, l&apos;assurance maladie, la
            monnaie et les prix changent tous. L&apos;outil les traite un par un, puis exprime les deux offres dans une même unité.
          </p>
          <h3>1. Du brut au net disponible</h3>
          <p className="formula">Net disponible = brut − cotisations − impôt − assurance maladie</p>
          <ul>
            <li>
              <strong>France</strong> : environ 22,5 % de cotisations pour une personne non cadre, 25 % pour un cadre, puis le barème de
              l&apos;impôt 2027 avec l&apos;abattement de 10 %, le quotient familial et la décote.
            </li>
            <li>
              <strong>Suisse</strong> : cotisations sociales et 2e pilier pour une personne de 35 à 44 ans, impôt à la source du canton,
              puis primes moyennes d&apos;assurance maladie, soit {chf(LAMAL.adult, 2)} par mois et par adulte en 2027.
            </li>
            <li>
              <strong>Québec</strong> : RRQ, RQAP et assurance-emploi, puis impôts fédéral et provincial, avec les montants pour conjoint
              sans revenu.
            </li>
          </ul>
          <h3>2. Du net au pouvoir d&apos;achat</h3>
          <p>
            La <strong>parité de pouvoir d&apos;achat</strong> mesure le prix d&apos;un même panier de biens et services dans chaque pays.
            L&apos;outil utilise les valeurs 2025 de la Banque mondiale pour la consommation des ménages. Le résultat répond à une question
            simple : combien faudrait-il gagner en France pour vivre aussi bien ?
          </p>
          <h3>3. Le verdict</h3>
          <p>
            L&apos;offre qui donne le plus de pouvoir d&apos;achat l&apos;emporte. Sous 3 % d&apos;écart, l&apos;outil déclare les offres
            équivalentes, car la différence est plus petite que la précision d&apos;une estimation.
          </p>
        </>
      }
      examples={
        <>
          <p>
            Voici trois offres pour une personne seule. Le salaire suisse paraît deux fois plus élevé que le français. Une fois
            l&apos;impôt, l&apos;assurance maladie et les prix pris en compte, l&apos;avantage reste net, mais il se réduit à environ{' '}
            <strong>{Math.round((offer('CH', 90_000).realNet / offer('FR', 45_000).realNet - 1) * 100)} %</strong>.
          </p>
          <RefTable
            caption="Personne seule, en 2027"
            head={['Pays', 'Brut annuel', 'Net par mois', "Pouvoir d'achat par mois"]}
            rows={OFFERS.map(([c, g]) => row(c, g))}
          />
          <RefTable
            caption="Couple avec un seul revenu et 2 enfants, hors allocations"
            head={['Pays', 'Brut annuel', 'Net par mois', "Pouvoir d'achat par mois"]}
            rows={OFFERS.map(([c, g]) => row(c, g, 'couple2'))}
          />
          <p>
            La famille change l&apos;ordre de grandeur. En Suisse, l&apos;impôt baisse, mais chaque membre du foyer paie sa propre prime
            d&apos;assurance maladie. En France, les enfants réduisent l&apos;impôt sans ajouter de cotisation.
          </p>
          <h3>Le canton compte aussi</h3>
          <RefTable
            caption="Impôt et net pour 90 000 CHF bruts, personne seule"
            head={['Canton', 'Impôt annuel', 'Net par mois']}
            rows={(Object.keys(CANTONS) as Canton[]).map((c) => {
              const r = offer('CH', 90_000, 'single', c);
              return [CANTONS[c], chf(r.tax), chf(r.net / 12)];
            })}
          />
          <p>
            Un canton à faible impôt a souvent des loyers ou des primes maladie plus élevés. L&apos;outil applique la même prime moyenne
            suisse partout : vérifiez celle de votre future commune avant de signer.
          </p>
          <h3>Les limites d&apos;une moyenne nationale</h3>
          <p>
            Les prix varient beaucoup à l&apos;intérieur d&apos;un pays. Paris, Genève et Montréal sont plus chères que la moyenne, surtout
            pour le logement. La valeur du Québec est celle de tout le Canada, alors que les loyers y sont souvent plus bas qu&apos;à
            Toronto ou Vancouver. Complétez donc le verdict par une recherche de loyers dans la ville visée : pour un budget de{' '}
            {eur(2500)} par mois, {eur(300)} de loyer en plus pèsent davantage que quelques points d&apos;impôt.
          </p>
          <p>
            Pensez aussi au chômage, à la retraite, aux congés et au coût du retour. Notre guide{' '}
            <Link href="/blog/france-suisse-quebec-salaire-net-2026/">où votre salaire brut rapporte-t-il le plus en net</Link> compare les
            trois systèmes en détail.
          </p>
          <h3>Bien utiliser le comparateur</h3>
          <ul>
            <li>
              <strong>Saisissez le brut annuel complet.</strong> Ajoutez le 13e mois et les primes garanties, mais laissez de côté les bonus
              incertains.
            </li>
            <li>
              <strong>Mettez à jour le taux de change.</strong> Les valeurs proposées sont celles du 28 décembre 2026. Elles changent le
              montant converti, pas le pouvoir d&apos;achat local.
            </li>
            <li>
              <strong>Comparez le temps de travail.</strong> Une semaine dure souvent 35 à 39 heures en France, 40 à 42 heures en Suisse et
              37,5 à 40 heures au Québec. Rapporté à l&apos;heure, l&apos;écart se réduit.
            </li>
            <li>
              <strong>Testez deux situations familiales.</strong> Le classement d&apos;une personne seule n&apos;est pas toujours celui
              d&apos;une famille avec deux enfants.
            </li>
          </ul>
        </>
      }
    />
  );
}
