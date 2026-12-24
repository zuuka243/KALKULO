import { RefTable, ToolLayout } from '@/components/ToolLayout';
import { VatCalculator } from '@/components/tools/VatCalculator';
import { VAT_RATES, computeVat, type VatCountry } from '@/lib/calc/vat';
import { formatMoney, formatPercent, type Currency } from '@/lib/format';
import { toolMetadata, type Faq } from '@/lib/seo';
import { getTool } from '@/lib/tools';

const tool = getTool('calculateur-tva');
export const metadata = toolMetadata(tool);

const COUNTRIES: { id: VatCountry; name: string; currency: Currency }[] = [
  { id: 'FR', name: 'France', currency: 'EUR' },
  { id: 'CH', name: 'Suisse', currency: 'CHF' },
  { id: 'QC', name: 'Québec', currency: 'CAD' },
  { id: 'BE', name: 'Belgique', currency: 'EUR' },
];

const USES: Record<string, string> = {
  'fr-20': 'Majorité des biens et services',
  'fr-10': 'Restauration, transport, travaux',
  'fr-5.5': 'Alimentation, livres',
  'fr-2.1': 'Médicaments remboursés, presse',
  'ch-8.1': 'Majorité des biens et services',
  'ch-3.8': 'Hébergement, petit déjeuner inclus',
  'ch-2.6': 'Alimentation, livres, médicaments',
  'qc-14.975': 'Majorité des biens et services',
  'be-21': 'Majorité des biens et services',
  'be-12': 'Restaurants, hôtels',
  'be-6': 'Alimentation, livres, médicaments',
};

const rows = COUNTRIES.flatMap((c) =>
  VAT_RATES[c.id].map((v) => [
    `${c.name}, ${formatPercent(v.rate)}`,
    USES[v.id]!,
    formatMoney(computeVat(100, v, 'ht-ttc').gross, c.currency),
  ]),
);

const qc = computeVat(1000, VAT_RATES.QC[0]!, 'ht-ttc');
const ch = computeVat(250, VAT_RATES.CH[0]!, 'ht-ttc');
const fr = computeVat(150, VAT_RATES.FR[0]!, 'ttc-ht');

const faqs: Faq[] = [
  {
    question: 'Comment retrouver le prix HT à partir du prix TTC ?',
    answer:
      "Divisez le prix TTC par 1 plus le taux. À 20 %, 120 € TTC divisés par 1,20 donnent 100 € HT. Retirer 20 % du prix TTC est une erreur fréquente : on obtiendrait 96 €.",
  },
  {
    question: 'La TVQ se calcule-t-elle sur la TPS ?',
    answer:
      'Non. Depuis 2013, la TPS de 5 % et la TVQ de 9,975 % portent toutes les deux sur le prix avant taxes. Il suffit donc de les additionner, ce qui donne un taux combiné de 14,975 %.',
  },
  {
    question: 'Quels sont les taux de TVA en Suisse en 2026 ?',
    answer:
      "Le taux normal est de 8,1 %, le taux réduit de 2,6 % et le taux spécial pour l'hébergement de 3,8 %. Ces taux s'appliquent depuis le 1er janvier 2024.",
  },
  {
    question: 'Pourquoi y a-t-il parfois un centime d’écart avec ma facture ?',
    answer:
      "Une facture peut arrondir la taxe ligne par ligne ou sur le total, ce qui change parfois le dernier centime. En Suisse, les paiements en espèces sont en plus arrondis aux 5 centimes. Cet outil arrondit chaque taxe au centime sur le montant saisi.",
  },
];

export default function Page() {
  return (
    <ToolLayout
      tool={tool}
      calculator={<VatCalculator />}
      offer="invoicing"
      faqs={faqs}
      howItWorks={
        <>
          <p>
            La TVA est un pourcentage du prix hors taxes (HT). Pour obtenir le prix toutes taxes comprises (TTC), on multiplie le HT
            par 1 plus le taux. Pour revenir au HT, on fait la division inverse.
          </p>
          <p className="formula">
            TTC = HT × (1 + taux)
            <br />
            HT = TTC ÷ (1 + taux)
          </p>
          <p>
            Au <strong>Québec</strong>, deux taxes s&apos;additionnent : la TPS fédérale (5 %) et la TVQ provinciale (9,975 %). Les
            deux se calculent sur le prix avant taxes, et l&apos;outil affiche le montant de chacune.
          </p>
          <p>
            Les prix affichés en magasin suivent des usages différents. En France, en Suisse et en Belgique, le prix en rayon
            comprend déjà la taxe. Au Québec, elle s&apos;ajoute généralement à la caisse.
          </p>
        </>
      }
      examples={
        <>
          <ul>
            <li>
              <strong>France :</strong> un article à {formatMoney(fr.gross, 'EUR')} TTC à 20 % coûte {formatMoney(fr.net, 'EUR')} HT,
              dont {formatMoney(fr.tax, 'EUR')} de TVA.
            </li>
            <li>
              <strong>Suisse :</strong> une prestation de {formatMoney(ch.net, 'CHF')} HT est facturée {formatMoney(ch.gross, 'CHF')} avec
              le taux normal de 8,1 %.
            </li>
            <li>
              <strong>Québec :</strong> un ordinateur à {formatMoney(qc.net, 'CAD')} avant taxes revient à{' '}
              {formatMoney(qc.gross, 'CAD')}, avec {formatMoney(qc.parts[0]!.amount, 'CAD')} de TPS et{' '}
              {formatMoney(qc.parts[1]!.amount, 'CAD')} de TVQ.
            </li>
          </ul>
          <RefTable caption="Taux 2026 et prix TTC pour 100 HT" head={['Pays et taux', 'Exemples', 'Prix TTC']} rows={rows} />
          <h3>À savoir pour 2026</h3>
          <p>
            En Belgique, les nuits d&apos;hôtel et de camping sont passées de 6 % à 12 % le 1er mars 2026. Au Québec, les produits
            alimentaires de base sont détaxés : ni TPS ni TVQ ne s&apos;appliquent. Certaines activités sont aussi exonérées dans
            chaque pays, notamment de nombreux soins médicaux.
          </p>
          <p>
            Le taux dépend de la nature exacte du produit ou du service. En cas de doute sur une facture, vérifiez auprès de
            l&apos;administration fiscale ou de votre comptable.
          </p>
        </>
      }
    />
  );
}
