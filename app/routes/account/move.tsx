// Déménager son compte (écran B5) : même identité, nouveau pays, nouveau numéro. L'ancien compte est fermé.
import { useState } from 'react';
import { Form, Link, useActionData, useFetcher, useLoaderData, useNavigation, useSearchParams } from 'react-router';
import { ArrowRight, Coins, CreditCard, Package, ShieldCheck, Star, Tags, TriangleAlert, Truck } from 'lucide-react';
import { titre, useTr, ZoneProvider, type Zone } from '~/lib/i18n';
import { api, apiOrThrow, formError } from '~/lib/api.server';
import { login } from '~/lib/session.server';
import { adresse, getPays } from '~/lib/zone.server';
import { Code } from '~/components/Pays';
import { Alert, Field } from '~/components/ui';
import { CodeSms, OtpInput, PhoneField } from '../_auth';

export const meta = titre('Déménager Mon Compte');
export async function loader({ request }: any) {
  const [d, pays] = await Promise.all([apiOrThrow(request, '/me/move'), getPays()]);
  return { ...d, destinations: d.destinations.map((x: any) => ({ ...pays.items.find((z) => z.code === x.code), ...x })).filter((x: any) => x.tarifs) };
}
export async function action({ request }: any) {
  const f = await request.formData();
  const pays = String(f.get('pays') || '').toUpperCase();
  if (!/^[A-Z]{2}$/.test(pays)) return { error: 'Choisissez votre nouveau pays.', fields: {} };
  if (f.get('intent') === 'otp') {
    const r = await api(request, '/auth/otp', { pays, json: { phone: f.get('phone'), purpose: 'register' } });
    return r.ok ? { sent: true, devCode: r.data.devCode } : formError(r);
  }
  const r = await api(request, '/me/move', { json: {
    country: pays, phone: f.get('phone'), code: f.get('code') || undefined, city: f.get('city') || undefined, quarter: f.get('quarter') || undefined, confirm: f.get('confirm') === 'on',
  } });
  return r.ok ? login(request, r.data.token, '/compte/pays', { pays, quitte: adresse(request).pays }) : formError(r);
}

type Destination = Zone & { credits: number };

