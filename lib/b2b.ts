import { EVENT_CATEGORIES, EVENT_REGIONS, PRICE_TYPES } from './event-types.ts';
import { DECISION_TOOLS, getTool } from './tools.ts';

/** Ancres de la page /partenaires-b2b : elles présélectionnent la formule de la commande et la demande du formulaire. */
export const B2B_REQUESTS = {
  'sponsoriser-outil': "Sponsoring d'outil exclusif",
  'sponsoriser-newsletter': 'Sponsoring newsletter et relance email',
  'soumettre-evenement': 'Publier ou sponsoriser un événement',
} as const;
export type B2bRequest = keyof typeof B2B_REQUESTS;
export const isB2bRequest = (id: string): id is B2bRequest => id in B2B_REQUESTS;

/** Prix en USD, repris par la page Annonceurs et par les emails de prospection. */
export const B2B_PRICES = { sponsor: 150, event: 75, full: 290 } as const;

export interface B2bField {
  name: string;
  label: string;
  type?: 'text' | 'email' | 'url' | 'datetime-local' | 'textarea';
  options?: readonly string[];
  optional?: boolean;
  autoComplete?: string;
}

const CONTACT: B2bField[] = [
  { name: 'societe', label: 'Société ou organisation', autoComplete: 'organization' },
  { name: 'nom', label: 'Votre nom', autoComplete: 'name' },
  { name: 'email', label: 'Email professionnel', type: 'email', autoComplete: 'email' },
  { name: 'site', label: 'Site web', type: 'url', optional: true, autoComplete: 'url' },
];

const SPECIFIC: Record<B2bRequest, B2bField[]> = {
  'sponsoriser-outil': [
    { name: 'outil', label: 'Calculateur visé', options: [...DECISION_TOOLS.map((t) => getTool(t).name), 'Autre calculateur'] },
    { name: 'pays', label: 'Pays visé', options: ['France', 'Suisse', 'Québec', 'Plusieurs pays'] },
  ],
  'sponsoriser-newsletter': [{ name: 'periode', label: 'Période souhaitée', optional: true }],
  'soumettre-evenement': [
    { name: 'titre', label: "Nom de l'événement" },
    { name: 'formule', label: 'Formule', options: ['Annonce simple', 'Pack « À la Une » (sponsorisé)'] },
    { name: 'debut', label: 'Début (heure du lieu)', type: 'datetime-local' },
    { name: 'fin', label: 'Fin (heure du lieu)', type: 'datetime-local' },
    { name: 'lieu', label: 'Ville et pays, ou « En ligne »' },
    { name: 'zone', label: 'Zone géographique', options: Object.values(EVENT_REGIONS) },
    { name: 'categorie', label: 'Catégorie', options: EVENT_CATEGORIES },
    { name: 'acces', label: 'Accès', options: PRICE_TYPES },
    { name: 'inscription', label: "Lien d'inscription", type: 'url' },
  ],
};

export const b2bFields = (request: B2bRequest): B2bField[] => [
  ...CONTACT,
  ...SPECIFIC[request],
  { name: 'message', label: request === 'soumettre-evenement' ? "Description de l'événement" : 'Votre projet', type: 'textarea' },
];

/** Sujet et corps de l'email, une ligne par champ rempli. */
export function b2bMessage(request: B2bRequest, values: Record<string, string>): { subject: string; body: string } {
  const lines = b2bFields(request).flatMap((f) => {
    const value = (values[f.name] ?? '').trim();
    if (!value) return [];
    if (f.type === 'textarea') return [`\n${f.label} :\n${value}`];
    return [`${f.label} : ${f.type === 'datetime-local' ? value.replace('T', ' à ') : value}`];
  });
  return { subject: `B2B MonKalkulo : ${B2B_REQUESTS[request]}`, body: [`Demande : ${B2B_REQUESTS[request]}`, ...lines].join('\n') };
}
