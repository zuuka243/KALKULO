'use client';

import { useId, useState } from 'react';
import Link from 'next/link';
import { Download, FileText } from 'lucide-react';
import { COMPANY_INFO } from '@/lib/company';
import { GUIDE } from '@/lib/guide';
import { NEWSLETTER } from '@/lib/newsletter';

const ACTION = 'inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-lg bg-action px-5 text-sm font-semibold text-navy transition-colors duration-150 hover:bg-action-hover';

/**
 * Guide des barèmes. Avec un prestataire d'emailing, l'inscription part chez lui dans un nouvel
 * onglet pendant que le PDF se télécharge. Le guide reste accessible sans inscription : l'accord
 * donné à la newsletter est ainsi libre, comme l'exige le RGPD. Sans prestataire, seul le PDF est proposé.
 */
export function LeadMagnetBanner({ className = '' }: { className?: string }) {
  const id = useId();
  const [sent, setSent] = useState(false);

  const download = () => {
    const link = document.createElement('a');
    link.href = GUIDE.pdf;
    link.download = '';
    link.click();
    setSent(true);
  };

  return (
    <section aria-labelledby={`${id}-title`} className={`rounded-2xl border border-line bg-action-soft p-5 sm:p-6 print:hidden ${className}`}>
      <div className="flex gap-4">
        <FileText aria-hidden="true" className="mt-1 hidden size-8 shrink-0 text-emerald-700 sm:block" />
        <div className="min-w-0 flex-1">
          <h2 id={`${id}-title`} className="text-lg leading-7 font-semibold text-balance">
            Téléchargez gratuitement le {GUIDE.title} ({GUIDE.countries}){NEWSLETTER && ' + Recevez vos alertes mises à jour.'}
          </h2>
          {NEWSLETTER ? (
            <>
              <form action={NEWSLETTER.action} method="post" target="_blank" rel="noopener" onSubmit={download} className="mt-4">
                <label htmlFor={`${id}-email`} className="mb-1.5 block text-sm font-medium">Votre email</label>
                <div className="flex flex-col gap-3 sm:flex-row">
                  <input id={`${id}-email`} type="email" name={NEWSLETTER.email} required autoComplete="email" maxLength={120} className="h-12 w-full min-w-0 rounded-lg border border-slate-400 bg-white px-3 text-base text-navy" />
                  <button type="submit" className={ACTION}><Download aria-hidden="true" className="size-4" /> Recevoir le guide et les alertes</button>
                </div>
                {Object.entries(NEWSLETTER.hidden).map(([name, value]) => <input key={name} type="hidden" name={name} value={value} />)}
              </form>
              <p role="status" className="mt-3 text-sm leading-6 text-slate-700">
                {sent
                  ? <>Le guide se télécharge. Terminez votre inscription dans le nouvel onglet. <a href={GUIDE.pdf} download className="font-semibold text-trust underline">Relancer le téléchargement</a></>
                  : <a href={GUIDE.pdf} download className="inline-flex min-h-11 items-center font-semibold text-trust underline">Télécharger sans m&apos;inscrire</a>}
              </p>
              <p className="mt-1 text-xs leading-5 text-slate-600">
                En vous inscrivant, vous acceptez de recevoir par email la newsletter de {COMPANY_INFO.legalName} : mises à jour des barèmes, guides et offres de partenaires signalées comme telles.
                Désinscription en un clic. <Link href="/politique-de-confidentialite" className="underline">Politique de confidentialité</Link>.
              </p>
            </>
          ) : (
            <>
              <p className="mt-1 text-sm leading-6 text-slate-700">Impôt, cotisations, TVA et règles de crédit, réunis dans un PDF. Sans inscription.</p>
              <a href={GUIDE.pdf} download className={`${ACTION} mt-4`}><Download aria-hidden="true" className="size-4" /> Télécharger le guide</a>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
