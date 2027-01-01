import { useId } from 'react';
import Link from 'next/link';
import { Mail } from 'lucide-react';
import { COMPANY_INFO } from '@/lib/company';
import { INTERESTS, NEWSLETTER, type NewsletterConfig } from '@/lib/newsletter';
import { PrintButton } from './PrintReport';

const BOX = 'rounded-2xl border border-line bg-white p-5 shadow-card sm:p-6';

/**
 * Inscription à la newsletter, affichée seulement si NEXT_PUBLIC_NEWSLETTER_FORM_ACTION est renseignée.
 * `pdf-unlock` ajoute l'impression du bilan, toujours libre : le site promet des outils sans inscription.
 */
export function NewsletterBox({ variant, className = '' }: { variant: 'inline' | 'card' | 'pdf-unlock'; className?: string }) {
  if (variant === 'pdf-unlock') {
    return (
      <section aria-label="Bilan de simulation" className={`${BOX} print:hidden ${className}`}>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold">Gardez une trace de votre simulation</h2>
            <p className="mt-1 text-sm leading-6 text-slate-600">
              Imprimez le bilan ou choisissez « Enregistrer au format PDF » dans la fenêtre d&apos;impression. C&apos;est gratuit et sans inscription.
            </p>
          </div>
          <PrintButton />
        </div>
        {NEWSLETTER && (
          <div className="mt-6 border-t border-line pt-6">
            <Signup config={NEWSLETTER} title="Recevoir nos prochains conseils" />
          </div>
        )}
      </section>
    );
  }
  if (!NEWSLETTER) return null;
  return (
    <section aria-label="Newsletter" className={`${variant === 'card' ? BOX : 'border-y border-line py-8'} print:hidden ${className}`}>
      <Signup config={NEWSLETTER} title="La newsletter MonKalkulo" />
    </section>
  );
}

function Signup({ config, title }: { config: NewsletterConfig; title: string }) {
  const id = useId();
  return (
    <form action={config.action} method="post" target="_blank" rel="noopener" aria-labelledby={`${id}-title`} className="grid gap-5">
      <div>
        <h2 id={`${id}-title`} className="text-xl font-bold tracking-tight">{title}</h2>
        <p className="mt-1 text-sm leading-6 text-slate-600">Nouveaux barèmes, guides chiffrés et opportunités. Zéro spam, désinscription en un clic.</p>
      </div>
      <fieldset>
        <legend className="mb-2 text-sm font-medium">Votre centre d&apos;intérêt principal (facultatif)</legend>
        <div className="flex flex-wrap gap-2">
          {INTERESTS.map((name) => (
            <label key={name} className="flex min-h-11 cursor-pointer items-center rounded-full border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700 transition-colors duration-150 hover:border-slate-400 has-checked:border-navy has-checked:bg-navy has-checked:text-white has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-trust">
              <input type="radio" name={config.interest} value={name} className="sr-only" />
              {name}
            </label>
          ))}
        </div>
      </fieldset>
      <div>
        <label htmlFor={`${id}-email`} className="mb-1.5 block text-sm font-medium">Votre email</label>
        <div className="flex flex-col gap-3 sm:flex-row">
          <input id={`${id}-email`} type="email" name={config.email} required autoComplete="email" maxLength={120} className="h-12 w-full min-w-0 rounded-lg border border-slate-400 bg-white px-3 text-base text-navy" />
          <button type="submit" className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-lg bg-navy px-5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-slate-800">
            <Mail aria-hidden="true" className="size-4" /> S&apos;inscrire
          </button>
        </div>
      </div>
      {Object.entries(config.hidden).map(([name, value]) => <input key={name} type="hidden" name={name} value={value} />)}
      <p className="text-xs leading-5 text-slate-600">
        En vous inscrivant, vous acceptez de recevoir par email la newsletter de {COMPANY_INFO.legalName}, qui peut contenir des offres
        de partenaires signalées comme telles. Vos simulations ne sont pas transmises.{' '}
        <Link href="/politique-de-confidentialite" className="underline">Politique de confidentialité</Link>.
      </p>
    </form>
  );
}
