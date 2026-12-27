// P28 : recharger les crédits Tsena IA (montant + commission, paiement Wave ou Orange Money)
import { titre, useTr } from '~/lib/i18n';
import { Form, redirect, useActionData, useLoaderData, useNavigation, Link } from 'react-router';
import { useMemo, useState } from 'react';
import { Coins, Lock, Sparkles } from 'lucide-react';
import { api, apiOrThrow, formError, idemOf, newIdem } from '~/lib/api.server';
import { PAY } from '~/lib/format';
import { Alert, Field } from '~/components/ui';
import { stagger } from '~/components/motion';

export const handle = { title: 'Recharger Mes Crédits Tsena IA' };
export const meta = titre('Recharger Mes Crédits Tsena IA');
export const loader = async ({ request }: any) => ({ ...(await apiOrThrow(request, '/me/smia')), idem: newIdem() });
export async function action({ request }: any) {
  const f = await request.formData();
  const r = await api(request, '/me/smia/recharge', { json: { amount: Number(f.get('amount')), payMethod: f.get('payMethod'), payRef: f.get('payRef') || undefined }, idem: idemOf(f) });
  if (!r.ok) return formError(r);
  if (r.data.payment.checkout_url) return redirect(r.data.payment.checkout_url);
  return redirect(`/paiement/${r.data.payment.ref}`);
}
const KIND: Record<string, string> = { grant_trial: 'Crédits inclus dans l’essai', grant_subscription: 'Crédits inclus dans l’abonnement', recharge: 'Recharge', usage: 'Consommation Tsena IA', adjust: 'Ajustement', move: 'Changement de pays' };
const USAGE: Record<string, string> = { mission: 'Recherche', negotiation: 'Négociation', chatbot: 'Réponse à un client', assistant: 'Assistant', description: 'Rédaction d’annonce' };

