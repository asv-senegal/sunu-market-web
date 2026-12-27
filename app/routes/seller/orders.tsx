// P23 : Commandes reçues, tableau en colonnes (Nouvelles, Acceptées, Remise Prévue, Terminées) ou liste
import { titre, useTr } from '~/lib/i18n';
import { Form, Link, useLoaderData, useNavigation, useSearchParams, useActionData } from 'react-router';
import { LayoutGrid, List, Download, Sparkles, CalendarClock, Check, Wallet, MapPin } from 'lucide-react';
import { ORDER_STATUS, PAY } from '~/lib/format';
import { apiOrThrow } from '~/lib/api.server';
import { orderAction } from '~/lib/orders.server';
import { Alert, Rating, Seg } from '~/components/ui';
import { Select } from '~/components/Select';
import { stagger } from '~/components/motion';

export const meta = titre('Commandes Reçues');
export const handle = { title: 'Commandes Reçues' };
export const loader = ({ request }: any) => apiOrThrow(request, '/orders?role=seller');
export const action = ({ request }: any) => orderAction(request);
const COLS: [string, string[], string][] = [['Nouvelles', ['new'], 'bg-orange'], ['Acceptées', ['accepted'], 'bg-indigo'], ['Remise Prévue', ['scheduled'], 'bg-star'], ['Terminées', ['completed', 'declined', 'cancelled'], 'bg-turquoise']];
const PAY_PILL: Record<string, string> = { wave: 'bg-indigo-50 text-titre', orange_money: 'bg-orange-50 text-accent-d', cash: 'bg-sable-2 text-ink-2' };
const DATES: [string, string, number][] = [['', 'Toutes Les Dates', 0], ['1', 'Aujourd’hui', 1], ['7', '7 Derniers Jours', 7], ['30', '30 Derniers Jours', 30]];

export default function SellerOrders() {
  const { tr, fcfa, dateFr } = useTr();
  const { items } = useLoaderData<typeof loader>();
  const a = useActionData() as any;
  const [sp, setSp] = useSearchParams();
  const list = sp.get('vue') === 'liste';
  const days = Number(sp.get('jours') || 0);
  const q = (sp.get('q') || '').toLowerCase();
  const shown = items.filter((o: any) => (!days || Date.now() - new Date(o.created_at).getTime() < days * 864e5)
    && (!q || `${o.ref} ${o.title_snapshot} ${o.buyer_name}`.toLowerCase().includes(q)));
  const to = (k: string, v: string) => { const n = new URLSearchParams(sp); v ? n.set(k, v) : n.delete(k); return `?${n}`; };
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <Seg items={[{ label: <><LayoutGrid className="size-3.5" />{tr('Tableau')}</>, to: to('vue', ''), on: !list }, { label: <><List className="size-3.5" />{tr('Liste')}</>, to: to('vue', 'liste'), on: list }]} />
        <Select size="sm" className="w-48" value={sp.get('jours') || ''} onChange={(v: string) => setSp((p) => { v ? p.set('jours', v) : p.delete('jours'); return p; })} aria-label={tr('Période')} options={DATES.map(([v, l]) => ({ value: v, label: tr(l) }))} />
        <Link reloadDocument to="/exports/commandes.csv" className="btn-ghost btn-sm ml-auto"><Download className="size-3.5" />{tr('Exporter')}</Link>
      </div>
      {a?.error && <Alert>{a.error}</Alert>}
      {list ? (
        <div className="card tbl-box animate-fade-up">
          <table className="tbl tbl-wide">
            <thead><tr><th>{tr('Commande')}</th><th>{tr('Article')}</th><th>{tr('Acheteur')}</th><th>{tr('Paiement')}</th><th>{tr('État')}</th><th className="num">{tr('Total')}</th></tr></thead>
            <tbody>
              {shown.map((o: any) => (
                <tr key={o.id}><td data-main="" className="whitespace-nowrap"><Link prefetch="intent" to={`/commandes/${o.id}`} className="font-semibold text-titre hover:underline">{o.ref}</Link><p className="text-xs text-muted">{dateFr(o.created_at)}</p></td>
                  <td data-label={tr('Article')}><span className="line-clamp-2">{o.quantity} × {o.title_snapshot}</span></td><td data-label={tr('Acheteur')}><span className="block">{o.buyer_name}</span><Rating r={o.buyer_rating} /></td><td data-label={tr('Paiement')}><span className={`chip ${PAY_PILL[o.pay_method]}`}>{tr(PAY[o.pay_method])}</span></td>
                  <td data-label={tr('État')}><span className={`chip ${ORDER_STATUS[o.status].cls}`}>{tr(ORDER_STATUS[o.status].label)}</span></td><td data-label={tr('Total')} className="num font-semibold">{fcfa(o.total_fcfa)}</td></tr>
              ))}
              {!shown.length && <tr><td colSpan={6}>{tr('Aucune commande sur cette période.')}</td></tr>}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-4 items-start">
          {COLS.map(([title, sts, dot]) => {
            const col = shown.filter((o: any) => sts.includes(o.status));
            return (
              <section key={title} className="rounded-2xl bg-sable-2/70 p-3 min-w-0" data-reveal="">
                <h2 className="font-semibold text-sm text-ink mb-3 px-1 flex items-center gap-2"><i className={`size-2 rounded-full ${dot}`} />{tr(title)}<span className="ml-auto chip bg-surf text-ink-2">{col.length}</span></h2>
                <div className="space-y-2.5">{col.length ? col.slice(0, 5).map((o: any, i: number) => <MiniCard key={o.id} o={o} i={i} />) : <p className="text-xs text-muted bg-surf/60 rounded-xl p-4 text-center">{tr('Aucune commande.')}</p>}
                  {col.length > 5 && <Link prefetch="intent" to={to('vue', 'liste')} className="block text-center text-[13px] font-semibold text-accent-d py-3 md:py-2">{tr('Voir les {length} commandes', { length: col.length })}</Link>}</div>
              </section>
            );
          })}
        </div>
      )}
      <p className="rounded-2xl bg-indigo-50 text-titre text-[13px] p-4 flex gap-2"><Wallet className="size-4 shrink-0 mt-0.5" />{tr('Le client vous paie directement, par Wave, Orange Money ou en espèces, selon ce qui a été convenu. Tsena Market ne prélève aucune commission.')}</p>
    </div>
  );
}

