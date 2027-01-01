/** Réglages du formulaire d'inscription, déduits de l'adresse fournie par le prestataire d'emailing. */
export interface NewsletterConfig {
  action: string;
  provider: string;
  /** Noms des champs attendus par le prestataire. */
  email: string;
  interest: string;
  hidden: Record<string, string>;
}

export const INTERESTS = ['Finance & Épargne', 'Expatriation (FR/CH/QC)', 'Freelance & Business', 'Événements & Opportunités'] as const;

const PROVIDERS: (Omit<NewsletterConfig, 'action'> & { host: string })[] = [
  // `email_address_check` est le piège à robots de Brevo : il doit rester vide.
  { host: 'sibforms.com', provider: 'Brevo', email: 'EMAIL', interest: 'INTERET', hidden: { email_address_check: '', locale: 'fr' } },
  { host: 'mailerlite.com', provider: 'MailerLite', email: 'fields[email]', interest: 'fields[interet]', hidden: { 'ml-submit': '1', anticsrf: 'true' } },
  { host: 'beehiiv.com', provider: 'Beehiiv', email: 'email', interest: 'interet', hidden: {} },
];

/** null si l'adresse est vide, invalide ou sans HTTPS : rien ne s'affiche alors. */
export function newsletterConfig(action: string): NewsletterConfig | null {
  const url = URL.canParse(action.trim()) ? new URL(action.trim()) : null;
  if (url?.protocol !== 'https:') return null;
  const known = PROVIDERS.find(({ host }) => url.hostname === host || url.hostname.endsWith(`.${host}`));
  const { provider, email, interest, hidden } = known ?? { provider: url.hostname, email: 'EMAIL', interest: 'INTERET', hidden: {} };
  return { action: url.href, provider, email, interest, hidden };
}

export const NEWSLETTER = newsletterConfig(process.env.NEXT_PUBLIC_NEWSLETTER_FORM_ACTION ?? '');
