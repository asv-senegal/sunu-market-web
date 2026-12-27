// « Tsena IA » d'un membre : elle cherche et négocie pour l'acheteur, elle répond et respecte le prix minimum du vendeur
import { titre, useTr } from '~/lib/i18n';
import { Form, Link, useActionData, useLoaderData, useNavigation, useSearchParams } from 'react-router';
import { Bot, Coins, Handshake, MapPin, Search, ShieldCheck, Store, Tags } from 'lucide-react';
import { api, apiOrThrow, formError, idemOf, negocier, newIdem } from '~/lib/api.server';
import { CONDITION, img } from '~/lib/format';
import { Alert, BlockTitle, Empty, Field, PageTitle } from '~/components/ui';
import { CoutIA, LigneNego, OngletsIA } from '~/components/Negociation';
import { Dictee } from '~/components/Dictee';

export const meta = titre('Tsena IA');
export const loader = async ({ request }: any) => ({ ...(await apiOrThrow(request, '/me/ia')), idem: newIdem() });
export async function action({ request }: any) {
  const f = await request.formData();
  const intent = f.get('intent'), idem = idemOf(f);
  if (intent === 'agree' || intent === 'decline') {
    const r = await api(request, `/me/ia/negotiations/${f.get('id')}/${intent}`, { json: { deliveryMode: f.get('deliveryMode') || undefined, payMethod: f.get('payMethod') || undefined }, idem: intent === 'agree' ? idem : undefined });
    return r.ok ? { status: r.data.status } : formError(r);
  }
  if (intent === 'negotiate') return negocier(request, String(f.get('listingId')), f, idem);
  const r = await api(request, '/me/ia/missions', { json: { query: f.get('query'), budget: Number(f.get('budget')), zone: f.get('zone') || undefined }, idem });
  return r.ok ? { found: r.data.mission?.id } : formError(r);
}

