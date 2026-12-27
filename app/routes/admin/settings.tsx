// P36 : paramètres et rôles (droits par rôle, équipe, tarifs décidés ou à confirmer, sécurité)
import { useTr } from '~/lib/i18n';
import { Form, Link, useActionData, useLoaderData, useSearchParams } from 'react-router';
import { Plus, Check } from 'lucide-react';
import { api, apiOrThrow } from '~/lib/api.server';
import { Alert, Toolbar } from '~/components/ui';
import { Select } from '~/components/Select';

export const handle = { title: 'Paramètres & Rôles' };
export async function loader({ request }: any) {
  const [team, s] = await Promise.all([apiOrThrow(request, '/admin/team'), apiOrThrow(request, '/admin/settings')]);
  return { ...team, settings: Object.fromEntries(s.items.map((x: any) => [x.key, x])) };
}
export async function action({ request }: any) {
  const f = await request.formData();
  const i = f.get('intent');
  let r: any;
  if (i === 'perms') {
    const perms: any = {};
    for (const role of ['moderator', 'finance', 'support']) perms[role] = PERMS.map(([p]) => p).filter((p) => f.get(`${role}:${p}`) === 'on');
    r = await api(request, '/admin/settings/role_permissions', { method: 'PATCH', json: { value: perms } });
  }
  if (i === 'member') r = await api(request, '/admin/team', { json: { phone: f.get('phone'), role: f.get('role') } });
  if (i === 'tarif') {
    const raw = String(f.get('value')).trim();
    r = await api(request, `/admin/settings/${f.get('key')}`, { method: 'PATCH', json: { value: raw === '' ? null : Number(raw), confirmed: f.get('confirmed') === 'on' } });
  }
  return r?.ok ? { ok: 'Enregistré et journalisé.' } : { error: r?.data?.error || 'Erreur.' };
}
const PERMS: [string, string][] = [['verify', 'Vérifier Les Identités'], ['moderate', 'Signalements & Annonces'], ['revenue', 'Revenus & Remboursements'], ['smia', 'Régler Tsena IA'], ['export', 'Exporter Les Données']];
const ROLES: [string, string][] = [['admin', 'Administrateur'], ['moderator', 'Modérateur'], ['finance', 'Finance'], ['support', 'Support']];
const TARIFS: [string, string, string][] = [
  ['subscription_annual_fcfa', 'Abonnement annuel', 'FCFA'], ['trial_days', 'Période d’essai', 'jours'], ['smia_recharge_commission_pct', 'Commission recharge Tsena IA', '%'],
  ['smia_credits_per_1000_fcfa', 'Crédits Tsena IA pour 1 000 FCFA', 'crédits'], ['smia_trial_credits', 'Crédits offerts pendant l’essai', 'crédits'], ['smia_subscription_credits', 'Crédits inclus dans l’abonnement', 'crédits'],
  ['featured_price_per_day_fcfa', 'Mise en avant', 'FCFA / jour'], ['campaign_price_per_day_fcfa', 'Campagne promotionnelle', 'FCFA / jour'], ['ad_price_per_day_fcfa', 'Publicité', 'FCFA / jour'],
  ['budget_sms_fcfa', 'Plafond des SMS', 'FCFA / mois'], ['budget_verification_fcfa', 'Plafond des vérifications', 'FCFA / mois'], ['budget_ia_fcfa', 'Plafond de l’IA offerte', 'FCFA / mois'], ['budget_serveur_fcfa', 'Plafond du serveur', 'FCFA / mois'],
  ['cost_sms_fcfa', 'Coût d’un SMS', 'FCFA'], ['cost_verification_fcfa', 'Coût d’une vérification', 'FCFA'],
];
const TABS = [['roles', 'Rôles & Droits'], ['tarifs', 'Tarifs'], ['securite', 'Sécurité']];

