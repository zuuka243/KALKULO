import { RefTable, ToolLayout } from '@/components/ToolLayout';
import { TripCalculator } from '@/components/tools/TripCalculator';
import { TRIP_PRICES, computeTrip, type Energy } from '@/lib/calc/trip';
import { formatMoney, formatNumber, type Currency } from '@/lib/format';
import { toolMetadata, type Faq } from '@/lib/seo';
import { getTool } from '@/lib/tools';

const tool = getTool('cout-trajet');
export const metadata = toolMetadata(tool);

const USE: Record<Energy, number> = { petrol: 6.5, diesel: 5.3, electric: 17 };
const trip = (distance: number, energy: Energy, currency: Currency = 'EUR', unitPrice = TRIP_PRICES[currency][energy], tolls = 0, people = 1) =>
  computeTrip({ distance, roundTrip: false, energy, consumption: USE[energy], unitPrice, chargingLoss: 0.1, tolls, people });
const eur = (n: number) => formatMoney(n, 'EUR');
const routeRow = (name: string, km: number, currency: Currency) => [
  name,
  `${formatNumber(km)} km`,
  ...(['petrol', 'diesel', 'electric'] as const).map((e) => formatMoney(trip(km, e, currency).total, currency)),
];
const FAST = 0.55;
const shared = trip(465, 'petrol', 'EUR', TRIP_PRICES.EUR.petrol, 40, 4);

const faqs: Faq[] = [
  {
    question: 'Où trouver la consommation de ma voiture ?',
    answer:
      "Sur l'ordinateur de bord, dans la moyenne depuis la dernière remise à zéro. Vous pouvez aussi faire le plein, rouler, refaire le plein, puis diviser les litres ajoutés par les kilomètres parcourus et multiplier par 100.",
  },
  {
    question: 'Pourquoi ajouter 10 % pour une voiture électrique ?',
    answer:
      "Une partie de l'électricité se perd en chaleur pendant la recharge. Le compteur facture donc plus de kWh que la batterie n'en reçoit. Si votre borne affiche déjà l'énergie facturée, décochez cette option.",
  },
  {
    question: 'Comment partager les frais en covoiturage ?',
    answer:
      "Divisez le carburant et les péages par le nombre de personnes à bord, y compris celle qui conduit. Partager les frais est admis, mais gagner de l'argent transforme le trajet en activité professionnelle, avec d'autres règles.",
  },
  {
    question: "Le coût affiché est-il le vrai coût de la voiture ?",
    answer:
      "Non, c'est la dépense directe du trajet. L'usure, les pneus, l'entretien, l'assurance et la perte de valeur s'ajoutent. Pour un remboursement professionnel, utilisez plutôt le barème kilométrique officiel de votre pays.",
  },
  {
    question: 'Comment convertir des miles par gallon en litres aux 100 km ?',
    answer:
      "Pour le gallon américain, divisez 235 par le nombre de miles par gallon. Une voiture à 36 mpg consomme ainsi environ 6,5 L aux 100 km. Avec le gallon impérial, encore utilisé au Canada, divisez plutôt 282.",
  },
];

