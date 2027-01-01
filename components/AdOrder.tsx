'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { ArrowUpRight, Check, CreditCard, Mail } from 'lucide-react';
import { EVENT_LIMITS, PACK_PRICES, TIME_ZONES, orderErrors, type AdOrder as Order, type EventDraft, type PackId } from '@/lib/ad-orders';
import { ORDER_API, canPayOnline, checkoutUrl } from '@/lib/checkout';
import { COMPANY_INFO, COMPANY_LINKS } from '@/lib/company';
import { EVENT_CATEGORIES, EVENT_REGIONS, PRICE_TYPES } from '@/lib/event-types';
import { NEWSLETTER } from '@/lib/newsletter';
import { AD_DAYS, AD_LIMITS, AD_REGIONS, adRegions, type AdDraft, type AdRegion, type FieldErrors } from '@/lib/sponsor-ads';
import { LIVE_TOOLS, getTool } from '@/lib/tools';
import { BUTTON, CONTROL, LABEL } from './ContactForm';
import { SponsoredCard } from './SponsoredSlot';

const PACKS: { id: PackId; name: string; unit: string; points: string[] }[] = [
  { id: 'event', name: 'Pack Événement « À la Une »', unit: 'par événement', points: ["En tête de l'agenda jusqu'à la fin de l'événement", 'Une fiche dédiée', 'Annonce dans la newsletter'] },
  { id: 'tool', name: 'Sponsoring Outil Ciblé', unit: `pour ${AD_DAYS} jours`, points: ['Votre bannière au-dessus du résultat', 'Un seul sponsor par calculateur', 'Ciblage par pays sur huit calculateurs'] },
  { id: 'full', name: 'Pack Visibilité Complète', unit: `pour ${AD_DAYS} jours`, points: ['Tout le Sponsoring Outil Ciblé', 'Annonce dans la newsletter', 'Relais sur nos réseaux'] },
];

const HASHES: Record<string, PackId> = { '#sponsoriser-outil': 'tool', '#soumettre-evenement': 'event', '#pack-complet': 'full' };

const EMPTY_AD: AdDraft = { advertiserName: '', headline: '', ctaText: 'En savoir plus', targetUrl: '', targetToolSlug: '', region: 'ALL' };
const EMPTY_EVENT: EventDraft = {
  title: '', description: '', start: '', end: '', timeZone: 'Africa/Kinshasa', location: '', region: 'AFRIQUE', category: EVENT_CATEGORIES[0], priceType: 'Gratuit',
  organizer: '', registrationUrl: '',
};

const AD_LABELS: Record<keyof AdDraft, string> = {
  targetToolSlug: 'Calculateur', region: 'Pays visé', advertiserName: 'Nom affiché', headline: "Texte de l'annonce", ctaText: 'Texte du bouton', targetUrl: 'Adresse de destination',
};
const EVENT_LABELS: Record<keyof EventDraft, string> = {
  title: "Nom de l'événement", description: 'Description', start: 'Début (heure du lieu)', end: 'Fin (heure du lieu)', timeZone: 'Fuseau horaire du lieu', location: 'Ville et pays, ou « En ligne »',
  region: 'Zone géographique', category: 'Catégorie', priceType: 'Accès', organizer: 'Organisateur', registrationUrl: "Lien d'inscription",
};

