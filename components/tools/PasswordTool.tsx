'use client';

import { useCallback, useEffect, useId, useState } from 'react';
import { Eye, EyeOff, RefreshCw } from 'lucide-react';
import { CheckField, RangeField, Segmented } from '../ui/fields';
import { ToolFrame } from '../ui/ToolFrame';
import { ResultPanel } from '../ui/ResultPanel';
import { choiceParam, useUrlState } from '../ui/useUrlState';
import {
  LEVELS, analyzePassword, charsets, formatCrackTime, generatePassword, levelIndex, type GeneratorOptions, type Weakness,
} from '@/lib/calc/password';
import { formatNumber } from '@/lib/format';

type Mode = 'test' | 'generate';

const PATH = '/texte/mot-de-passe/';
const MODES: Record<Mode, string> = { test: 'test', generate: 'generateur' };
const BAR = ['bg-red-600', 'bg-orange-500', 'bg-amber-400', 'bg-emerald-500', 'bg-emerald-600'];
const MIN_LENGTH = 8;
const MAX_LENGTH = 64;

const ADVICE: Record<Weakness, string> = {
  short: 'Allongez-le : visez au moins 12 caractères, 16 si possible.',
  common: "Il contient un mot ou un prénom courant, testé en premier lors d'une attaque.",
  repeat: 'Il répète le même caractère plusieurs fois.',
  sequence: 'Il contient une suite prévisible, comme « abc », « 123 » ou « azerty ».',
  year: 'Il contient une année, facile à deviner.',
  'single-class': 'Il utilise un seul type de caractères. Mélangez lettres, chiffres et symboles.',
};

const DEFAULTS: GeneratorOptions = { length: 16, lower: true, upper: true, digits: true, symbols: true, readable: true };

