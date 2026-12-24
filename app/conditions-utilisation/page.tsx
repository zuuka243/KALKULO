import Link from 'next/link';
import { LegalPage, legalMetadata } from '@/components/LegalPage';
import { SITE } from '@/lib/site';

export const metadata = legalMetadata(
  "Conditions d'utilisation",
  "Conditions d'utilisation de Kalkulo : accès gratuit, valeur indicative des résultats, partage, publicité, responsabilité et droit applicable.",
  '/conditions-utilisation',
);

export default function Page() {
  return (
    <LegalPage
      title="Conditions d'utilisation"
      name="Conditions d'utilisation"
      path="/conditions-utilisation"
      intro={`Les règles d'usage du site kalkulo.com, édité par ${SITE.publisher}. En utilisant le site, vous les acceptez.`}
      dated
    >
      <h2>Le service</h2>
      <p>
        Kalkulo met à disposition des calculateurs et des simulateurs gratuits, sans compte ni inscription. Le service peut évoluer,
        être interrompu pour maintenance ou s&apos;arrêter, sans que cela ouvre droit à une indemnité, sauf si la loi en dispose
        autrement.
      </p>

      <h2>La valeur des résultats</h2>
      <p>
        Les résultats sont des estimations, fournies à titre indicatif à partir de vos saisies et des hypothèses décrites sur chaque
        page. Ils ne constituent ni un conseil financier, fiscal ou juridique, ni un avis médical, ni une offre de prêt. Vérifiez
        tout chiffre important auprès d&apos;un professionnel ou de l&apos;administration avant de prendre une décision.
      </p>

      <h2>L&apos;usage autorisé</h2>
      <p>Vous pouvez utiliser les outils pour un usage personnel ou professionnel. Il est interdit :</p>
      <ul>
        <li>de perturber le fonctionnement ou la sécurité du site ;</li>
        <li>d&apos;extraire massivement le contenu ou de copier les outils pour créer un service concurrent ;</li>
        <li>de générer des affichages ou des clics publicitaires artificiels ;</li>
        <li>de présenter un résultat comme un document officiel ou certifié.</li>
      </ul>

      <h2>Le partage de vos simulations</h2>
      <p>
        Vous pouvez partager librement vos liens et vos images de résultat. Le lien d&apos;une simulation contient les valeurs que
        vous avez saisies : toute personne qui le reçoit peut les lire. Vous restez responsable de ce que vous publiez.
      </p>

      <h2>Publicité et liens partenaires</h2>
      <p>
        Le site peut afficher des annonces et des liens rémunérés, signalés par la mention « Publicité ». Les offres des partenaires
        relèvent de leurs propres conditions. {SITE.publisher} n&apos;est pas partie au contrat que vous concluez avec eux.
      </p>

      <h2>Propriété intellectuelle</h2>
      <p>
        Les textes, le logo, l&apos;interface et le code appartiennent à {SITE.publisher}, sauf mention contraire. Les règles de
        reproduction figurent dans les <Link href="/mentions-legales">mentions légales</Link>.
      </p>

      <h2>Responsabilité</h2>
      <p>
        Nous apportons du soin aux calculs, mais une erreur ou un barème dépassé reste possible. Dans les limites permises par la
        loi, {SITE.publisher} ne répond pas des conséquences d&apos;une décision prise sur la seule base d&apos;un résultat. Cette
        clause ne limite aucun droit que la loi vous garantit, notamment en tant que consommateur.
      </p>

      <h2>Données personnelles</h2>
      <p>
        Le traitement des données est décrit dans la{' '}
        <Link href="/politique-de-confidentialite">politique de confidentialité</Link>.
      </p>

      <h2>Modifications et droit applicable</h2>
      <p>
        Ces conditions peuvent être mises à jour ; la date figure en haut de la page. Elles sont soumises au droit du pays où se
        trouve le siège social de l&apos;éditeur. Si vous êtes un consommateur, vous conservez les protections et les tribunaux
        compétents que prévoit la loi de votre pays de résidence.
      </p>
      <p>Une question ? Consultez la page <Link href="/contact">Contact</Link>.</p>
    </LegalPage>
  );
}
