'use client';

import { useEffect, useId, useState } from 'react';
import { Mail } from 'lucide-react';
import { B2B_REQUESTS, b2bFields, b2bMessage, isB2bRequest, type B2bField, type B2bRequest } from '@/lib/b2b';
import { COMPANY_INFO, COMPANY_LINKS } from '@/lib/company';
import { BUTTON, CONTROL, LABEL } from './ContactForm';

/** Site statique : le formulaire prépare un email structuré, que l'annonceur envoie depuis sa messagerie. */
export function B2bForm() {
  const id = useId();
  const [request, setRequest] = useState<B2bRequest>('sponsoriser-outil');
  const [start, setStart] = useState('');
  const [status, setStatus] = useState('');

  // #soumettre-evenement et les boutons des offres présélectionnent la demande.
  useEffect(() => {
    const read = () => {
      const hash = window.location.hash.slice(1);
      if (isB2bRequest(hash)) setRequest(hash);
    };
    read();
    window.addEventListener('hashchange', read);
    return () => window.removeEventListener('hashchange', read);
  }, []);

  const send = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const values = Object.fromEntries([...new FormData(event.currentTarget)].map(([k, v]) => [k, String(v)]));
    const { subject, body } = b2bMessage(request, values);
    window.location.href = COMPANY_LINKS.mail(subject, body);
    setStatus(`Votre messagerie s'ouvre avec votre demande. Il reste à l'envoyer. Si rien ne s'ouvre, écrivez à ${COMPANY_INFO.email}.`);
  };

  return (
    <form onSubmit={send} className="grid gap-5 rounded-2xl border border-line bg-white p-5 shadow-card sm:p-6">
      <div>
        <label htmlFor={`${id}-request`} className={LABEL}>Votre demande</label>
        <select id={`${id}-request`} value={request} onChange={(e) => setRequest(e.target.value as B2bRequest)} className={`${CONTROL} h-12`}>
          {Object.entries(B2B_REQUESTS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        {b2bFields(request).map((f) => (
          <Field
            key={f.name}
            field={f}
            id={`${id}-${f.name}`}
            min={f.name === 'fin' ? start : undefined}
            onChange={f.name === 'debut' ? setStart : undefined}
          />
        ))}
      </div>
      <button type="submit" className={`${BUTTON} bg-navy text-white hover:bg-slate-800 sm:justify-self-start`}>
        <Mail aria-hidden="true" className="size-4" /> Préparer l&apos;email
      </button>
      <p role="status" className="text-sm leading-6 text-slate-600">
        {status || "Le message s'ouvre dans votre propre messagerie : rien n'est enregistré sur ce site."}
      </p>
    </form>
  );
}

function Field({ field: f, id, min, onChange }: { field: B2bField; id: string; min?: string; onChange?: (value: string) => void }) {
  const common = { id, name: f.name, required: !f.optional };
  return (
    <div className={`min-w-0 ${f.type === 'textarea' ? 'sm:col-span-2' : ''}`}>
      <label htmlFor={id} className={LABEL}>{f.label}{f.optional && ' (facultatif)'}</label>
      {f.options ? (
        <select {...common} className={`${CONTROL} h-12`}>{f.options.map((o) => <option key={o}>{o}</option>)}</select>
      ) : f.type === 'textarea' ? (
        // Une adresse mailto trop longue est tronquée par certaines messageries.
        <textarea {...common} rows={5} maxLength={800} className={`${CONTROL} py-3`} />
      ) : (
        <input
          {...common}
          type={f.type ?? 'text'}
          min={min}
          maxLength={f.type === 'datetime-local' ? undefined : 160}
          placeholder={f.type === 'url' ? 'https://' : undefined}
          autoComplete={f.autoComplete ?? 'off'}
          onChange={onChange && ((e) => onChange(e.target.value))}
          className={`${CONTROL} h-12`}
        />
      )}
    </div>
  );
}
