import { RefTable, ToolLayout } from '@/components/ToolLayout';
import { BmiCalculator } from '@/components/tools/BmiCalculator';
import { ACTIVITY, basalMetabolism, bmi, normalWeightRange } from '@/lib/calc/health';
import { formatNumber } from '@/lib/format';
import { toolMetadata, type Faq } from '@/lib/seo';
import { getTool } from '@/lib/tools';

const tool = getTool('imc-calories');
export const metadata = toolMetadata(tool);

const rows = [155, 160, 165, 170, 175, 180, 185, 190].map((cm) => {
  const r = normalWeightRange(cm);
  const feet = Math.round(cm / 2.54);
  return [`${formatNumber(cm / 100, 2)} m`, `${Math.floor(feet / 12)} pi ${feet % 12} po`, `${formatNumber(r.min)} à ${formatNumber(r.max)} kg`, `${formatNumber(r.min / 0.45359237)} à ${formatNumber(r.max / 0.45359237)} lb`];
});

const kcal = (n: number) => formatNumber(Math.round(n / 10) * 10);
const woman = basalMetabolism('female', 62, 166, 40);
const man = basalMetabolism('male', 80, 180, 40);

const faqs: Faq[] = [
  {
    question: "L'IMC est-il fiable ?",
    answer:
      "C'est un bon repère à l'échelle d'une population, moins précis pour une personne. Il ne distingue pas les muscles de la graisse et n'indique pas où elle se situe. Un médecin le complète avec le tour de taille, les antécédents et des analyses.",
  },
  {
    question: "Peut-on utiliser cet outil pour un enfant ou un adolescent ?",
    answer:
      "Non. Avant 18 ans, l'IMC varie avec l'âge et le sexe et se lit sur des courbes de croissance. L'outil affiche alors la valeur sans l'interpréter. Un pédiatre ou un médecin de famille peut la situer.",
  },
  {
    question: 'Quelle est la différence entre métabolisme de base et besoins caloriques ?',
    answer:
      "Le métabolisme de base est l'énergie dépensée au repos complet pour faire fonctionner le corps. Les besoins caloriques y ajoutent l'activité de la journée. Ils correspondent à l'apport qui maintient à peu près le poids actuel.",
  },
  {
    question: 'Mes données de santé sont-elles enregistrées ?',
    answer:
      "Non. Le calcul s'exécute dans votre navigateur. Votre taille, votre poids et votre âge ne nous sont pas transmis. Ils figurent seulement à la fin de l'adresse de la page, après le signe #, une partie que le navigateur n'envoie pas au site. Ne partagez ce lien qu'avec une personne de confiance.",
  },
];

export default function Page() {
  return (
    <ToolLayout
      tool={tool}
      calculator={<BmiCalculator />}
      faqs={faqs}
      howItWorks={
        <>
          <p>
            L&apos;indice de masse corporelle (IMC) met en rapport le poids et la taille. L&apos;Organisation mondiale de la santé
            s&apos;en sert pour classer la corpulence des adultes.
          </p>
          <p className="formula">IMC = poids (kg) ÷ taille (m)²</p>
          <p>
            L&apos;outil estime ensuite votre métabolisme de base avec l&apos;équation de Mifflin-St Jeor, largement utilisée en
            nutrition :
          </p>
          <p className="formula">
            Femme : 10 × poids + 6,25 × taille (cm) − 5 × âge − 161
            <br />
            Homme : 10 × poids + 6,25 × taille (cm) − 5 × âge + 5
          </p>
          <p>
            Ce résultat est multiplié par un facteur d&apos;activité, de {formatNumber(ACTIVITY.sedentary.factor, 1)} pour une
            personne sédentaire à {formatNumber(ACTIVITY.active.factor, 3)} pour un entraînement presque quotidien. On obtient une
            estimation des calories dépensées en une journée. L&apos;écart avec la réalité peut dépasser 10 % d&apos;une personne à
            l&apos;autre.
          </p>
        </>
      }
      examples={
        <>
          <ul>
            <li>
              Une femme de 40 ans, 1,66 m et 62 kg, a un IMC de <strong>{formatNumber(bmi(62, 166), 1)}</strong>. Son métabolisme de
              base est d&apos;environ {kcal(woman)} kcal, et ses besoins de {kcal(woman * ACTIVITY.light.factor)} kcal avec une
              activité légère.
            </li>
            <li>
              Un homme de 40 ans, 1,80 m et 80 kg, a un IMC de <strong>{formatNumber(bmi(80, 180), 1)}</strong>. Son métabolisme de
              base est d&apos;environ {kcal(man)} kcal, et ses besoins de {kcal(man * ACTIVITY.light.factor)} kcal avec la même
              activité.
            </li>
          </ul>
          <RefTable caption="Poids correspondant à un IMC de 18,5 à 24,9" head={['Taille', 'Pieds et pouces', 'En kg', 'En livres']} rows={rows} />
          <p>
            Les seuils sont les mêmes en France, en Suisse et au Québec. Au Québec, le poids se donne souvent en livres et la taille
            en pieds : choisissez ces unités en haut du calculateur.
          </p>
          <h3>Ce que l&apos;IMC ne dit pas</h3>
          <p>
            Un sportif musclé peut dépasser 25 sans excès de graisse. À l&apos;inverse, une personne âgée peut avoir un IMC normal et
            manquer de muscle. L&apos;indice ne s&apos;applique pas pendant la grossesse. Si votre poids ou votre alimentation vous
            préoccupe, parlez-en à un professionnel de santé avant de changer vos habitudes.
          </p>
        </>
      }
    />
  );
}
