// P13 : Mes Commandes, bascule Mes Achats et Mes Ventes, filtres, suivi
import { titre, useTr, type Outils } from '~/lib/i18n';
import { Link, useLoaderData, useSearchParams } from 'react-router';
import { apiOrThrow, requireMe } from '~/lib/api.server';
import { img, ORDER_STATUS, PAY } from '~/lib/format';
import { Empty, Seg, TabChips } from '~/components/ui';
import { stagger } from '~/components/motion';

export const meta = titre('Mes Commandes');
export async function loader({ request }: any) {
  const me = await requireMe(request);
  const role = new URL(request.url).searchParams.get('vue') === 'ventes' && me.shop ? 'seller' : 'buyer';
  const [buy, sell] = await Promise.all([apiOrThrow(request, '/orders?role=buyer'), me.shop ? apiOrThrow(request, '/orders?role=seller') : { items: [] }]);
  return { role, buy: buy.items, sell: sell.items, hasShop: !!me.shop };
}
const FILTERS: [string, string, (o: any) => boolean][] = [
  ['toutes', 'Toutes', () => true], ['en-cours', 'En Cours', (o) => ['new', 'accepted', 'scheduled'].includes(o.status)],
  ['terminees', 'Terminées', (o) => ['completed', 'declined', 'cancelled'].includes(o.status)], ['signalees', 'Signalées', (o) => o.reported],
];

// Ligne de contexte sous la commande : rendez-vous, avis, signalement
function contexte(o: any, { tr, dateFr, timeFr }: Outils) {
  if (o.reported) return tr('Signalement en cours d’examen par l’équipe');
  if (o.status === 'scheduled' && o.meeting_place) {
    const v = { lieu: o.meeting_place, moyen: tr(PAY[o.pay_method])?.toLowerCase(), jour: o.meeting_at && dateFr(o.meeting_at), heure: o.meeting_at && timeFr(o.meeting_at) };
    return o.meeting_at ? tr('Rendez-vous le {jour} à {heure}, {lieu}, paiement {moyen}', v) : tr('Rendez-vous {lieu}, paiement {moyen}', v);
  }
  if (o.status === 'accepted') return tr('Rendez-vous à fixer dans Tsena Chat');
  if (o.status === 'completed') return tr(o.reviewed ? 'Reçue le {jour}, avis donné' : 'Reçue le {jour}', { jour: dateFr(o.updated_at) });
  if (o.status === 'new') return tr('En attente de réponse, paiement prévu : {moyen}', { moyen: tr(PAY[o.pay_method]) });
  return tr('{etat} le {jour}', { etat: tr(ORDER_STATUS[o.status].label), jour: dateFr(o.updated_at) });
}

export default function Orders() {
  const outils = useTr();
  const { tr, fcfa } = outils;
  const { role, buy, sell, hasShop } = useLoaderData<typeof loader>();
  const [sp] = useSearchParams();
  const f = FILTERS.find(([k]) => k === sp.get('filtre')) || FILTERS[0];
  const items = (role === 'seller' ? sell : buy).filter(f[2]);
  const q = (o: Record<string, string>) => { const n = new URLSearchParams(sp); Object.entries(o).forEach(([k, v]) => n.set(k, v)); return `?${n}`; };
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl md:text-[28px] font-semibold text-ink animate-fade-up">{tr('Mes Commandes')}</h1>
        <Seg items={[
          { label: tr('Mes Achats ({length})', { length: buy.length }), to: q({ vue: 'achats' }), on: role === 'buyer' },
          { label: hasShop ? tr('Mes Ventes ({length})', { length: sell.length }) : tr('Mes Ventes'), to: hasShop ? q({ vue: 'ventes' }) : '/ma-boutique', on: role === 'seller' },
        ]} />
      </div>
      <TabChips items={FILTERS.map(([k, l]) => ({ label: tr(l), to: q({ filtre: k }), on: f[0] === k }))} />
      {items.length ? (
        <div className="space-y-3">
          {items.map((o: any, i: number) => {
            const st = o.reported ? { label: tr('Signalée'), cls: 'bg-errf text-err' } : ORDER_STATUS[o.status];
            return (
              <div key={o.id} className="card p-4 flex flex-wrap sm:flex-nowrap gap-x-4 gap-y-3 items-start sm:items-center" {...stagger(i, 50)}>
                <img src={img(o.photo)} alt="" className="size-16 rounded-[14px] object-cover shrink-0 bg-sable-2" loading="lazy" decoding="async" />
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2"><p className="font-semibold text-[15px] text-ink line-clamp-2">{o.title_snapshot}</p><span className={`chip shrink-0 ${st.cls}`}>{tr(st.label)}</span></div>
                  <p className="text-[13px] text-muted mt-0.5">{tr('Commande {ref}, {role}', { ref: o.ref, role: role === 'buyer' ? o.shop_name : o.buyer_name })}</p>
                  <p className="text-[13px] text-ink-2 mt-2">{contexte(o, outils)}</p>
                </div>
                <div className="w-full sm:w-auto shrink-0 flex sm:flex-col items-center sm:items-end justify-between gap-2 pt-3 sm:pt-0 border-t border-line sm:border-0">
                  <p className="font-display font-semibold text-ink">{fcfa(o.total_fcfa)}</p>
                  <Link prefetch="intent" to={`/commandes/${o.id}`} viewTransition className="btn btn-sm bg-indigo-50 text-titre hover:bg-indigo-100">{tr('Voir Le Suivi')}</Link>
                </div>
              </div>
            );
          })}
        </div>
      ) : <Empty title={tr('Aucune Commande')} text={f[0] === 'toutes' ? tr('Vos commandes apparaîtront ici.') : tr('Aucune commande dans ce filtre.')} action={<Link prefetch="intent" to="/recherche" className="btn-primary">{tr('Parcourir Les Articles')}</Link>} />}
    </>
  );
}
