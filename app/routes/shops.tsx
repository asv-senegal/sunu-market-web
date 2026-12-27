// Boutiques : par type de vendeur, nouveautés, à la une, près de chez moi, par catégorie
import { titre, useTr } from '~/lib/i18n';
import { Link, useLoaderData, useRouteLoaderData } from 'react-router';
import { MapPinned } from 'lucide-react';
import { api, getMe } from '~/lib/api.server';
import { KIND, KINDS } from '~/lib/format';
import { Empty, PageTitle, ShopCard } from '~/components/ui';
import { CAT_ICON, type Cat } from '~/components/Shell';

export const meta = titre('Boutiques');
const VUES: [string, string][] = [['toutes-les-boutiques', 'Toutes Les Boutiques'], ['boutiques-pres-de-chez-moi', 'Près De Chez Moi'], ['nouvelles-boutiques', 'Nouvelles Boutiques'], ['boutiques-a-la-une', 'À La Une'], ['par-univers', 'Par Catégorie']];

export async function loader({ request }: any) {
  const url = new URL(request.url);
  const vue = url.searchParams.get('vue') || 'toutes-les-boutiques';
  const kind = (KINDS as readonly string[]).includes(url.searchParams.get('type') || '') ? url.searchParams.get('type')! : '';
  const me = await getMe(request);
  const q = new URLSearchParams();
  if (vue === 'nouvelles-boutiques') q.set('sort', 'new');
  if (vue === 'boutiques-a-la-une') q.set('sort', 'featured');
  if (vue === 'boutiques-pres-de-chez-moi' && me?.user?.quarter) q.set('quarter', me.user.quarter);
  if (kind) q.set('kind', kind);
  const r = await api(request, `/shops?${q}`);
  return { items: (r.data.items || []) as any[], vue, kind, quarter: me?.user?.quarter };
}

export default function Shops() {
  const { tr } = useTr();
  const { items, vue, kind, quarter } = useLoaderData<typeof loader>();
  const { cats } = useRouteLoaderData('root') as { cats: Cat[] };
  const lien = (v: string, k: string) => `?vue=${v}${k ? `&type=${k}` : ''}`;
  const puce = (on: boolean) => `tabchip min-h-11 ${on ? '!bg-indigo !text-white !border-indigo' : ''}`;
  const grille = (l: any[]) => <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">{l.map((s) => <ShopCard key={s.id} s={s} />)}</div>;
  return (
    <div className="container-x py-6">
      <PageTitle title={tr('Boutiques')} sub={tr('Boutiques fixes, vendeurs en ligne et particuliers de votre pays.')}><Link prefetch="intent" to="/carte" className="btn-primary"><MapPinned className="size-4" />{tr('Voir La Carte')}</Link></PageTitle>
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2">{VUES.map(([k, l]) => <Link prefetch="intent" key={k} to={lien(k, kind)} aria-current={vue === k ? 'page' : undefined} className={puce(vue === k)}>{tr(l)}</Link>)}</div>
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2 mb-4">{['', ...KINDS].map((k) => <Link prefetch="intent" key={k} to={lien(vue, k)} aria-current={kind === k ? 'true' : undefined} className={puce(kind === k)}>{tr(k ? KIND[k] : 'Tous Les Vendeurs')}</Link>)}</div>
      {vue === 'boutiques-pres-de-chez-moi' && !quarter && <p className="text-sm mb-4 rounded bg-indigo-50 text-titre p-3">{tr('Ouvrez la carte et touchez « Me Localiser » pour voir les boutiques autour de vous.')} <Link to="/carte" className="font-bold underline">{tr('Voir La Carte')}</Link></p>}
      {!items.length ? <Empty title={tr('Aucune Boutique Ici Pour Le Moment')} action={<Link prefetch="intent" to="/vendre" className="btn-primary">{tr('Ouvrir Ma Boutique')}</Link>} />
        : vue !== 'par-univers' ? grille(items) : (
          <div className="space-y-8">{cats.filter((c) => items.some((s) => s.universe_slug === c.slug)).map((c) => { const Icon = CAT_ICON[c.icon]; return <section key={c.slug}><h2 className="font-display text-lg font-extrabold text-titre flex items-center gap-2 mb-3"><Icon className="size-5 text-accent" />{c.name}</h2>{grille(items.filter((s) => s.universe_slug === c.slug))}</section>; })}</div>
        )}
    </div>
  );
}