/** Commande en trois étapes. `taken` : calculateurs déjà réservés et dernier jour de leur annonce. */
export function AdOrder({ taken }: { taken: Record<string, string> }) {
  const id = useId();
  const [pack, setPack] = useState<PackId>('tool');
  const [ad, setAd] = useState<AdDraft>({ ...EMPTY_AD, targetToolSlug: LIVE_TOOLS.find((t) => !taken[t.slug])?.slug ?? '' });
  const [event, setEvent] = useState<EventDraft>(EMPTY_EVENT);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  const form = useRef<HTMLFormElement>(null);

  const choose = (next: PackId) => {
    setPack(next);
    setErrors({});
    setStatus('');
  };

  useEffect(() => {
    const read = () => {
      const chosen = HASHES[window.location.hash];
      if (chosen) choose(chosen);
    };
    read();
    // Un retour arrière depuis la page de paiement restaure la page telle quelle : le bouton doit resservir.
    const shown = () => setBusy(false);
    window.addEventListener('hashchange', read);
    window.addEventListener('pageshow', shown);
    return () => {
      window.removeEventListener('hashchange', read);
      window.removeEventListener('pageshow', shown);
    };
  }, []);

  const online = canPayOnline(pack);
  const chosen = PACKS.find((p) => p.id === pack)!;
  const clear = (field: string) => setErrors(({ [field]: _, ...rest }) => rest);
  const editAd = (field: keyof AdDraft, value: string) => {
    clear(field);
    setAd((a) => {
      const next = { ...a, [field]: value } as AdDraft;
      return adRegions(next.targetToolSlug).includes(next.region) ? next : { ...next, region: 'ALL' };
    });
  };
  const editEvent = (field: keyof EventDraft, value: string) => {
    clear(field);
    setEvent((e) => ({ ...e, [field]: value }));
  };

  const fail = (found: FieldErrors, message: string) => {
    setErrors(found);
    setStatus(message);
    setBusy(false);
    requestAnimationFrame(() => form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    const order: Order = pack === 'event' ? { pack, event } : { pack, ad };
    const found = orderErrors(order);
    if (Object.keys(found).length > 0) return fail(found, 'Corrigez les champs signalés, puis recommencez.');
    setErrors({});

    if (!online) {
      const lines = pack === 'event'
        ? (Object.keys(EVENT_LABELS) as (keyof EventDraft)[]).map((k) => `${EVENT_LABELS[k]} : ${k === 'region' ? EVENT_REGIONS[event.region as keyof typeof EVENT_REGIONS] : event[k]}`)
        : (Object.keys(AD_LABELS) as (keyof AdDraft)[]).map((k) => `${AD_LABELS[k]} : ${k === 'targetToolSlug' ? getTool(ad[k]).name : k === 'region' ? AD_REGIONS[ad[k]] : ad[k]}`);
      const body = [`Formule : ${chosen.name}, ${PACK_PRICES[pack]} USD ${chosen.unit}`, '', ...lines, '', 'Société à facturer : ', 'Adresse de facturation : '].join('\n');
      window.location.href = COMPANY_LINKS.mail(`Commande MonKalkulo : ${chosen.name}`, body);
      return setStatus(`Votre messagerie s'ouvre avec votre commande. Il reste à l'envoyer. Si rien ne s'ouvre, écrivez à ${COMPANY_INFO.email}.`);
    }

    setBusy(true);
    setStatus('Vérification de votre annonce…');
    try {
      const response = await fetch(`${ORDER_API}/commande`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(order), signal: AbortSignal.timeout(15_000) });
      const data = (await response.json()) as { reference?: string; errors?: FieldErrors; message?: string };
      if (!response.ok || !data.reference) return fail(data.errors ?? {}, data.message ?? 'Votre annonce ne peut pas paraître telle quelle. Corrigez les champs signalés.');
      setStatus('Ouverture de la page de paiement…');
      window.location.href = checkoutUrl(pack, data.reference);
    } catch {
      fail({}, `Le service de commande ne répond pas. Rien n'a été débité. Réessayez dans un instant ou écrivez à ${COMPANY_INFO.email}.`);
    }
  };

  const field = (name: string) => ({ id: `${id}-${name}`, error: errors[name] });
  const regions = adRegions(ad.targetToolSlug);
  return (
    <form ref={form} onSubmit={submit} noValidate className="mt-6 grid gap-12">
      <fieldset className="min-w-0">
        <legend className="text-lg font-bold">1. Choisissez votre formule</legend>
        <div className="mt-4 grid gap-4 lg:grid-cols-3">
          {PACKS.map((p) => (
            <label key={p.id} className="flex cursor-pointer flex-col rounded-2xl border border-slate-300 bg-white p-5 shadow-card transition-colors duration-150 hover:border-slate-400 has-checked:border-navy has-checked:ring-1 has-checked:ring-navy has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-trust">
              <span className="flex items-start justify-between gap-3 font-semibold">
                {p.name}
                <input type="radio" name="pack" value={p.id} checked={pack === p.id} onChange={() => choose(p.id)} className="mt-1 size-4 shrink-0 accent-navy" />
              </span>
              <span className="mt-2"><span className="text-2xl font-extrabold tracking-tight">{PACK_PRICES[p.id]} USD</span> <span className="text-sm text-slate-600">{p.unit}</span></span>
              <span className="mt-4 grid gap-2 text-sm leading-6 text-slate-700">
                {p.points.map((point) => <span key={point} className="flex gap-2"><Check aria-hidden="true" className="mt-1 size-4 shrink-0 text-emerald-700" />{point}</span>)}
              </span>
            </label>
          ))}
        </div>
        {!NEWSLETTER && pack !== 'tool' && (
          <p className="mt-4 text-sm leading-6 text-slate-600">La newsletter n&apos;est pas encore ouverte : votre annonce y passera dès le premier envoi.</p>
        )}
      </fieldset>

      <fieldset className="min-w-0">
        <legend className="text-lg font-bold">2. Préparez votre {pack === 'event' ? 'événement' : 'annonce'}</legend>
        <div className="mt-4 grid items-start gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          {pack === 'event' ? (
            <div className="grid min-w-0 gap-5 rounded-2xl border border-line bg-white p-5 shadow-card sm:grid-cols-2 sm:p-6">
              <Text {...field('title')} label={EVENT_LABELS.title} value={event.title} max={EVENT_LIMITS.title} onChange={(v) => editEvent('title', v)} wide />
              <Text {...field('description')} label={EVENT_LABELS.description} value={event.description} max={EVENT_LIMITS.description} onChange={(v) => editEvent('description', v)} wide rows={3} />
              <Text {...field('start')} label={EVENT_LABELS.start} type="datetime-local" value={event.start} onChange={(v) => editEvent('start', v)} />
              <Text {...field('end')} label={EVENT_LABELS.end} type="datetime-local" value={event.end} onChange={(v) => editEvent('end', v)} />
              <Choice {...field('timeZone')} label={EVENT_LABELS.timeZone} value={event.timeZone} options={Object.entries(TIME_ZONES)} onChange={(v) => editEvent('timeZone', v)} />
              <Text {...field('location')} label={EVENT_LABELS.location} value={event.location} max={EVENT_LIMITS.location} onChange={(v) => editEvent('location', v)} />
              <Choice {...field('region')} label={EVENT_LABELS.region} value={event.region} options={Object.entries(EVENT_REGIONS)} onChange={(v) => editEvent('region', v)} />
              <Choice {...field('category')} label={EVENT_LABELS.category} value={event.category} options={EVENT_CATEGORIES.map((c) => [c, c])} onChange={(v) => editEvent('category', v)} />
              <Choice {...field('priceType')} label={EVENT_LABELS.priceType} value={event.priceType} options={PRICE_TYPES.map((c) => [c, c])} onChange={(v) => editEvent('priceType', v)} />
              <Text {...field('organizer')} label={EVENT_LABELS.organizer} value={event.organizer} max={EVENT_LIMITS.organizer} onChange={(v) => editEvent('organizer', v)} />
              <Text {...field('registrationUrl')} label={EVENT_LABELS.registrationUrl} type="url" value={event.registrationUrl} onChange={(v) => editEvent('registrationUrl', v)} wide />
            </div>
          ) : (
            <div className="grid min-w-0 gap-5 rounded-2xl border border-line bg-white p-5 shadow-card sm:grid-cols-2 sm:p-6">
              <Choice {...field('targetToolSlug')} label={AD_LABELS.targetToolSlug} value={ad.targetToolSlug} onChange={(v) => editAd('targetToolSlug', v)}
                options={LIVE_TOOLS.map((t) => [t.slug, taken[t.slug] ? `${t.name} (réservé jusqu'au ${taken[t.slug]!.split('-').reverse().join('/')})` : t.name, Boolean(taken[t.slug])])} />
              <Choice {...field('region')} label={AD_LABELS.region} value={ad.region} options={regions.map((r) => [r, AD_REGIONS[r]])} onChange={(v) => editAd('region', v as AdRegion)}
                hint={regions.length === 1 ? "Ce calculateur n'a pas de choix de pays." : undefined} />
              <Text {...field('advertiserName')} label={AD_LABELS.advertiserName} value={ad.advertiserName} max={AD_LIMITS.advertiserName} onChange={(v) => editAd('advertiserName', v)} />
              <Text {...field('ctaText')} label={AD_LABELS.ctaText} value={ad.ctaText} max={AD_LIMITS.ctaText} onChange={(v) => editAd('ctaText', v)} />
              <Text {...field('headline')} label={AD_LABELS.headline} value={ad.headline} max={AD_LIMITS.headline} onChange={(v) => editAd('headline', v)} wide rows={2} />
              <Text {...field('targetUrl')} label={AD_LABELS.targetUrl} type="url" value={ad.targetUrl} onChange={(v) => editAd('targetUrl', v)} wide />
            </div>
          )}

          <div className="min-w-0 lg:sticky lg:top-24">
            <p className="text-sm font-medium">Aperçu en direct</p>
            {pack === 'event' ? (
              <div className="mt-2 rounded-2xl border border-line bg-white p-5 shadow-card">
                <span className="rounded-full bg-navy px-2.5 py-1 text-xs font-semibold text-white">Événement Sponsorisé</span>
                <p className="mt-3 text-lg font-semibold break-words">{event.title || 'Le nom de votre événement'}</p>
                <p className="mt-1 text-sm break-words text-slate-600">{event.location || 'Ville, pays'}{event.start && ` · ${new Date(`${event.start.slice(0, 10)}T00:00:00Z`).toLocaleDateString('fr-FR', { timeZone: 'UTC', dateStyle: 'long' })}`}</p>
                <p className="mt-3 text-sm leading-6 break-words text-slate-700">{event.description || 'Votre description, en 200 caractères au maximum.'}</p>
                <p className="mt-3 inline-flex items-center gap-1.5 font-semibold text-trust">S&apos;inscrire <ArrowUpRight aria-hidden="true" className="size-4" /></p>
              </div>
            ) : (
              <div className="mt-2 rounded-2xl bg-slate-100 p-4">
                <SponsoredCard preview ad={{ ...ad, advertiserName: ad.advertiserName || 'Votre société', headline: ad.headline || 'Le texte de votre annonce, en 90 caractères au maximum.', ctaText: ad.ctaText || 'En savoir plus' }} />
                <div aria-hidden="true" className="mt-4 rounded-2xl bg-navy p-5 text-white">
                  <p className="text-sm text-slate-300">{ad.targetToolSlug ? getTool(ad.targetToolSlug).name : 'Calculateur'}</p>
                  <p className="mt-2 text-2xl font-extrabold">Résultat</p>
                  <div className="mt-4 h-2 rounded-full bg-slate-700" />
                </div>
              </div>
            )}
          </div>
        </div>
      </fieldset>

      <fieldset className="min-w-0">
        <legend className="text-lg font-bold">3. {online ? 'Validez et payez' : 'Envoyez votre commande'}</legend>
        <div className="mt-4 max-w-3xl rounded-2xl border border-line bg-white p-5 shadow-card sm:p-6">
          <p className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
            <span className="font-semibold">{chosen.name}</span>
            <span><span className="text-2xl font-extrabold tracking-tight">{PACK_PRICES[pack]} USD</span> <span className="text-sm text-slate-600">{chosen.unit}</span></span>
          </p>
          <p className="mt-4 text-sm leading-6 text-slate-600">
            En commandant, vous confirmez être une entreprise ou une organisation, avoir le droit d&apos;utiliser ces textes et cette marque, et respecter les règles de publicité
            des pays visés, notamment pour le crédit, l&apos;assurance, le placement et la santé.
          </p>
          <button type="submit" disabled={busy} className={`${BUTTON} mt-5 w-full bg-action text-base text-navy hover:bg-action-hover disabled:opacity-60 sm:w-auto`}>
            {online ? <><CreditCard aria-hidden="true" className="size-5" /> Payer et publier automatiquement</> : <><Mail aria-hidden="true" className="size-5" /> Préparer ma commande par email</>}
          </button>
          <p role="status" className={`mt-4 text-sm leading-6 ${Object.keys(errors).length > 0 ? 'font-medium text-red-700' : 'text-slate-600'}`}>
            {status || (online
              ? `Activation automatique, en général en moins de 30 minutes après confirmation du paiement. Facture officielle émise par ${COMPANY_INFO.legalName}.`
              : `Le paiement en ligne ouvre bientôt. Nous vous répondons par email avec les moyens de paiement, puis nous publions. Facture officielle émise par ${COMPANY_INFO.legalName}.`)}
          </p>
        </div>
      </fieldset>
    </form>
  );
}

