'use client';

import { useId, useState } from 'react';
import { Mail, MessageCircle } from 'lucide-react';
import { COMPANY_LINKS } from '@/lib/company';

const SUBJECTS = ['Signaler une erreur de calcul', "Proposer une idée d'outil", 'Exercer mes droits sur mes données', 'Proposer un partenariat', 'Autre demande'];
export const LABEL = 'mb-1.5 block text-sm font-medium text-navy';
export const CONTROL = 'w-full rounded-lg border border-slate-400 bg-white px-3 text-base text-navy';
export const BUTTON = 'inline-flex min-h-12 items-center justify-center gap-2 rounded-lg px-5 text-sm font-semibold transition-colors duration-150';

/** Site statique, sans serveur : le formulaire prépare le message, que le visiteur envoie depuis sa propre application. */
export function ContactForm() {
  const id = useId();
  const [name, setName] = useState('');
  const [subject, setSubject] = useState(SUBJECTS[0]);
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState('');

  const send = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const button = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    const body = `${message.trim()}${name.trim() && `\n\n${name.trim()}`}`;
    if (button?.value === 'whatsapp') {
      window.open(`${COMPANY_LINKS.whatsapp}?text=${encodeURIComponent(`${subject}\n\n${body}`)}`, '_blank', 'noopener');
      setStatus("WhatsApp s'ouvre avec votre message. Il reste à l'envoyer.");
    } else {
      window.location.href = COMPANY_LINKS.mail(`Kalkulo : ${subject}`, body);
      setStatus("Votre messagerie s'ouvre avec votre message. Il reste à l'envoyer. Si rien ne s'ouvre, utilisez les coordonnées ci-dessus.");
    }
  };

  return (
    <form onSubmit={send} className="my-5 grid gap-5 rounded-2xl border border-line bg-white p-5 sm:p-6">
      <div>
        <label htmlFor={`${id}-name`} className={LABEL}>Votre nom (facultatif)</label>
        <input id={`${id}-name`} type="text" autoComplete="name" maxLength={80} value={name} onChange={(e) => setName(e.target.value)} className={`${CONTROL} h-12`} />
      </div>
      <div>
        <label htmlFor={`${id}-subject`} className={LABEL}>Sujet</label>
        <select id={`${id}-subject`} value={subject} onChange={(e) => setSubject(e.target.value)} className={`${CONTROL} h-12`}>
          {SUBJECTS.map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>
      <div>
        <label htmlFor={`${id}-message`} className={LABEL}>Votre message</label>
        <textarea id={`${id}-message`} required rows={6} maxLength={1500} value={message} onChange={(e) => setMessage(e.target.value)} className={`${CONTROL} py-3`} />
      </div>
      <div className="flex flex-col gap-3 sm:flex-row">
        <button type="submit" value="email" className={`${BUTTON} bg-navy text-white hover:bg-slate-800`}>
          <Mail aria-hidden="true" className="size-4" /> Envoyer par email
        </button>
        <button type="submit" value="whatsapp" className={`${BUTTON} border border-slate-400 bg-white text-navy hover:border-navy`}>
          <MessageCircle aria-hidden="true" className="size-4" /> Envoyer par WhatsApp
        </button>
      </div>
      <p role="status" className="text-sm text-slate-600">
        {status || "Le message s'ouvre dans votre propre application : rien n'est enregistré sur ce site."}
      </p>
    </form>
  );
}
