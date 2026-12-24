import { RefTable, ToolLayout } from '@/components/ToolLayout';
import { PasswordTool } from '@/components/tools/PasswordTool';
import { GUESSES_PER_SECOND, LEVELS, formatCrackTime, levelIndex } from '@/lib/calc/password';
import { formatNumber } from '@/lib/format';
import { toolMetadata, type Faq } from '@/lib/seo';
import { getTool } from '@/lib/tools';

const tool = getTool('mot-de-passe');
export const metadata = toolMetadata(tool);

const POOLS: [string, number][] = [['Minuscules', 26], ['Lettres et chiffres', 62], ['Avec symboles', 95]];
const rows = [8, 12, 16].flatMap((n) =>
  POOLS.map(([label, pool]) => {
    const bits = n * Math.log2(pool);
    return [`${n} caractères, ${label.toLowerCase()}`, `${formatNumber(bits)} bits`, LEVELS[levelIndex(bits)]!.label, formatCrackTime(2 ** (bits - 1) / GUESSES_PER_SECOND)];
  }),
);

const faqs: Faq[] = [
  {
    question: 'Puis-je saisir mon vrai mot de passe ?',
    answer:
      "Le calcul reste dans votre navigateur et nous ne recevons rien. Par principe, évitez tout de même de saisir un mot de passe utilisé sur un site qui n'en a pas besoin. Testez plutôt un exemple construit de la même façon.",
  },
  {
    question: 'Le temps de craquage est-il une garantie ?',
    answer:
      "Non, c'est un ordre de grandeur. Il suppose une attaque hors ligne très rapide et des caractères choisis au hasard. Un mot de passe volé par hameçonnage, ou déjà présent dans une fuite, est compromis quelle que soit sa longueur.",
  },
  {
    question: 'Quelle longueur choisir ?',
    answer:
      "Pour un mot de passe aléatoire, 16 caractères conviennent à la plupart des comptes. Pour votre messagerie, votre banque et votre gestionnaire de mots de passe, visez davantage et activez la double authentification.",
  },
  {
    question: 'Faut-il changer régulièrement ses mots de passe ?',
    answer:
      "Un changement périodique sans raison apporte peu et pousse à choisir des variantes faciles à deviner. Changez un mot de passe si le service a subi une fuite, si vous l'avez partagé ou s'il sert à plusieurs comptes.",
  },
];

export default function Page() {
  return (
    <ToolLayout
      tool={tool}
      calculator={<PasswordTool />}
      faqs={faqs}
      howItWorks={
        <>
          <p>
            La force d&apos;un mot de passe se mesure en bits d&apos;entropie. Chaque bit supplémentaire double le nombre
            d&apos;essais nécessaires pour le trouver.
          </p>
          <p className="formula">Entropie = longueur × log₂(nombre de caractères possibles)</p>
          <p>
            Cette formule suppose un tirage au hasard. Or un mot de passe inventé contient souvent des motifs prévisibles. Le testeur
            réduit donc fortement la valeur des mots courants, des suites comme « azerty » ou « 123 », des années et des répétitions,
            même quand un « 0 » remplace un « o ». Sa liste de mots est courte : un mot rare du dictionnaire peut être surévalué.
          </p>
          <p>
            Le temps de craquage correspond à la moitié des combinaisons, testées à 10 milliards d&apos;essais par seconde. C&apos;est
            le cas d&apos;une base de données volée et mal protégée. Une attaque en ligne, contre un site qui limite les essais, est
            beaucoup plus lente.
          </p>
          <p>
            Le générateur utilise la source aléatoire sécurisée de votre navigateur (Web Crypto). Le mot de passe est créé sur votre
            appareil et n&apos;est pas enregistré.
          </p>
        </>
      }
      examples={
        <>
          <p>
            « Azerty2024 » mélange majuscule, minuscules et chiffres, et beaucoup de sites l&apos;acceptent. Il ne contient pourtant
            qu&apos;un mot courant et une année : il céderait en moins d&apos;une seconde. La longueur et le hasard comptent plus que
            la complexité apparente.
          </p>
          <RefTable caption="Mots de passe aléatoires : force et temps de craquage" head={['Composition', 'Entropie', 'Force', 'Temps théorique']} rows={rows} />
          <h3>Trois habitudes utiles</h3>
          <ul>
            <li><strong>Un compte, un mot de passe.</strong> Une fuite sur un site n&apos;ouvre alors pas les autres.</li>
            <li><strong>Un gestionnaire de mots de passe.</strong> Il retient des mots de passe longs à votre place.</li>
            <li><strong>La double authentification.</strong> Elle protège le compte même si le mot de passe est connu.</li>
          </ul>
          <p>
            Pour aller plus loin, consultez les conseils de l&apos;ANSSI et de la CNIL en France, de l&apos;Office fédéral de la
            cybersécurité en Suisse ou du site Pensez cybersécurité au Canada.
          </p>
        </>
      }
    />
  );
}
