import type { Metadata } from 'next';
import Link from 'next/link';
import { Download } from 'lucide-react';
import { Breadcrumb } from '@/components/Breadcrumb';
import { RefTable } from '@/components/ToolLayout';
import { BORROW } from '@/lib/calc/borrowing';
import { CH_SELF, MICRO, QC_SELF } from '@/lib/calc/freelance';
import { FR_HALF_SHARE_CAP, FR_TAX, frenchTaxOneShare } from '@/lib/calc/income-tax';
import { CH, FR_NET_RATIO, QC, computeFrance, computeQuebec, computeSwiss, type Bracket } from '@/lib/calc/salary';
import { CANTONS, swissTaxRate, type Canton } from '@/lib/calc/swiss-tax';
import { VAT_RATES } from '@/lib/calc/vat';
import { COMPANY_INFO } from '@/lib/company';
import { formatMoney, formatPercent, type Currency } from '@/lib/format';
import { GUIDE } from '@/lib/guide';
import { pageMetadata } from '@/lib/seo';

/** Hors de Google : les mêmes montants figurent déjà, expliqués, dans les outils et les articles. */
export const metadata: Metadata = {
  ...pageMetadata({ title: 'Guide des barèmes 2027', description: 'Impôt, cotisations, TVA et règles de crédit 2027 en France, en Suisse et au Québec, réunis en quelques pages.', path: GUIDE.path, ogSlug: 'accueil' }),
  robots: { index: false },
};

const eur = (n: number, d = 0) => formatMoney(n, 'EUR', d);
const chf = (n: number, d = 0) => formatMoney(n, 'CHF', d);
const cad = (n: number, d = 0) => formatMoney(n, 'CAD', d);
const pct = (n: number) => formatPercent(n);

const bracketRows = (brackets: readonly Bracket[], money: (n: number) => string) =>
  brackets.map(({ upTo, rate }, i) => {
    const from = i ? brackets[i - 1]!.upTo : 0;
    return [upTo === Infinity ? `Au-delà de ${money(from)}` : i ? `De ${money(from)} à ${money(upTo)}` : `Jusqu'à ${money(upTo)}`, pct(rate)];
  });

const vatRows = (country: 'FR' | 'CH') => VAT_RATES[country].map((v) => [v.label, pct(v.rate)]);

