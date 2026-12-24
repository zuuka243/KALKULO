import { RefTable, ToolLayout } from '@/components/ToolLayout';
import { TextCounter } from '@/components/tools/TextCounter';
import { SOCIAL_LIMITS, WORDS_PER_MINUTE, formatReadingTime } from '@/lib/calc/text';
import { formatNumber } from '@/lib/format';
import { toolMetadata, type Faq } from '@/lib/seo';
import { getTool } from '@/lib/tools';

const tool = getTool('compteur-mots');
export const metadata = toolMetadata(tool);

const rows = [100, 250, 500, 1000, 2000].map((w) => [
  `${formatNumber(w)} mots`,
  `environ ${formatNumber(w * 6)}`,
  formatReadingTime((w / WORDS_PER_MINUTE) * 60),
  formatReadingTime(Math.round((w / 130) * 60)),
]);

const faqs: Faq[] = [
  {
    question: 'Pourquoi le résultat diffère-t-il de celui de Word ?',
    answer:
      "Word compte comme un mot tout groupe de signes entouré d'espaces. En français, un deux-points ou un point d'exclamation précédé d'une espace est donc compté. Notre outil ne retient que les groupes qui contiennent une lettre ou un chiffre.",
  },
  {
    question: "Comment sont comptés l'apostrophe et le trait d'union ?",
    answer:
      "« L'été » et « peut-être » comptent chacun pour un mot, car aucune espace ne les sépare. C'est la convention des traitements de texte. Certains concours ou éditeurs appliquent une autre règle : vérifiez leur règlement.",
  },
  {
    question: 'Pourquoi le compteur de X affiche-t-il un autre nombre de caractères ?',
    answer:
      "X applique ses propres règles : un lien compte toujours pour 23 caractères, quelle que soit sa longueur, et un emoji pour 2. La barre de X suit ces règles, alors que le total de caractères affiché plus haut compte chaque signe une fois.",
  },
  {
    question: 'Mon texte est-il envoyé sur un serveur ?',
    answer:
      "Non. L'analyse se fait dans votre navigateur. Nous ne recevons pas votre texte et nous ne l'enregistrons pas : si vous rechargez la page, il est perdu. Gardez-en une copie ailleurs.",
  },
];

export default function Page() {
  return (
    <ToolLayout
      tool={tool}
      calculator={<TextCounter />}
      faqs={faqs}
      howItWorks={
        <>
          <p>
            Le compteur analyse votre texte à chaque frappe. Un mot est un groupe de signes entre deux espaces qui contient au moins
            une lettre ou un chiffre. Un caractère est un signe visible à l&apos;écran, espaces compris : un emoji compte pour un,
            même s&apos;il est composé de plusieurs codes.
          </p>
          <p className="formula">Temps de lecture = nombre de mots ÷ {WORDS_PER_MINUTE} mots par minute</p>
          <p>
            Ce rythme de {WORDS_PER_MINUTE} mots par minute correspond à une lecture attentive à l&apos;écran. Un texte technique
            demande plus de temps, un message simple un peu moins.
          </p>
          <p>
            Les phrases sont repérées grâce au point, au point d&apos;interrogation, au point d&apos;exclamation et au retour à la
            ligne. Une abréviation suivie d&apos;un point peut donc ajouter une phrase au total.
          </p>
          <h3>Limites des réseaux sociaux</h3>
          <ul>
            {SOCIAL_LIMITS.map((l) => <li key={l.id}><strong>{l.label} :</strong> {formatNumber(l.max)} caractères par publication.</li>)}
          </ul>
          <p>
            La limite de X vaut pour les comptes gratuits ; les abonnés payants peuvent publier des textes plus longs. LinkedIn et
            Instagram n&apos;affichent que le début du texte avant le bouton « plus » : placez l&apos;essentiel dans les premières
            lignes.
          </p>
        </>
      }
      examples={
        <>
          <p>
            Une présentation orale de cinq minutes demande environ <strong>650 mots</strong>, à un rythme posé de 130 mots par minute.
            Le même texte se lit en un peu plus de trois minutes.
          </p>
          <RefTable caption="Longueur, lecture et prise de parole (français)" head={['Texte', 'Caractères', 'Lecture', 'À voix haute']} rows={rows} />
          <p>
            Le nombre de caractères est une moyenne, espaces comprises. Il est comparable en France, en Suisse romande et au Québec.
            Un texte traduit de l&apos;anglais vers le français s&apos;allonge souvent de 15 à 20 % : prévoyez cette marge pour une
            publication bilingue au Canada.
          </p>
          <h3>Quelle longueur viser ?</h3>
          <ul>
            <li><strong>Titre de page web :</strong> 50 à 60 caractères, pour limiter le risque de coupure dans Google.</li>
            <li><strong>Description de page :</strong> 140 à 160 caractères.</li>
            <li><strong>Lettre de motivation :</strong> 250 à 400 mots, soit une page.</li>
          </ul>
        </>
      }
    />
  );
}
