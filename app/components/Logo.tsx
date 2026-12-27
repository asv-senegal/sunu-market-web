// Logo de Tsena Market : le sac dont le T est l'initiale, choisi par le Dr. NGONGANG le 27/12/2026
import { useTr } from '~/lib/i18n';
import { Link } from 'react-router';

// Sur fond clair, sac bleu ; sur fond bleu ou en mode sombre, sac blanc
export function LogoMark({ light = false, className = 'size-10' }: { light?: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={`shrink-0 ${light ? 'logo-clair' : 'logo'} ${className}`} aria-hidden="true">
      <path d="M15.5 16v-3.2a8.5 8.5 0 0 1 17 0V16" fill="none" stroke="var(--anse)" strokeWidth="4.4" strokeLinecap="round" />
      <path d="M7.2 15.5h33.6l2.5 25.2a4.3 4.3 0 0 1-4.3 4.8H9a4.3 4.3 0 0 1-4.3-4.8z" fill="var(--sac)" />
      <path d="M13.5 22h21v6h-7.4v12h-6.2V28h-7.4z" fill="var(--t)" />
    </svg>
  );
}

export const SLOGAN = 'Un Centre Commercial Pour Tous';

export function Logo({ light = false, to = '/', slogan = true, className = '' }: { light?: boolean; to?: string; slogan?: boolean; className?: string }) {
  const { tr } = useTr();
  return (
    <Link prefetch="intent" to={to} className={`inline-flex items-center gap-2 min-h-11 ${className}`} aria-label={tr('Tsena Market, accueil')}>
      <LogoMark light={light} className={slogan ? 'size-9 md:size-11' : 'size-9'} />
      {/* Le slogan prend la largeur du nom, dans les deux langues */}
      <span className="leading-none whitespace-nowrap">
        <b className={`nom-logo block text-[21px] ${slogan ? 'md:text-[28px]' : 'md:text-[24px]'} ${light ? 'text-white' : 'text-titre'}`}>{tr('Tsena Market')}</b>
        {slogan && <small className={`slogan-logo mt-1 font-semibold ${light ? 'text-night' : 'text-muted'}`}>{tr(SLOGAN)}</small>}
      </span>
    </Link>
  );
}
