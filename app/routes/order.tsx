// P14 : suivi d'une commande
import { Form, Link, useActionData, useLoaderData, useNavigation } from 'react-router';
import { useState } from 'react';
import { ArrowLeft, Check, MapPin, Wallet, MessageCircle, Star, Flag, Clock, Sparkles, BadgeCheck, Lock } from 'lucide-react';
import { apiOrThrow } from '~/lib/api.server';
import { orderAction } from '~/lib/orders.server';
import { fcfa, img, ORDER_STATUS, PAY, DELIVERY, dateFr, timeFr } from '~/lib/format';
import { Alert, Rating, Stars } from '~/components/ui';

export const meta = ({ data: d }: any) => [{ title: `Commande ${d?.order?.ref || ''} | Tsena Market` }];
export const loader = ({ request, params }: any) => apiOrThrow(request, `/orders/${params.id}`);
export const action = ({ request }: any) => orderAction(request);

export default function OrderPage() {
  const { order: o, events, role, myReview, theirReview } = useLoaderData<typeof loader>();
  const a = useActionData() as any;
  const busy = useNavigation().state === 'submitting';
  const [schedule, setSchedule] = useState(false);
  const st = ORDER_STATUS[o.status];
  const accepted = events.find((e: any) => e.kind === 'system' && /acceptée/.test(e.body));
  const byAI = accepted && /(SM-|Tsena )IA/.test(accepted.body);
  const steps = [
    { done: true, icon: Check, title: 'Commande envoyée via Tsena Chat', sub: `${dateFr(o.created_at)} à ${timeFr(o.created_at)}` },
    { done: ['accepted', 'scheduled', 'completed'].includes(o.status), icon: byAI ? Sparkles : Check, title: o.status === 'declined' ? 'Refusée par le commerçant' : o.status === 'cancelled' ? 'Commande annulée' : `Acceptée par ${o.shop_name}`, sub: accepted ? `${dateFr(accepted.created_at)} à ${timeFr(accepted.created_at)}${byAI ? ', par son assistant Tsena IA, dans les limites fixées par le commerçant' : ''}` : o.status === 'new' ? 'En attente de réponse' : '', bad: ['declined', 'cancelled'].includes(o.status) },
    { done: ['scheduled', 'completed'].includes(o.status), icon: MapPin, title: `Remise et paiement : ${PAY[o.pay_method]}`, sub: o.meeting_place ? `${o.meeting_place}${o.meeting_at ? `, le ${dateFr(o.meeting_at)} à ${timeFr(o.meeting_at)}` : ''}` : 'Lieu à convenir dans Tsena Chat' },
    { done: o.status === 'completed', icon: Star, title: 'Réception confirmée', sub: o.status === 'completed' ? (o.reviewed ? 'Avis donné, merci !' : 'Vous pouvez laisser un avis') : 'Puis vous pouvez laisser un avis' },
  ];
  const cur = ['declined', 'cancelled'].includes(o.status) ? -1 : steps.findIndex((x) => !x.done);
  const Status = ({ status, children, cls = 'btn-ghost' }: any) => (
    <Form method="post" className="contents"><input type="hidden" name="id" value={o.id} /><input type="hidden" name="status" value={status} /><button className={`${cls} press w-full`} disabled={busy}>{children}</button></Form>
  );
  return (
    <>
      <div className="flex flex-wrap items-center gap-3 animate-fade-up">
        <Link prefetch="intent" to={role === 'seller' ? '/ma-boutique/commandes' : '/commandes'} className="size-11 md:size-9 rounded-full bg-surf border border-line flex items-center justify-center text-ink hover:bg-sable" aria-label="Retour à Mes Commandes"><ArrowLeft className="size-[18px]" /></Link>
        <div><h1 className="font-display text-2xl md:text-[28px] font-semibold text-ink leading-tight">Commande {o.ref}</h1><p className="text-[13px] text-muted">Envoyée le {dateFr(o.created_at)} à {timeFr(o.created_at)}</p></div>
        <span className={`chip ${st.cls} ml-auto py-1 px-3`}><Clock className="size-3.5" />{st.label}</span>
      </div>
      {a?.error && <Alert>{a.error}</Alert>}
      <div className="grid lg:grid-cols-[1fr_340px] gap-5">
        <div className="space-y-5">
          <div className="card p-4 flex gap-4 items-center">
            <img src={img(o.photo)} alt="" className="size-16 rounded-[14px] object-cover bg-sable-2" loading="lazy" decoding="async" />
            <div className="flex-1 min-w-0"><p className="font-semibold text-sm">{o.quantity > 1 ? `${o.quantity} × ` : ''}{o.title_snapshot}</p>
              <p className="text-xs text-muted flex items-center gap-1 mt-0.5"><BadgeCheck className="size-3.5 text-ok" />{role === 'buyer' ? o.shop_name : o.buyer_name} · {DELIVERY[o.delivery_mode]}</p></div>
            <p className="font-display font-semibold text-ink">{fcfa(o.total_fcfa)}</p>
          </div>
          <div className="card p-6">
            <h2 className="font-display font-semibold text-ink text-lg mb-5">Suivi</h2>
            <ol className="relative">
              {steps.map((s, i) => (
                <li key={i} className="flex gap-4 pb-6 last:pb-0 relative" data-reveal="left" style={{ '--d': `${i * 120}ms` } as React.CSSProperties}>
                  {i < steps.length - 1 && <span className={`absolute left-[17px] top-9 bottom-0 w-0.5 ${steps[i + 1].done ? 'bg-turquoise' : 'bg-sable-dark'}`} />}
                  <span className={`size-9 shrink-0 rounded-full flex items-center justify-center relative z-10 ${s.bad ? 'bg-errf text-err' : s.done ? 'bg-turquoise text-white' : i === cur ? 'bg-orange text-white ring-4 ring-orange-50' : 'bg-surf border-2 border-line text-muted'}`}>
                    {s.done || s.bad || i === cur ? <s.icon className="size-4" /> : <span className="text-sm font-bold">{i + 1}</span>}
                  </span>
                  <div><p className={`font-semibold text-sm ${s.done ? 'text-ink' : 'text-muted'}`}>{s.title}</p><p className="text-xs text-muted mt-0.5">{s.sub}</p></div>
                </li>
              ))}
            </ol>
          </div>
          {o.status === 'completed' && <MutualReview o={o} role={role} mine={myReview} theirs={theirReview} />}
        </div>
        <aside className="space-y-4">
          <div className="card p-4 flex gap-3 animate-fade-up">
            <span className="size-11 rounded-xl bg-orange-50 text-accent flex items-center justify-center shrink-0"><MapPin className="size-5" /></span>
            <div className="min-w-0">
              <p className="font-semibold text-sm">{o.meeting_place || 'Lieu de remise à convenir'}</p>
              <p className="text-xs text-muted mt-0.5">{o.meeting_at ? `Le ${dateFr(o.meeting_at)} à ${timeFr(o.meeting_at)}` : 'À fixer ensemble dans Tsena Chat'}</p>
              <p className="text-xs font-semibold mt-2 flex items-center gap-1"><Wallet className="size-3.5" />Paiement : {PAY[o.pay_method]?.toLowerCase()}, {fcfa(o.total_fcfa)}</p>
            </div>
          </div>
          <div className="card p-5 space-y-3">
            <div className="flex items-center gap-3">
              <span className="size-10 rounded-full bg-indigo text-white text-sm font-semibold flex items-center justify-center">{String(role === 'buyer' ? o.shop_name : o.buyer_name).split(' ').slice(0, 2).map((w: string) => w[0]).join('').toUpperCase()}</span>
              <p className="font-semibold text-sm flex items-center gap-1 flex-wrap">{role === 'buyer' ? o.shop_name : o.buyer_name}<span className="text-[12px] text-ok font-medium flex items-center gap-1"><BadgeCheck className="size-3.5" />Compte Vérifié</span>
                {role === 'buyer' ? <Rating r={o.seller_rating} /> : <Link prefetch="intent" to={`/membres/${o.buyer_id}`} className="inline-flex items-center min-h-8 underline underline-offset-2"><Rating r={o.buyer_rating} /></Link>}</p>
            </div>
            {o.conversation_id && <Link prefetch="intent" to={`${role === 'seller' ? '/ma-boutique/tsena-chat' : '/messages'}/${o.conversation_id}`} className="btn w-full press bg-indigo-50 text-titre hover:bg-indigo-100"><MessageCircle className="size-4" />Ouvrir Tsena Chat</Link>}
            {role === 'buyer' && ['accepted', 'scheduled'].includes(o.status) && <Status status="completed" cls="btn-indigo bg-turquoise hover:bg-turquoise/90"><Check className="size-4" />J’ai Bien Reçu Ma Commande</Status>}
            {role === 'buyer' && ['new', 'accepted'].includes(o.status) && <Status status="cancelled">Annuler La Commande</Status>}
            {role === 'seller' && o.status === 'new' && <><Status status="accepted" cls="btn-primary">Accepter</Status><Status status="declined">Refuser</Status></>}
            {role === 'seller' && ['accepted', 'scheduled'].includes(o.status) && (
              schedule ? (
                <Form method="post" className="space-y-2 animate-slide-down" onSubmit={() => setSchedule(false)}>
                  <input type="hidden" name="id" value={o.id} /><input type="hidden" name="status" value="scheduled" />
                  <input name="meetingPlace" required placeholder="Lieu (ex. Marché Sandaga)" className="input" defaultValue={o.meeting_place || ''} />
                  <input name="meetingAt" type="datetime-local" className="input" aria-label="Date et heure" />
                  <button className="btn-primary w-full">Confirmer La Remise</button>
                </Form>
              ) : <button onClick={() => setSchedule(true)} className="btn-indigo w-full press">Prévoir La Remise</button>
            )}
            {o.report_ref ? <p className="text-xs text-muted">Signalement {o.report_ref} en cours.</p>
              : <Link prefetch="intent" to={`/signaler?type=order&id=${o.id}`} className="text-[13px] font-semibold text-err min-h-11 flex items-center justify-center gap-1 hover:underline"><Flag className="size-3.5" />Signaler Un Problème</Link>}
          </div>
        </aside>
      </div>
    </>
  );
}