function MiniCard({ o, i }: { o: any; i: number }) {
  const { tr, fcfa, dateFr, timeFr } = useTr();
  const busy = useNavigation().state === 'submitting';
  const ini = String(o.buyer_name).replace(/\./g, '').split(' ').map((w: string) => w[0]).join('').slice(0, 2).toUpperCase();
  return (
    <div className="bg-surf rounded-xl p-3 shadow-[0_1px_2px_rgb(22_28_58/.05),0_4px_12px_-6px_rgb(22_28_58/.12)] hover:-translate-y-0.5 transition-transform" {...stagger(i, 40)}>
      <Link prefetch="intent" to={`/commandes/${o.id}`} className="flex items-center gap-2">
        <span className={`size-8 rounded-full text-white text-[12px] font-semibold flex items-center justify-center shrink-0 ${['bg-turquoise', 'bg-orange', 'bg-indigo'][i % 3]}`}>{ini}</span>
        <span className="min-w-0"><b className="text-[13px] text-ink flex items-center gap-1 flex-wrap">{o.buyer_name}<Rating r={o.buyer_rating} /></b><span className="block text-[12px] text-muted truncate">{o.title_snapshot}{o.quantity > 1 ? ` x${o.quantity}` : ''}</span></span>
      </Link>
      <div className="flex items-center justify-between mt-2"><b className="font-display text-sm">{fcfa(o.total_fcfa)}</b><span className={`chip ${PAY_PILL[o.pay_method]} text-[12px]`}>{tr(PAY[o.pay_method])}</span></div>
      {o.status === 'new' && (
        <Form method="post" className="mt-2"><input type="hidden" name="id" value={o.id} /><input type="hidden" name="status" value="accepted" />
          <button className="btn-primary btn-sm w-full press" disabled={busy}>{tr('Accepter')}</button></Form>
      )}
      {o.by_ai && o.status !== 'new' && <p className="mt-2 rounded-lg bg-turquoise-50 text-ok text-[12px] font-semibold px-2 py-1 flex items-center gap-1"><Sparkles className="size-3" />{tr('Tsena IA')}</p>}
      {o.status === 'accepted' && <Link prefetch="intent" to={`/commandes/${o.id}`} className="mt-2 text-[12px] text-muted flex items-center gap-1 hover:text-titre"><CalendarClock className="size-3.5" />{tr('Remise À Fixer')}</Link>}
      {o.status === 'scheduled' && <p className="mt-2 text-[12px] text-muted flex items-center gap-1"><MapPin className="size-3.5" />{o.meeting_at ? `${dateFr(o.meeting_at)} ${timeFr(o.meeting_at)}, ` : ''}{o.meeting_place}</p>}
      {o.status === 'completed' && <p className="mt-2 text-[12px] text-ok font-medium flex items-center gap-1"><Check className="size-3.5" />{tr('Reçue et payée')}</p>}
      {['declined', 'cancelled'].includes(o.status) && <p className="mt-2 text-[12px] text-muted">{tr(ORDER_STATUS[o.status].label)}</p>}
    </div>
  );
}