export default function Page() {
  return (
    <ToolLayout
      tool={tool}
      calculator={<TripCalculator />}
      faqs={faqs}
      howItWorks={
        <>
          <p>
            Le coût d&apos;un trajet dépend de quatre éléments : la distance, la consommation, le prix de l&apos;énergie et les péages.
            L&apos;outil les réunit, puis partage la somme entre les personnes à bord.
          </p>
          <p className="formula">Coût = distance ÷ 100 × consommation × prix unitaire + péages</p>
          <ul>
            <li><strong>Essence et diesel</strong> : la consommation s&apos;exprime en litres aux 100 km et le prix au litre.</li>
            <li><strong>Électrique</strong> : la consommation s&apos;exprime en kWh aux 100 km et le prix au kWh.</li>
            <li><strong>Aller-retour</strong> : la distance est doublée. Indiquez en revanche les péages des deux sens.</li>
          </ul>
          <h3>Les pertes de recharge</h3>
          <p>
            Pour une voiture électrique, l&apos;outil ajoute 10 % d&apos;énergie, car la recharge produit de la chaleur. Une voiture qui
            consomme 17 kWh aux 100 km en demande donc près de 19 au compteur. Vous pouvez retirer cette marge d&apos;un clic.
          </p>
          <h3>Des prix à actualiser</h3>
          <p>
            Les prix proposés au départ sont indicatifs et datent de décembre 2026. Le carburant change chaque semaine, et
            l&apos;électricité dépend de votre contrat. Remplacez-les par ceux de votre station, de votre facture ou de la borne prévue pour
            obtenir un résultat utile. En changeant de monnaie, vous chargez les prix indicatifs du pays correspondant.
          </p>
        </>
      }
      examples={
        <>
          <p>
            De Paris à Lyon, il y a environ 465 km. Avec une voiture à essence qui consomme 6,5 L, il faut{' '}
            {formatNumber(shared.energyUsed, 1)} litres, soit {eur(shared.energyCost)} de carburant. En ajoutant par exemple {eur(40)} de
            péage, le trajet coûte <strong>{eur(shared.total)}</strong>. À quatre, chaque personne paie{' '}
            <strong>{eur(shared.perPerson)}</strong>.
          </p>
          <RefTable
            caption="Énergie seule, aller simple, distances arrondies et prix indicatifs"
            head={['Trajet', 'Distance', 'Essence', 'Diesel', 'Électrique']}
            rows={[routeRow('Paris – Lyon', 465, 'EUR'), routeRow('Genève – Zurich', 280, 'CHF'), routeRow('Montréal – Québec', 255, 'CAD')]}
          />
          <p>
            Pour l&apos;électrique, ces montants supposent une recharge à domicile. Sur un long trajet, vous utiliserez plutôt des bornes
            rapides, bien plus chères.
          </p>
          <RefTable
            caption="Coût de l'énergie aux 100 km en France"
            head={['Énergie', 'Consommation', 'Prix unitaire', 'Aux 100 km']}
            rows={[
              ['Électrique, à domicile', '17 kWh', `${formatNumber(TRIP_PRICES.EUR.electric, 4)} €`, eur(trip(100, 'electric').total)],
              ['Électrique, borne rapide', '17 kWh', `${formatNumber(FAST, 2)} €`, eur(trip(100, 'electric', 'EUR', FAST).total)],
              ['Diesel', '5,3 L', `${formatNumber(TRIP_PRICES.EUR.diesel, 2)} €`, eur(trip(100, 'diesel').total)],
              ['Essence', '6,5 L', `${formatNumber(TRIP_PRICES.EUR.petrol, 2)} €`, eur(trip(100, 'petrol').total)],
            ]}
          />
          <p>
            La voiture électrique est donc très économique quand on recharge chez soi. Sur borne rapide, elle coûte à peu près autant
            qu&apos;un diesel sobre. Le lieu de recharge compte plus que le modèle.
          </p>
          <h3>Cinq façons de réduire la facture</h3>
          <ul>
            <li><strong>Rouler à 110 km/h au lieu de 130</strong> : la résistance de l&apos;air augmente vite avec la vitesse.</li>
            <li><strong>Vérifier la pression des pneus</strong> une fois par mois et avant un long trajet.</li>
            <li><strong>Retirer le coffre de toit</strong> dès qu&apos;il ne sert plus.</li>
            <li><strong>Comparer les stations</strong> : celles des autoroutes sont en général les plus chères.</li>
            <li><strong>Partager le trajet</strong> : une deuxième personne à bord divise la dépense par deux.</li>
          </ul>
          <h3>Voiture, train ou autocar ?</h3>
          <p>
            Pour une personne seule, le train est souvent compétitif dès que les péages et le stationnement s&apos;ajoutent. À trois ou
            quatre, la voiture reprend l&apos;avantage. Comparez le coût par personne de l&apos;outil au prix du billet, et n&apos;oubliez
            pas le temps passé : notre calculateur de coût en heures de vie peut vous aider à trancher.
          </p>
          <p>
            En hiver, prévoyez une marge. Au Québec, le froid augmente la consommation de toutes les voitures, et celle d&apos;une électrique
            encore davantage à cause du chauffage. Ajoutez 20 à 30 % pour rester prudent.
          </p>
          <h3>Calculer un budget mensuel</h3>
          <p>
            L&apos;outil sert aussi pour les trajets quotidiens. Calculez un aller-retour entre votre domicile et votre travail, puis
            multipliez le résultat par le nombre de jours de présence. Pour 25 km par trajet en voiture à essence, l&apos;aller-retour coûte
            environ {eur(trip(50, 'petrol').total)}. Avec 20 jours par mois, cela représente{' '}
            <strong>{eur(trip(1000, 'petrol').total)}</strong>, sans compter le stationnement.
          </p>
          <p>
            Deux jours de télétravail par semaine réduisent cette somme d&apos;environ 40 %. Comparez aussi ce montant au prix d&apos;un
            abonnement de transport, dont votre employeur rembourse parfois une partie.
          </p>
        </>
      }
    />
  );
}
