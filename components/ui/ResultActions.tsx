'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { Copy, Share2 } from 'lucide-react';
import { SITE } from '@/lib/site';

const canUseNativeShare = () => typeof navigator !== 'undefined' && typeof navigator.share === 'function';

export interface ResultActionsProps {
  copyText: string;
  shareText: string;
  sharePath: string;
  copyLabel?: string;
  /** Copie le texte seul, sans l'adresse de l'outil (mot de passe). */
  bareCopy?: boolean;
  /** Légende TikTok ; à défaut, le message partagé. TikTok n'accepte pas de lien de partage web. */
  tiktokText?: string;
}

export function ResultActions({ copyText, shareText, sharePath, copyLabel = 'Copier le résultat', bareCopy, tiktokText = shareText }: ResultActionsProps) {
  const [toast, setToast] = useState('');
  const [open, setOpen] = useState(false);
  const [native, setNative] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const panelId = useId();

  useEffect(() => {
    setNative(canUseNativeShare());
    return () => clearTimeout(timer.current);
  }, []);

  const url = `${SITE.url}${sharePath}`;
  const message = `${shareText}\n${url}`;

  const notify = (text: string) => {
    clearTimeout(timer.current);
    setToast(text);
    timer.current = setTimeout(() => setToast(''), 2800);
  };

  const copy = async (text: string, done: string) => {
    try {
      await navigator.clipboard.writeText(text);
      notify(done);
    } catch {
      notify('Copie bloquée par le navigateur. Sélectionnez le texte à la main.');
    }
  };

  const links = [
    { label: 'WhatsApp', href: `https://wa.me/?text=${encodeURIComponent(message)}` },
    { label: 'X', href: `https://x.com/intent/post?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(url)}` },
    { label: 'LinkedIn', href: `https://www.linkedin.com/feed/?shareActive=true&text=${encodeURIComponent(message)}` },
  ];
  const option = 'inline-flex h-11 items-center rounded-full border border-slate-700 bg-white/5 px-4 text-sm font-semibold text-white transition-colors duration-150 hover:border-slate-500 hover:bg-white/10 focus-visible:outline-action';
  const main = 'inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full px-4 font-semibold transition-colors duration-150 focus-visible:outline-white';

  return (
    <div>
      <div className="flex flex-col gap-3">
        <button
          type="button"
          onClick={() => copy(bareCopy ? copyText : `${copyText}\n${url}`, bareCopy ? 'Copié' : 'Résultat copié')}
          className={`${main} bg-action text-navy hover:bg-action-hover`}
        >
          <Copy aria-hidden="true" className="size-5" /> {copyLabel}
        </button>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen(!open)}
          className={`${main} border border-slate-700 bg-white/5 text-sm text-white hover:bg-white/10`}
        >
          <Share2 aria-hidden="true" className="size-5" /> Partager (TikTok / WhatsApp / X)
        </button>
      </div>

      <div id={panelId} hidden={!open} className="mt-4 rounded-xl border border-slate-800 bg-white/5 p-4">
        <p className="text-sm leading-6 whitespace-pre-line text-slate-200">{shareText}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" onClick={() => copy(`${tiktokText}\n${url}`, 'Légende copiée. Collez-la dans TikTok.')} className={option}>
            Légende TikTok
          </button>
          {links.map((l) => (
            <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer" className={option}>{l.label}</a>
          ))}
          <button type="button" onClick={() => copy(message, 'Message copié')} className={option}>Copier le message</button>
          {native && (
            <button type="button" onClick={() => navigator.share({ text: shareText, url }).catch(() => {})} className={option}>
              Autres applications
            </button>
          )}
        </div>
      </div>

      <div role="status" className="pointer-events-none fixed inset-x-4 bottom-6 z-50 flex justify-center">
        {toast && <p className="rounded-lg bg-navy px-5 py-3 text-sm font-medium text-white shadow-lg ring-1 ring-white/20">{toast}</p>}
      </div>
    </div>
  );
}
