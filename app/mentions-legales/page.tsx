import Link from 'next/link';
import { Info, LegalPage, legalMetadata } from '@/components/LegalPage';
import { COMPANY, SITE } from '@/lib/site';

export const metadata = legalMetadata(
  'Mentions légales',
  'Mentions légales de Kalkulo : éditeur Zuuka Investment Group SASU, hébergeur, propriété intellectuelle et responsabilité.',
  '/mentions-legales',
);

function Details({ rows }: { rows: [string, string, string][] }) {
  return (
    <dl className="my-5 divide-y divide-line rounded-lg border border-line">
      {rows.map(([term, value, label]) => (
        <div key={term} className="grid gap-1 px-4 py-3 sm:grid-cols-[14rem_1fr]">
          <dt className="text-sm text-slate-600">{term}</dt>
          <dd className="font-medium"><Info value={value} label={label} /></dd>
        </div>
      ))}
    </dl>
  );
}

export default function Page() {
  return (
    <LegalPage title="Mentions légales" name="Mentions légales" path="/mentions-legales" intro="Les informations relatives à l'éditeur et à l'hébergeur du site kalkulo.com." dated>
      <h2>Éditeur du site</h2>
      <Details
        rows={[
          ['Raison sociale', 'Zuuka Investment Group', 'raison sociale'],
          ['Forme juridique', 'Société par actions simplifiée unipersonnelle (SASU)', 'forme juridique'],
          ['Capital social', COMPANY.capital, 'capital social'],
          ['Siège social', COMPANY.headOffice, 'adresse du siège social'],
          ["Numéro d'immatriculation", COMPANY.registration, 'registre du commerce et numéro'],
          ['Numéro de TVA', COMPANY.vatNumber, 'numéro de TVA, si applicable'],
          ['Directeur de la publication', COMPANY.publicationDirector, 'nom du directeur de la publication'],
          ['Email', COMPANY.email, 'email de contact'],
          ['Téléphone', COMPANY.phone, 'téléphone'],
        ]}
      />

      <h2>Hébergeur</h2>
      <Details
        rows={[
          ['Nom', COMPANY.hostName, "nom de l'hébergeur"],
          ['Adresse', COMPANY.hostAddress, "adresse de l'hébergeur"],
          ['Contact', COMPANY.hostContact, "téléphone ou site de l'hébergeur"],
        ]}
      />

      <h2>Propriété intellectuelle</h2>
      <p>
        Les textes, le logo, l&apos;interface et le code de Kalkulo appartiennent à {SITE.publisher}, sauf mention contraire. Vous
        pouvez partager librement les liens et vos résultats. Toute autre reproduction, totale ou importante, demande un accord
        écrit. La police Inter et les icônes Lucide sont utilisées selon leurs licences libres respectives.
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
        Le site peut contenir des publicités et des liens partenaires, signalés comme tels. {SITE.publisher} ne contrôle pas le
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
        Ces mentions sont soumises au droit du pays où se trouve le siège social de l&apos;éditeur. Si vous êtes un consommateur, vous
        conservez les droits que la loi de votre pays de résidence vous accorde.
      </p>
    </LegalPage>
  );
}