// Notes dans les deux sens : ma note et celle de l'autre membre, ouvertes ensemble
function MutualReview({ o, role, mine, theirs }: { o: any; role: string; mine: any; theirs: any }) {
  const other = role === 'buyer' ? o.shop_name : o.buyer_name;
  const One = ({ title, r, children }: any) => (
    <div className="rounded-[14px] border border-line p-4 flex flex-col items-center text-center gap-2">
      <h3 className="font-display font-bold text-[15px] text-titre">{title}</h3>
      {r?.rating ? <><Stars n={r.rating} size="size-5" />{r.comment && <p className="text-sm text-ink-2 break-words max-w-full">{r.comment}</p>}{r.tags?.length > 0 && <p className="text-xs text-muted">{r.tags.join(' · ')}</p>}</> : children}
    </div>
  );
  return (
    <section className="card p-5 md:p-6" id="avis">
      <h2 className="font-display font-semibold text-ink text-lg flex items-center gap-2"><Star className="size-5 text-accent" />Notez-Vous L’Un L’Autre</h2>
      <p className="text-[13px] text-muted mt-1 mb-4">Les deux avis s’ouvrent ensemble, dès que chacun a noté, ou après 14 jours.</p>
      <div className="grid sm:grid-cols-2 gap-3">
        <One title={mine ? 'Votre Note' : role === 'buyer' ? 'Notez Le Vendeur' : 'Notez L’Acheteur'} r={mine}>
          <p className="text-sm text-muted">Votre avis aide les autres membres.</p>
          <Link prefetch="intent" to={`/commandes/${o.id}/avis`} className="btn-primary press mt-auto"><Star className="size-4" />Donner Ma Note</Link>
        </One>
        <One title={`La Note De ${other}`} r={theirs}>
          {theirs?.locked ? <><Lock className="size-6 text-muted" /><p className="text-sm text-muted">{mine ? 'Elle s’ouvre très bientôt.' : 'Elle est arrivée. Elle s’ouvre dès que vous notez.'}</p></> : <><Clock className="size-6 text-muted" /><p className="text-sm text-muted">Pas encore reçue.</p></>}
        </One>
      </div>
    </section>
  );
}
