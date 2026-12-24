import Link from 'next/link';

export function Logo() {
  return (
    <Link href="/" aria-label="Kalkulo, accueil" className="flex items-center gap-2 text-xl font-extrabold tracking-tight text-navy">
      <svg viewBox="0 0 32 32" className="size-8" aria-hidden="true">
        <rect width="32" height="32" rx="7" className="fill-navy" />
        <path d="M10 7v18M22 7 11 16l11 9" fill="none" stroke="#fff" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="23.5" cy="16" r="2.4" className="fill-action" />
      </svg>
      Kalkulo
    </Link>
  );
}
