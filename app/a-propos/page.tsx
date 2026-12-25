import Link from 'next/link';
import { LegalPage, legalMetadata } from '@/components/LegalPage';
import { COMPANY_INFO } from '@/lib/company';
import { LIVE_TOOLS, toolPath } from '@/lib/tools';

export const metadata = legalMetadata(
  'À propos de Kalkulo',
  `Kalkulo, des calculateurs gratuits et sans inscription édités par ${COMPANY_INFO.legalName}. Notre mission, notre méthode et notre modèle.`,
  '/a-propos',
);

export default function Page() {
  return (
    <LegalPage
      title="À propos de Kalkulo"
      name="À propos"
      path="/a-propos"
      intro="Kalkulo réunit des calculateurs gratuits, clairs et sans inscription, pour la France, la Suisse, le Québec et la Belgique."
    >
      <h2>Notre mission</h2>
      <p>
        Offrir des outils de calcul gratuits, rapides, fiables et respectueux de la vie privée à toute la francophonie : France,
        Suisse, Québec, Belgique et Afrique francophone. Chaque outil donne une réponse chiffrée en quelques secondes, puis explique
        comment elle est obtenue.
      </p>

      <h2>Qui édite Kalkulo ?</h2>
      <p>
        Kalkulo est développé et édité par <strong>{COMPANY_INFO.legalName}</strong> ({COMPANY_INFO.acronym}), une société fondée en
        2022 à {COMPANY_INFO.city}, en {COMPANY_INFO.country}. Elle est spécialisée dans la conception et le développement de solutions
        numériques, de plateformes technologiques et de services de conseil. Elle est présidée par {COMPANY_INFO.director}.
      </p>
      <p>
        Ses informations officielles figurent dans les <Link href="/mentions-legales">mentions légales</Link>.
      </p>

      <h2>Nos engagements</h2>
      <h3>Un accès gratuit</h3>
      <p>Tous les outils sont gratuits et complets. Il n&apos;y a ni compte à créer ni adresse e-mail à donner.</p>
      <h3>Des calculs vérifiés</h3>
      <p>
        Les formules sont affichées sous chaque outil. Les calculs font l&apos;objet de tests automatiques, comparés à des
        résultats connus ou recalculés séparément. Les barèmes fiscaux et sociaux sont ceux de l&apos;année indiquée et viennent des
        administrations concernées.
      </p>
      <h3>Le respect de votre vie privée</h3>
      <p>
        Les calculs s&apos;exécutent entièrement dans votre navigateur et nous n&apos;enregistrons aucun résultat. Vos textes, vos mots
        de passe et vos données de santé ne sont jamais envoyés à nos serveurs. Pour être partageables, la plupart des autres
        simulations figurent dans l&apos;adresse de la page. Les détails figurent dans notre{' '}
        <Link href="/politique-de-confidentialite">politique de confidentialité</Link>.
      </p>

      <h2>Comment le site est financé</h2>
      <p>
        Kalkulo peut afficher des publicités et des liens partenaires. Ces espaces sont signalés comme tels. Ils n&apos;influencent
        ni les formules ni les résultats, et vous ne payez rien de plus en passant par un lien partenaire.
      </p>

      <h2>Les limites de nos outils</h2>
      <p>
        Nos résultats sont des estimations, fournies à titre indicatif. Ils ne remplacent pas l&apos;avis d&apos;un comptable, d&apos;un
        conseiller financier, d&apos;un juriste ou d&apos;un professionnel de santé. Les hypothèses de chaque calcul sont précisées sur
        sa page.
      </p>

      <h2>Nos outils</h2>
      <ul>
        {LIVE_TOOLS.map((t) => (
          <li key={t.slug}><Link href={toolPath(t)}>{t.name}</Link></li>
        ))}
      </ul>

      <h2>Nous écrire</h2>
      <p>
        Une erreur, un barème à actualiser, une idée d&apos;outil ? Rendez-vous sur la page <Link href="/contact">Contact</Link>.
      </p>
    </LegalPage>
  );
}