interface FieldProps {
  id: string;
  label: string;
  value: string;
  error?: string;
  onChange: (value: string) => void;
}

const invalid = (id: string, error?: string) => ({ 'aria-invalid': error ? true : undefined, 'aria-describedby': error ? `${id}-error` : undefined });
const border = (error?: string) => (error ? '!border-red-700' : '');
const ErrorText = ({ id, error }: { id: string; error?: string }) => (error ? <p id={`${id}-error`} className="mt-1.5 text-sm text-red-700">{error}</p> : null);

function Text({ id, label, value, error, onChange, max, type = 'text', rows, wide }: FieldProps & { max?: number; type?: 'text' | 'url' | 'datetime-local'; rows?: number; wide?: boolean }) {
  const common = { id, value, required: true, maxLength: max ?? (type === 'url' ? AD_LIMITS.targetUrl : undefined), ...invalid(id, error) };
  return (
    <div className={`min-w-0 ${wide ? 'sm:col-span-2' : ''}`}>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className={LABEL}>{label}</label>
        {max && <span aria-hidden="true" className="text-xs text-slate-600">{value.length}/{max}</span>}
      </div>
      {rows ? (
        // Un retour à la ligne n'existe pas dans l'annonce publiée.
        <textarea {...common} rows={rows} onChange={(e) => onChange(e.target.value.replace(/\s*\n\s*/g, ' '))} className={`${CONTROL} py-3 ${border(error)}`} />
      ) : (
        <input {...common} type={type} placeholder={type === 'url' ? 'https://' : undefined} autoComplete="off" onChange={(e) => onChange(e.target.value)} className={`${CONTROL} h-12 ${border(error)}`} />
      )}
      <ErrorText id={id} error={error} />
    </div>
  );
}

function Choice({ id, label, value, error, onChange, options, hint }: FieldProps & { options: (readonly [value: string, label: string, disabled?: boolean])[]; hint?: string }) {
  return (
    <div className="min-w-0">
      <label htmlFor={id} className={LABEL}>{label}</label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)} {...invalid(id, error)} className={`${CONTROL} h-12 ${border(error)}`}>
        {options.map(([v, name, disabled]) => <option key={v} value={v} disabled={disabled}>{name}</option>)}
      </select>
      {hint && !error && <p className="mt-1.5 text-sm text-slate-600">{hint}</p>}
      <ErrorText id={id} error={error} />
    </div>
  );
}