export default function Move() {
  const { tr, nb, nomPays, zone } = useTr();
  const { check: k, closed, destinations } = useLoaderData<typeof loader>() as { check: any; closed: boolean; destinations: Destination[] };
  const [sp] = useSearchParams();
  const a = useActionData<typeof action>() as any;
  const vers = destinations.find((d) => d.code === sp.get('vers'));
  const bloque = [
    k.orders > 0 && tr('{n} commande(s) en cours : terminez-les ou annulez-les.', { n: k.orders }),
    k.payments > 0 && tr('{n} paiement(s) en cours de vérification.', { n: k.payments }),
    k.reports > 0 && tr('{n} signalement(s) en cours d’examen.', { n: k.reports }),
    k.staff && tr('Votre compte fait partie de l’équipe.'),
    k.deletion && tr('Une demande de suppression est en cours.'),
  ].filter(Boolean) as string[];
  const suit: [any, string][] = [
    [ShieldCheck, tr('Votre identité vérifiée et votre profil')],
    [Star, tr('Vos notes reçues ({n}), avec leur pays d’origine', { n: nb(k.reviews) })],
    [Coins, vers && vers.credits !== k.credits ? tr('Vos {n} crédits Tsena IA, soit {m} dans la monnaie du nouveau pays', { n: nb(k.credits), m: nb(vers.credits) }) : tr('Vos {n} crédits Tsena IA', { n: nb(k.credits) })],
    [Tags, tr('Vos annonces ({n}), en pause : vous fixez leur prix local avant de les remettre en ligne', { n: nb(k.listings) })],
  ];
  const reste: [any, string][] = [
    [CreditCard, tr('Votre abonnement : il reste dans l’ancien pays, un nouveau commence')],
    [Package, tr('Vos commandes et vos discussions passées')],
  ];
  const Liste = ({ de }: { de: [any, string][] }) => <ul className="space-y-3 text-sm">{de.map(([Icon, t]) => <li key={t} className="flex gap-3"><Icon className="size-5 text-ok shrink-0" />{t}</li>)}</ul>;
  const h = 'font-display font-bold text-[15px] text-titre mb-3';
  return (
    <>
      <div><h1 className="font-display text-2xl md:text-[28px] font-semibold text-ink">{tr('Déménager Mon Compte')}</h1>
        <p className="text-sm text-muted mt-1">{tr('Pour une installation durable dans un autre pays.')}</p></div>
      {closed && <Alert tone="info">{tr('Les inscriptions ne sont pas encore ouvertes. Le déménagement ouvrira en même temps.')}</Alert>}
      {bloque.length > 0 && <div className="rounded-xl bg-warnf text-warn text-sm p-4"><p className="font-bold flex items-center gap-2"><TriangleAlert className="size-4" />{tr('À Terminer Avant De Déménager')}</p><ul className="mt-2 list-disc pl-6 space-y-1">{bloque.map((t) => <li key={t}>{t}</li>)}</ul></div>}
      <section className="grid sm:grid-cols-[1fr_auto_1fr] items-stretch gap-3">
        <div className="card p-5 flex flex-col items-center justify-center text-center gap-2"><small className="text-muted">{tr('Pays actuel')}</small><Code code={zone.code} /><b className="text-sm">{nomPays(zone)}</b></div>
        <ArrowRight className="size-6 text-accent self-center mx-auto max-sm:rotate-90" />
        <div className="card p-5 text-center"><small className="text-muted">{tr('Nouveau pays')}</small>
          {destinations.length ? <div className="mt-2 flex flex-wrap justify-center gap-2">{destinations.map((d) => <Link key={d.code} to={`?vers=${d.code}`} preventScrollReset aria-current={vers?.code === d.code ? 'true' : undefined} className={vers?.code === d.code ? 'btn-indigo' : 'btn-ghost'}><Code code={d.code} className="!w-8 !h-5" />{nomPays(d)}</Link>)}</div>
            : <p className="text-sm text-muted mt-2">{tr('Aucun autre marché n’est ouvert pour le moment.')}</p>}</div>
      </section>
      <div className="grid md:grid-cols-2 gap-5">
        <section className="card p-5"><h2 className={h}>{tr('Ce Qui Vous Suit')}</h2><Liste de={suit} /></section>
        <section className="card p-5"><h2 className={h}>{tr('Ce Qui Reste')}</h2><Liste de={reste} /></section>
      </div>
      {a?.error && <Alert>{a.error}</Alert>}
      {vers && k.ready && !closed && <ZoneProvider value={vers}><Demande key={vers.code} erreurs={a?.fields || {}} /></ZoneProvider>}
    </>
  );
}

function Demande({ erreurs: e }: { erreurs: any }) {
  const { tr, zone, pays } = useTr();
  const otp = useFetcher<typeof action>();
  const o = otp.data as any;
  const busy = useNavigation().state !== 'idle';
  const [phone, setPhone] = useState('');
  return (
    <Form method="post" className="card p-5 space-y-4 max-w-xl">
      <h2 className="font-display font-bold text-[15px] text-titre flex items-center gap-2"><Truck className="size-5 text-accent" />{tr('Votre Compte : {pays}', { pays })}</h2>
      <input type="hidden" name="pays" value={zone.code} />
      <div>
        <PhoneField label={tr('Numéro du nouveau pays')} name="phone" required error={e.phone} value={phone} onChange={(ev: any) => setPhone(ev.target.value)} />
        <CodeSms o={o} phone={phone} occupe={otp.state !== 'idle'} demander={() => otp.submit({ intent: 'otp', phone, pays: zone.code }, { method: 'post' })} />
      </div>
      <OtpInput error={e.code} />
      <Field label={tr('Ville')} name="city" required={zone.code !== 'SN'} minLength={2} maxLength={60} error={e.city} />
      <label className="flex gap-2 text-sm"><input type="checkbox" name="confirm" required className="mt-0.5 size-4 accent-indigo shrink-0" />{tr('Je confirme : mon compte actuel sera fermé.')}<span className="text-accent" aria-hidden="true">*</span></label>
      <button className="btn-primary w-full" disabled={busy}>{busy ? tr('Déménagement…') : tr('Déménager Mon Compte')}</button>
    </Form>
  );
}
