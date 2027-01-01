'use client';

import { useEffect, useState } from 'react';
import { Printer } from 'lucide-react';

export function PrintButton() {
  return (
    <button type="button" onClick={() => window.print()} className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-lg border border-slate-400 bg-white px-5 text-sm font-semibold text-navy transition-colors duration-150 hover:border-navy">
      <Printer aria-hidden="true" className="size-4" /> Imprimer ou enregistrer en PDF
    </button>
  );
}

/** En-tête du bilan, visible uniquement sur papier. La date est celle du visiteur, pas celle de la compilation. */
export function PrintHeader() {
  const [date, setDate] = useState('');
  useEffect(() => setDate(new Date().toLocaleDateString('fr-FR', { dateStyle: 'long' })), []);
  return (
    <div className="mb-6 hidden items-end justify-between border-b-2 border-navy pb-3 print:flex">
      <div>
        <p className="text-2xl font-extrabold tracking-tight">MonKalkulo</p>
        <p className="text-sm">Bilan de simulation</p>
      </div>
      <p className="text-right text-sm">monkalkulo.com<br />{date}</p>
    </div>
  );
}

export function PrintFooter() {
  return (
    <p className="mt-6 hidden border-t border-line pt-3 text-xs leading-5 print:block">
      Estimation indicative, calculée à partir des valeurs saisies. Elle ne remplace pas l&apos;avis d&apos;un professionnel.
    </p>
  );
}
