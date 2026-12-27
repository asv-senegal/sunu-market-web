// Espace Administrateur (P29 à P36) : application pleine page, barre latérale sombre, menu selon les droits du rôle
import { titre, useTr, ZoneProvider } from '~/lib/i18n';
import { Link, Outlet, useLoaderData } from 'react-router';
import { LineChart, ScanFace, Package, Flag, Wallet, Sparkles, FileText, Settings, Bell, Globe, ShieldCheck } from 'lucide-react';
import { api, apiOrThrow, requireMe } from '~/lib/api.server';
import { getPays } from '~/lib/zone.server';
import { AppShell, usePageTitle, type ShellGroup } from '~/components/AppShell';
import { Logo } from '~/components/Shell';

export const meta = titre('Espace Administrateur');
export async function loader({ request }: any) {
  const me = await requireMe(request, { role: ['admin', 'moderator', 'finance', 'support'] });
  const [adm, stats, pays] = await Promise.all([apiOrThrow(request, '/admin/me'), api(request, '/admin/stats'), getPays()]);
  return { ...adm, zone: pays.items.find((z) => z.code === adm.country) || null, me, k: stats.ok ? stats.data.kpi : {} };
}
const ROLE: Record<string, string> = { admin: 'Administrateur', moderator: 'Modérateur', finance: 'Finance', support: 'Support' };

export default function AdminLayout() {
  const { tr, nomPays } = useTr();
  const { perms, role, me, k, zone } = useLoaderData<typeof loader>() as any;
  const title = usePageTitle(tr('Tableau De Bord'));
  const can = (p: string | null) => !p || perms.includes(p);
  const all: [string, [string, string, any, string | null, number?][]][] = [
    [tr('Pilotage'), [['/admin', tr('Tableau De Bord'), LineChart, null]]],
    [tr('Confiance'), [['/admin/verifications', tr('Vérifications'), ScanFace, 'verify', k.pending_verifications], ['/admin/annonces', tr('Annonces & Boutiques'), Package, 'moderate', k.flagged_listings],
      ['/admin/signalements', tr('Signalements'), Flag, 'moderate', k.open_reports]]],
    [tr('Revenus'), [['/admin/revenus', tr('Revenus De La Plateforme'), Wallet, 'revenue', k.pending_payments]]],
    [tr('Contrôle'), [['/admin/tsena-ia', tr('Tsena IA & Crédits'), Sparkles, 'smia'], ['/admin/journal', tr('Journal D’Audit'), FileText, 'export'], ['/admin/pays', tr('Pays & Langues'), Globe, 'settings'], ['/admin/parametres', tr('Paramètres & Rôles'), Settings, 'settings']]],
  ];
  const groups: ShellGroup[] = all.map(([t, items]) => ({ title: t, items: items.filter(([, , , p]) => can(p)).map(([to, label, icon, , badge]) => ({ to, label, icon, badge, end: to === '/admin' })) })).filter((g) => g.items.length);
  const brand = <div><Logo light slogan={false} /><p className="text-xs text-night-2 mt-1">{tr('Espace Administrateur')}</p></div>;
  const foot = (
    <Link prefetch="intent" to="/compte/securite" className="flex gap-2 items-center p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-colors">
      <span className="size-[34px] rounded-full bg-turquoise text-white text-xs font-semibold flex items-center justify-center">{me.user.firstName[0]}{me.user.lastName[0]}</span>
      <div className="min-w-0"><p className="text-white font-semibold text-[13px] truncate">{me.user.firstName} {me.user.lastName[0]}.</p><p className="text-[12px] text-night-2">{tr(ROLE[role])}</p></div>
    </Link>
  );
  const actions = (
    <>
      {zone && <Link prefetch="intent" to="/admin/pays" title={tr('Pays administré')} className="chip bg-indigo-50 text-titre py-1 px-2"><Globe className="size-3.5" />{nomPays(zone)}</Link>}
      <span className="hidden sm:inline-flex chip bg-turquoise-50 text-ok py-1 px-2" title={tr('Connexion chiffrée, chaque consultation sensible est inscrite au journal d’audit')}><ShieldCheck className="size-3.5" />{tr('Session Sécurisée')}</span>
      <Link prefetch="intent" to="/notifications" className="relative p-3 -m-1 md:p-2 md:m-0 rounded-full text-ink-2 hover:bg-sable" aria-label={tr('Notifications')}>
        <Bell className="size-[21px]" />{me.unread?.notifications > 0 && <span className="absolute top-1 right-1 size-2 rounded-full bg-orange ring-2 ring-surf" />}
      </Link>
    </>
  );
  return (
    <ZoneProvider value={zone}>
    <AppShell dark brand={brand} groups={groups} foot={foot} title={title} actions={actions}
      search={{ action: '/admin/recherche', placeholder: tr('Rechercher un compte, un ID…') }}>
      <Outlet />
    </AppShell>
    </ZoneProvider>
  );
}
