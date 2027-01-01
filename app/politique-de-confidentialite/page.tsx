import { LegalPage, legalMetadata } from '@/components/LegalPage';
import { RefTable } from '@/components/ToolLayout';
import { COMPANY_INFO, COMPANY_LINKS } from '@/lib/company';
import { ORDER_API } from '@/lib/checkout';
import { NEWSLETTER } from '@/lib/newsletter';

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
        <li>Le site ne propose pas de compte. Les formulaires de contact et de partenariat préparent un message que vous envoyez vous-même.</li>
        {NEWSLETTER ? (
          <li>La newsletter est facultative. Votre email n&apos;est utilisé que si vous vous inscrivez, et vous pouvez vous désinscrire à tout moment.</li>
        ) : (
          <li>Le site ne propose pas encore de newsletter.</li>
        )}
        <li>
          Nous pouvons écrire à des professionnels pour leur proposer un partenariat. Il suffit de répondre STOP pour ne plus être
          contacté.
        </li>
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
      <p>
        Représentant dans l&apos;Union européenne, au sens de l&apos;article 27 du RGPD :{' '}
        <strong>{COMPANY_INFO.euRepresentative.name}</strong>, {COMPANY_INFO.euRepresentative.address}. Si vous vous trouvez dans
        l&apos;Union européenne, vous pouvez lui écrire à cette adresse, ou nous contacter directement, pour toute question sur vos
        données.
      </p>

      <h2>Les données que vous saisissez</h2>
      <p>
        Tous les calculs (salaire, prêt immobilier, TVA, IMC, calories, mots de passe, etc.) et les images de résultat sont réalisés{' '}
        <strong>100 % localement dans votre navigateur</strong>. Aucun calcul n&apos;envoie vos saisies aux serveurs de{' '}
        {COMPANY_INFO.legalName}, qui n&apos;enregistre pas vos simulations. Seule exception à connaître :
        les liens de simulation, décrits ci-dessous.
      </p>
      <h3>Les simulations dans l&apos;adresse de la page</h3>
      <p>Pour que vous puissiez enregistrer ou partager un calcul, la plupart des outils inscrivent vos valeurs dans l&apos;adresse de la page :</p>
      <ul>
        <li>
          <strong>Tous les outils concernés :</strong> les valeurs suivent le signe « # ». Le navigateur n&apos;envoie pas cette partie à
          notre hébergeur, même quand vous rechargez la page ou ouvrez un lien de simulation. Si la publicité est active, le script de
          Google chargé dans la page peut toutefois lire l&apos;adresse complète.
        </li>
        <li>
          <strong>Anciens liens :</strong> un lien de simulation créé avant le 28 décembre 2026 peut contenir les valeurs après le signe
          « ? ». Il fonctionne encore, mais cette adresse parvient alors à notre hébergeur et peut figurer dans ses journaux techniques.
        </li>
        <li>
          <strong>IMC et calories :</strong> nos messages de partage ne contiennent pas vos valeurs. Seul le bouton « Copier le lien de
          ma simulation » les inclut. La page IMC et calories n&apos;affiche aucune annonce Google et ne charge pas son script.
        </li>
        <li>
          <strong>Âge :</strong> votre date de naissance n&apos;est pas inscrite dans l&apos;adresse pendant le calcul. Elle figure
          seulement dans le lien que vous copiez avec « Copier le lien de ma simulation ». À l&apos;ouverture de ce lien, le site la lit,
          puis l&apos;efface de l&apos;adresse.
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
          ['Réponse à vos messages et demandes de partenariat', 'Email et contenu', 'Intérêt légitime'],
          ['Propositions de partenariat à des professionnels', 'Nom, société, email professionnel, échanges', 'Intérêt légitime, ou consentement si la loi l’exige'],
          ...(NEWSLETTER ? [['Newsletter', "Email, centre d'intérêt", 'Consentement']] : []),
        ]}
      />
      <p>
        Notre intérêt légitime est, pour l&apos;hébergement, d&apos;assurer la sécurité et le bon fonctionnement du site et, pour vos
        messages, de pouvoir vous répondre. Pour nos propositions de partenariat, il est de faire connaître nos offres aux
        professionnels qu&apos;elles concernent. Aucune décision automatisée n&apos;est prise à votre sujet.
      </p>
      <p>
        Hostinger conserve les journaux techniques selon ses propres règles, le temps nécessaire à la sécurité et au dépannage du
        service. Les messages sont conservés le temps de traiter votre demande, puis trois ans au maximum.
      </p>

      <h2 id="prospection">Propositions de partenariat aux professionnels</h2>
      <p>
        Nous pouvons écrire à des entreprises et à des organisateurs d&apos;événements pour leur proposer un sponsoring ou la mise en avant
        d&apos;un événement. Ces messages concernent uniquement leur activité professionnelle.
      </p>
      <ul>
        <li>
          <strong>Données utilisées :</strong> votre prénom, votre société, votre email professionnel, votre langue, l&apos;offre proposée,
          la date de nos messages et l&apos;état de nos échanges.
        </li>
        <li>
          <strong>Origine :</strong> des sources professionnelles accessibles au public, comme le site de votre société, ou un contact
          direct avec vous. Répondez à notre message pour connaître la source exacte.
        </li>
        <li>
          <strong>Nombre de messages :</strong> trois au maximum par proposition. Ils ne contiennent aucun outil de suivi
          d&apos;ouverture.
        </li>
        <li>
          <strong>Accord préalable :</strong> quand la loi de votre pays l&apos;exige, nous vous écrivons seulement si nous disposons de
          votre accord.
        </li>
        <li>
          <strong>Conservation :</strong> trois ans au maximum après notre dernier échange.
        </li>
      </ul>
      <p>
        <strong>Vous pouvez vous opposer à ces messages à tout moment, sans donner de raison.</strong> Répondez STOP ou écrivez à {email}.
        Nous gardons alors seulement votre adresse dans une liste d&apos;exclusion, pour ne plus vous recontacter.
      </p>

      {NEWSLETTER && (
        <>
          <h2>Newsletter</h2>
          <p>
            Si vous vous inscrivez, votre email et le centre d&apos;intérêt choisi sont transmis à notre prestataire d&apos;envoi,{' '}
            <strong>{NEWSLETTER.provider}</strong>. Ils servent à vous envoyer la newsletter, qui peut contenir des offres de partenaires
            signalées comme telles. Nous ne donnons pas votre adresse à ces partenaires. Les valeurs de vos simulations ne sont pas
            transmises.
          </p>
          <p>
            Nous conservons ces données jusqu&apos;à votre désinscription, possible en un clic dans chaque email ou en écrivant à {email}.
          </p>
        </>
      )}

      <h2>Annonceurs</h2>
      <p>
        Le nom, le texte et le lien d&apos;une annonce payée sont publiés sur le site. Ils figurent aussi dans l&apos;historique public du code
        du site, sur GitHub, même après la fin de l&apos;annonce.
      </p>
      {ORDER_API && (
        <p>
          Une commande en ligne est contrôlée puis gardée sept jours par notre prestataire technique Cloudflare, avec votre adresse IP le
          temps de limiter les abus. Le paiement a lieu sur le site du prestataire de paiement : nous ne voyons pas vos données bancaires.
          Nous conservons les factures pendant la durée exigée par la loi.
        </p>
      )}
      <p>
        Le clic sur une annonce « Sponsorisé » ouvre le site de l&apos;annonceur. Nous ne lui transmettons ni vos simulations ni l&apos;adresse de
        la page que vous consultiez.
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
        Dans l&apos;Espace économique européen (RGPD), au Royaume-Uni, en Suisse (nLPD) et au Québec (Loi 25), un message vous demande
        votre accord avant tout cookie publicitaire non essentiel. Vous pouvez refuser aussi facilement qu&apos;accepter et changer d&apos;avis à tout moment depuis ce message. Un
        refus ne limite pas l&apos;accès aux outils. Vous pouvez aussi bloquer ou supprimer les cookies dans votre navigateur.
      </p>

      <h2>Liens partenaires</h2>
      <p>
        Certains liens sont rémunérés et signalés par la mention « Publicité · Lien partenaire rémunéré ». Si vous cliquez, le site partenaire peut
        déposer ses propres cookies pour identifier l&apos;origine de la visite. Sa politique de confidentialité s&apos;applique alors.
      </p>

      <h2>Destinataires et transferts</h2>
      <p>Nous ne vendons pas vos données. Selon votre usage du site, elles peuvent être traitées par :</p>
      <ul>
        <li>
          <strong>{COMPANY_INFO.legalName}</strong>, en {COMPANY_INFO.country} : les messages que vous nous envoyez et, si nous
          vous proposons un partenariat, vos coordonnées professionnelles ;
        </li>
        <li>
          <strong>Hostinger International Ltd.</strong>, établie à Chypre, dans l&apos;Union européenne : l&apos;hébergement du site et de
          notre messagerie ;
        </li>
        <li>
          <strong>WhatsApp (groupe Meta)</strong>, notamment aux États-Unis : votre message, si vous choisissez ce moyen pour nous
          écrire ;
        </li>
        {NEWSLETTER && <li><strong>{NEWSLETTER.provider}</strong> : votre email et votre centre d&apos;intérêt, si vous vous inscrivez à la newsletter ;</li>}
        <li>
          <strong>Google</strong>, notamment en Irlande et aux États-Unis : les données publicitaires, si la publicité est active.
        </li>
      </ul>
      <p>
        <strong>Transfert vers la {COMPANY_INFO.country}.</strong> À notre connaissance, la Commission européenne n&apos;a pas reconnu ce
        pays comme offrant un niveau de protection équivalent à celui de l&apos;Union européenne. Nous limitons donc ces données
        aux informations que vous choisissez de nous écrire, utilisées seulement pour traiter votre demande, et aux coordonnées
        professionnelles décrites dans la partie <a href="#prospection">Propositions de partenariat aux professionnels</a>. N&apos;ajoutez pas
        de données sensibles à vos messages, comme des informations de santé.
      </p>
      <p>
        <strong>Transferts par Google et Meta.</strong> Ces sociétés décrivent dans leurs propres politiques les garanties qu&apos;elles
        appliquent, comme le cadre de protection des données entre l&apos;Union européenne et les États-Unis ou les clauses
        contractuelles types.
      </p>

      <h2>Vos droits</h2>
      <h3>Union européenne et Royaume-Uni (RGPD)</h3>
      <p>
        Vous disposez d&apos;un droit d&apos;accès, de rectification, d&apos;effacement, de limitation, d&apos;opposition et de
        portabilité. Vous pouvez retirer votre consentement à tout moment et introduire une réclamation auprès de la{' '}
        <Ext href="https://www.cnil.fr">CNIL</Ext> en France, de l&apos;
        <Ext href="https://www.autoriteprotectiondonnees.be">Autorité de protection des données</Ext> en Belgique ou de l&apos;
        <Ext href="https://ico.org.uk">ICO</Ext> au Royaume-Uni.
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
