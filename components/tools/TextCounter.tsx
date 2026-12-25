'use client';

import { useDeferredValue, useId, useMemo, useState } from 'react';
import { ToolFrame } from '../ui/ToolFrame';
import { ResultPanel } from '../ui/ResultPanel';
import { Meter } from '../ui/gauges';
import { SOCIAL_LIMITS, analyzeText, formatReadingTime } from '@/lib/calc/text';
import { formatNumber } from '@/lib/format';

export function TextCounter() {
  const id = useId();
  const [text, setText] = useState('');
  // La frappe reste fluide même sur un texte très long.
  const deferred = useDeferredValue(text);
  const s = useMemo(() => analyzeText(deferred), [deferred]);
  const n = (v: number) => formatNumber(v);
  const reading = formatReadingTime(s.readingSeconds);
  const words = `${n(s.words)} mot${s.words > 1 ? 's' : ''}`;

  return (
    <ToolFrame
      fields={
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor={id} className="text-sm font-medium">Votre texte</label>
            <button type="button" onClick={() => setText('')} disabled={!text} className="min-h-11 px-2 text-sm font-semibold text-trust hover:underline disabled:text-slate-400 disabled:no-underline">
              Effacer
            </button>
          </div>
          <textarea
            id={id}
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={16}
            placeholder="Écrivez ou collez votre texte ici."
            className="block w-full resize-y rounded-lg border border-slate-400 bg-white p-3 text-base leading-7 placeholder:text-slate-500"
          />
        </div>
      }
    >
      <ResultPanel
        title="Votre texte contient"
        value={words}
        gauge={
          <div className="space-y-4">
            {SOCIAL_LIMITS.map((l) => {
              const used = l.id === 'x' ? s.x : s.characters;
              const left = l.max - used;
              return (
                <Meter key={l.id} label={l.label} display={left < 0 ? `${n(-left)} en trop` : `${n(used)} / ${n(l.max)}`} ratio={used / l.max} over={left < 0} />
              );
            })}
          </div>
        }
        stats={[
          { label: 'Caractères', value: n(s.characters) },
          { label: 'Sans les espaces', value: n(s.charactersNoSpaces) },
          { label: 'Temps de lecture', value: reading },
          { label: 'Phrases', value: n(s.sentences) },
          { label: 'Paragraphes', value: n(s.paragraphs) },
        ]}
        copyText={`${words}\n${n(s.characters)} caractères (${n(s.charactersNoSpaces)} sans les espaces)\nTemps de lecture : ${reading}`}
        shareText={s.words ? `Mon texte fait ${words} et se lit en ${reading}. Comptez le vôtre ici :` : 'Un compteur de mots et de caractères gratuit, pour X, LinkedIn et Instagram :'}
        sharePath="/texte/compteur-mots/"
        linkLabel="Copier le lien de l'outil"
      />
    </ToolFrame>
  );
}
