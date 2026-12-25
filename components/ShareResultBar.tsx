'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { Check, ChevronDown, Copy, ImageDown, Link2, MessageCircle } from 'lucide-react';
import { downloadBlob, renderShareImage, type ShareImage } from '@/lib/share-image';
import { SITE } from '@/lib/site';

const canUseNativeShare = () => typeof navigator !== 'undefined' && typeof navigator.share === 'function';

export interface ShareResultBarProps {
  copyText: string;
  shareText: string;
  /** Chemin avec la simulation (voir useUrlState). */
  sharePath: string;
  /** Lien joint aux messages publics ; à défaut, la simulation. Sert aux données sensibles (santé, naissance). */
  messagePath?: string;
  copyLabel?: string;
  linkLabel?: string;
  /** Résultat secret (mot de passe) : on copie le texte seul, sans lien ni image. */
  bareCopy?: boolean;
  /** Légende TikTok ; à défaut, le message partagé. TikTok n'accepte pas de lien de partage web. */
  tiktokText?: string;
}

export function ShareResultBar({
  copyText, shareText, sharePath, messagePath = sharePath, copyLabel = 'Copier le résultat',
  linkLabel = 'Copier le lien de ma simulation', bareCopy, tiktokText = shareText, image,
}: ShareResultBarProps & { image?: ShareImage }) {
  const [toast, setToast] = useState('');
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(false);
  const [native, setNative] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const panelId = useId();

  useEffect(() => {
    setNative(canUseNativeShare());
    return () => clearTimeout(timer.current);
  }, []);

  const link = `${SITE.url}${sharePath}`;
  const publicLink = `${SITE.url}${messagePath}`;
  const message = `${shareText}\n${publicLink}`;

  const notify = (text: string, mainCopied = false) => {
    clearTimeout(timer.current);
    setToast(text);
    setCopied(mainCopied);
    timer.current = setTimeout(() => { setToast(''); setCopied(false); }, 2800);
  };

  const copy = async (text: string, done: string, main = false) => {
    try {
      await navigator.clipboard.writeText(text);
      notify(done, main);
    } catch {
      notify("Copie bloquée par le navigateur. Copiez l'adresse ou le texte à la main.");
    }
  };

  const download = async () => {
    if (!image || busy) return;
    setBusy(true);
    try {
      const slug = sharePath.split(/[?#]/)[0]!.split('/').filter(Boolean).pop();
      downloadBlob(await renderShareImage(image), `kalkulo-${slug}.png`);
      notify('Image téléchargée');
    } catch {
      notify("L'image n'a pas pu être créée. Faites plutôt une capture d'écran.");
    } finally {
      setBusy(false);
    }
  };

  const networks = [
    { label: 'X', href: `https://x.com/intent/post?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(publicLink)}` },
    { label: 'LinkedIn', href: `https://www.linkedin.com/feed/?shareActive=true&text=${encodeURIComponent(message)}` },
  ];
  const option = 'inline-flex h-11 items-center gap-2 rounded-full border border-slate-700 bg-white/5 px-4 text-sm font-semibold text-white transition-colors duration-150 hover:border-slate-500 hover:bg-white/10 focus-visible:outline-action';
  const main = 'inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-action px-4 font-semibold text-navy transition-colors duration-150 hover:bg-action-hover focus-visible:outline-white';
  const second = 'inline-flex min-h-12 items-center justify-center gap-2 rounded-3xl border border-slate-700 bg-white/5 px-3 py-1.5 text-left text-sm leading-5 font-semibold text-white transition-colors duration-150 hover:border-slate-500 hover:bg-white/10 focus-visible:outline-action disabled:text-slate-500';

  return (
    <div role="group" aria-label="Partager le résultat">
      {bareCopy ? (
        <button type="button" onClick={() => copy(copyText, 'Copié', true)} className={main}>
          {copied ? <Check aria-hidden="true" className="size-5" /> : <Copy aria-hidden="true" className="size-5" />}
          {copied ? 'Copié !' : copyLabel}
        </button>
      ) : (
        <button type="button" onClick={() => copy(link, 'Lien copié', true)} className={main}>
          {copied ? <Check aria-hidden="true" className="size-5" /> : <Link2 aria-hidden="true" className="size-5" />}
          {copied ? 'Lien copié !' : linkLabel}
        </button>
      )}
      <div className={`mt-3 grid gap-3 ${bareCopy ? '' : 'grid-cols-2'}`}>
        <a href={`https://wa.me/?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer" className={second}>
          <MessageCircle aria-hidden="true" className="size-5 shrink-0" /> Partager sur WhatsApp
        </a>
        {!bareCopy && (
          <button type="button" onClick={download} disabled={!image || busy} className={second}>
            <ImageDown aria-hidden="true" className="size-5 shrink-0" /> {busy ? 'Création…' : 'Télécharger mon résultat (PNG)'}
          </button>
        )}
      </div>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen(!open)}
        className="mx-auto mt-1 flex min-h-11 items-center gap-1.5 px-3 text-sm font-medium text-slate-300 transition-colors duration-150 hover:text-white focus-visible:outline-action"
      >
        TikTok, X, LinkedIn et plus
        <ChevronDown aria-hidden="true" className={`size-4 transition-transform duration-150 ${open ? 'rotate-180' : ''}`} />
      </button>

      <div id={panelId} hidden={!open} className="mt-1 rounded-xl border border-slate-800 bg-white/5 p-4">
        <p className="text-sm leading-6 whitespace-pre-line text-slate-200">{shareText}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {!bareCopy && (
            <button type="button" onClick={() => copy(`${copyText}\n${publicLink}`, 'Résultat copié')} className={option}>{copyLabel}</button>
          )}
          <button type="button" onClick={() => copy(`${tiktokText}\n${publicLink}`, 'Légende copiée. Collez-la dans TikTok.')} className={option}>Légende TikTok</button>
          {networks.map((l) => (
            <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer" className={option}>{l.label}</a>
          ))}
          {native && (
            <button type="button" onClick={() => navigator.share({ text: shareText, url: publicLink }).catch(() => {})} className={option}>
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