export default function GuidePage() {
  const cantons = Object.keys(CANTONS) as Canton[];
  const swissSalaries = [60_000, 84_000, 120_000];
  const lppMaxCoordinated = CH.lppUpperLimit - CH.lppCoordination;
  const rrqMax = (QC.rrq.ceiling - QC.rrq.exemption) * (QC.rrq.baseRate + QC.rrq.enhancedRate) + (QC.rrq.secondCeiling - QC.rrq.ceiling) * QC.rrq.secondRate;
  const compare = (gross: number, currency: Currency, net: number) => [formatMoney(gross, currency, 0), formatMoney(net, currency, 0), pct(Math.round((net / gross) * 1000) / 1000)];
  return (
    <div className="guide mx-auto max-w-3xl px-4 pt-6">
      <Breadcrumb crumbs={[{ name: 'Accueil', path: '/' }, { name: 'Guide des barèmes 2027', path: GUIDE.path }]} />
      <header className="mt-6">
        <p className="hidden text-xl font-extrabold tracking-tight print:block">MonKalkulo</p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-balance sm:text-4xl">{GUIDE.title}</h1>
        <p className="mt-3 text-lg text-slate-600">{GUIDE.countries}. Montants en vigueur au 1er janvier 2027.</p>
        <a href={GUIDE.pdf} download className="mt-5 inline-flex min-h-12 items-center gap-2 rounded-xl bg-action px-5 font-semibold text-navy transition-colors duration-150 hover:bg-action-hover print:hidden">
          <Download aria-hidden="true" className="size-5" /> Télécharger en PDF
        </a>
      </header>

      <div className="prose-k mt-10">
        <h2>France</h2>
        <h3>Impôt sur le revenu</h3>
        <RefTable caption="Barème 2027, revenus de 2026, pour une part" head={['Revenu net imposable', 'Taux']} rows={bracketRows(FR_TAX, eur)} />
        <p>
          Le taux s&apos;applique seulement à la partie du revenu située dans la tranche. Exemple : avec {eur(35_000)} de revenu imposable et une part, l&apos;impôt est
          de {eur(frenchTaxOneShare(35_000), 2)}, avant réductions et crédits d&apos;impôt. L&apos;avantage lié aux enfants est plafonné à {eur(FR_HALF_SHARE_CAP)} par demi-part pour un
          couple imposé ensemble.
        </p>
        <h3>Du brut au net</h3>
        <RefTable
          caption="Salaire net avant impôt, ratios moyens"
          head={['Brut par an', `Non-cadre (${pct(FR_NET_RATIO['non-cadre'])})`, `Cadre (${pct(FR_NET_RATIO.cadre)})`, `Public (${pct(FR_NET_RATIO.public)})`]}
          rows={[24_000, 36_000, 48_000, 60_000].map((g) => [eur(g), ...(['non-cadre', 'cadre', 'public'] as const).map((s) => eur(computeFrance(g, s, 0).netBeforeTax))])}
        />
        <h3>Micro-entreprise</h3>
        <RefTable
          caption="Cotisations, plafond et franchise de TVA"
          head={['Activité', 'Cotisations', 'Plafond de chiffre d’affaires', 'Franchise de TVA']}
          rows={[['Profession libérale', MICRO.liberal], ['Prestation de services', MICRO.services], ['Vente de marchandises', MICRO.vente]].map(([name, m]) => {
            const v = m as (typeof MICRO)['vente'];
            return [name as string, pct(v.rate), eur(v.ceiling), eur(v.vatThreshold)];
          })}
        />
        <h3>TVA et crédit immobilier</h3>
        <RefTable caption="Taux de TVA en France" head={['Taux', 'Valeur']} rows={vatRows('FR')} />
        <p>
          Pour un prêt immobilier, les banques retiennent en règle générale un effort maximal de {pct(BORROW.FR.ratio)} des revenus, assurance comprise, et une durée de {BORROW.FR.maxYears} ans.
        </p>

        <h2>Suisse</h2>
        <h3>Cotisations du salarié</h3>
        <RefTable
          caption="Retenues sur le salaire brut"
          head={['Cotisation', 'Part du salarié', 'Limite annuelle']}
          rows={[
            ['AVS, AI et APG', pct(CH.avsAiApg), 'Aucune'],
            ['Assurance-chômage', pct(CH.ac), chf(CH.insuredCeiling)],
            ['Accidents non professionnels (moyenne)', pct(CH.aanp), chf(CH.insuredCeiling)],
          ]}
        />
        <RefTable
          caption="Deuxième pilier (LPP), part du salarié au minimum légal"
          head={['Âge', 'Taux sur le salaire coordonné']}
          rows={[['25 à 34 ans', '25-34'], ['35 à 44 ans', '35-44'], ['45 à 54 ans', '45-54'], ['55 à 65 ans', '55-65']].map(([label, k]) => [label!, pct(CH.lppRates[k as keyof typeof CH.lppRates])])}
        />
        <p>
          La LPP commence à {chf(CH.lppThreshold)} de salaire annuel. Le salaire coordonné est le salaire moins {chf(CH.lppCoordination)}, entre {chf(CH.lppMinCoordinated)}{' '}
          et {chf(lppMaxCoordinated)}. Beaucoup de caisses vont au-delà du minimum légal.
        </p>
        <h3>Impôt à la source</h3>
        <RefTable
          caption="Taux effectif d'une personne seule, sans impôt ecclésiastique"
          head={['Canton', ...swissSalaries.map((g) => `${chf(g)} brut`)]}
          rows={cantons.map((c) => [CANTONS[c], ...swissSalaries.map((g) => pct(Math.round(swissTaxRate(c, 0, g) * 1e4) / 1e4))])}
        />
        <h3>Indépendants, épargne et TVA</h3>
        <RefTable
          caption="Montants utiles"
          head={['Règle', 'Montant 2027']}
          rows={[
            [`AVS, AI et APG des indépendants dès ${chf(CH_SELF.fullFrom)} de revenu`, pct(CH_SELF.rate)],
            ['Cotisation minimale AVS, AI et APG', `${chf(CH_SELF.minimum)} par an`],
            ['Pilier 3a avec caisse de pension', `${chf(7_373)} par an`],
            ['Pilier 3a sans caisse de pension', `20 % du revenu, ${chf(36_864)} au plus`],
            ['Inscription à la TVA', `Dès ${chf(CH_SELF.vatThreshold)} de chiffre d’affaires`],
            ...vatRows('CH').map(([label, rate]) => [`TVA, taux ${label!.toLowerCase()}`, rate!]),
          ]}
        />
        <p>
          Pour une hypothèque, la banque calcule des charges théoriques : intérêts à {pct(BORROW.CH.theoreticalRate)}, entretien à {pct(BORROW.CH.upkeep)} du prix et amortissement. Elles ne
          doivent pas dépasser un tiers du revenu brut. L&apos;apport minimal est de {pct(BORROW.CH.minDeposit)} du prix.
        </p>

        <h2>Québec</h2>
        <h3>Cotisations du salarié</h3>
        <RefTable
          caption="Retenues sur la paie"
          head={['Cotisation', 'Taux', 'Revenu maximal', 'Maximum par an']}
          rows={[
            ['Régime de rentes (RRQ)', pct(QC.rrq.baseRate + QC.rrq.enhancedRate), cad(QC.rrq.ceiling), cad((QC.rrq.ceiling - QC.rrq.exemption) * (QC.rrq.baseRate + QC.rrq.enhancedRate), 2)],
            ['RRQ, seconde cotisation', pct(QC.rrq.secondRate), cad(QC.rrq.secondCeiling), cad((QC.rrq.secondCeiling - QC.rrq.ceiling) * QC.rrq.secondRate, 2)],
            ['Assurance-emploi', pct(QC.ei.rate), cad(QC.ei.ceiling), cad(QC.ei.ceiling * QC.ei.rate, 2)],
            ['Assurance parentale (RQAP)', pct(QC.qpip.rate), cad(QC.qpip.ceiling), cad(QC.qpip.ceiling * QC.qpip.rate, 2)],
          ]}
        />
        <p>
          La cotisation au RRQ porte sur la part du salaire au-delà de {cad(QC.rrq.exemption)}. Une personne autonome paie les deux parts, soit {cad(rrqMax * 2, 2)} au plus par an.
        </p>
        <h3>Les deux impôts sur le revenu</h3>
        <RefTable caption="Impôt fédéral 2027" head={['Revenu imposable', 'Taux']} rows={bracketRows(QC.federal.brackets, cad)} />
        <RefTable caption="Impôt du Québec 2027" head={['Revenu imposable', 'Taux']} rows={bracketRows(QC.provincial.brackets, cad)} />
        <p>
          L&apos;impôt fédéral est ensuite réduit de {pct(QC.federal.abatement)} pour les résidents du Québec. Le montant personnel de base est de {cad(QC.federal.basicMax)} au fédéral (moins
          pour les hauts revenus) et de {cad(QC.provincial.basic)} au Québec.
        </p>
        <h3>Taxes, épargne et crédit</h3>
        <RefTable
          caption="Montants utiles"
          head={['Règle', 'Montant 2027']}
          rows={[
            ['TPS', pct(VAT_RATES.QC[0]!.parts![0]!.rate)],
            ['TVQ', pct(VAT_RATES.QC[0]!.parts![1]!.rate)],
            ['Inscription obligatoire aux taxes', `Au-delà de ${cad(QC_SELF.taxThreshold)} de ventes sur quatre trimestres`],
            ['CELIAPP', `${cad(8_000)} par an, ${cad(40_000)} à vie`],
            ['Retrait du REER pour un premier achat (RAP)', `${cad(60_000)} par personne`],
            ['Ratios maximaux pour un prêt assuré', `${pct(BORROW.QC.housingRatio)} (logement) et ${pct(BORROW.QC.totalRatio)} (toutes dettes)`],
          ]}
        />

        <h2>Trois salaires comparés</h2>
        <RefTable
          caption="Salaire net par an, célibataire"
          head={['Situation', 'Brut', 'Net', 'Part du brut']}
          rows={[
            ['France, non-cadre, avant impôt', ...compare(40_000, 'EUR', computeFrance(40_000, 'non-cadre', 0).netBeforeTax)],
            ['Suisse, 35 à 44 ans, avant impôt', ...compare(84_000, 'CHF', computeSwiss(84_000, '35-44').net)],
            ['Québec, après impôts', ...compare(65_000, 'CAD', computeQuebec(65_000).netAnnual)],
          ]}
        />
        <p>
          Ces montants ne se comparent pas directement : la ligne du Québec est après impôts, les deux autres avant. Pour votre propre situation, utilisez le{' '}
          <Link href="/finance/salaire-brut-net">calculateur de salaire</Link> et le <Link href="/finance/comparateur-offre-emploi">comparateur d&apos;offres d&apos;emploi</Link> sur monkalkulo.com.
        </p>

        <h2>Sources et limites</h2>
        <ul>
          <li>France : service-public.gouv.fr (impôt, fiche F1419), Urssaf, Haut Conseil de stabilité financière.</li>
          <li>Suisse : Office fédéral des assurances sociales, Administration fédérale des contributions.</li>
          <li>Québec : Retraite Québec, Revenu Québec, Agence du revenu du Canada.</li>
        </ul>
        <p>
          Information générale, arrêtée au 1er janvier 2027, sans prise en compte de votre situation. Les règles peuvent changer en cours d&apos;année. Vérifiez les montants auprès des organismes
          officiels ou d&apos;un professionnel avant de décider. Édité par {COMPANY_INFO.legalName}.
        </p>
      </div>
    </div>
  );
}
