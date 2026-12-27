// Vitrine d'une boutique, personnalisée par son vendeur : couleur, présentation, annonce, logo, bannière, réseaux.
// Le même en-tête sert à la page publique et à l'aperçu des paramètres.
import { BadgeCheck, Clock, Megaphone } from 'lucide-react';
import { useTr } from '~/lib/i18n';
import { Brand } from './Brand';
import { Provisoire, Rating, TypeVendeur } from './ui';

export const COULEURS: [string, string][] = [['#1B2A6B', 'Indigo'], ['#8C2F5B', 'Prune'], ['#7A4A1E', 'Terre'], ['#0E6A70', 'Lagon'], ['#2B2B2F', 'Encre']];
export const PRESENTATIONS: [string, string, string][] = [['vitrine', 'Vitrine', 'Grande bannière, articles en grille.'], ['magazine', 'Magazine', 'Un article en grand, puis les autres.'], ['catalogue', 'Catalogue', 'Une liste serrée, pour beaucoup d’articles.']];
export type Theme = { color?: string; template?: string; announcement?: string; facebook?: string; instagram?: string; tiktok?: string };
export const themeDe = (s: any): Theme & { color: string; template: string } => ({ ...(s.theme || {}), color: COULEURS.some(([c]) => c === s.theme?.color) ? s.theme.color : COULEURS[0][0], template: s.theme?.template || 'vitrine' });

export function EnTeteBoutique({ shop, apercu = false, children }: { shop: any; apercu?: boolean; children?: React.ReactNode }) {
  const { tr } = useTr();
  const t = themeDe(shop), T = apercu ? 'p' : 'h1', bas = t.template === 'catalogue';
  const reseaux = (['facebook', 'instagram', 'tiktok'] as const).filter((r) => t[r]);
  return (
    <div>
      {t.announcement && <p style={{ background: t.color }} className="text-white text-center text-[13px] font-semibold px-4 py-2.5 flex items-center justify-center gap-2 border-b border-white/20"><Megaphone className="size-4 shrink-0" />{t.announcement}</p>}
      <div style={{ background: t.color }} className={`relative overflow-hidden ${apercu ? 'h-28' : bas ? 'h-28 md:h-36' : 'h-44 md:h-72'}`}>
        {shop.banner && <img src={shop.banner} alt="" className="size-full object-cover" loading="eager" fetchPriority={apercu ? 'auto' : 'high'} decoding="async" />}
      </div>
      <div className={apercu ? 'px-3 -mt-8 relative' : 'container-x -mt-12 relative'}>
        <div className={`card p-4 flex flex-wrap items-center gap-4 ${apercu ? '' : 'md:p-6'}`} style={{ borderTop: `4px solid ${t.color}` }}>
          {shop.logo ? <img src={shop.logo} alt="" className={`${apercu ? 'size-14' : 'size-20'} rounded-full object-cover bg-white border border-line`} /> : <span style={{ background: t.color }} className={`${apercu ? 'size-14 text-xl' : 'size-20 text-2xl'} rounded-full text-white flex items-center justify-center font-display font-bold`}>{(shop.name || '?')[0]}</span>}
          <div className="flex-1 min-w-[190px]">
            <T className={`font-display ${apercu ? 'text-lg' : 'text-2xl'} font-extrabold text-titre`}>{shop.name}</T>
            <div className="flex flex-wrap items-center gap-1.5 mt-1.5"><TypeVendeur kind={shop.kind} />{shop.provisional ? <Provisoire /> : shop.owner_verified && <span className="chip bg-turquoise-50 text-ok rounded-lg py-1"><BadgeCheck className="size-3.5" />{tr('Compte Vérifié')}</span>}{!apercu && <Rating r={shop.rating} className="text-sm" />}{shop.vacation && <span className="chip bg-warnf text-warn rounded-lg py-1"><Clock className="size-3.5" />{tr('En Vacances')}</span>}</div>
            {shop.description && <p className="text-sm text-muted mt-2 max-w-[70ch]">{shop.description}</p>}
          </div>
          {reseaux.length > 0 && <div className="flex gap-1">{reseaux.map((r) => <a key={r} href={t[r]} target="_blank" rel="noopener nofollow" aria-label={{ facebook: 'Facebook', instagram: 'Instagram', tiktok: 'TikTok' }[r]} className="size-11 rounded-full border border-line flex items-center justify-center text-titre hover:border-accent"><Brand name={r} className="size-[18px]" /></a>)}</div>}
          {children}
        </div>
      </div>
    </div>
  );
}
