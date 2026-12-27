// Logo de Tsena Market : l'auvent du marché et l'initiale T (maquette v1.3)
import { useTr } from '~/lib/i18n';
import { Link } from 'react-router';

export function LogoMark({ className = 'size-10' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={`shrink-0 ${className}`} aria-hidden="true">
      <rect width="48" height="48" rx="12" fill="#1B2A6B" />
      <path d="M9 11h30v9a3.75 3.75 0 0 1-7.5 0 3.75 3.75 0 0 1-7.5 0 3.75 3.75 0 0 1-7.5 0A3.75 3.75 0 0 1 9 20z" fill="#fff" />
      <path d="M9 11h7.5v9A3.75 3.75 0 0 1 9 20zM24 11h7.5v9a3.75 3.75 0 0 1-7.5 0z" fill="#F0642B" />
      <path d="M20 26.5h8V39h-8z" fill="#fff" />
    </svg>
  );
}

export const SLOGAN = 'Votre Marché, Notre Priorité.';

export function Logo({ light = false, to = '/', slogan = true, className = '' }: { light?: boolean; to?: string; slogan?: boolean; className?: string }) {
  const { tr } = useTr();
  return (
    <Link prefetch="intent" to={to} className={`inline-flex items-center gap-2 min-h-11 ${className}`} aria-label={tr('Tsena Market, accueil')}>
      <LogoMark className="size-9 md:size-10" />
      <span className="leading-none whitespace-nowrap">
        <b className={`block font-display font-extrabold text-[15px] min-[360px]:text-lg md:text-[20px] tracking-tight ${light ? 'text-white' : 'text-titre'}`}>{tr('Tsena Market')}</b>
        {slogan && <small className={`hidden md:block mt-1 text-[12px] font-semibold ${light ? 'text-night' : 'text-muted'}`}>{tr(SLOGAN)}</small>}
      </span>
    </Link>
  );
}
