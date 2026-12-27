// P34 : Tsena IA et crédits côté administration (coûts, journal global, réglages, coupure générale)
import { useTr } from '~/lib/i18n';
import { Form, useActionData, useLoaderData, useNavigation } from 'react-router';
import { Coins, Wallet, BarChart3, Sparkles, Power, AlertTriangle } from 'lucide-react';
import { api, apiOrThrow } from '~/lib/api.server';
import { Alert, Toolbar } from '~/components/ui';
import { CountUp, stagger } from '~/components/motion';

export const handle = { title: 'Tsena IA & Crédits' };
export async function loader({ request }: any) {
  const [s, set] = await Promise.all([apiOrThrow(request, '/admin/smia'), api(request, '/admin/settings')]);
  return { ...s, settings: set.ok ? Object.fromEntries(set.data.items.map((x: any) => [x.key, x])) : null };
}
export async function action({ request }: any) {
  const f = await request.formData();
  if (f.get('intent') === 'power') { await api(request, '/admin/smia/power', { json: { on: f.get('on') === '1' } }); return { ok: f.get('on') === '1' ? 'Tsena IA réactivé.' : 'Toute l’IA est coupée.' }; }
  const keys = ['smia_chatbot_enabled', 'smia_assistant_enabled', 'smia_moderation_enabled'];
  for (const k of keys) await api(request, `/admin/settings/${k}`, { method: 'PATCH', json: { value: f.get(k) === 'on' } });
  for (const k of ['smia_recharge_commission_pct', 'smia_credits_per_1000_fcfa', 'smia_cost_search', 'smia_cost_negotiation', 'smia_cost_reply', 'usd_xof']) if (f.get(k)) await api(request, `/admin/settings/${k}`, { method: 'PATCH', json: { value: Number(f.get(k)) } });
  if (f.get('smia_model')) await api(request, '/admin/settings/smia_model', { method: 'PATCH', json: { value: String(f.get('smia_model')) } });
  return { ok: 'Réglages enregistrés et journalisés.' };
}
const SRC: Record<string, string> = { chatbot: 'Tsena IA Commandes', assistant: 'Assistant', moderation: 'Modération catalogue', mission: 'Recherche', negotiation: 'Négociation', description: 'Rédaction d’annonce' };
const STATUS: Record<string, [string, string]> = { done: ['Autorisé', 'bg-turquoise-50 text-ok'], pending: ['Transmis', 'bg-orange-50 text-accent-d'], blocked: ['Bloqué, Transmis', 'bg-orange-50 text-accent-d'], flagged: ['Signalé', 'bg-warnf text-warn'], advice: ['Avis Seulement', 'bg-indigo-50 text-titre'], approved: ['Approuvé', 'bg-turquoise-50 text-ok'], rejected: ['Refusé', 'bg-sable-dark'] };

