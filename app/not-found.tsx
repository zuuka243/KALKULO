import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-24">
      <h1 className="text-3xl font-extrabold tracking-tight">Cette page n&apos;existe pas</h1>
      <p className="mt-3 text-slate-600">L&apos;adresse a peut-être changé. Tous les outils sont accessibles depuis l&apos;accueil.</p>
      <Link href="/" className="mt-6 inline-block font-semibold text-trust underline underline-offset-4">Voir tous les outils</Link>
    </div>
  );
}