export default function MonIA() {
  const { tr, fcfa, nb, devise, pays } = useTr();
  const d = useLoaderData<typeof loader>() as any;
  const a = useActionData<typeof action>() as any;
  const nav = useNavigation();
  const [sp] = useSearchParams();
  const vendre = sp.get('vue') === 'vendre';
  const encours = nav.state === 'submitting' ? nav.formData?.get('intent') : null;
  const c = d.costs, m = d.missions[0];
  const ferme = !d.available || !d.enabled;
  const negos = d.negotiations.filter((n: any) => n.role === (vendre ? 'seller' : 'buyer'));
  const err = a?.fields || {};
  return (
    <>
      <PageTitle title={tr('Tsena IA')} sub={vendre ? tr('Elle répond à vos clients et ne descend jamais sous votre prix minimum.') : tr('Elle cherche, discute et négocie à votre place.')}>
        <Link prefetch="intent" to="/compte/credits" className="chip bg-indigo-50 text-titre py-2 px-3"><Coins className="size-4" />{tr('{n} crédits', { n: nb(d.balance) })}</Link>
      </PageTitle>
      <OngletsIA on={vendre ? 'vendre' : 'acheter'} />
      {!d.available ? <Alert tone="info">{tr('Tsena IA n’est pas encore ouverte. Aucun crédit n’est débité.')}</Alert>
        : !d.enabled && <Alert tone="info">{tr('Votre IA est coupée.')} <Link to="/ma-boutique/tsena-ia" className="underline font-semibold">{tr('La réactiver')}</Link></Alert>}
      {a?.error && <Alert>{a.error}</Alert>}

      {vendre ? (
        <div className="grid sm:grid-cols-3 gap-3">
          {([[Bot, 'Mon IA Répond', 'Quand répondre, et ce qu’elle a le droit de dire.', '/ma-boutique/tsena-ia/commandes'], [Tags, 'Mes Prix Minimum', 'Le prix sous lequel elle ne descend jamais.', '/ma-boutique/tsena-ia/prix'], [Store, 'Assistant De Vente', 'Des idées et des textes pour vos annonces.', '/ma-boutique/tsena-ia']] as const).map(([Icon, t, s, to]) => (
            <Link key={to} prefetch="intent" to={to} className="card p-4 flex flex-col items-center text-center gap-2 hover:border-accent transition-colors"><Icon className="size-6 text-accent" /><b className="text-sm text-titre">{tr(t)}</b><span className="text-[13px] text-muted">{tr(s)}</span></Link>
          ))}
        </div>
      ) : (
        <>
          <Form method="post" className="card p-5 space-y-4" key={m?.id || 'premiere'}>
            <input type="hidden" name="intent" value="mission" /><input type="hidden" name="idem" value={d.idem} />
            <Field label={tr('Que cherchez-vous ?')} required error={err.query}>
              <textarea id="ia-demande" name="query" rows={2} required minLength={3} maxLength={200} defaultValue={m?.query || ''} placeholder={tr('Des chaussures en cuir, pointure 42')} className="input h-auto py-2" />
            </Field>
            <Dictee champ="ia-demande" />
            <div className="grid sm:grid-cols-2 gap-4">
              <Field label={tr('Budget maximum ({devise})', { devise })} name="budget" type="number" min={1} inputMode="numeric" required defaultValue={m?.budget_fcfa || ''} error={err.budget} hint={tr('Le vendeur ne le voit jamais.')} />
              <Field label={tr('Ville ou quartier')} name="zone" maxLength={80} defaultValue={m?.zone || ''} hint={tr('Facultatif. Sans choix, tout le pays : {pays}.', { pays })} />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <CoutIA texte={tr('La recherche coûte {n} crédits.', { n: c.search })} manque={d.balance < c.search} />
              <button className="btn-primary press max-sm:w-full" disabled={ferme || d.balance < c.search || !!encours}><Search className="size-4" />{encours === 'mission' ? tr('Votre IA Cherche…') : tr('Lancer Mon IA')}</button>
            </div>
          </Form>
          {m && (
            <section>
              <BlockTitle icon={Search} title={tr('Trouvé Pour Vous')} />
              {m.results.length ? (
                <ul className="space-y-3">
                  {m.results.map((l: any) => (
                    <li key={l.id} className="card p-4 flex flex-wrap items-center gap-4">
                      <Link prefetch="intent" to={`/a/${l.id}`} className="flex items-center gap-3 flex-1 min-w-[220px]">
                        <img src={img(l.photo)} alt="" className="size-16 rounded-xl object-cover bg-sable-2 shrink-0" loading="lazy" decoding="async" />
                        <span className="min-w-0"><b className="block text-sm text-ink truncate">{l.title}</b><b className="text-sm text-accent">{fcfa(l.price)}</b>
                          <span className="text-xs text-muted flex items-center gap-1"><MapPin className="size-3.5 shrink-0" />{[l.shop, l.quarter || l.city, tr(CONDITION[l.condition])].filter(Boolean).join(' · ')}</span></span>
                      </Link>
                      <Form method="post" className="max-sm:w-full">
                        <input type="hidden" name="intent" value="negotiate" /><input type="hidden" name="idem" value={`${d.idem}-${l.id.slice(0, 8)}`} />
                        <input type="hidden" name="listingId" value={l.id} /><input type="hidden" name="budget" value={m.budget_fcfa} />
                        <button className="btn-indigo press max-sm:w-full" disabled={ferme || d.balance < c.negotiation || !!encours}><Handshake className="size-4" />{encours === 'negotiate' && nav.formData?.get('listingId') === l.id ? tr('Un Instant…') : tr('Négocier')}</button>
                      </Form>
                    </li>
                  ))}
                </ul>
              ) : <Empty title={tr('Aucun Article Trouvé')} text={tr('Changez de mots ou augmentez le budget. Votre IA cherche seulement dans votre pays.')} />}
              {m.results.length > 0 && <div className="mt-3"><CoutIA texte={tr('Une négociation coûte {n} crédits.', { n: c.negotiation })} manque={d.balance < c.negotiation} /></div>}
            </section>
          )}
        </>
      )}

      {(negos.length > 0 || vendre) && (
        <section>
          <BlockTitle icon={Handshake} title={tr('Mes Négociations')} />
          {negos.length ? <ul className="grid gap-3">{negos.map((n: any) => <LigneNego key={n.id} n={n} idem={`${d.idem}-${n.id.slice(0, 8)}`} />)}</ul>
            : <Empty title={tr('Aucune Négociation')} text={tr('Quand un acheteur négocie une de vos annonces, elle s’affiche ici.')} />}
        </section>
      )}

      <section className="card p-5">
        <BlockTitle icon={Coins} title={tr('Ce Que Coûte Votre IA')} />
        <dl className="divide-y divide-line text-sm">
          {[['Chercher un article', 'Payé par l’acheteur', c.search], ['Négocier un prix', 'Payé par l’acheteur, même sans accord', c.negotiation], ['Répondre à un client', 'Payé par le vendeur, pour chaque réponse', c.reply]].map(([t, s, n]) => (
            <div key={t as string} className="py-3 flex items-center justify-between gap-3"><dt><b className="font-semibold">{tr(t)}</b><span className="block text-xs text-muted">{tr(s)}</span></dt><dd className="font-semibold text-titre whitespace-nowrap">{tr('{n} crédits', { n })}</dd></div>
          ))}
        </dl>
        <p className="mt-3 text-[13px] text-ink-2 flex gap-2"><ShieldCheck className="size-4 text-ok shrink-0 mt-0.5" />{tr('Votre IA dit toujours qu’elle est une IA. Elle ne commande et ne vend jamais sans votre accord.')}</p>
        <p className="mt-1 text-xs text-muted">{tr('Aujourd’hui : {n} crédits sur {max} au plus.', { n: nb(d.usedToday), max: nb(d.dailyCap) })}</p>
      </section>
    </>
  );
}
