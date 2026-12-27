// Favoris : annonces enregistrées avec le cœur
import { titre, useTr } from '~/lib/i18n';
import { Link, useFetcher, useLoaderData } from 'react-router';
import { Heart } from 'lucide-react';
import { api, apiOrThrow, requireMe } from '~/lib/api.server';
import { img } from '~/lib/format';
import { Empty } from '~/components/ui';
import { stagger } from '~/components/motion';

export const meta = titre('Favoris');
export async function loader({ request }: any) { await requireMe(request, { verified: false }); return apiOrThrow(request, '/me/favorites'); }
export async function action({ request }: any) {
  const f = await request.formData();
  await api(request, `/me/favorites/${f.get('id')}`, { method: 'POST' });
  return null;
}

export default function Favorites() {
  const { tr } = useTr();
  const { items } = useLoaderData<typeof loader>();
  return (
    <>
      <div className="flex items-end justify-between gap-3">
        <div><h1 className="font-display text-2xl md:text-[28px] font-semibold text-ink animate-fade-up">{tr('Favoris')}</h1>
          <p className="text-sm text-muted mt-1">{tr('{length} article{s} enregistré{s2}', { length: items.length, s: items.length > 1 ? 's' : '', s2: items.length > 1 ? 's' : '' })}</p></div>
      </div>
      {items.length ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-6">
          {items.map((l: any, i: number) => <Fav key={l.id} l={l} i={i} />)}
        </div>
      ) : <Empty title={tr('Aucun Favori')} text={tr('Touchez le cœur d’une annonce pour la retrouver ici.')} action={<Link prefetch="intent" to="/recherche" className="btn-primary">{tr('Parcourir Les Articles')}</Link>} />}
    </>
  );
}

function Fav({ l, i }: { l: any; i: number }) {
  const { tr, fcfa } = useTr();
  const f = useFetcher();
  if (f.state !== 'idle') return null; // retrait immédiat (optimiste)
  return (
    <div className="group relative" {...stagger(i, 50)}>
      <Link prefetch="intent" to={`/a/${l.id}`} className="block">
        <div className="aspect-[4/5] rounded-2xl overflow-hidden bg-sable-2"><img src={img(l.photo)} alt={l.title} loading="lazy" className="size-full object-cover group-hover:scale-[1.05] transition-transform duration-700" /></div>
        <p className="font-display font-semibold mt-2">{fcfa(l.price_fcfa)}</p>
        <p className="text-sm text-ink/80 line-clamp-1">{l.title}</p>
      </Link>
      <f.Form method="post" className="absolute top-2 right-2">
        <input type="hidden" name="id" value={l.id} />
        <button className="size-11 md:size-9 rounded-full bg-surf/95 shadow flex items-center justify-center text-accent hover:scale-110 transition-transform" aria-label={tr('Retirer des favoris')}><Heart className="size-[18px] fill-current" /></button>
      </f.Form>
    </div>
  );
}
