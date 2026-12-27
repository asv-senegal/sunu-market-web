// Espace « Ma Boutique » (P20 à P28) : application pleine page, barre latérale de la maquette v3
import { useTr } from '~/lib/i18n';
import { Link, Outlet, useLoaderData } from 'react-router';
import {
  LineChart, Package, ListChecks, MessageCircle, Star, Megaphone, Sparkles, Bot, Coins, CreditCard, Settings, Bell, Tags, BadgeCheck, Gift, Store,
} from 'lucide-react';
import { requireMe } from '~/lib/api.server';
import { img } from '~/lib/format';
import { AppShell, usePageTitle, type ShellGroup } from '~/components/AppShell';
import { Logo, TabBar } from '~/components/Shell';

export async function loader({ request }: any) { return requireMe(request); }

export default function SellerLayout() {
  const { tr, nb } = useTr();
  const me = useLoaderData<typeof loader>();
  const title = usePageTitle(tr('Ma Boutique'));
  const sub = me.shop?.subscription;
  const daysLeft = sub ? Math.max(0, Math.ceil((new Date(sub.endsAt).getTime() - Date.now()) / 864e5)) : 0;
  const ini = `${me.user.firstName[0]}${me.user.lastName[0]}`;

  const groups: ShellGroup[] = me.shop ? [
    { title: tr('Ma Boutique'), items: [
      { to: '/ma-boutique', label: tr('Tableau De Bord'), icon: LineChart, end: true },
      { to: '/ma-boutique/annonces', label: tr('Mes Annonces'), icon: Package },
      { to: '/ma-boutique/commandes', label: tr('Commandes'), icon: ListChecks, badge: me.unread?.seller_orders },
      { to: '/ma-boutique/tsena-chat', label: tr('Tsena Chat'), icon: MessageCircle, badge: me.unread?.messages },
      { to: '/ma-boutique/avis', label: tr('Avis Clients'), icon: Star },
    ] },
    { title: tr('Visibilité'), items: [{ to: '/ma-boutique/visibilite', label: tr('Campagnes & Mise En Avant'), icon: Megaphone }] },
    { title: tr('Tsena IA'), items: [
      { to: '/ma-boutique/tsena-ia', label: tr('Assistant Tsena IA'), icon: Sparkles, end: true },
      { to: '/ma-boutique/tsena-ia/commandes', label: tr('Tsena IA Commandes'), icon: Bot },
      { to: '/ma-boutique/tsena-ia/prix', label: tr('Mes Prix Minimum'), icon: Tags },
      { to: '/ma-boutique/tsena-ia/recharger', label: tr('Crédits Tsena IA'), icon: Coins },
    ] },
    { title: tr('Compte'), items: [
      { to: '/ma-boutique/abonnement', label: tr('Abonnement'), icon: CreditCard },
      { to: '/ma-boutique/parametres', label: tr('Paramètres'), icon: Settings },
    ] },
  ] : [{ title: tr('Ma Boutique'), items: [{ to: '/ma-boutique', label: tr('Créer Ma Boutique'), icon: Store, end: true }] }];

  const top = (
    <>
      {/* Bascule entre le rôle d'acheteur et celui de vendeur : un seul compte, deux rôles */}
      <div className="flex bg-sable-2 rounded-xl p-1 gap-0.5 mb-3" role="tablist" aria-label={tr('Rôle')}>
        <Link prefetch="intent" to="/commandes" role="tab" aria-selected="false" className="flex-1 h-[34px] rounded-[9px] flex items-center justify-center text-[13px] font-medium text-ink-2 hover:text-ink">{tr('Mes Achats')}</Link>
        <span role="tab" aria-selected="true" className="flex-1 h-[34px] rounded-[9px] flex items-center justify-center text-[13px] font-semibold text-ink bg-surf shadow-sm">{tr('Ma Boutique')}</span>
      </div>
      {me.shop && (
        <Link prefetch="intent" to={`/b/${me.shop.slug}`} className="flex gap-2 items-center p-3 rounded-[14px] bg-sable hover:bg-sable-2 transition-colors" title={tr('Voir ma boutique publique')}>
          {me.shop.banner
            ? <img src={img(me.shop.banner)} alt="" className="size-[42px] rounded-[11px] object-cover shrink-0" loading="lazy" decoding="async" />
            : <span className="size-[42px] rounded-[11px] bg-orange text-white flex items-center justify-center shrink-0"><Store className="size-5" /></span>}
          <div className="min-w-0">
            <p className="font-semibold text-sm text-ink truncate">{me.shop.name}</p>
            {me.user.verificationStatus === 'verified' && <p className="text-[12px] text-ok font-medium flex items-center gap-1"><BadgeCheck className="size-3" />{tr('Compte Vérifié')}</p>}
          </div>
        </Link>
      )}
    </>
  );

  const foot = me.shop && (
    <div className="space-y-2">
      {sub?.kind === 'trial' && (
        <Link prefetch="intent" to="/ma-boutique/abonnement" className="flex items-center gap-1 w-fit rounded-full bg-warnf text-warn px-3 py-1 text-xs font-semibold"><Gift className="size-3.5" />{tr('Essai : {daysLeft} jour{s} restant{s2}', { daysLeft, s: daysLeft > 1 ? 's' : '', s2: daysLeft > 1 ? 's' : '' })}</Link>
      )}
      {!sub && <Link prefetch="intent" to="/ma-boutique/abonnement" className="block rounded-xl bg-errf text-err px-3 py-2 text-xs font-semibold">{tr('Abonnement expiré : boutique hors ligne')}</Link>}
      <Link prefetch="intent" to="/ma-boutique/tsena-ia/recharger" className="flex items-center gap-2 px-3 py-3 rounded-xl bg-indigo-50 text-xs text-ink hover:bg-indigo-100 transition-colors">
        <Coins className="size-4" strokeWidth={2} /><span className="flex-1">{tr('Crédits Tsena IA')}</span><b>{nb((me.credits || 0))}</b>
      </Link>
    </div>
  );

  const actions = (
    <>
      <Link prefetch="intent" to="/notifications" className="relative p-3 -m-1 md:p-2 md:m-0 rounded-full text-ink-2 hover:bg-sable" aria-label={tr('Notifications')}>
        <Bell className="size-[21px]" />
        {me.unread?.notifications > 0 && <span className="absolute top-0.5 right-0 min-w-[18px] h-[18px] px-1 rounded-full bg-orange text-white text-[12px] font-bold flex items-center justify-center ring-2 ring-surf">{me.unread.notifications}</span>}
      </Link>
      <Link prefetch="intent" to="/compte" className="size-11 md:size-9 rounded-full bg-orange text-white text-[13px] font-semibold flex items-center justify-center" aria-label={tr('Mon Profil')}>{ini}</Link>
    </>
  );

  return (
    <>
      <AppShell brand={<Logo slogan={false} />} top={top} groups={groups} foot={foot} title={title}
        search={{ action: '/ma-boutique/annonces', placeholder: tr('Rechercher une commande, une annonce…') }} actions={actions}>
        <Outlet />
      </AppShell>
      <TabBar me={me} />
    </>
  );
}
