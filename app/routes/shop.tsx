import { titre, useTr } from '~/lib/i18n';
import { Link, useLoaderData, data } from 'react-router';
import { BadgeCheck, MapPin, Star, ShoppingBag, Calendar, Tags } from 'lucide-react';
import { api } from '~/lib/api.server';
import { ListingCard, Grid, Empty, Auvent, Rating, ReviewsBlock, BlockTitle, shopTone } from '~/components/ui';

export async function loader({ request, params }: any) {
  const [s, l] = await Promise.all([api(request, `/shops/${params.slug}`), api(request, `/listings?shop=${encodeURIComponent(params.slug)}&sort=recent`)]);
  if (!s.ok) throw data('Boutique introuvable.', { status: 404 });
  return { ...s.data, listings: l.data.items || [] };
}
export const meta = (args: any) => titre(args.data?.shop?.name || 'Boutique')(args);

export default function Shop() {
  const { tr, dateFr, pays } = useTr();
  const { shop, reviews, summary, listings } = useLoaderData<typeof loader>();
  return (
    <div>
      <div className="h-48 md:h-64 bg-sable-2 relative overflow-hidden">
        <Auvent color={shopTone(shop.slug)} className="absolute top-0 inset-x-0 z-10" />
        {shop.banner && <img src={shop.banner} alt="" className="size-full object-cover" loading="eager" fetchPriority="high" decoding="async" />}
      </div>
      <div className="container-x -mt-12 relative">
        <div className="card p-5 md:p-6 flex flex-wrap items-center gap-4 animate-fade-up">
          <span className="size-20 rounded-2xl bg-orange text-white flex items-center justify-center font-display text-2xl font-bold border-4 border-surf">{shop.name[0]}</span>
          <div className="flex-1 min-w-[200px]">
            <h1 className="font-display text-2xl font-bold text-titre flex items-center gap-2">{shop.name}{shop.owner_verified && <BadgeCheck className="size-5 text-ok" />}</h1>
            <Rating r={shop.rating} className="mt-1 text-sm" />
            <p className="text-sm text-muted mt-1">{shop.description}</p>
          </div>
          <dl className="flex gap-6 text-sm">
            <Stat icon={ShoppingBag} label={tr('Ventes')} value={shop.sales} />
            <Stat icon={MapPin} label={tr('Quartier')} value={shop.quarter || pays} />
            <Stat icon={Calendar} label={tr('Depuis')} value={dateFr(shop.created_at)} />
          </dl>
        </div>
        <section className="mt-9">
          <BlockTitle icon={Tags} title={tr('Annonces ({length})', { length: listings.length })} />
          {listings.length ? <Grid>{listings.map((l: any) => <ListingCard key={l.id} l={l} />)}</Grid> : <Empty title={tr('Aucune Annonce Pour Le Moment')} />}
        </section>
        <section className="mt-10 mb-10">
          <BlockTitle icon={Star} title={tr('Avis Des Acheteurs')} />
          <ReviewsBlock d={{ ...summary, items: reviews }} empty={tr('Pas Encore D’Avis')} />
        </section>
      </div>
    </div>
  );
}
function Stat({ icon: Icon, label, value }: any) {
  return <div><dt className="text-xs text-muted flex items-center gap-1"><Icon className="size-3" />{label}</dt><dd className="font-semibold text-ink">{value}</dd></div>;
}
