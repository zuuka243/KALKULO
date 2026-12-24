import type { Config } from 'tailwindcss';

/**
 * Système de design Kalkulo. Tailwind 4 charge ce fichier grâce à la ligne
 * `@config` de app/globals.css : c'est la seule source des couleurs.
 */
const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-inter)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      colors: {
        // Fathom : toile claire, cartes blanches (bg-white).
        canvas: '#fafafa',
        // Linear : filet d'un pixel à peine visible.
        line: 'rgba(15, 23, 42, 0.08)',
        // Raycast : carte de résultat et texte principal.
        navy: '#0f172a',
        trust: { DEFAULT: '#1e40af', soft: '#eff4ff' },
        // Wise : vert d'action. Le texte posé dessus est `navy` (contraste 7:1).
        action: { DEFAULT: '#10b981', hover: '#34d399', soft: '#ecfdf5' },
        // Jauges sur fond bleu nuit, vérifiées pour le daltonisme avec `action`.
        gauge: { blue: '#3b82f6', amber: '#d97706' },
      },
      boxShadow: {
        card: '0 1px 2px rgba(15, 23, 42, 0.04)',
        lift: '0 8px 24px -12px rgba(15, 23, 42, 0.18)',
        palette: '0 0 0 1px rgba(15, 23, 42, 0.08), 0 24px 48px -16px rgba(15, 23, 42, 0.22)',
        ticket: 'inset 0 1px 0 rgba(255, 255, 255, 0.1), 0 24px 48px -24px rgba(15, 23, 42, 0.5)',
      },
    },
  },
};

export default config;
