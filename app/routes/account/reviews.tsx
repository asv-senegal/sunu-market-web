// Notes & Avis : ce qu'il reste à noter, les avis reçus dans chaque rôle, les avis donnés
import { titre, useTr } from '~/lib/i18n';
import { Link, useLoaderData, useSearchParams } from 'react-router';
import { ShoppingBag, Star, Store, Lock } from 'lucide-react';
import { apiOrThrow } from '~/lib/api.server';
import { img } from '~/lib/format';
import { Empty, PageTitle, ReviewsBlock, Stars, TabChips } from '~/components/ui';

export const meta = titre('Notes & Avis');
export const loader = ({ request }: any) => apiOrThrow(request, '/reviews');

export default function MyReviews() {
  const { tr, dateFr, note } = useTr();
  const d = useLoaderData<typeof loader>();
  const [sp] = useSearchParams();
  const tab = ['vendeur', 'acheteur', 'donnes'].includes(sp.get('vue') || '') ? sp.get('vue') : 'a-donner';
  const Average = ({ icon: Icon, title, r }: any) => (
    <div className="card p-4 flex flex-col items-center text-center gap-1">
      <p className="text-[13px] font-semibold flex items-center gap-2"><Icon className="size-4 text-accent" />{title}</p>
      {r.average != null ? <><p className="font-display text-2xl font-extrabold text-titre">{note(r.average)}</p><Stars n={r.average} /></> : <p className="text-sm text-muted py-2">{tr('Sans avis')}</p>}
    </div>
  );
  return (
    <>
      <PageTitle title={tr('Notes & Avis')} sub={tr('L’acheteur note le vendeur et le vendeur note l’acheteur, après chaque commande terminée.')} />
      <div className="grid grid-cols-2 gap-3"><Average icon={Store} title={tr('Comme Vendeur')} r={d.asSeller} /><Average icon={ShoppingBag} title={tr('Comme Acheteur')} r={d.asBuyer} /></div>
      <TabChips items={[['a-donner', tr('À Donner ({length})', { length: d.toGive.length })], ['vendeur', tr('Reçus Comme Vendeur')], ['acheteur', tr('Reçus Comme Acheteur')], ['donnes', tr('Donnés ({length})', { length: d.given.length })]].map(([k, l]) => ({ label: l, to: `?vue=${k}`, on: tab === k }))} />
      {tab === 'vendeur' && <ReviewsBlock d={d.asSeller} empty={tr('Pas Encore D’Avis Comme Vendeur')} />}
      {tab === 'acheteur' && <ReviewsBlock d={d.asBuyer} empty={tr('Pas Encore D’Avis Comme Acheteur')} />}
      {tab === 'a-donner' && (d.toGive.length ? (
        <ul className="space-y-3">
          {d.toGive.map((o: any) => (
            <li key={o.id} className="card p-4 flex flex-wrap items-center gap-4">
              <img src={img(o.photo)} alt="" className="size-14 rounded-xl object-cover bg-sable-2" loading="lazy" decoding="async" />
              <div className="flex-1 min-w-[160px]"><p className="font-semibold text-sm">{o.other_name}</p><p className="text-xs text-muted">{o.i_am_seller ? tr('Acheteur') : tr('Vendeur')} · {o.title_snapshot}, {o.ref}</p>
                {o.received && <p className="text-xs text-ok font-semibold mt-1 flex items-center gap-1"><Lock className="size-3.5" />{tr('Sa note est arrivée. Elle s’ouvre dès que vous notez.')}</p>}</div>
              <Link prefetch="intent" to={`/commandes/${o.id}/avis`} className="btn-primary max-sm:w-full"><Star className="size-4" />{o.i_am_seller ? tr('Noter L’Acheteur') : tr('Noter Le Vendeur')}</Link>
            </li>
          ))}
        </ul>
      ) : <Empty title={tr('Aucune Note En Attente')} text={tr('Après chaque commande terminée, vous pouvez noter l’autre membre ici.')} />)}
      {tab === 'donnes' && (d.given.length ? (
        <ul className="grid md:grid-cols-2 gap-3">
          {d.given.map((r: any) => (
            <li key={r.id} className="card p-4 space-y-2"><div className="flex items-center justify-between gap-3"><b className="text-sm truncate">{r.title_snapshot}</b><Stars n={r.rating} size="size-3.5" /></div>
              {r.comment && <p className="text-sm text-ink-2 break-words">{r.comment}</p>}<p className="text-xs text-muted">{r.ref} · {dateFr(r.created_at)} · {r.opened ? tr('Visible') : tr('En attente de l’autre note')}</p></li>
          ))}
        </ul>
      ) : <Empty title={tr('Aucun Avis Donné')} text={tr('Vos avis apparaîtront ici.')} />)}
    </>
  );
}
