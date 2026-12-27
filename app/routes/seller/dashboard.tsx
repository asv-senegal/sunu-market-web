import { titre, useTr } from '~/lib/i18n';
import { Form, Link, useActionData, useLoaderData, useNavigation, useSearchParams, redirect } from 'react-router';
import { useRouteLoaderData } from 'react-router';
import { Wallet, ListChecks, Eye, MessageCircle, Package, Store, Sparkles, Plus, Truck, Gift, Coins } from 'lucide-react';
import { AreaChart, Spark, Delta } from '~/components/charts';
import { CountUp, stagger } from '~/components/motion';
import { api, formError } from '~/lib/api.server';
import { img, ORDER_STATUS, PAY } from '~/lib/format';
import { Alert, Field, PageTitle, Seg } from '~/components/ui';
import type { Cat } from '~/components/Shell';
import { ChoixType } from '~/components/ChoixType';
import { Select } from '~/components/Select';

export const meta = titre('Ma Boutique');
export const handle = { title: 'Tableau De Bord' };
export async function loader({ request }: any) {
  const range = new URL(request.url).searchParams.get('periode') || '30';
  const [r, me] = await Promise.all([api(request, `/me/shop?range=${['7', '30', '365'].includes(range) ? range : '30'}`), api(request, '/me')]);
  return r.ok ? { ...r.data, firstName: me.data?.user?.firstName } : { shop: null };
}
export async function action({ request }: any) {
  const f = await request.formData();
  const r = await api(request, '/me/shop', { json: { name: f.get('name'), description: f.get('description') || undefined, quarter: f.get('quarter') || undefined, universe: f.get('universe') ? Number(f.get('universe')) : undefined, kind: f.get('kind') || undefined, region: f.get('region') || undefined, commune: f.get('commune') || undefined, address: f.get('address') || undefined } });
  return r.ok ? redirect('/ma-boutique') : formError(r);
}
const PERIODS: [string, string][] = [['7', '7 Jours'], ['30', '30 Jours'], ['365', '12 Mois']];
const PAY_PILL: Record<string, string> = { wave: 'bg-indigo-50 text-titre', orange_money: 'bg-orange-50 text-accent-d', cash: 'bg-sable-2 text-ink-2' };

