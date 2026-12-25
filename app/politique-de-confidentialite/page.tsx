import { LegalPage, legalMetadata } from '@/components/LegalPage';
import { RefTable } from '@/components/ToolLayout';
import { COMPANY_INFO, COMPANY_LINKS } from '@/lib/company';

export const metadata = legalMetadata(
  'Politique de confidentialité',
  'Données, cookies et publicité Google AdSense sur Kalkulo : vos droits selon le RGPD, la Loi 25 au Québec et la nLPD en Suisse.',
  '/politique-de-confidentialite',
);

function Ext({ href, children }: { href: string; children: React.ReactNode }) {
  return <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>;
}

export default function Page() {
  const email = <a href={COMPANY_LINKS.mail('Données personnelles')}>{COMPANY_INFO.email}</a>;
  return (
    <LegalPage
      title="Politique de confidentialité"
      name="Confidentialité"
      path="/politique-de-confidentialite"
      intro="Les calculs se font sur votre appareil, sans compte ni base de données. Cette page explique quelles autres données peuvent être traitées, par qui, et comment exercer vos droits."
      dated
    >
      <h2>En bref</h2>
      <ul>
        <li>Les calculs se font dans votre navigateur. Nous n&apos;enregistrons ni vos saisies ni vos résultats.</li>
        <li>Le site ne propose ni compte, ni lettre d&apos;information. Le formulaire de contact prépare un message que vous envoyez vous-même.</li>
        <li>Les seuls cookies non essentiels sont liés à la publicité Google, et dépendent de vos choix.</li>
      </ul>

      <h2>Responsable du traitement</h2>
      <p>
        <strong>{COMPANY_INFO.legalName}</strong>, {COMPANY_INFO.address}. Contact : {email}.
      </p>
      <p>
        Responsable de la protection des renseignements personnels, au sens de la Loi 25 :{' '}
        {COMPANY_INFO.director}, président, joignable à la même adresse.
      </p>

      <h2>Les données que vous saisissez</h2>
      <p>
        Tous les calculs (salaire, prêt immobilier, TVA, IMC, calories, mots de passe, etc.) et les images de résultat sont réalisés{' '}
        <strong>100 % localement dans votre navigateur</strong>. Aucun calcul n&apos;envoie vos saisies aux serveurs de{' '}
        {COMPANY_INFO.legalName}, qui ne tient aucune base de données et n&apos;enregistre pas vos simulations. Seule exception à connaître :
        les liens de simulation, décrits ci-dessous.
      </p>
      <h3>Les simulations dans l&apos;adresse de la page</h3>
      <p>Pour que vous puissiez enregistrer ou partager un calcul, l&apos;outil inscrit vos valeurs dans l&apos;adresse de la page :</p>
      <ul>
        <li>
          <strong>Outils financiers, pourcentages, durées et coût en heures de vie :</strong> les valeurs suivent le signe « ? ». Si vous
          rechargez la page ou ouvrez un lien de simulation, cette adresse parvient à notre hébergeur, comme pour tout site, et peut
          figurer dans ses journaux techniques. Si la publicité est active, Google peut aussi recevoir l&apos;adresse de la page.
        </li>
        <li>
          <strong>IMC, calories et âge :</strong> les valeurs suivent le signe « # ». Le navigateur n&apos;envoie pas cette partie à notre
          hébergeur, et nos messages de partage ne la contiennent pas. Seul le bouton « Copier le lien de ma simulation » l&apos;inclut.
        </li>
        <li><strong>Textes et mots de passe :</strong> ils ne figurent jamais dans l&apos;adresse.</li>
      </ul>
      <p>
        L&apos;adresse reste dans l&apos;historique de votre navigateur. Toute personne à qui vous donnez un lien de simulation peut lire les
        valeurs qu&apos;il contient. Si vous utilisez un bouton de partage, le message affiché et son lien sont transmis au service
        que vous choisissez, par exemple WhatsApp, X ou LinkedIn.
      </p>

      <h2>Les données techniques</h2>
      <RefTable
        caption="Traitements réalisés"
        head={['Traitement', 'Données', 'Base légale (RGPD)']}
        rows={[
          ['Hébergement et sécurité', 'Adresse IP, navigateur, page, heure', 'Intérêt légitime'],
          ['Publicité AdSense', 'Cookies, identifiants, adresse IP', 'Consentement'],
          ['Réponse à vos messages', 'Email et contenu', 'Intérêt légitime'],
        ]}
      />
      <p>
        L&apos;hébergeur conserve les journaux techniques pendant une durée limitée, pour assurer la sécurité et le bon
        fonctionnement du site. Les messages sont conservés le temps de traiter votre demande, puis trois ans au maximum.
      </p>

      <h2>Cookies et publicité Google AdSense</h2>
      <p>
        Kalkulo peut afficher des annonces diffusées par Google AdSense. Dans ce cas, des fournisseurs tiers, dont Google, utilisent
        des cookies pour diffuser des annonces personnalisées, en fonction de vos visites antérieures sur ce site ou sur d&apos;autres
        sites, ou des annonces non personnalisées, selon vos choix.
      </p>
      <ul>
        <li>Les cookies publicitaires permettent à Google et à ses partenaires de vous présenter des annonces basées sur votre navigation.</li>
        <li>
          Vous pouvez désactiver la publicité personnalisée dans les{' '}
          <Ext href="https://adssettings.google.com">paramètres des annonces Google</Ext>.
        </li>
        <li>
          Vous pouvez refuser les cookies d&apos;autres fournisseurs sur <Ext href="https://www.aboutads.info/choices/">aboutads.info</Ext>{' '}
          ou, en Europe, sur <Ext href="https://www.youronlinechoices.eu">youronlinechoices.eu</Ext>.
        </li>
        <li>
          Google explique son usage des données sur la page{' '}
          <Ext href="https://policies.google.com/technologies/partner-sites?hl=fr">Règles de confidentialité et conditions d&apos;utilisation</Ext>.
        </li>
      </ul>
      <p>
        Dans l&apos;Espace économique européen (RGPD), en Suisse (nLPD) et au Québec (Loi 25), un message vous demande votre accord avant tout cookie publicitaire non
        essentiel. Vous pouvez refuser aussi facilement qu&apos;accepter et changer d&apos;avis à tout moment depuis ce message. Un
        refus ne limite pas l&apos;accès aux outils. Vous pouvez aussi bloquer ou supprimer les cookies dans votre navigateur.
      </p>

      <h2>Liens partenaires</h2>
      <p>
        Certains liens sont rémunérés et signalés par la mention « Publicité · Lien partenaire rémunéré ». Si vous cliquez, le site partenaire peut
        déposer ses propres cookies pour identifier l&apos;origine de la visite. Sa politique de confidentialité s&apos;applique alors.
      </p>

      <h2>Destinataires et transferts</h2>
      <p>
        {COMPANY_INFO.legalName} est établie en {COMPANY_INFO.country} : les messages que vous nous envoyez y sont traités. Vos données
        techniques peuvent être traitées par notre hébergeur et, si la publicité est active, par Google. Google peut les
        transférer hors de votre pays, notamment aux États-Unis. Ces transferts sont encadrés par des mécanismes reconnus, comme le
        cadre de protection des données entre l&apos;Union européenne et les États-Unis, son équivalent suisse ou les clauses
        contractuelles types. Nous ne vendons pas vos données.
      </p>

      <h2>Vos droits</h2>
      <h3>France et Union européenne (RGPD)</h3>
      <p>
        Vous disposez d&apos;un droit d&apos;accès, de rectification, d&apos;effacement, de limitation, d&apos;opposition et de
        portabilité. Vous pouvez retirer votre consentement à tout moment et introduire une réclamation auprès de la{' '}
        <Ext href="https://www.cnil.fr">CNIL</Ext> ou, en Belgique, de l&apos;
        <Ext href="https://www.autoriteprotectiondonnees.be">Autorité de protection des données</Ext>.
      </p>
      <h3>Québec (Loi 25)</h3>
      <p>
        Vous pouvez demander l&apos;accès à vos renseignements personnels, leur rectification, leur communication dans un format
        technologique courant et la fin de leur diffusion. Vous pouvez retirer votre consentement et porter plainte auprès de la{' '}
        <Ext href="https://www.cai.gouv.qc.ca">Commission d&apos;accès à l&apos;information</Ext>. Vos renseignements peuvent être
        communiqués à l&apos;extérieur du Québec.
      </p>
      <h3>Suisse (nLPD)</h3>
      <p>
        Vous pouvez demander quelles données vous concernant sont traitées, les faire corriger ou effacer et en obtenir la remise.
        L&apos;autorité compétente est le{' '}
        <Ext href="https://www.edoeb.admin.ch">Préposé fédéral à la protection des données et à la transparence</Ext>.
      </p>
      <p>
        Pour exercer vos droits, écrivez à {email}. Nous répondons dans un délai de 30 jours. Comme nous n&apos;enregistrons pas vos
        simulations, nous ne pouvons pas vous en fournir une copie.
      </p>

      <h2>Mineurs</h2>
      <p>Le site s&apos;adresse à un public général. Nous ne collectons pas sciemment de données concernant des enfants.</p>

      <h2>Modifications</h2>
      <p>
        Cette politique peut évoluer, par exemple si nous ajoutons un service. La date de mise à jour figure en haut de la page.
      </p>
    </LegalPage>
  );
}
