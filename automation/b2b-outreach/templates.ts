import { COMPANY_INFO } from '../../lib/company.ts';
import { B2B_PRICES as PRICE } from '../../lib/b2b.ts';
import { LIVE_TOOLS } from '../../lib/tools.ts';
import type { Row, Step } from './sequence.ts';

const C = COMPANY_INFO;
const ROLE = { fr: 'Président', en: 'President' } as const;

/** Une valeur du CSV tient sur une seule ligne : elle ne peut ajouter ni en-tête ni paragraphe. */
const clean = (v: string) => v.replace(/[\p{Cc}\p{Cf}\u2028\u2029]+/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, 100);

interface Copy {
  subject: string;
  body: string[];
}

function french(step: Step, event: boolean, company: string): Copy {
  const subject = event ? `Mettre en avant un événement de ${company} sur MonKalkulo` : `${company} sur un calculateur MonKalkulo`;
  if (step === 1) {
    return {
      subject,
      body: [
        `Je dirige ${C.legalName}, qui édite MonKalkulo (${C.domain}) : ${LIVE_TOOLS.length} calculateurs gratuits sur le salaire, le crédit, l'immobilier et l'activité indépendante, surtout pour la France, la Suisse et le Québec.`,
        ...(event
          ? [
              `Le site a aussi un agenda d'événements professionnels. Pour ${PRICE.event} USD, un événement de ${company} peut y figurer en tête de page, avec sa propre fiche et le lien vers vos inscriptions. La mention « Événement Sponsorisé » est affichée.`,
              "Avez-vous un événement à annoncer dans les prochains mois ?",
            ]
          : [
              `Pour ${PRICE.sponsor} USD par mois, ${company} peut être le seul sponsor d'un calculateur de votre choix : un encart sous les résultats, signalé comme publicité, au moment où la personne prépare sa décision. Notre newsletter, qui ouvrira bientôt, peut compléter cette présence.`,
              'Quel calculateur correspond le mieux à votre clientèle ?',
            ]),
        "Le site a ouvert fin décembre 2026. Son audience est donc récente, et je vous envoie les chiffres disponibles sur simple demande.",
        `Les offres en détail : ${C.domain}/partenaires-b2b/`,
      ],
    };
  }
  if (step === 2) {
    return {
      subject: `Re: ${subject}`,
      body: [
        event
          ? `Je reviens vers vous au sujet de la mise en avant d'un événement de ${company} sur MonKalkulo (${PRICE.event} USD).`
          : `Je reviens vers vous au sujet du sponsoring d'un calculateur MonKalkulo par ${company} (${PRICE.sponsor} USD par mois).`,
        event ? "Il me suffit du nom, de la date et du lien d'inscription pour vous préparer un aperçu, sans engagement." : 'Je peux vous préparer un aperçu de votre encart, sans engagement.',
        'Est-ce un sujet pour vous en ce moment ?',
      ],
    };
  }
  return {
    subject: `Re: ${subject}`,
    body: [
      'Je vous écris une dernière fois à ce sujet.',
      `Si une autre personne s'occupe ${event ? 'de la communication de vos événements' : 'des partenariats'} chez ${company}, pourriez-vous m'indiquer à qui m'adresser ?`,
      'Sans réponse de votre part, je ne vous relancerai plus. Merci pour votre temps.',
    ],
  };
}

function english(step: Step, event: boolean, company: string): Copy {
  const subject = event ? `Featuring an event by ${company} on MonKalkulo` : `${company} on a MonKalkulo calculator`;
  if (step === 1) {
    return {
      subject,
      body: [
        `I run ${C.legalName}, the publisher of MonKalkulo (${C.domain}): ${LIVE_TOOLS.length} free French-language calculators covering salaries, loans, property and freelancing, mainly for France, Switzerland and Quebec.`,
        ...(event
          ? [
              `The site also has a calendar of business events. For USD ${PRICE.event}, an event by ${company} can appear at the top of that page, with its own listing and a link to your registration page. It is labelled as sponsored.`,
              'Do you have an event to announce in the coming months?',
            ]
          : [
              `For USD ${PRICE.sponsor} per month, ${company} can be the only sponsor of a calculator of your choice: a placement below the results, labelled as advertising, at the moment the reader is preparing a decision. Our newsletter, opening soon, can add to it.`,
              'Which calculator would suit your customers best?',
            ]),
        'The site opened in late December 2026, so its audience is still new. I am happy to send you the figures we have on request.',
        `Our offers (in French): ${C.domain}/partenaires-b2b/`,
      ],
    };
  }
  if (step === 2) {
    return {
      subject: `Re: ${subject}`,
      body: [
        event
          ? `I am following up on featuring an event by ${company} on MonKalkulo (USD ${PRICE.event}).`
          : `I am following up on ${company} sponsoring a MonKalkulo calculator (USD ${PRICE.sponsor} per month).`,
        event ? 'With the name, date and registration link, I can prepare a preview with no commitment.' : 'I can prepare a preview of your placement with no commitment.',
        'Is this something you are considering at the moment?',
      ],
    };
  }
  return {
    subject: `Re: ${subject}`,
    body: [
      'This is my last message on this subject.',
      `If someone else handles ${event ? 'event promotion' : 'partnerships'} at ${company}, could you tell me who I should contact?`,
      'If I do not hear from you, I will not follow up again. Thank you for your time.',
    ],
  };
}

const PRIVACY = `${C.domain}/politique-de-confidentialite/#prospection`;
const LEGAL = {
  fr: [
    "Nous vous écrivons à votre adresse professionnelle, car cette offre concerne votre activité. Répondez à ce message pour savoir d'où vient votre adresse ou la faire supprimer.",
    `Vos données et vos droits : ${PRIVACY}`,
    'Si vous ne souhaitez plus recevoir nos propositions de partenariat, répondez simplement STOP.',
  ],
  en: [
    'We are writing to your business address because this offer relates to your work. Reply to this message to ask where we found your address or to have it deleted.',
    `Your data and your rights (in French): ${PRIVACY}`,
    'If you no longer wish to receive our partnership proposals, simply reply STOP.',
  ],
} as const;

/** Email complet en texte brut : aucun pixel de suivi, aucune pièce jointe. */
export function buildEmail(row: Row, step: Step, calendarUrl = ''): { subject: string; text: string } {
  const lang = row.language === 'en' ? 'en' : 'fr';
  const name = clean(row.first_name ?? '');
  const copy = (lang === 'en' ? english : french)(step, row.campaign_type === 'event', clean(row.company ?? ''));
  const hello = lang === 'en' ? 'Hello' : 'Bonjour';
  const call = calendarUrl && step < 3 ? [lang === 'en' ? `To pick a time for a short call: ${calendarUrl}` : `Pour choisir un créneau d'échange : ${calendarUrl}`] : [];
  const text = [
    `${hello}${name && ` ${name}`},`,
    ...copy.body,
    ...call,
    `${lang === 'en' ? 'Best regards,' : 'Cordialement,'}\n\n${C.director}\n${ROLE[lang]} — ${C.legalName}`,
    `--\n${C.legalName} · RCCM ${C.rccm}\n${C.address}\n${C.domain}`,
    ...LEGAL[lang],
  ].join('\n\n');
  return { subject: copy.subject, text };
}