export default function Settings() {
  const { tr } = useTr();
  const d = useLoaderData<typeof loader>();
  const a = useActionData<typeof action>() as any;
  const [sp] = useSearchParams();
  const tab = sp.get('vue') || 'roles';
  const perms = d.permissions || {};
  return (
    <>
      <Toolbar />
      <div className="flex flex-wrap gap-2 mb-5">{TABS.map(([k, l]) => <Link prefetch="intent" key={k} to={`?vue=${k}`} className={`chip py-2 px-3 ${tab === k ? 'bg-indigo text-white' : 'bg-surf border border-sable-dark'}`}>{tr(l)}</Link>)}</div>
      {a?.ok && <div className="mb-4"><Alert tone="success">{a.ok}</Alert></div>}
      {a?.error && <div className="mb-4"><Alert>{a.error}</Alert></div>}
      {tab === 'roles' && (
        <div className="space-y-6 animate-fade-up">
          <Form method="post" className="card tbl-box">
            <input type="hidden" name="intent" value="perms" />
            <table className="tbl [&_th]:!whitespace-normal">
              <thead><tr><th>{tr('Rôle')}</th>{PERMS.map(([, l]) => <th key={l} className="mid">{tr(l)}</th>)}</tr></thead>
              <tbody>
                {ROLES.map(([r, l]) => (
                  <tr key={r}><td data-main=""><b>{tr(l)}</b><span className="block text-xs text-muted">{tr('{length} membre(s)', { length: d.members.filter((m: any) => m.role === r).length })}</span></td>
                    {PERMS.map(([p, pl]) => <td key={p} data-label={tr(pl)} className="mid">{r === 'admin' ? <Check className="size-4 text-ok inline-block" /> : <input type="checkbox" name={`${r}:${p}`} defaultChecked={(perms[r] || []).includes(p)} className="size-4 accent-turquoise" aria-label={`${tr(l)} : ${tr(pl)}`} />}</td>)}</tr>
                ))}
              </tbody>
            </table>
            <div className="px-5 py-4 border-t border-line"><button className="btn-indigo btn-sm">{tr('Enregistrer Les Droits')}</button></div>
          </Form>
          <div className="card p-5">
            <h2 className="font-display font-semibold text-ink mb-3">{tr('Équipe')}</h2>
            <ul className="divide-y divide-sable-dark text-sm mb-4">{d.members.map((m: any) => <li key={m.id} className="py-3 flex items-center justify-between gap-3"><span className="min-w-0"><b className="font-medium">{m.first_name} {m.last_name}</b><span className="block text-xs text-muted">{m.phone}</span></span><span className="chip shrink-0 bg-indigo-50 text-titre">{tr(ROLES.find(([r]) => r === m.role)?.[1])}</span></li>)}</ul>
            <Form method="post" className="flex flex-wrap gap-2"><input type="hidden" name="intent" value="member" />
              <input name="phone" aria-label={tr('Numéro du compte')} required placeholder={tr('Numéro d’un compte vérifié')} className="input h-9 max-w-xs" />
              <Select name="role" size="sm" defaultValue="moderator" className="w-48" aria-label={tr('Rôle')} options={[...ROLES, ['member', tr('Retirer De L’Équipe')]].map(([r, l]) => ({ value: r, label: l }))} />
              <button className="btn-primary btn-sm"><Plus className="size-3.5" />{tr('Inviter Un Membre')}</button></Form>
          </div>
        </div>
      )}
      {tab === 'tarifs' && (
        <div className="card divide-y divide-sable-dark animate-fade-up">
          <div className="p-4 text-sm"><b>{tr('Commission sur les ventes')}</b> {tr(': 0 % (aucune)')} <span className="chip bg-turquoise-50 text-ok ml-2">{tr('Décidé')}</span></div>
          {TARIFS.map(([k, l, u]) => {
            const s = d.settings[k];
            if (!s) return null;
            return (
              <Form key={k} method="post" className="px-5 py-4 grid grid-cols-[1fr_auto] md:grid-cols-[1fr_auto_auto_116px_auto] items-center gap-x-4 gap-y-3">
                <input type="hidden" name="intent" value="tarif" /><input type="hidden" name="key" value={k} />
                <span className="col-span-2 md:col-span-1 text-sm font-medium">{tr(l)}</span>
                <span className="relative"><input name="value" aria-label={tr(l)} defaultValue={s.value ?? ''} placeholder={tr('Non réglé')} className="input h-9 w-48 pr-[76px]" /><span className="absolute right-3 top-1/2 -translate-y-1/2 text-[12px] text-muted pointer-events-none">{tr(u)}</span></span>
                <label className="flex items-center gap-1 text-xs"><input type="checkbox" name="confirmed" defaultChecked={s.confirmed} className="accent-turquoise" />{tr('Décidé')}</label>
                <span className={`chip justify-self-start ${s.confirmed ? 'bg-turquoise-50 text-ok' : 'bg-warnf text-warn'}`}>{s.confirmed ? tr('Décidé') : tr('À Confirmer')}</span>
                <button className="btn-ghost btn-sm justify-self-end">{tr('Enregistrer')}</button>
              </Form>
            );
          })}
        </div>
      )}
      {tab === 'securite' && (
        <div className="card divide-y divide-sable-dark animate-fade-up">
          {[[tr('Vérification d’identité obligatoire'), true, tr('Imposée par le produit : aucun compte actif sans validation.')], [tr('Double validation des remboursements'), d.settings.refund_double_validation?.value, tr('Finance puis administrateur, deux personnes distinctes.')], [tr('Journal d’audit chaîné'), true, tr('Ajout seul, empreinte SHA-256 de chaque ligne.')], [tr('Suppression des pièces après décision'), true, tr('Minimisation des données (loi n° 2008-12).')], [tr('Double authentification de l’équipe'), false, tr('À mettre en place avant l’ouverture au public.')]].map(([t, on, s]: any) => (
            <div key={t} className="p-4 flex items-center gap-3"><span className="flex-1"><b className="text-sm block">{t}</b><span className="text-xs text-muted">{s}</span></span><span className={`chip shrink-0 ${on ? 'bg-turquoise-50 text-ok' : 'bg-warnf text-warn'}`}>{on ? tr('Actif') : tr('À Venir')}</span></div>
          ))}
        </div>
      )}
    </>
  );
}