export default function Dashboard() {
  const { tr, fcfa, nb, moisCourt } = useTr();
  const d = useLoaderData<typeof loader>() as any;
  if (!d.shop) return <CreateShop />;
  const s = d.stats;
  const monthly = d.range === 365;
  const labels = d.series.map((x: any) => monthly ? moisCourt(x.day) : String(Number(x.day.slice(8))));
  const cumul = (vs: number[]) => vs.reduce((a: number[], v) => [...a, (a.at(-1) || 0) + v], []);
  const sales = d.series.map((x: any) => x.sales);
  const orders = d.series.map((x: any) => x.orders);
  const sub = d.subscription;
  const daysLeft = sub ? Math.max(0, Math.ceil((new Date(sub.ends_at).getTime() - Date.now()) / 864e5)) : 0;
  const per = d.range === 7 ? tr('ces 7 derniers jours') : d.range === 365 ? tr('ces 12 derniers mois') : tr('ces 30 derniers jours');
  const todo = [
    s.meetings_today > 0 && { icon: Truck, tone: 'bg-orange-50 text-accent', t: tr('{meetings_today} remise{s} aujourd’hui', { meetings_today: s.meetings_today, s: s.meetings_today > 1 ? 's' : '' }), sub: tr('Lieux et horaires dans vos commandes'), to: '/ma-boutique/commandes', cta: tr('Voir') },
    s.new_orders > 0 && { icon: ListChecks, tone: 'bg-orange-50 text-accent', t: tr('{new_orders} nouvelle{s} commande{s2}', { new_orders: s.new_orders, s: s.new_orders > 1 ? 's' : '', s2: s.new_orders > 1 ? 's' : '' }), sub: tr('À accepter ou refuser'), to: '/ma-boutique/commandes', cta: tr('Traiter') },
    sub?.kind === 'trial' && { icon: Gift, tone: 'bg-warnf text-warn', t: tr('Essai : {daysLeft} jours restants', { daysLeft }), sub: tr('Abonnement annuel'), to: '/ma-boutique/abonnement', cta: tr('Activer') },
    s.unread_messages > 0 && { icon: MessageCircle, tone: 'bg-indigo-50 text-titre', t: tr('{unread_messages} message{s} non lu{s2}', { unread_messages: s.unread_messages, s: s.unread_messages > 1 ? 's' : '', s2: s.unread_messages > 1 ? 's' : '' }), sub: tr('Dans Tsena Chat'), to: '/ma-boutique/tsena-chat', cta: tr('Lire') },
    s.low_stock > 0 && { icon: Package, tone: 'bg-errf text-err', t: tr('{low_stock} annonce{s} en stock bas', { low_stock: s.low_stock, s: s.low_stock > 1 ? 's' : '' }), sub: tr('3 articles ou moins'), to: '/ma-boutique/annonces?filtre=stock-bas', cta: tr('Voir') },
    { icon: Coins, tone: 'bg-indigo-50 text-titre', t: tr('Crédits Tsena IA : {n}', { n: nb(d.credits) }), sub: tr('Voir le détail et recharger'), to: '/ma-boutique/tsena-ia/recharger', cta: tr('Recharger') },
  ].filter(Boolean) as any[];
  const topMax = Math.max(1, ...d.top.map((l: any) => l.sold || l.views));
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="animate-fade-up"><h2 className="font-display text-2xl md:text-[28px] font-semibold text-ink">{tr('Bonjour {firstName}', { firstName: d.firstName })}</h2><p className="text-sm text-muted">{tr('L’activité de votre boutique {per}.', { per })}</p></div>
        <div className="flex flex-wrap items-center gap-2">
          <Seg items={PERIODS.map(([k, l]) => ({ label: tr(l), to: `?periode=${k}`, on: String(d.range) === k }))} />
          <Link prefetch="intent" to="/ma-boutique/annonces/nouvelle" className="btn-primary h-10 shadow-[0_6px_16px_-8px_rgb(201_67_16/.7)]"><Plus className="size-4" />{tr('Poser Une Annonce')}</Link>
        </div>
      </div>
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 md:gap-4">
        <Kpi i={0} icon={Wallet} tone="bg-orange-50 text-accent" label={tr('Ventes confirmées')} value={s.sales} unit={tr('FCFA')} delta={<Delta now={s.sales} before={s.sales_prev} />} spark={sales} />
        <Kpi i={1} icon={ListChecks} tone="bg-indigo-50 text-titre" label={tr('Commandes')} value={s.orders} delta={<Delta now={s.orders} before={s.orders_prev} />} spark={orders} />
        <Kpi i={2} icon={Eye} tone="bg-turquoise-50 text-ok" label={tr('Vues des annonces')} value={s.views} note={tr('{active_listings} annonce{s} en ligne', { active_listings: s.active_listings, s: s.active_listings > 1 ? 's' : '' })} />
        <Kpi i={3} icon={MessageCircle} tone="bg-warnf text-warn" label={tr('Messages Tsena Chat')} value={s.messages} note={s.messages ? tr('dont {messages} % traités par Tsena IA', { messages: Math.round((s.messages_ai / Math.max(1, s.messages)) * 100) }) : tr('Aucun message sur la période')} />
      </div>
      <div className="grid xl:grid-cols-[1.75fr_1fr] gap-4">
        <div className="card p-5" data-reveal="">
          <div className="flex flex-wrap justify-between gap-2 items-start">
            <div><h3 className="font-display font-semibold text-ink">{tr('Ventes Confirmées')}</h3><p className="text-xs text-muted">{tr('Cumul des commandes terminées, payées directement à vous')}</p></div>
            <div className="flex gap-3 text-[12px] text-muted"><span className="flex items-center gap-1"><i className="w-4 h-0.5 bg-orange rounded" />{tr('Période')}</span><span className="flex items-center gap-1"><i className="w-4 border-t-2 border-dashed border-muted" />{tr('Précédente')}</span></div>
          </div>
          <div className="mt-3"><AreaChart values={cumul(sales)} prev={cumul(d.series.map((x: any) => x.prev))} labels={labels} label={tr('Cumul des ventes confirmées {per}', { per })} /></div>
        </div>
        <div className="card p-5" data-reveal="right">
          <div className="flex justify-between items-center mb-3"><h3 className="font-display font-semibold text-ink">{tr('À Faire Aujourd’hui')}</h3><span className="chip bg-orange-50 text-accent-d">{todo.length}</span></div>
          <ul className="space-y-1">
            {todo.slice(0, 4).map((t, i) => (
              <li key={i} className="flex items-center gap-3 py-2">
                <span className={`size-9 rounded-xl flex items-center justify-center shrink-0 ${t.tone}`}><t.icon className="size-[18px]" /></span>
                <div className="flex-1 min-w-0"><p className="text-sm font-semibold text-ink">{t.t}</p><p className="text-[12px] text-muted">{t.sub}</p></div>
                <Link prefetch="intent" to={t.to} className="btn btn-sm bg-indigo-50 text-titre hover:bg-indigo-100">{t.cta}</Link>
              </li>
            ))}
          </ul>
          <Link prefetch="intent" to="/ma-boutique/tsena-ia/commandes" className="mt-3 flex items-center gap-3 rounded-xl bg-turquoise-50 p-3">
            <Sparkles className="size-5 text-ok" />
            <div className="flex-1"><p className="text-[13px] font-semibold text-ink">{tr('Tsena IA Commandes {aiOrders}', { aiOrders: d.aiOrders ? 'actif' : 'inactif' })}</p><p className="text-[12px] text-muted">{tr('{ai_orders_week} commande{s} acceptée{s2} cette semaine', { ai_orders_week: s.ai_orders_week, s: s.ai_orders_week > 1 ? 's' : '', s2: s.ai_orders_week > 1 ? 's' : '' })}</p></div>
            <span className={`relative w-10 h-[22px] rounded-full ${d.aiOrders ? 'bg-turquoise' : 'bg-line'}`} aria-hidden><span className={`absolute top-[3px] size-4 rounded-full bg-surf shadow transition-transform ${d.aiOrders ? 'translate-x-[21px]' : 'translate-x-[3px]'}`} /></span>
          </Link>
        </div>
      </div>
      <div className="grid xl:grid-cols-[1.75fr_1fr] gap-4">
        <div className="card tbl-box" data-reveal="">
          <div className="flex justify-between items-center px-5 pt-5 pb-3"><h3 className="font-display font-semibold text-ink">{tr('Dernières Commandes')}</h3><Link prefetch="intent" to="/ma-boutique/commandes" className="text-[13px] text-accent font-semibold inline-flex items-center min-h-11 md:min-h-7">{tr('Voir Tout')}</Link></div>
          {d.recent.length ? (
            <div>
              <table className="tbl tbl-tight [&_th]:!rounded-none">
                <thead><tr><th>{tr('Client')}</th><th>{tr('Article')}</th><th>{tr('Paiement')}</th><th>{tr('État')}</th><th className="num">{tr('Montant')}</th></tr></thead>
                <tbody>
                  {d.recent.map((o: any, i: number) => (
                    <tr key={o.id}>
                      <td data-main=""><Link prefetch="intent" to={`/commandes/${o.id}`} className="flex items-center gap-2">
                        <span className={`size-8 rounded-full text-white text-[12px] font-semibold flex items-center justify-center shrink-0 ${['bg-orange', 'bg-turquoise', 'bg-indigo'][i % 3]}`}>{o.first_name[0]}{o.last_name[0]}</span>
                        <span><b className="block font-semibold">{o.first_name} {o.last_name[0]}.</b><span className="text-[12px] text-muted">{o.ref}</span></span></Link></td>
                      <td data-label={tr('Article')}><span className="line-clamp-2">{o.title_snapshot}{o.quantity > 1 ? ` x${o.quantity}` : ''}</span></td>
                      <td data-label={tr('Paiement')}><span className={`chip ${PAY_PILL[o.pay_method]}`}>{tr(PAY[o.pay_method])}</span></td>
                      <td data-label={tr('État')}><span className={`chip ${ORDER_STATUS[o.status].cls}`}>{tr(ORDER_STATUS[o.status].label)}</span></td>
                      <td data-label={tr('Montant')} className="num font-semibold">{fcfa(o.total_fcfa)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <p className="px-5 pb-5 text-sm text-muted">{tr('Aucune commande pour l’instant. Partagez votre boutique :')} <Link to={`/b/${d.shop.slug}`} className="underline">/b/{d.shop.slug}</Link></p>}
        </div>
        <div className="card p-5" data-reveal="right">
          <div className="flex justify-between items-center mb-3"><h3 className="font-display font-semibold text-ink">{tr('Meilleures Ventes')}</h3><Link prefetch="intent" to="/ma-boutique/annonces" className="text-[13px] text-accent font-semibold inline-flex items-center min-h-11 md:min-h-7">{tr('Tout Voir')}</Link></div>
          {d.top.length ? (
            <ul className="space-y-3">
              {d.top.map((l: any, i: number) => {
                const v = l.sold || l.views;
                return (
                  <li key={l.id} className="flex items-center gap-3">
                    <img src={img(l.photo)} alt="" className="size-10 rounded-lg object-cover bg-sable-2" loading="lazy" decoding="async" />
                    <div className="flex-1 min-w-0">
                      <Link prefetch="intent" to={`/a/${l.id}`} className="text-[13px] font-semibold truncate block py-1 hover:underline">{l.title}</Link>
                      <div className="h-1.5 rounded-full bg-sable-2 mt-2 overflow-hidden"><span className={`block h-full rounded-full bar-x ${['bg-orange', 'bg-indigo', 'bg-turquoise'][i % 3]}`} style={{ width: `${(v / topMax) * 100}%`, animationDelay: `${i * 80}ms` }} /></div>
                    </div>
                    <span className="text-[13px] font-semibold w-12 text-right" title={l.sold ? tr('Vendus') : tr('Vues')}>{v}<span className="block text-[12px] text-muted font-normal">{l.sold ? tr('vendus') : tr('vues')}</span></span>
                  </li>
                );
              })}
            </ul>
          ) : <p className="text-sm text-muted flex items-center gap-2"><Package className="size-4" />{tr('Publiez votre première annonce pour la voir ici.')}</p>}
        </div>
      </div>
    </div>
  );
}

function Kpi({ icon: Icon, tone, label, value, unit, delta, note, spark, i = 0 }: any) {
  return (
    <div className="card p-4 md:p-5" {...stagger(i)}>
      <p className="text-[13px] text-muted flex items-center gap-2"><span className={`size-8 rounded flex items-center justify-center ${tone}`}><Icon className="size-4" /></span>{label}</p>
      <p className="font-display text-2xl md:text-[28px] font-semibold text-ink mt-3 leading-none"><CountUp value={Number(value) || 0} />{unit && <span className="text-[13px] font-medium text-muted ml-1">{unit}</span>}</p>
      <div className="flex items-end justify-between gap-2 mt-3 min-h-7">
        {delta || <span className="text-[12px] text-muted">{note}</span>}
        {spark && <Spark values={spark} />}
      </div>
    </div>
  );
}

function CreateShop() {
  const { tr } = useTr();
  const a = useActionData<typeof action>() as any;
  const busy = useNavigation().state === 'submitting';
  const { cats } = useRouteLoaderData('root') as { cats: Cat[] };
  const [sp] = useSearchParams();
  return (
    <div className="max-w-2xl">
      <PageTitle title={tr('Ouvrir Ma Boutique')} sub={tr('Louez votre espace dans le centre commercial Tsena Market. Essai gratuit de 14 jours, puis {abonnement} par an.')} />
      <Form method="post" className="card p-6 space-y-4">
        {a?.error && <Alert>{a.error}</Alert>}
        <Field label={tr('Nom De La Boutique')} name="name" required minLength={3} maxLength={60} error={a?.fields?.name} placeholder={tr('Ex. Atelier Awa Couture')} />
        <Field label={tr('Description')}><textarea name="description" rows={3} maxLength={600} className="input h-auto py-2" placeholder={tr('Ce que vous vendez, vos points forts.')} /></Field>
        <ChoixType shop={{ kind: ['fixed', 'online', 'individual'].includes(sp.get('type') || '') ? sp.get('type') : undefined }} erreur={a?.fields?.address} />
        <div>
          <Field label={tr('Univers Principal')}><Select name="universe" required placeholder={tr('Choisir l’univers')} aria-label={tr('Univers principal')} options={cats.filter((c) => !c.is_shops).map((c) => ({ value: String(c.id), label: c.name }))} /></Field>
        </div>
        <button className="btn-primary w-full" disabled={busy}><Store className="size-4" />{tr('Créer Ma Boutique & Démarrer L’Essai')}</button>
        <p className="text-xs text-muted">{tr('Acheter reste gratuit. L’abonnement concerne uniquement la boutique.')}</p>
      </Form>
    </div>
  );
}