export function PasswordTool() {
  const id = useId();
  const [mode, setMode] = useState<Mode>('test');
  const [pw, setPw] = useState('');
  const [visible, setVisible] = useState(false);
  const [options, setOptions] = useState(DEFAULTS);
  const [generated, setGenerated] = useState('');

  // Tirage dans le navigateur uniquement : rien n'est généré côté serveur.
  const renew = useCallback(() => setGenerated(generatePassword(options)), [options]);
  useEffect(renew, [renew]);

  const set = (patch: Partial<GeneratorOptions>) => setOptions((o) => ({ ...o, ...patch }));
  // Seul l'onglet figure dans l'adresse, jamais un mot de passe.
  const sharePath = useUrlState(PATH, { outil: choiceParam(mode, setMode, MODES) });

  const pool = charsets(options).join('').length;
  const genBits = pool ? options.length * Math.log2(pool) : 0;
  const tested = analyzePassword(pw);
  const bits = mode === 'test' ? tested.bits : genBits;
  const level = levelIndex(bits);
  const time = formatCrackTime(mode === 'test' ? tested.seconds : 2 ** (genBits - 1) / 1e10);
  const empty = mode === 'test' ? !pw : !generated;

  const meter = !empty && (
    <div>
      <p className="text-sm font-semibold">Force : {LEVELS[level]!.label}</p>
      <div aria-hidden="true" className="mt-2 flex gap-1">
        {LEVELS.map((l, i) => <span key={l.label} className={`h-2.5 flex-1 rounded-full ${i <= level ? BAR[level] : 'bg-slate-700'}`} />)}
      </div>
    </div>
  );

  const fields =
    mode === 'test' ? (
      <div>
        <label htmlFor={id} className="mb-1.5 block text-sm font-medium">Mot de passe à tester</label>
        <div className="relative">
          <input
            id={id}
            type={visible ? 'text' : 'password'}
            value={pw}
            maxLength={128}
            onChange={(e) => setPw(e.target.value)}
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            data-1p-ignore
            data-lpignore="true"
            aria-describedby={`${id}-note`}
            className="h-12 w-full rounded-lg border border-slate-400 bg-white pr-14 pl-3 text-lg"
          />
          <button type="button" onClick={() => setVisible(!visible)} aria-label={visible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'} className="absolute inset-y-0 right-0 grid w-12 place-items-center text-slate-600 hover:text-trust">
            {visible ? <EyeOff aria-hidden="true" className="size-5" /> : <Eye aria-hidden="true" className="size-5" />}
          </button>
        </div>
        <p id={`${id}-note`} className="mt-1.5 text-sm text-slate-600">
          Le calcul reste dans votre navigateur. Par prudence, testez un mot de passe construit de la même façon, pas celui que vous utilisez.
        </p>
      </div>
    ) : (
      <>
        <RangeField label="Longueur" value={options.length} min={MIN_LENGTH} max={MAX_LENGTH} step={1} display={`${options.length} caractères`} onChange={(length) => set({ length })} />
        <fieldset>
          <legend className="mb-1 text-sm font-medium">Caractères</legend>
          <div className="grid sm:grid-cols-2">
            <CheckField label="Minuscules (a-z)" checked={options.lower} onChange={(lower) => set({ lower })} />
            <CheckField label="Majuscules (A-Z)" checked={options.upper} onChange={(upper) => set({ upper })} />
            <CheckField label="Chiffres (0-9)" checked={options.digits} onChange={(digits) => set({ digits })} />
            <CheckField label="Symboles (!#$%…)" checked={options.symbols} onChange={(symbols) => set({ symbols })} />
            <CheckField label="Éviter les caractères ambigus (I, l, 1, O, 0)" checked={options.readable} onChange={(readable) => set({ readable })} />
          </div>
        </fieldset>
      </>
    );

  return (
    <ToolFrame
      fields={
        <>
          <Segmented
            label="Outil"
            hideLabel
            value={mode}
            onChange={setMode}
            options={[{ value: 'test', label: 'Tester' }, { value: 'generate', label: 'Générer' }]}
          />
          {fields}
        </>
      }
    >
      {mode === 'test' ? (
        <ResultPanel
          title="Temps théorique de craquage"
          value={empty ? '—' : time}
          valueClassName="text-3xl break-words sm:text-4xl"
          note={empty ? 'Saisissez un mot de passe pour voir le résultat.' : `Entropie estimée : ${formatNumber(bits)} bits, à 10 milliards d'essais par seconde`}
          gauge={meter}
          copyText={empty ? 'Testeur de mot de passe Kalkulo' : `Force : ${LEVELS[level]!.label}\nEntropie estimée : ${formatNumber(bits)} bits\nTemps théorique de craquage : ${time}`}
          shareText={empty ? 'Votre mot de passe résisterait-il à une attaque ? Testez-en un du même genre :' : `Le mot de passe que j'ai testé tiendrait ${time} face à une attaque. Et le vôtre ?`}
          sharePath={sharePath}
          linkLabel="Copier le lien de l'outil"
        >
          {!empty && tested.weaknesses.length > 0 && (
            <div>
              <h3 className="text-base font-semibold">À améliorer</h3>
              <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-6 text-slate-700">
                {tested.weaknesses.map((w) => <li key={w}>{ADVICE[w]}</li>)}
              </ul>
            </div>
          )}
        </ResultPanel>
      ) : (
        <ResultPanel
          title="Votre mot de passe"
          value={generated || '—'}
          valueClassName="font-mono text-2xl break-all sm:text-3xl"
          note={empty ? (pool ? undefined : 'Choisissez au moins un type de caractères.') : `Entropie : ${formatNumber(genBits)} bits. Temps théorique de craquage : ${time}`}
          gauge={
            <>
              {meter}
              <button type="button" onClick={renew} disabled={!pool} className="mt-3 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-white transition-colors duration-150 hover:text-action disabled:text-slate-500">
                <RefreshCw aria-hidden="true" className="size-4" /> Générer un autre mot de passe
              </button>
            </>
          }
          copyText={generated}
          copyLabel="Copier le mot de passe"
          bareCopy
          shareText="Un générateur de mots de passe gratuit, qui fonctionne entièrement dans le navigateur :"
          sharePath={sharePath}
        />
      )}
    </ToolFrame>
  );
}
