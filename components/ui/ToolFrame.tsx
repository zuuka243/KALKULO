import { AdBanner } from '../AdBanner';

/**
 * Grille 60/40. Sur mobile : saisie, publicité, résultat, détails. Sur
 * ordinateur, `ResultPanel` place sa carte à droite et ses détails sous la saisie.
 */
export function ToolFrame({ fields, children }: { fields: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:grid-rows-[auto_1fr]">
      <div className="min-w-0">
        <form onSubmit={(e) => e.preventDefault()} aria-label="Paramètres du calcul" className="space-y-6 rounded-2xl border border-line bg-white p-4 shadow-card sm:p-6">
          {fields}
        </form>
        <AdBanner placement="result" className="mt-6" />
      </div>
      {children}
    </div>
  );
}
