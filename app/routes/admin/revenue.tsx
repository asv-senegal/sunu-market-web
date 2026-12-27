// P32 : revenus de la plateforme, paiements à vérifier, remboursements en double validation
import { useTr } from '~/lib/i18n';
import { Form, Link, useActionData, useLoaderData, useSearchParams } from 'react-router';
import { CreditCard, Megaphone, Rocket, TrendingUp, Coins, Download, Lock, Check, X } from 'lucide-react';
import { api, apiOrThrow } from '~/lib/api.server';
import { PAY } from '~/lib/format';
import { Alert, Toolbar } from '~/components/ui';
import { CountUp, stagger } from '~/components/motion';

export const handle = { title: 'Revenus De La Plateforme' };
export async function loader({ request }: any) {
  const u = new URL(request.url);
  const q = new URLSearchParams();
  if (u.searchParams.get('service')) q.set('purpose', u.searchParams.get('service')!);
  if (u.searchParams.get('statut')) q.set('status', u.searchParams.get('statut')!);
  return apiOrThrow(request, `/admin/revenue?${q}`);
}
export async function action({ request }: any) {
  const f = await request.formData();
  const r = f.get('intent') === 'refund'
    ? await api(request, `/admin/payments/${f.get('id')}/refund`, { json: { reason: f.get('reason') } })
    : await api(request, `/admin/payments/${f.get('id')}/confirm`, { json: { accept: f.get('accept') === '1' } });
  return r.ok ? { ok: r.data.status === 'refund_requested' ? 'Première validation enregistrée : une seconde personne doit valider.' : 'Enregistré.' } : { error: r.data.error };
}
const K: [string, string, any][] = [['subscription', 'Abonnements', CreditCard], ['featured', 'Mise En Avant', Megaphone], ['campaign', 'Campagnes', Rocket], ['ad', 'Publicité', TrendingUp], ['credits', 'Commissions Tsena IA', Coins]];
const ST: Record<string, [string, string]> = { paid: ['Payé', 'bg-turquoise-50 text-ok'], pending: ['En Attente', 'bg-orange-50 text-accent-d'], failed: ['Échoué', 'bg-errf text-err'], expired: ['Expiré', 'bg-sable-dark'], refund_requested: ['Remb. 1 Sur 2', 'bg-orange-50 text-accent-d'], refunded: ['Remboursé', 'bg-indigo-50 text-titre'] };