export default function Recharge() {
  const { tr, fcfa, dateFr, nb, devise } = useTr();
  const d = useLoaderData<typeof loader>();
  const a = useActionData<typeof action>() as any;
  const busy = useNavigation().state === 'submitting';
  const p = d.pricing;
  const [amount, setAmount] = useState<number>(p.packs[Math.min(2, p.packs.length - 1)]?.amount || 2000);
  const [method, setMethod] = useState<'wave' | 'orange_money'>('wave');
  const q = useMemo(() => ({ credits: Math.floor((amount * p.creditsPer1000) / 1000), commission: Math.round((amount * p.commissionPct) / 100) }), [amount, p]);
  const live = d.live[method];
  return (
    <>
      {a?.error && <div className="mb-4"><Alert>{a.error}</Alert></div>}
      <Form method="post" className="grid xl:grid-cols-[1fr_380px] gap-6">
        <input type="hidden" name="idem" value={d.idem} />
        <div className="space-y-5">
          <section className="card p-5">
            <h2 className="font-display font-semibold text-ink mb-3">{tr('1- Montant De La Recharge')}</h2>
            <div className="grid sm:grid-cols-3 gap-3">
              {p.packs.map((k: any, i: number) => (
                <button type="button" key={k.amount} onClick={() => setAmount(k.amount)} className={`rounded-2xl border-2 p-4 text-left transition-all duration-300 press ${amount === k.amount ? 'border-orange bg-orange-50 -translate-y-1 shadow-md' : 'border-sable-dark hover:border-orange/50'}`} {...stagger(i)}>
                  <p className="text-xs text-muted">{tr('Recharge')}</p><p className="font-display text-xl font-bold text-titre">{fcfa(k.amount)}</p>
                  <p className="text-sm text-ok font-semibold flex items-center gap-1 mt-1"><Coins className="size-3.5" />{tr('{n} crédits', { n: nb(k.credits) })}</p>
                </button>
              ))}
            </div>
            <div className="mt-4"><Field label={tr('Autre Montant ({devise})', { devise })} name="amount" type="number" min={p.min} step={100} value={amount} onChange={(e: any) => setAmount(Number(e.target.value) || 0)} hint={tr('Minimum {min}.', { min: fcfa(p.min) })} /></div>
          </section>
          <section className="card p-5 space-y-3">
            <h2 className="font-display font-semibold text-ink">{tr('2- Moyen De Paiement')}</h2>
            <div className="grid grid-cols-2 gap-2">
              {(['wave', 'orange_money'] as const).map((m) => (
                <label key={m} className="rounded-2xl border-2 border-sable-dark p-3 cursor-pointer has-[:checked]:border-turquoise has-[:checked]:bg-turquoise-50 transition">
                  <input type="radio" name="payMethod" value={m} checked={method === m} onChange={() => setMethod(m)} className="accent-turquoise" /><span className="font-semibold ml-2">{tr(PAY[m])}</span>
                </label>
              ))}
            </div>
            {!live && <Field label={tr('Référence De Transaction')} name="payRef" required minLength={4} placeholder={tr('Référence reçue par SMS')} error={a?.fields?.payRef} />}
          </section>
          <section className="card p-5" data-reveal="">
            <h2 className="font-display font-semibold text-ink mb-3">{tr('Historique')}</h2>
            <ul className="divide-y divide-sable-dark text-sm">
              {d.ledger.map((l: any, i: number) => (
                <li key={i} className="py-2 flex justify-between gap-3"><span className="text-muted w-24">{dateFr(l.created_at)}</span><span className="flex-1">{tr(KIND[l.kind])}{l.note && l.kind === 'usage' ? ` · ${tr(USAGE[l.note]) || l.note}` : ''}</span><b className={l.delta > 0 ? 'text-ok' : 'text-muted'}>{l.delta > 0 ? '+' : ''}{nb(l.delta)}</b></li>
              ))}
              {d.payments.filter((x: any) => x.status === 'pending').map((x: any) => <li key={x.ref} className="py-2"><Link prefetch="intent" to={`/paiement/${x.ref}`} className="underline">{tr('Recharge {ref} en vérification', { ref: x.ref })}</Link></li>)}
            </ul>
          </section>
        </div>
        <aside className="card p-5 h-fit xl:sticky xl:top-36 space-y-4 animate-fade-up">
          <h2 className="font-display font-semibold text-ink">{tr('Récapitulatif')}</h2>
          <dl className="text-sm space-y-2">
            <div className="flex justify-between"><dt>{tr('Recharge de crédits Tsena IA')}</dt><dd>{fcfa(amount)}</dd></div>
            <div className="flex justify-between"><dt>{tr('Commission Tsena Market ({commissionPct} %)', { commissionPct: p.commissionPct })}</dt><dd>{fcfa(q.commission)}</dd></div>
            <div className="flex justify-between border-t border-sable-dark pt-2 font-display font-bold text-lg"><dt>{tr('Total À Payer')}</dt><dd key={amount} className="text-accent animate-pop">{fcfa(amount + q.commission)}</dd></div>
            <div className="flex justify-between text-ok font-semibold"><dt>{tr('Crédits obtenus')}</dt><dd>{nb(q.credits)}</dd></div>
          </dl>
          <p className="text-xs text-muted">{tr('Calcul : {amount} × {commissionPct} % = {commission} de commission, total {commission2}.', { amount: fcfa(amount), commissionPct: p.commissionPct, commission: fcfa(q.commission), commission2: fcfa(amount + q.commission) })}</p>
          <button className="btn-primary w-full press" disabled={busy || amount < p.min}><Lock className="size-4" />{live ? tr('Payer Avec {method}', { method: tr(PAY[method]) }) : tr('Déclarer Le Paiement')}</button>
          <p className="text-xs flex gap-2 rounded-xl bg-turquoise-50 text-ok p-3"><Sparkles className="size-4 shrink-0" />{tr('Recherche : {a} crédits. Négociation : {b}. Réponse à un client : {c}. L’assistant et la rédaction d’annonces sont comptés selon l’usage.', { a: d.costs.search, b: d.costs.negotiation, c: d.costs.reply })}</p>
        </aside>
      </Form>
    </>
  );
}
