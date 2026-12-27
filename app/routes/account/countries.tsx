// Mes comptes par pays (écran B4) : une personne, une identité vérifiée, un compte par pays
import { Form, Link, redirect, useActionData, useLoaderData, useNavigation } from 'react-router';
import { Check, Globe, MapPin, Plane, Plus, Truck } from 'lucide-react';
import { titre, useTr } from '~/lib/i18n';
import { api, apiOrThrow, formError } from '~/lib/api.server';
import { login } from '~/lib/session.server';
import { getPays } from '~/lib/zone.server';
import { adresseMarche, Code } from '~/components/Pays';
import { Alert } from '~/components/ui';

export const meta = titre('Mes Comptes Par Pays');
export async function loader({ request }: any) {
  const [{ items }, pays] = await Promise.all([apiOrThrow(request, '/me/accounts'), getPays()]);
  const miens = new Set(items.map((a: any) => a.country));
  return {
    comptes: items.map((a: any) => ({ ...a, pays: pays.items.find((z) => z.code === a.country) })),
    ajouter: pays.items.filter((z) => z.state === 'open' && !miens.has(z.code)), fermees: pays.fermees,
  };
}
export async function action({ request }: any) {
  const code = String((await request.formData()).get('pays') || '').toUpperCase();
  if (!/^[A-Z]{2}$/.test(code)) return redirect('/compte/pays');
  const r = await api(request, `/me/accounts/${code}/open`, { method: 'POST' });
  return r.ok ? login(request, r.data.token, '/compte', { pays: code }) : formError(r);
}

export default function MyCountries() {
  const { tr, langue, zone, nomPays } = useTr();
  const { comptes, ajouter, fermees } = useLoaderData<typeof loader>();
  const a = useActionData<typeof action>() as any;
  const busy = useNavigation().state !== 'idle';
  const h = 'font-display font-bold text-[15px] text-titre flex items-center gap-2';
  return (
    <>
      <div><h1 className="font-display text-2xl md:text-[28px] font-semibold text-ink">{tr('Mes Comptes Par Pays')}</h1>
        <p className="text-sm text-muted mt-1">{tr('Une seule identité vérifiée, un seul compte dans chaque pays.')}</p></div>
      {a?.error && <Alert>{a.error}</Alert>}
      <ul className="card divide-y divide-line px-5">
        {comptes.map((c: any) => (
          <li key={c.id} className="py-4 flex flex-wrap items-center gap-3">
            <Code code={c.country} />
            <span className="flex-1 min-w-[140px]"><b className="block text-sm text-ink">{c.pays ? nomPays(c.pays) : c.country}</b><span className="text-[13px] text-muted">{tr('Numéro : {fin}', { fin: c.phone_end })}{c.status === 'suspended' ? ` · ${tr('Suspendu')}` : ''}</span></span>
            {c.country === zone.code ? <span className="chip bg-turquoise-50 text-ok"><Check className="size-3.5" />{tr('Compte Actif')}</span>
              : <Form method="post"><button name="pays" value={c.country} className="btn-ghost btn-sm" disabled={busy}>{tr('Passer Sur Ce Compte')}</button></Form>}
          </li>
        ))}
      </ul>
      <section className="card p-5 space-y-3">
        <h2 className={h}><Globe className="size-5 text-accent" />{tr('Ajouter Un Pays')}</h2>
        {fermees ? <p className="text-sm text-muted">{tr('Les inscriptions ne sont pas encore ouvertes.')}</p>
          : ajouter.length ? <div className="flex flex-wrap gap-2">{ajouter.map((z) => <a key={z.code} href={adresseMarche(z, langue, '/inscription')} className="btn-ghost"><Plus className="size-4" />{nomPays(z)}</a>)}</div>
            : <p className="text-sm text-muted">{tr('Aucun autre marché n’est ouvert pour le moment.')}</p>}
      </section>
      <div className="grid md:grid-cols-2 gap-5">
        <section className="card p-5 space-y-2"><h2 className={h}><Plane className="size-5 text-accent" />{tr('En Voyage')}</h2>
          <p className="text-sm text-muted">{tr('Votre compte fonctionne partout. Il continue de montrer le marché de votre pays, même depuis l’étranger.')}</p></section>
        <section className="card p-5 space-y-2 flex flex-col items-start"><h2 className={h}><Truck className="size-5 text-accent" />{tr('Je Change De Pays')}</h2>
          <p className="text-sm text-muted">{tr('Déplacez votre compte au lieu d’en créer un second.')}</p>
          <Link prefetch="intent" to="/compte/demenager" className="btn-ghost btn-sm mt-auto"><MapPin className="size-4" />{tr('Déménager Mon Compte')}</Link></section>
      </div>
    </>
  );
}
