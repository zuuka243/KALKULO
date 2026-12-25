import Link from 'next/link';
import { LegalPage, legalMetadata } from '@/components/LegalPage';
import { COMPANY_INFO, COMPANY_LINKS } from '@/lib/company';

export const metadata = legalMetadata(
  'Mentions légales',
  `Mentions légales de Kalkulo : éditeur ${COMPANY_INFO.legalName}, hébergeur, propriété intellectuelle et responsabilité.`,
  '/mentions-legales',
);

function Details({ rows }: { rows: [string, React.ReactNode][] }) {
  return (
    <dl className="my-5 divide-y divide-line rounded-lg border border-line">
      {rows.map(([term, value]) => (
        <div key={term} className="grid gap-1 px-4 py-3 sm:grid-cols-[14rem_1fr]">
          <dt className="text-sm text-slate-600">{term}</dt>
          <dd className="font-medium">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export default function Page() {
  return (
    <LegalPage title="Mentions légales" name="Mentions légales" path="/mentions-legales" intro="Les informations relatives à l'éditeur et à l'hébergeur du site monkalkulo.com." dated>
      <h2>Éditeur du site</h2>
      <Details
        rows={[
          ['Raison sociale', `${COMPANY_INFO.legalName}, en sigle ${COMPANY_INFO.acronym}`],
          ['Forme juridique', COMPANY_INFO.legalForm],
          ['Capital social', COMPANY_INFO.capital],
          ['Date de création', COMPANY_INFO.creationDate],
          ['Siège social', COMPANY_INFO.address],
          ['RCCM', COMPANY_INFO.rccm],
          ['Identification nationale', COMPANY_INFO.idNat],
          ['Numéro Impôt', COMPANY_INFO.taxId],
          ['Centre des impôts', COMPANY_INFO.taxOffice],
          ['Acte notarié', COMPANY_INFO.notarialAct],
          ['Objet social', COMPANY_INFO.businessScope],
          ['Directeur de la publication', `Monsieur ${COMPANY_INFO.director}, Président`],
          ['Email', <a key="mail" href={COMPANY_LINKS.mail('Message depuis monkalkulo.com')}>{COMPANY_INFO.email}</a>],
          ['Téléphone', <a key="tel" href={COMPANY_LINKS.phone}>{COMPANY_INFO.phone}</a>],
        ]}
      />

      <h2>Hébergeur</h2>
      <Details
        rows={[
          ['Hébergeur', COMPANY_INFO.hostingProvider],
          ['Site web', <a key="web" href="https://www.hostinger.com" target="_blank" rel="noopener noreferrer">www.hostinger.com</a>],
        ]}
      />

      <h2>Propriété intellectuelle</h2>
      <p>
        Le nom {COMPANY_INFO.brandName}, le logo, l&apos;interface, le code source, la mise en œuvre des algorithmes de calcul et les
        contenus éditoriaux sont protégés et appartiennent à {COMPANY_INFO.legalName}, sauf mention contraire. Vous pouvez partager
        librement les liens et vos résultats. Toute autre reproduction, totale ou importante, demande un accord écrit. La police
        Inter et les icônes Lucide sont utilisées selon leurs licences libres respectives.
      </p>

      <h2>Responsabilité</h2>
      <p>
        Les résultats sont fournis à titre indicatif et ne remplacent pas l&apos;avis d&apos;un professionnel. Ils ne constituent ni
        un conseil financier, fiscal ou juridique, ni un avis médical. Malgré le soin apporté aux calculs, une erreur ou un barème
        dépassé reste possible. Vérifiez tout chiffre important auprès de l&apos;administration ou d&apos;un professionnel avant de
        prendre une décision.
      </p>
      <p>Le site peut être interrompu pour une maintenance ou en raison d&apos;un incident technique.</p>

      <h2>Publicité et liens externes</h2>
      <p>
        Le site peut contenir des publicités et des liens partenaires, signalés comme tels. {COMPANY_INFO.legalName} ne contrôle pas le
        contenu des sites tiers et n&apos;en est pas responsable.
      </p>

      <h2>Données personnelles</h2>
      <p>
        Le traitement des données et l&apos;usage des cookies sont décrits dans la{' '}
        <Link href="/politique-de-confidentialite">politique de confidentialité</Link>. Les règles d&apos;usage du site figurent dans les{' '}
        <Link href="/conditions-utilisation">conditions d&apos;utilisation</Link>.
      </p>

      <h2>Droit applicable</h2>
      <p>
        Ces mentions sont soumises au droit de la {COMPANY_INFO.country}, où se trouve le siège social de l&apos;éditeur. Si vous êtes un consommateur, vous
        conservez les droits que la loi de votre pays de résidence vous accorde.
      </p>
    </LegalPage>
  );
}
