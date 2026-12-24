import { RefTable, ToolLayout } from '@/components/ToolLayout';
import { SalaryCalculator } from '@/components/tools/SalaryCalculator';
import { CH, FR_NET_RATIO, QC, computeFrance, computeQuebec, computeSwiss } from '@/lib/calc/salary';
import { formatMoney, formatPercent as pct } from '@/lib/format';
import { toolMetadata, type Faq } from '@/lib/seo';
import { getTool } from '@/lib/tools';

const tool = getTool('salaire-brut-net');
export const metadata = toolMetadata(tool);

const eur = (n: number) => formatMoney(n, 'EUR', 0);
const chf = (n: number) => formatMoney(n, 'CHF', 0);
const cad = (n: number) => formatMoney(n, 'CAD', 0);

const FR_ROWS = [1900, 2500, 3500, 5000].map((m) => [
  eur(m),
  eur(computeFrance(m, 'non-cadre', 0).netBeforeTax),
  eur(computeFrance(m, 'cadre', 0).netBeforeTax),
  eur(computeFrance(m, 'public', 0).netBeforeTax),
]);

const CH_ROWS = [60_000, 84_000, 120_000].map((g) => [
  chf(g),
  chf(computeSwiss(g, '25-34').net),
  chf(computeSwiss(g, '35-44').net),
  chf(computeSwiss(g, '55-65').net),
]);

const QC_ROWS = [45_000, 65_000, 90_000, 120_000].map((g) => {
  const r = computeQuebec(g);
  return [cad(g), cad(r.netAnnual), cad(r.netBiweekly)];
});

const faqs: Faq[] = [
  {
    question: 'Quelle est la différence entre le salaire brut et le salaire net ?',
    answer:
      "Le brut est le montant inscrit au contrat. Le net est ce qui reste une fois les cotisations sociales retirées. En France et au Québec, l'impôt est lui aussi retenu sur la paie, ce qui donne le net réellement versé.",
  },
  {
    question: 'Pourquoi mon salaire net suisse baisse-t-il avec l’âge ?',
    answer: `La part employé de la LPP augmente par palier : ${pct(CH.lppRates['25-34'])} du salaire coordonné de 25 à 34 ans, puis ${pct(CH.lppRates['35-44'])}, ${pct(CH.lppRates['45-54'])} et ${pct(CH.lppRates['55-65'])} à partir de 55 ans. Cet argent alimente votre avoir de retraite.`,
  },
  {
    question: 'Pourquoi le salaire québécois est-il affiché aux 2 semaines ?',
    answer: `C'est le rythme de paie le plus courant au Québec. L'année compte ${QC.payPeriods} paies : deux mois par an en comportent donc trois. Multipliez le net aux 2 semaines par ${QC.payPeriods}, et non par 24, pour retrouver le net annuel.`,
  },
  {
    question: 'Ce résultat correspond-il exactement à ma fiche de paie ?',
    answer:
      "Non, c'est une estimation. Votre convention collective, votre mutuelle, votre caisse de pension, vos crédits d'impôt ou votre situation familiale modifient le montant. Seul votre employeur ou un professionnel peut établir le chiffre exact.",
  },
];

export default function Page() {
  return (
    <ToolLayout
      tool={tool}
      calculator={<SalaryCalculator />}
      offer="savings"
      faqs={faqs}
      howItWorks={
        <>
          <p>Le principe est le même partout : on retire du salaire brut les cotisations sociales, puis l&apos;impôt s&apos;il est prélevé sur la paie.</p>
          <p className="formula">Salaire net = salaire brut − cotisations sociales − impôt retenu à la source</p>
          <h3>France</h3>
          <p>
            Le net avant impôt représente en moyenne {pct(FR_NET_RATIO['non-cadre'])} du brut pour un non-cadre,{' '}
            {pct(FR_NET_RATIO.cadre)} pour un cadre et {pct(FR_NET_RATIO.public)} dans la fonction publique. Le curseur applique
            ensuite votre taux de prélèvement à la source à ce net. L&apos;impôt réel est un peu plus élevé, car il se calcule sur
            le net imposable, légèrement supérieur.
          </p>
          <h3>Suisse</h3>
          <p>
            L&apos;outil retire {pct(CH.avsAiApg)} pour l&apos;AVS, l&apos;AI et les APG, {pct(CH.ac)} pour le chômage et environ{' '}
            {pct(CH.aanp)} pour les accidents non professionnels, ces deux derniers jusqu&apos;à {chf(CH.insuredCeiling)} par an. Dès{' '}
            {chf(CH.lppThreshold)} de salaire, la LPP s&apos;ajoute. Elle porte sur le salaire coordonné : le brut moins{' '}
            {chf(CH.lppCoordination)}, avec un minimum de {chf(CH.lppMinCoordinated)}. L&apos;impôt cantonal n&apos;est pas déduit.
          </p>
          <h3>Québec</h3>
          <p>
            Trois cotisations s&apos;appliquent, chacune plafonnée : le RRQ ({pct(QC.rrq.baseRate + QC.rrq.enhancedRate)}),
            l&apos;assurance-emploi ({pct(QC.ei.rate)}) et le RQAP ({pct(QC.qpip.rate)}). Les impôts fédéral et provincial sont
            ensuite calculés par tranches, avec le montant personnel de base et l&apos;abattement fédéral de{' '}
            {pct(QC.federal.abatement)} réservé aux résidents du Québec.
          </p>
        </>
      }
      examples={
        <>
          <p>
            Un cadre français à {eur(3500)} brut par mois touche environ <strong>{eur(computeFrance(3500, 'cadre', 0).netBeforeTax)}</strong>{' '}
            avant impôt. À Lausanne, une personne de 40 ans payée {chf(84_000)} par an conserve{' '}
            <strong>{chf(computeSwiss(84_000, '35-44').net)}</strong> avant impôt. À Montréal, {cad(65_000)} par an deviennent{' '}
            <strong>{cad(computeQuebec(65_000).netBiweekly)}</strong> aux 2 semaines, impôts compris.
          </p>
          <RefTable caption="France : net mensuel avant impôt" head={['Brut mensuel', 'Non-cadre', 'Cadre', 'Public']} rows={FR_ROWS} />
          <RefTable caption="Suisse : net annuel avant impôt, selon l'âge" head={['Brut annuel', '25-34 ans', '35-44 ans', '55-65 ans']} rows={CH_ROWS} />
          <RefTable caption="Québec : net après impôts" head={['Brut annuel', 'Net annuel', 'Aux 2 semaines']} rows={QC_ROWS} />
          <p>
            Pour comparer deux pays, regardez aussi le coût du logement, l&apos;assurance maladie et l&apos;impôt local : en Suisse,
            la prime maladie se paie à part et n&apos;est pas déduite ici.
          </p>
        </>
      }
    />
  );
}
