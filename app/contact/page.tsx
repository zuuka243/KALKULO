import Link from 'next/link';
import { Info, LegalPage, legalMetadata } from '@/components/LegalPage';
import { COMPANY, SITE } from '@/lib/site';

export const metadata = legalMetadata(
  'Contact',
  "Contacter l'équipe de Kalkulo : signaler une erreur de calcul, proposer un outil, exercer vos droits ou discuter d'un partenariat.",
  '/contact',
);

function Email({ subject }: { subject: string }) {
  return COMPANY.email ? (
    <a href={`mailto:${COMPANY.email}?subject=${encodeURIComponent(subject)}`}>{COMPANY.email}</a>
  ) : (
    <Info value="" label="email de contact" />
  );
}

export default function Page() {
  return (
    <LegalPage
      title="Contacter Kalkulo"
      name="Contact"
      path="/contact"
      intro="Une erreur, un barème à actualiser, une idée d'outil ? Écrivez-nous, chaque message est lu."
    >
      <h2>Nous écrire</h2>
      <p>Email : <Email subject="Message depuis kalkulo.com" /></p>
      {COMPANY.phone && <p>Téléphone : {COMPANY.phone}</p>}
      <p>
        Adresse postale : {SITE.publisher}, <Info value={COMPANY.headOffice} label="adresse du siège social" />
      </p>

      <h2>Pour une réponse plus rapide</h2>
      <h3>Signaler une erreur de calcul</h3>
      <p>
        Indiquez l&apos;outil, le pays, les valeurs saisies et le résultat attendu. Le bouton « Copier le lien de ma simulation »
        nous permet de retrouver exactement votre calcul. Remplacez vos chiffres réels par un exemple si vous le préférez.
      </p>
      <h3>Exercer vos droits sur vos données</h3>
      <p>
        Précisez votre demande : accès, rectification, suppression ou opposition. Nous répondons dans un délai de 30 jours. La{' '}
        <Link href="/politique-de-confidentialite">politique de confidentialité</Link> détaille vos droits en France, en Suisse et
        au Québec.
      </p>
      <h3>Proposer un partenariat</h3>
      <p>Présentez votre société, votre offre et les pays concernés. Les partenariats n&apos;influencent jamais les résultats des calculs.</p>

      <h2>Ce que nous ne pouvons pas faire</h2>
      <p>
        Nous ne donnons pas de conseil financier, fiscal, juridique ou médical personnalisé. Pour une décision importante,
        adressez-vous à un professionnel.
      </p>
    </LegalPage>
  );
}
