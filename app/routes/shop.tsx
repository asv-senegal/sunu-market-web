// Page publique d'une boutique : la présentation est celle que le vendeur a choisie
import { titre, useTr } from '~/lib/i18n';
import { Link, useLoaderData, useSearchParams, data } from 'react-router';
import { Clock, Construction, HandCoins, Info, MapPin, Navigation, Star, Tags, Truck } from 'lucide-react';
import { api } from '~/lib/api.server';
import { DELIVERY, img, PAY } from '~/lib/format';
import { ListingCard, Grid, Empty, ReviewsBlock, BlockTitle } from '~/components/ui';
import { EnTeteBoutique, themeDe } from '~/components/Boutique';
import { itineraire } from '~/components/Carte';

export async function loader({ request, params }: any) {
  const [s, l] = await Promise.all([api(request, `/shops/${params.slug}`), api(request, `/listings?shop=${encodeURIComponent(params.slug)}&sort=recent`)]);
  if (!s.ok) throw data('Boutique introuvable.', { status: 404 });
  return { ...s.data, listings: l.data.items || [] };
}
export const meta = (args: any) => titre(args.data?.shop?.name || 'Boutique', args.data?.shop?.description)(args);

export default function Shop() {
  const { tr, dateFr, pays, fcfa } = useTr();
  const { shop, reviews, summary, listings } = useLoaderData<typeof loader>() as any;
  const [sp] = useSearchParams();
  const t = themeDe(shop), promo = sp.get('vue') === 'promotions';
  const liste = promo ? listings.filter((l: any) => l.promo_price_fcfa != null) : listings;
  const enPromo = listings.some((l: any) => l.promo_price_fcfa != null);
  const lieu = [shop.address, shop.quarter, shop.commune !== shop.quarter && shop.commune].filter(Boolean).join(', ') || pays;
  const info = 'flex gap-3 text-sm', ic = 'size-5 text-accent shrink-0';
  const zones: any[] = shop.delivery_zones || [];
  return (
    <div>
      <EnTeteBoutique shop={shop}>
        {shop.lat != null && <a href={itineraire(shop)} target="_blank" rel="noopener" style={{ background: t.color }} className="btn text-white hover:opacity-90"><Navigation className="size-4" />{tr('Y Aller')}</a>}
      </EnTeteBoutique>
      <div className="container-x pb-10">
        {shop.provisional && <p className="mt-4 rounded bg-warnf text-warn text-sm p-4 flex gap-3"><Construction className="size-5 shrink-0" />{tr('Boutique provisoire : elle montre à quoi ressemblera le marché. Ses articles ne se commandent pas et elle sera retirée à l’ouverture.')}</p>}
        <div className="grid lg:grid-cols-[1fr_300px] gap-6 mt-6 items-start">
          <section className="min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4"><h2 className="font-display text-lg md:text-xl font-extrabold text-titre flex items-center gap-2"><Tags className="size-5 text-accent" />{tr('Annonces ({length})', { length: liste.length })}</h2>
              {enPromo && <div className="flex gap-2">{[['', 'Tout'], ['promotions', 'Promotions']].map(([k, l]) => <Link key={k} preventScrollReset to={k ? `?vue=${k}` : '?'} style={(k === 'promotions') === promo ? { background: t.color, borderColor: t.color, color: '#fff' } : undefined} className="tabchip min-h-11">{tr(l)}</Link>)}</div>}</div>
            {!liste.length ? <Empty title={tr('Aucune Annonce Pour Le Moment')} /> : t.template === 'catalogue' ? <Lignes items={liste} />
              : t.template === 'magazine' ? <><Une l={liste[0]} couleur={t.color} />{liste.length > 1 && <div className="mt-6"><Grid>{liste.slice(1).map((l: any) => <ListingCard key={l.id} l={l} />)}</Grid></div>}</>
              : <Grid>{liste.map((l: any) => <ListingCard key={l.id} l={l} />)}</Grid>}
          </section>
          <aside className="card p-5 space-y-4">
            <h2 className="font-display font-bold text-titre flex items-center gap-2"><Info className="size-5 text-accent" />{tr('Infos Pratiques')}</h2>
            <p className={info}><MapPin className={ic} /><span>{lieu}{shop.lat != null && <Link prefetch="intent" to="/carte" className="block font-bold text-titre underline underline-offset-4 min-h-8">{tr('Voir Sur La Carte')}</Link>}</span></p>
            {shop.hours && <p className={info}><Clock className={ic} />{tr(shop.hours)}</p>}
            {shop.meeting_place && <p className={info}><HandCoins className={ic} />{tr('Remise : {lieu}', { lieu: shop.meeting_place })}</p>}
            <p className={info}><Truck className={ic} /><span>{(shop.delivery_modes || []).map((d: string) => tr(DELIVERY[d])).join(', ')}</span></p>
            {(shop.pay_methods || []).length > 0 && <p className={info}><HandCoins className={ic} /><span>{shop.pay_methods.map((p: string) => tr(PAY[p] || p)).join(', ')}</span></p>}
            {zones.length > 0 && <div><h3 className="text-sm font-bold text-titre mb-1">{tr('Zones De Livraison')}</h3><ul className="text-[13px] divide-y divide-line">{zones.map((z) => <li key={z.zone} className="py-2 flex justify-between gap-3"><span><b className="block">{tr(z.zone)}</b><span className="text-muted">{tr(z.delay)}</span></span><b className="whitespace-nowrap">{z.price ? fcfa(z.price) : tr('Gratuit')}</b></li>)}</ul></div>}
            <p className="text-xs text-muted">{!shop.sales ? tr('Membre depuis {date}', { date: dateFr(shop.created_at) }) : tr('{n} vente{s} terminée{s2}, membre depuis {date}', { n: shop.sales, s: shop.sales > 1 ? 's' : '', s2: shop.sales > 1 ? 's' : '', date: dateFr(shop.created_at) })}</p>
          </aside>
        </div>
        <section className="mt-10"><BlockTitle icon={Star} title={tr('Avis Des Acheteurs')} /><ReviewsBlock d={{ ...summary, items: reviews }} empty={tr('Pas Encore D’Avis')} /></section>
      </div>
    </div>
  );
}
function Une({ l, couleur }: { l: any; couleur: string }) {
  const { tr, fcfa } = useTr();
  return (
    <Link prefetch="intent" to={`/a/${l.id}`} className="card overflow-hidden grid sm:grid-cols-2 hover:border-accent transition-colors"><img src={img(l.photo)} alt="" className="w-full h-64 sm:h-[340px] object-cover object-[50%_20%]" decoding="async" />
      <span className="p-6 flex flex-col justify-center items-start gap-2"><span className="text-xs font-bold text-accent">{tr('À La Une')}</span><b className="font-display text-xl font-extrabold text-titre">{l.title}</b><b className="text-lg text-ink">{fcfa(l.promo_price_fcfa ?? l.price_fcfa)}</b><span style={{ background: couleur }} className="btn text-white mt-2">{tr('Voir L’Article')}</span></span></Link>
  );
}
function Lignes({ items }: { items: any[] }) {
  const { fcfa } = useTr();
  return <ul className="card divide-y divide-line">{items.map((l) => <li key={l.id}><Link prefetch="intent" to={`/a/${l.id}`} className="p-3 flex items-center gap-4 hover:bg-sable"><img src={img(l.photo)} alt="" loading="lazy" className="size-16 rounded object-cover" /><span className="flex-1 min-w-0"><b className="block text-sm text-ink line-clamp-2">{l.title}</b><span className="text-[13px] text-muted">{l.quarter}</span></span><span className="text-right"><b className="block text-sm text-titre whitespace-nowrap">{fcfa(l.promo_price_fcfa ?? l.price_fcfa)}</b>{l.promo_price_fcfa != null && <s className="text-xs text-muted">{fcfa(l.price_fcfa)}</s>}</span></Link></li>)}</ul>;
}