export default function AdminSmia() {
  const { tr, fcfa, ago, nb } = useTr();
  const d = useLoaderData<typeof loader>();
  const a = useActionData<typeof action>() as any;
  const busy = useNavigation().state === 'submitting';
  const s = d.settings || {};
  const on = s.smia_enabled?.value !== false;
  const k = d.kpi;
  const Toggle = ({ name, label }: any) => (
    <label className="flex items-center justify-between py-3 cursor-pointer"><span className="text-sm">{label}</span>
      <input type="checkbox" name={name} defaultChecked={!!s[name]?.value} className="peer sr-only" />
      <span className="w-11 h-6 rounded-full bg-sable-dark relative transition-colors peer-checked:bg-turquoise after:absolute after:top-0.5 after:left-0.5 after:size-5 after:rounded-full after:bg-surf after:shadow after:transition-transform peer-checked:after:translate-x-5" />
    </label>
  );
  const Num = ({ name, label, suffix }: any) => (
    <label className="block"><span className="label">{label} {s[name] && !s[name].confirmed && <span className="chip bg-warnf text-warn text-[12px]">{tr('À Confirmer')}</span>}</span>
      <div className="relative"><input name={name} defaultValue={s[name]?.value ?? ''} className="input pr-16" /><span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted">{suffix}</span></div></label>
  );
  return (
    <>
      <Toolbar sub={tr('Chaque membre paie ses crédits. La modération est payée par la plateforme.')} />
      {!d.configured && <div className="mb-4"><Alert tone="info">{tr('Clé de l’API Anthropic absente : renseignez ANTHROPIC_API_KEY dans la configuration du serveur.')}</Alert></div>}
      {a?.ok && <div className="mb-4"><Alert tone="success">{a.ok}</Alert></div>}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[[Coins, tr('Recharges Du Mois'), k.recharges_month, tr('hors commission'), true], [Wallet, tr('Commissions Perçues'), k.commissions_month, tr('{value} % des recharges', { value: s.smia_recharge_commission_pct?.value ?? 1 }), true],
          [BarChart3, tr('Coût API Du Mois'), k.cost_fcfa_month, tr('{cout} $, {n} crédits débités', { cout: k.cost_usd_month.toFixed(4), n: nb(k.credits_used_month) }), true], [Sparkles, tr('Actions Tsena IA (24 h)'), k.actions_24h, tr('{shops_24h} membre(s), {errors_24h} erreur(s)', { shops_24h: k.shops_24h, errors_24h: k.errors_24h }), false]].map(([Icon, l, v, n, money]: any, i) => (
          <div key={l} className="card p-4" {...stagger(i)}>
            <p className="text-xs text-muted flex items-center gap-1"><Icon className="size-4 text-ok" />{l}</p>
            <p className="font-display text-xl font-bold text-titre mt-1"><CountUp value={v} format={money ? fcfa : undefined} /></p><p className="text-[12px] text-muted">{n}</p>
          </div>
        ))}
      </div>
      <p className="text-xs text-muted mt-2">{tr('Crédits restant dus aux membres : {n}.', { n: nb(k.credits_outstanding) })}</p>
      <div className="grid xl:grid-cols-[1.4fr_1fr] gap-6 mt-6">
        <div className="card tbl-box" data-reveal="">
          <h2 className="font-display font-semibold text-ink px-5 pt-5 pb-3">{tr('Journal Global Des Actions')}</h2>
          <table className="tbl tbl-tight [&_th]:!rounded-none">
            <thead><tr><th>{tr('Heure')}</th><th>{tr('Source')}</th><th>{tr('Action')}</th><th>{tr('Résultat')}</th></tr></thead>
            <tbody>
              {d.journal.map((j: any) => (
                <tr key={j.id}><td data-label={tr('Heure')} className="text-muted whitespace-nowrap" suppressHydrationWarning>{ago(j.created_at)}</td><td data-label={tr('Source')}><span>{tr(SRC[j.source])}{j.shop !== 'Plateforme' && <span className="block text-xs text-muted">{j.shop}</span>}</span></td>
                  <td data-main=""><span className="line-clamp-2">{j.summary}</span></td><td data-label={tr('Résultat')}><span className={`chip ${STATUS[j.status]?.[1]}`}>{tr(STATUS[j.status]?.[0])}</span></td></tr>
              ))}
            </tbody>
          </table>
          {d.byFeature.length > 0 && <p className="text-xs text-muted px-5 py-4 border-t border-line">{tr('Ce mois :')} {d.byFeature.map((f: any) => tr('{feature} {calls} appels ({cout} $)', { feature: tr(SRC[f.feature]) || f.feature, calls: f.calls, cout: f.cost_usd.toFixed(4) })).join(' · ')}</p>}
        </div>
        <div className="space-y-5">
          {d.settings ? (
            <Form method="post" className="card p-5 space-y-3" data-reveal="right">
              <h2 className="font-display font-semibold text-ink">{tr('Réglages')}</h2>
              <div className="divide-y divide-sable-dark">
                <Toggle name="smia_chatbot_enabled" label={tr('Tsena IA Commandes')} />
                <Toggle name="smia_assistant_enabled" label={tr('Assistant Tsena IA (propositions)')} />
                <Toggle name="smia_moderation_enabled" label={tr('Modération automatique du catalogue')} />
              </div>
              <p className="text-[12px] text-muted flex gap-1"><AlertTriangle className="size-3.5 shrink-0 text-accent" />{tr('Les pièces d’identité ne sont jamais envoyées au modèle d’IA.')}</p>
              <div className="grid grid-cols-2 gap-3">
                <Num name="smia_recharge_commission_pct" label={tr('Commission Recharge')} suffix="%" />
                <Num name="smia_credits_per_1000_fcfa" label={tr('Crédits Pour 1 000 FCFA')} suffix={tr('crédits')} />
                <Num name="smia_cost_search" label={tr('Coût D’Une Recherche')} suffix={tr('crédits')} />
                <Num name="smia_cost_negotiation" label={tr('Coût D’Une Négociation')} suffix={tr('crédits')} />
                <Num name="smia_cost_reply" label={tr('Coût D’Une Réponse')} suffix={tr('crédits')} />
                <Num name="usd_xof" label={tr('Taux USD')} suffix="FCFA" />
              </div>
              <label className="block"><span className="label">{tr('Modèle')}</span><input name="smia_model" defaultValue={s.smia_model?.value} className="input font-mono text-xs" /></label>
              <button className="btn-indigo btn-sm" disabled={busy}>{tr('Enregistrer')}</button>
            </Form>
          ) : <Alert tone="info">{tr('Réglages réservés à l’administrateur.')}</Alert>}
          <div className={`card p-5 ${on ? 'bg-errf border-err/40' : 'bg-turquoise-50 border-turquoise/30'}`} data-reveal="right">
            <p className="font-display font-semibold flex items-center gap-2"><Power className="size-5" />{tr('Coupure Générale De Tsena IA')}</p>
            <p className="text-sm text-muted mt-1">{on ? tr('Arrête immédiatement toutes les actions automatiques, pour tous les membres.') : tr('Toute l’IA est actuellement coupée.')}</p>
            <Form method="post" className="mt-3"><input type="hidden" name="intent" value="power" /><input type="hidden" name="on" value={on ? '0' : '1'} />
              <button className={`btn w-full press ${on ? 'bg-red-700 text-white' : 'btn-primary'}`} onClick={(e) => { if (on && !confirm(tr('Couper toute l’IA maintenant ?'))) e.preventDefault(); }}>{on ? tr('Couper Toute L’IA') : tr('Réactiver Tsena IA')}</button></Form>
          </div>
        </div>
      </div>
    </>
  );
}
