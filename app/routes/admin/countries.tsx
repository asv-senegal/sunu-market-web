// Pays & langues (écran D3) : marchés ouverts, réglages de chaque pays et ouverture d'un nouveau marché
import { useState } from 'react';
import { data, Form, Link, useActionData, useLoaderData, useNavigation, useSearchParams } from 'react-router';
import { Check, Coins, Globe, Languages, Phone, Search, Settings2 } from 'lucide-react';
import { useTr } from '~/lib/i18n';
import { api, apiOrThrow } from '~/lib/api.server';
import { oublierPays } from '~/lib/zone.server';
import { Alert, Field, Toolbar } from '~/components/ui';
import { Code } from '~/components/Pays';

export const handle = { title: 'Pays & Langues' };
export const loader = ({ request }: any) => apiOrThrow(request, '/admin/countries');

const PAIEMENTS: [string, string][] = [['wave', 'Wave'], ['orange_money', 'Orange Money'], ['cash', 'Espèces']];
const PACKS = 'smia_recharge_packs_fcfa';
const PRIX: Record<string, string> = {
  subscription_annual_fcfa: 'Abonnement annuel', featured_price_per_day_fcfa: 'Mise en avant, par jour', campaign_price_per_day_fcfa: 'Campagne, par jour',
  ad_price_per_day_fcfa: 'Publicité, par jour', smia_credits_per_1000_fcfa: 'Crédits Tsena IA pour 1 000', smia_min_recharge_fcfa: 'Recharge minimale',
  [PACKS]: 'Recharges proposées (séparées par un espace)',
};
const MANQUE: Record<string, string> = { timezone: 'fuseau horaire', decimals: 'monnaie à centimes, pas encore prise en charge', fcfa_rate: 'taux de change', prices: 'tarifs dans la monnaie locale' };

export async function action({ request }: any) {
  const f = await request.formData();
  const code = String(f.get('code') || '').toUpperCase();
  if (!/^[A-Z]{2}$/.test(code)) return { error: 'Pays introuvable.' };
  if (f.get('intent') === 'administrer') {
    const c = `tsena_admin_pays=${code}; Path=/; HttpOnly; SameSite=Lax; Max-Age=2592000${process.env.NODE_ENV === 'production' ? '; Secure' : ''}`;
    return data({ ok: 'L’administration affiche maintenant ce pays.' }, { headers: { 'Set-Cookie': c } });
  }
  let json: any = { state: f.get('state') };
  if (f.get('intent') === 'regler') {
    const texte = (k: string) => String(f.get(k) ?? '').trim();
    const prices: any = {};
    for (const [k, v] of f.entries()) if (k.startsWith('prix:')) {
      const nom = k.slice(5), brut = String(v).trim();
      prices[nom] = !brut ? null : nom === PACKS ? brut.split(/[\s,;]+/).map(Number) : Number(brut.replace(/\s/g, ''));
    }
    json = { timezone: texte('timezone'), phonePattern: texte('phonePattern'), phoneExample: texte('phoneExample'), languages: f.getAll('languages'), payMethods: f.getAll('payMethods'), prices,
      ...(texte('fcfaRate') && { fcfaRate: Number(texte('fcfaRate').replace(',', '.')) }) };
  }
  const r = await api(request, `/admin/countries/${code}`, { method: 'PATCH', json });
  if (r.ok) oublierPays();
  return r.ok ? { ok: 'Enregistré et journalisé.' } : { error: r.data?.error || 'Erreur.' };
}