export default function Revenue() {
  const { tr, fcfa, dateFr } = useTr();
  const d = useLoaderData<typeof loader>();
  const a = useActionData<typeof action>() as any;
  const [sp] = useSearchParams();
  const kp = Object.fromEntries(d.kpi.map((k: any) => [k.purpose, k]));
  const set = (k: string, v: string) => { const n = new URLSearchParams(sp); v ? n.set(k, v) : n.delete(k); return `?${n}`; };
  return (
    <>
      <Toolbar sub={tr('Mois en cours. Pour les recharges Tsena IA, seule la commission est un revenu.')}>
        <Link reloadDocument to="/exports/revenus.csv" className="btn-ghost btn-sm"><Download className="size-3.5" />{tr('Exporter En CSV')}</Link>
      </Toolbar>
      {a?.ok && <div className="mb-4"><Alert tone="success">{a.ok}</Alert></div>}
      {a?.error && <div className="mb-4"><Alert>{a.error}</Alert></div>}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        {K.map(([k, l, Icon], i) => (
          <div key={k} className="card p-4 last:col-span-2 lg:last:col-span-1" {...stagger(i)}>
            <p className="text-xs text-muted flex items-center gap-1"><Icon className="size-4 text-ok" />{tr(l)}</p>
            <p className="font-display text-xl font-bold text-titre mt-1"><CountUp value={kp[k]?.amount || 0} format={fcfa} /></p>
            <p className="text-[12px] text-muted">{tr('{n} paiement(s){k}', { n: kp[k]?.n || 0, k: k === 'credits' && kp[k] ? tr(', {credits_volume} rechargés', { credits_volume: fcfa(kp[k].credits_volume) }) : '' })}</p>
          </div>
        ))}
      </div>
      {d.budget && <Plafond b={d.budget} />}
      <div className="flex flex-wrap gap-2 mt-6 mb-3">
        {[['', tr('Tous')], ['subscription', tr('Abonnements')], ['visibility', tr('Visibilité')], ['credits', tr('Tsena IA')]].map(([k, l]) => <Link prefetch="intent" key={l} to={set('service', k)} className={`chip py-2 px-3 ${(sp.get('service') || '') === k ? 'bg-indigo text-white' : 'bg-surf border border-sable-dark'}`}>{l}</Link>)}
        <span className="w-px bg-sable-dark mx-1" />
        {[['', tr('Tous États')], ['pending', tr('À Vérifier')], ['paid', tr('Payés')], ['refund_requested', tr('Remboursements')]].map(([k, l]) => <Link prefetch="intent" key={l} to={set('statut', k)} className={`chip py-2 px-3 ${(sp.get('statut') || '') === k ? 'bg-orange text-white' : 'bg-surf border border-sable-dark'}`}>{l}</Link>)}
      </div>
      <div className="card tbl-box" data-reveal="">
        <table className="tbl tbl-wide">
          <thead><tr><th>{tr('Référence')}</th><th>{tr('Commerçant')}</th><th>{tr('Service')}</th><th>{tr('Moyen')}</th><th className="num">{tr('Montant')}</th><th>{tr('État')}</th><th className="num">{tr('Action')}</th></tr></thead>
          <tbody>
            {d.items.map((p: any) => (
              <tr key={p.id}>
                <td data-main="" className="whitespace-nowrap"><b className="font-semibold text-ink">{p.ref}</b><span className="block text-xs text-muted">{dateFr(p.created_at)}</span></td>
                <td data-label={tr('Commerçant')}>{p.merchant}</td>
                <td data-label={tr('Service')}><span>{p.label}{p.commission_fcfa > 0 && <span className="block text-xs text-muted">{tr('commission {commission_fcfa}', { commission_fcfa: fcfa(p.commission_fcfa) })}</span>}</span></td>
                <td data-label={tr('Moyen')}><span>{p.provider === 'manual' ? tr('Déclaré') : tr(PAY[p.provider])}{p.provider_ref && <span className="block text-xs font-mono text-muted break-all">{p.provider_ref}</span>}</span></td>
                <td data-label={tr('Montant')} className="num font-semibold">{fcfa(p.total_fcfa)}</td>
                <td data-label={tr('État')}><span className={`chip ${ST[p.status]?.[1]}`}>{tr(ST[p.status]?.[0])}</span></td>
                <td data-act="">
                  {p.status === 'pending' && p.provider === 'manual' && (
                    <Form method="post" className="flex items-center gap-1"><input type="hidden" name="id" value={p.id} />
                      <button name="accept" value="1" className="btn-primary btn-sm" title={tr('Référence retrouvée sur le relevé')}><Check className="size-3.5" />{tr('Confirmer')}</button>
                      <button name="accept" value="0" className="btn-ghost btn-sm" title={tr('Paiement introuvable')}><X className="size-3.5" />{tr('Rejeter')}</button></Form>
                  )}
                  {['paid', 'refund_requested'].includes(p.status) && (
                    <Form method="post" className="flex items-center gap-1"><input type="hidden" name="id" value={p.id} /><input type="hidden" name="intent" value="refund" />
                      <input name="reason" aria-label={tr('Motif du remboursement')} required minLength={5} placeholder={tr('Motif')} title={tr('5 caractères minimum')} className="input h-9 w-28 text-[13px]" /><button className="btn-ghost btn-sm">{p.status === 'paid' ? tr('Rembourser') : tr('Valider 2/2')}</button></Form>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-muted mt-4 flex gap-2"><Lock className="size-4 shrink-0" />{tr('Tsena Market n’encaisse aucune vente entre membres. Seuls les services de la plateforme sont payés ici. Tout remboursement exige une double validation (finance et administrateur).')}</p>
    </>
  );
}

const POSTES: Record<string, string> = { sms: 'SMS', verification: 'Vérification', ia: 'IA offerte', serveur: 'Serveur' };
// Plafond de dépenses du mois, par poste : alerte à 80 %
function Plafond({ b }: { b: any }) {
  const { tr, fcfa, nb } = useTr();
  return (
    <section className="card p-5 mt-6" data-reveal="">
      <h2 className="font-display font-semibold text-ink">{tr('Dépenses Du Mois')}</h2>
      <p className="text-xs text-muted mt-1">{tr('{depense} sur {plafond}. Une alerte part à 80 %. À 100 % du total, les vérifications payantes attendent le mois suivant.', { depense: fcfa(b.total.spent), plafond: fcfa(b.total.cap) })}</p>
      <ul className="mt-4 grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {b.items.map((x: any) => (
          <li key={x.item}>
            <p className="flex justify-between gap-2 text-[13px]"><span>{tr(POSTES[x.item])}{x.count ? ` (${nb(x.count)})` : ''}</span><b className={x.pct >= 80 && x.item !== 'serveur' ? 'text-err' : 'text-ink'}>{nb(x.pct)} %</b></p>
            <span className="block h-2 rounded-full bg-sable-2 overflow-hidden mt-1.5" role="progressbar" aria-label={tr(POSTES[x.item])} aria-valuenow={Math.min(100, x.pct)} aria-valuemin={0} aria-valuemax={100}><span className={`block h-full rounded-full ${x.pct >= 80 && x.item !== 'serveur' ? 'bg-err' : 'bg-turquoise'}`} style={{ width: `${Math.min(100, x.pct)}%` }} /></span>
            <p className="text-xs text-muted mt-1">{fcfa(x.spent)} / {fcfa(x.cap)}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
