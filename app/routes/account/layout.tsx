// Espace membre (P13 à P19) : barre latérale « Mon Profil, Mes Commandes, Ma Boutique… » à gauche, contenu à droite
import { useTr } from '~/lib/i18n';
import { NavLink, Outlet, useLoaderData, useLocation } from 'react-router';
import { User, ShoppingBag, Store, MessageCircle, Heart, Bell, Flag, CreditCard, Lock, BadgeCheck, Gift, Globe, Star, Sparkles, Coins } from 'lucide-react';
import { requireMe } from '~/lib/api.server';

export async function loader({ request }: any) { return requireMe(request, { verified: false }); }

export const ACCOUNT_NAV: [string, string, any, boolean?][] = [
  ['/compte', 'Mon Profil', User, true], ['/commandes', 'Mes Commandes', ShoppingBag], ['/ma-boutique', 'Ma Boutique', Store],
  ['/messages', 'Tsena Chat', MessageCircle], ['/compte/tsena-ia', 'Tsena IA', Sparkles], ['/compte/credits', 'Mes Crédits', Coins], ['/compte/avis', 'Notes & Avis', Star], ['/compte/favoris', 'Favoris', Heart], ['/notifications', 'Notifications', Bell],
  ['/signalements', 'Signalements', Flag], ['/ma-boutique/abonnement', 'Abonnement', CreditCard], ['/compte/pays', 'Mes Comptes Par Pays', Globe], ['/compte/securite', 'Sécurité & Données', Lock],
];

export function Avatar({ me, size = 48 }: { me: any; size?: number }) {
  return <span className="rounded-full bg-orange text-white font-semibold flex items-center justify-center shrink-0" style={{ width: size, height: size, fontSize: size * 0.36 }}>{me.user.firstName[0]}{me.user.lastName[0]}</span>;
}

export default function AccountLayout() {
  const { tr } = useTr();
  const me = useLoaderData<typeof loader>();
  const path = useLocation().pathname;
  const sub = me.shop?.subscription;
  const daysLeft = sub ? Math.max(0, Math.ceil((new Date(sub.endsAt).getTime() - Date.now()) / 864e5)) : 0;
  // « Signaler un problème » est rattaché à Signalements, le détail d'une commande à Mes Commandes
  const active = (to: string, end?: boolean) => end ? path === to : path === to || path.startsWith(to + '/') || (to === '/signalements' && path === '/signaler') || (to === '/compte/pays' && path === '/compte/demenager');
  return (
    <div className="container-x py-6 md:py-7 flex gap-9">
      <aside className="hidden lg:flex w-[260px] shrink-0 flex-col gap-[3px] sticky top-24 h-fit">
        <div className="flex items-center gap-3 px-1.5 pb-4">
          <Avatar me={me} />
          <div className="min-w-0">
            <p className="font-semibold text-[15px] text-ink truncate">{me.user.firstName} {me.user.lastName}</p>
            {me.user.verificationStatus === 'verified'
              ? <p className="text-xs text-ok font-medium flex items-center gap-1"><BadgeCheck className="size-3.5" />{tr('Compte Vérifié')}</p>
              : <p className="text-xs text-accent font-medium">{tr('Vérification en attente')}</p>}
          </div>
        </div>
        {ACCOUNT_NAV.map(([to, label, Icon, end]) => {
          const on = active(to, end);
          return (
            <NavLink key={to} to={to} end={end} prefetch="intent" viewTransition aria-current={on ? 'page' : undefined}
              className={`flex items-center gap-3 h-[42px] px-3 rounded-xl text-sm transition-colors ${on ? 'bg-surf text-accent font-semibold shadow-[0_2px_10px_-4px_rgb(27_42_107/.18)]' : 'text-ink-2 font-medium hover:bg-surf/60'}`}>
              <Icon className="size-[19px]" strokeWidth={1.8} />{tr(label)}
            </NavLink>
          );
        })}
        {sub?.kind === 'trial' && (
          <span className="mt-3 flex items-center gap-1 w-fit rounded-full bg-warnf text-warn px-3 py-1 text-xs font-semibold"><Gift className="size-3.5" />{tr('Essai : {daysLeft} jour{s} restant{s2}', { daysLeft, s: daysLeft > 1 ? 's' : '', s2: daysLeft > 1 ? 's' : '' })}</span>
        )}
      </aside>
      <div className="flex-1 min-w-0 flex flex-col gap-[18px]"><Outlet /></div>
    </div>
  );
}