export default function AdminCountries() {
  const { tr, nb, langue, zone } = useTr();
  const { items, priceKeys, defaults } = useLoaderData<typeof loader>() as any;
  const a = useActionData<typeof action>() as any;
  const [sp] = useSearchParams();
  const [q, setQ] = useState('');
  const busy = useNavigation().state !== 'idle';
  const nom = (c: any) => (langue === 'en' ? c.name_en : c.name_fr);
  const simple = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const ouverts = items.filter((c: any) => c.state === 'open');
  const bientot = items.filter((c: any) => c.state !== 'open').sort((x: any, y: any) => nom(x).localeCompare(nom(y), langue));
  const trouves = q.trim() ? bientot.filter((c: any) => simple(`${c.name_fr} ${c.name_en} ${c.code}`).includes(simple(q.trim()))).slice(0, 12) : [];
  const choisi = items.find((c: any) => c.code === sp.get('pays'));
  const h = 'font-display font-bold text-[15px] text-titre flex items-center gap-2';
  return (
    <>
      <Toolbar />
      {a?.ok && <div className="mb-4"><Alert tone="success">{a.ok}</Alert></div>}
      {a?.error && <div className="mb-4"><Alert>{a.error}</Alert></div>}
      <div className="card tbl-box mb-6">
        <table className="tbl">
          <thead><tr><th>{tr('Pays')}</th><th>{tr('Adresse')}</th><th className="mid">{tr('Membres')}</th><th className="mid">{tr('Annonces')}</th><th>{tr('Monnaie')}</th><th>{tr('Indicatif')}</th><th>{tr('Action')}</th></tr></thead>
          <tbody>
            {ouverts.map((c: any) => (
              <tr key={c.code}>
                <td data-main=""><span className="flex items-center gap-2"><Code code={c.code} /><b>{nom(c)}</b></span></td>
                <td data-label={tr('Adresse')}>/{c.code.toLowerCase()}</td>
                <td data-label={tr('Membres')} className="mid">{nb(c.members)}</td>
                <td data-label={tr('Annonces')} className="mid">{nb(c.listings)}</td>
                <td data-label={tr('Monnaie')}>{c.fcfa ? 'FCFA' : c.currency}</td>
                <td data-label={tr('Indicatif')}>{c.dial_code}</td>
                <td data-label={tr('Action')}><span className="flex flex-wrap gap-2">
                  {c.code === zone.code ? <span className="chip bg-turquoise-50 text-ok"><Check className="size-3.5" />{tr('Pays Administré')}</span>
                    : <Form method="post"><input type="hidden" name="intent" value="administrer" /><button name="code" value={c.code} className="btn-ghost btn-sm" disabled={busy}>{tr('Administrer')}</button></Form>}
                  <Link prefetch="intent" to={`?pays=${c.code}`} preventScrollReset className="btn-ghost btn-sm"><Settings2 className="size-3.5" />{tr('Régler')}</Link></span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {choisi && <Reglages key={choisi.code} c={choisi} nom={nom(choisi)} cles={priceKeys} defauts={defaults} busy={busy} />}
      <div className="grid md:grid-cols-2 gap-6">
        <section className="card p-5 space-y-3">
          <h2 className={h}><Globe className="size-5 text-accent" />{tr('Ouvrir Un Marché')}</h2>
          <p className="text-[13px] text-muted">{tr('{n} pays sont prêts à régler. Cherchez le pays, complétez ses réglages, puis ouvrez-le.', { n: nb(bientot.length) })}</p>
          <label className="relative block"><Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted" />
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} className="input pl-9" placeholder={tr('Chercher un pays')} aria-label={tr('Chercher un pays')} /></label>
          {q.trim() && (trouves.length ? <div className="flex flex-wrap gap-2">{trouves.map((c: any) => <Link key={c.code} to={`?pays=${c.code}`} preventScrollReset className="btn-ghost btn-sm">{nom(c)}</Link>)}</div>
            : <p className="text-sm text-muted">{tr('Aucun pays ne porte ce nom.')}</p>)}
        </section>
        <section className="card p-5 space-y-3">
          <h2 className={h}><Languages className="size-5 text-accent" />{tr('Langues')}</h2>
          <ul className="divide-y divide-line text-sm">{['Français', 'English'].map((l) => <li key={l} className="min-h-11 flex items-center justify-between"><b className="font-medium">{l}</b><span className="chip bg-turquoise-50 text-ok"><Check className="size-3.5" />{tr('Active')}</span></li>)}</ul>
          <p className="text-[13px] text-muted">{tr('Les deux langues sont proposées dans tous les pays. Les annonces restent dans la langue du vendeur.')}</p>
        </section>
      </div>
    </>
  );
}

function Reglages({ c, nom, cles, defauts, busy }: any) {
  const { tr, nb } = useTr();
  const ouvert = c.state === 'open', monnaie = c.fcfa ? 'FCFA' : c.currency;
  const case_ = 'flex items-center gap-2 min-h-11 md:min-h-8 text-sm';
  const legende = 'label flex items-center gap-2';
  return (
    <section className="card p-5 mb-6 space-y-5">
      <div className="flex flex-wrap items-center gap-3"><Code code={c.code} /><h2 className="font-display font-bold text-[17px] text-titre flex-1">{tr('Réglages : {nom}', { nom })}</h2>
        <span className={`chip ${ouvert ? 'bg-turquoise-50 text-ok' : 'bg-warnf text-warn'}`}>{ouvert ? tr('Ouvert') : tr('Bientôt')}</span></div>
      {c.missing.length > 0 && <Alert tone="info">{tr('Avant l’ouverture, il manque : {liste}.', { liste: c.missing.map((m: string) => tr(MANQUE[m] || m)).join(', ') })}</Alert>}
      <Form method="post" className="space-y-5">
        <input type="hidden" name="intent" value="regler" /><input type="hidden" name="code" value={c.code} />
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Field label={tr('Fuseau horaire')} name="timezone" defaultValue={c.timezone || ''} placeholder="Africa/Abidjan" maxLength={60} />
          {!c.fcfa && <Field label={tr('1 FCFA en {monnaie}', { monnaie })} name="fcfaRate" inputMode="decimal" defaultValue={c.fcfa_rate ?? ''} />}
          <Field label={tr('Exemple de numéro')} name="phoneExample" defaultValue={c.phone_example || ''} maxLength={30} />
          <Field label={tr('Règle du numéro')} name="phonePattern" defaultValue={c.phone_pattern || ''} maxLength={120} />
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <fieldset><legend className={legende}><Phone className="size-4 text-accent" />{tr('Moyens de paiement')}</legend>
            <div className="flex flex-wrap gap-x-5">{PAIEMENTS.map(([k, l]) => <label key={k} className={case_}><input type="checkbox" name="payMethods" value={k} defaultChecked={c.pay_methods.includes(k)} className="size-4 accent-indigo" />{tr(l)}</label>)}</div></fieldset>
          <fieldset><legend className={legende}><Languages className="size-4 text-accent" />{tr('Langues')}</legend>
            <div className="flex flex-wrap gap-x-5">{[['fr', 'Français'], ['en', 'English']].map(([k, l]) => <label key={k} className={case_}><input type="checkbox" name="languages" value={k} defaultChecked={c.languages.includes(k)} className="size-4 accent-indigo" />{l}</label>)}</div></fieldset>
        </div>
        <fieldset><legend className={legende}><Coins className="size-4 text-accent" />{tr('Tarifs en {monnaie}', { monnaie })}</legend>
          {c.fcfa && <p className="text-[13px] text-muted mb-2">{tr('Un champ vide reprend le tarif général.')}</p>}
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
            {cles.map((k: string) => {
              const v = c.prices?.[k], general = defauts?.[k];
              const texte = (x: any) => (Array.isArray(x) ? x.join(' ') : typeof x === 'number' ? nb(x) : '');
              return <Field key={k} label={tr(PRIX[k] || k)} name={`prix:${k}`} inputMode={k === PACKS ? undefined : 'numeric'} defaultValue={Array.isArray(v) ? v.join(' ') : v ?? ''} placeholder={c.fcfa ? texte(general) : undefined} />;
            })}
          </div></fieldset>
        <button className="btn-indigo" disabled={busy}>{tr('Enregistrer Les Réglages')}</button>
      </Form>
      <Form method="post" className="border-t border-line pt-4 flex flex-wrap items-center gap-3">
        <input type="hidden" name="intent" value="etat" /><input type="hidden" name="code" value={c.code} />
        <p className="text-[13px] text-muted flex-1 min-w-[220px]">{ouvert ? tr('Fermer le marché le masque aux visiteurs. Les comptes et les annonces sont conservés.') : tr('Ouvrir le marché le rend visible à l’adresse /{code}.', { code: c.code.toLowerCase() })}</p>
        <button name="state" value={ouvert ? 'soon' : 'open'} disabled={busy || (!ouvert && c.missing.length > 0)} className={ouvert ? 'btn-ghost' : 'btn-primary'}
          onClick={(e) => { if (!confirm(ouvert ? tr('Fermer ce marché ?') : tr('Ouvrir ce marché au public ?'))) e.preventDefault(); }}>{ouvert ? tr('Fermer Ce Marché') : tr('Ouvrir Ce Marché')}</button>
      </Form>
    </section>
  );
}
