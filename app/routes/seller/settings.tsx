// Paramètres de la boutique : vitrine, horaires, lieu de remise, modes de remise et paiements acceptés, mode vacances
import { titre, useTr } from '~/lib/i18n';
import { Form, Link, useActionData, useLoaderData, useNavigation, useRouteLoaderData } from 'react-router';
import { Store, Clock, MapPin, Wallet, Palmtree, ExternalLink, Save } from 'lucide-react';
import { api, apiOrThrow, formError } from '~/lib/api.server';
import { PAY, DELIVERY } from '~/lib/format';
import { Alert, Field } from '~/components/ui';
import { Quartier, Select } from '~/components/Select';
import type { Cat } from '~/components/Shell';

export const meta = titre('Paramètres De La Boutique');
export const handle = { title: 'Paramètres' };
export async function loader({ request }: any) { return apiOrThrow(request, '/me/shop?range=7'); }
export async function action({ request }: any) {
  const f = await request.formData();
  const r = await api(request, '/me/shop', { method: 'PATCH', json: {
    name: f.get('name'), description: f.get('description') ?? undefined, quarter: f.get('quarter') || undefined,
    universe: f.get('universe') ? Number(f.get('universe')) : undefined, hours: f.get('hours') ?? undefined, meetingPlace: f.get('meetingPlace') ?? undefined,
    deliveryModes: f.getAll('deliveryModes'), payMethods: f.getAll('payMethods'), vacation: f.get('vacation') === 'on',
  } });
  return r.ok ? { ok: true } : formError(r);
}
const SHOP_DELIVERY: Record<string, string> = { hand: 'Remise en main propre', delivery: 'Livraison', pickup: 'Retrait en boutique' };

export default function ShopSettings() {
  const { tr, zone } = useTr();
  const { shop } = useLoaderData<typeof loader>() as any;
  const a = useActionData<typeof action>() as any;
  const busy = useNavigation().state === 'submitting';
  const { cats } = useRouteLoaderData('root') as { cats: Cat[] };
  const box = 'card p-5 md:p-6 space-y-4';
  const h = 'font-display font-semibold text-ink flex items-center gap-2';
  return (
    <Form method="post" className="space-y-5 max-w-4xl">
      {a?.ok && <Alert tone="success">{tr('Paramètres enregistrés.')}</Alert>}
      {a?.error && <Alert>{a.error}</Alert>}
      <section className={box} data-reveal="">
        <div className="flex items-center justify-between gap-3"><h2 className={h}><Store className="size-5 text-ok" />{tr('Vitrine')}</h2>
          <Link prefetch="intent" to={`/b/${shop.slug}`} className="text-[13px] text-accent font-semibold flex items-center gap-1">{tr('Voir ma vitrine')}<ExternalLink className="size-3.5" /></Link></div>
        <Field label={tr('Nom de la boutique')} name="name" defaultValue={shop.name} required minLength={3} maxLength={60} error={a?.fields?.name} />
        <Field label={tr('Description')}><textarea name="description" rows={3} maxLength={600} defaultValue={shop.description || ''} className="input h-auto py-3" placeholder={tr('Ce que vous vendez, vos points forts.')} /></Field>
        <div className="grid sm:grid-cols-2 gap-3">
          <Field label={tr('Quartier')}><Quartier defaultValue={shop.quarter || ''} /></Field>
          <Field label={tr('Univers principal')}><Select name="universe" defaultValue={shop.universe ? String(shop.universe) : ''} aria-label={tr('Univers principal')} options={cats.filter((c) => !c.is_shops).map((c) => ({ value: String(c.id), label: c.name }))} /></Field>
        </div>
      </section>
      <section className={box} data-reveal="">
        <h2 className={h}><Clock className="size-5 text-ok" />{tr('Horaires & Remise')}</h2>
        <div className="grid sm:grid-cols-2 gap-3">
          <Field label={tr('Horaires')} name="hours" defaultValue={shop.hours || ''} maxLength={120} placeholder={tr('Ex. lundi au samedi, 10 h – 18 h')} />
          <Field label={tr('Lieu de remise habituel')} name="meetingPlace" defaultValue={shop.meeting_place || ''} maxLength={120} placeholder={tr('Ex. marché de Colobane, entrée principale')} />
        </div>
        <fieldset><legend className="label flex items-center gap-1"><MapPin className="size-3.5" />{tr('Modes de remise proposés')}</legend>
          <div className="flex flex-wrap gap-4">{Object.entries(SHOP_DELIVERY).map(([k, v]) => (
            <label key={k} className="flex items-center gap-2 text-sm"><input type="checkbox" name="deliveryModes" value={k} defaultChecked={(shop.delivery_modes || ['hand']).includes(k)} className="size-4 accent-indigo" />{tr(v)}</label>))}</div>
        </fieldset>
        <fieldset><legend className="label flex items-center gap-1"><Wallet className="size-3.5" />{tr('Paiements acceptés (directement à vous)')}</legend>
          <div className="flex flex-wrap gap-4">{zone.payMethods.map((k) => [k, PAY[k] || k]).map(([k, v]) => (
            <label key={k} className="flex items-center gap-2 text-sm"><input type="checkbox" name="payMethods" value={k} defaultChecked={(shop.pay_methods || []).includes(k)} className="size-4 accent-indigo" />{tr(v)}</label>))}</div>
          <p className="text-xs text-muted mt-2">{tr('Valeurs proposées par défaut pour vos nouvelles annonces. Tsena Market n’encaisse jamais vos ventes.')}</p>
        </fieldset>
      </section>
      <section className="card p-5 md:p-6 flex items-start gap-4" data-reveal="">
        <span className="size-11 rounded-xl bg-warnf text-warn flex items-center justify-center shrink-0"><Palmtree className="size-5" /></span>
        <div className="flex-1"><p className="font-semibold text-sm">{tr('Mode Vacances')}</p><p className="text-xs text-muted">{tr('Vos annonces restent visibles mais signalées « commerçant absent ». Tsena IA prévient les clients.')}</p></div>
        <label className="relative inline-flex w-11 h-6 cursor-pointer"><input type="checkbox" name="vacation" defaultChecked={shop.vacation} className="peer sr-only" />
          <span className="absolute inset-0 rounded-full bg-line peer-checked:bg-turquoise transition-colors" /><span className="absolute top-1 left-1 size-4 rounded-full bg-surf shadow transition-transform peer-checked:translate-x-5" /></label>
      </section>
      <button className="btn-primary press" disabled={busy}><Save className="size-4" />{busy ? tr('Enregistrement…') : tr('Enregistrer Les Paramètres')}</button>
    </Form>
  );
}
