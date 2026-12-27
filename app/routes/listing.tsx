// Fiche article : Commander ou Écrire Via Tsena Chat. Paiement direct au commerçant.
import { titre, useTr } from '~/lib/i18n';
import { Form, Link, redirect, useActionData, useLoaderData, useNavigation, data } from 'react-router';
import { useState } from 'react';
import { BadgeCheck, MapPin, Star, MessageCircle, ShoppingBag, Flag, Info, Megaphone, Bot, Construction, Truck } from 'lucide-react';
import { api, getMe, formError, idemOf, newIdem, negocier, versConnexion } from '~/lib/api.server';
import { img, CONDITION, PAY, DELIVERY } from '~/lib/format';
import { Alert, Field, Provisoire, TypeVendeur } from '~/components/ui';
import { nomChamp } from '~/lib/champs';
import { CoutIA } from '~/components/Negociation';

export async function loader({ request, params }: any) {
  const [r, me] = await Promise.all([api(request, `/listings/${params.id}`), getMe(request)]);
  if (!r.ok) throw data('Annonce introuvable.', { status: 404 });
  // Coût de la négociation et solde, pour un membre qui peut acheter cet article
  const ia = me?.user.verificationStatus === 'verified' && !r.data.away && me.user.id !== r.data.listing.shop.ownerId ? await api(request, '/me/ia') : null;
  return { ia: ia?.ok ? { ouvert: ia.data.available && ia.data.enabled, solde: ia.data.balance, cout: ia.data.costs.negotiation } : null, l: r.data.listing, ailleurs: r.data.away as boolean, me, idem: newIdem() };
}

export const meta = (args: any) => {
  const l = args.data?.l;
  if (!l) return titre('Annonce')(args);
  return [{ title: `${l.title} | Tsena Market` }, { name: 'description', content: l.description?.slice(0, 150) }, { property: 'og:image', content: l.photos?.[0] }];
};

export async function action({ request, params }: any) {
  const f = await request.formData();
  const intent = f.get('intent');
  if (!(await getMe(request))) return versConnexion(request, `/a/${params.id}`);
  if (intent === 'message') {
    const r = await api(request, '/conversations', { json: { listingId: params.id, body: f.get('body') } });
    if (r.status === 403) return redirect('/verification');
    return r.ok ? redirect(`/messages/${r.data.conversation.id}`) : formError(r);
  }
  if (intent === 'order') {
    const r = await api(request, '/orders', { json: {
      listingId: params.id, quantity: Number(f.get('quantity') || 1), deliveryMode: f.get('deliveryMode'), payMethod: f.get('payMethod'), note: f.get('note') || undefined,
    }, idem: idemOf(f) });
    if (r.status === 403) return redirect('/verification');
    return r.ok ? redirect(`/messages/${r.data.order.conversation_id}?commande=${r.data.order.ref}`) : formError(r);
  }
  if (intent === 'negotiate') return negocier(request, params.id, f, idemOf(f));
  if (intent === 'favorite') { await api(request, `/me/favorites/${params.id}`, { method: 'POST' }); return { ok: true }; }
  return null;
}

export default function Listing() {
  const { tr, fcfa, dateFr, pays, devise } = useTr();
  const { l, me, ia, idem, ailleurs } = useLoaderData<typeof loader>();
  const err = useActionData<typeof action>() as any;
  const nav = useNavigation();
  const [photo, setPhoto] = useState(0);
  const [mode, setMode] = useState<'message' | 'ia' | null>(null);
  const photos: string[] = l.photos || [];
  const mine = !!me && me.user.id === l.shop.ownerId;
  const busy = nav.state === 'submitting';
  const rating = l.shop.rating;

  return (
    <div className="container-x py-6">
      <nav className="text-xs text-muted mb-4">
        <Link prefetch="intent" to="/" className="hover:underline">{tr('Accueil')}</Link> / <Link prefetch="intent" to={`/c/${l.category.slug}`} className="hover:underline">{l.category.name}</Link> / <Link prefetch="intent" to={`/c/${l.category.slug}/${l.sub.slug}`} className="hover:underline">{l.sub.name}</Link>
      </nav>
      <div className="grid lg:grid-cols-[1.2fr_1fr] gap-8">
        <div>
          <div className="relative aspect-[4/5] md:aspect-[5/4] rounded-3xl overflow-hidden bg-sable-dark">
            <img key={photo} src={img(photos[photo])} alt={l.title} className="size-full object-cover animate-[fade-in_.4s_ease-out]" style={photo === 0 ? { viewTransitionName: `photo-${l.id}` } : undefined} loading="eager" fetchPriority="high" decoding="async" />
            {l.featured && <span className="chip absolute top-3 left-3 bg-indigo text-white"><Megaphone className="size-3" />{tr('En Avant')}</span>}
          </div>
          {photos.length > 1 && (
            <div className="flex gap-2 mt-3">
              {photos.map((p, i) => (
                <button key={p} onClick={() => setPhoto(i)} className={`size-16 rounded-xl overflow-hidden border-2 ${i === photo ? 'border-orange' : 'border-transparent'}`} aria-label={tr('Photo {i}', { i: i + 1 })}>
                  <img src={p} alt="" className="size-full object-cover" loading="lazy" decoding="async" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-5">
          <div>
            <h1 className="font-display text-2xl md:text-3xl font-bold text-ink">{l.title}</h1>
            {l.promo_price_fcfa != null ? (
              <p className="mt-2 flex items-baseline gap-3 animate-fade-up"><span className="font-display text-2xl font-bold text-accent">{fcfa(l.promo_price_fcfa)}</span><s className="text-muted">{fcfa(l.price_fcfa)}</s><span className="chip bg-orange text-white">{tr('Campagne En Cours')}</span></p>
            ) : <p className="font-display text-2xl font-bold text-accent mt-2 animate-fade-up">{fcfa(l.price_fcfa)}</p>}
            <div className="flex flex-wrap gap-2 mt-3">
              <span className="chip bg-indigo-50 text-titre">{tr(CONDITION[l.condition])}</span>
              <span className="chip bg-sable-dark text-ink">{l.stock > 0 ? tr('{stock} en stock', { stock: l.stock }) : tr('Épuisé')}</span>
              {l.status !== 'active' && <span className="chip bg-errf text-err">{tr('Annonce {status}', { status: l.status === 'sold' ? tr('Vendue') : tr('Inactive') })}</span>}
            </div>
          </div>

          {!ailleurs && <Link prefetch="intent" to={`/b/${l.shop.slug}`} className="card p-4 flex items-center gap-3 hover:shadow-md transition-shadow">
              <span className="size-12 rounded-full bg-indigo text-white flex items-center justify-center font-display font-bold">{l.shop.name[0]}</span>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-titre flex items-center gap-1">{l.shop.name}{!l.shop.provisional && <BadgeCheck className="size-4 text-ok" />}</p>
                <p className="flex flex-wrap gap-1.5 my-1"><TypeVendeur kind={l.shop.kind} />{l.shop.provisional && <Provisoire />}</p>
                <p className="text-xs text-muted flex items-center gap-1"><MapPin className="size-3" />{tr('{quarter} · Membre depuis {since}', { quarter: l.shop.quarter || pays, since: dateFr(l.shop.since) })}</p>
              </div>
              {rating?.count > 0 && <span className="text-sm font-semibold flex items-center gap-1"><Star className="size-4 fill-accent text-accent" />{rating.avg} ({rating.count})</span>}
            </Link>}

          {err?.error && <Alert>{err.error}</Alert>}

          {ailleurs ? (
            <div className="card p-5 space-y-3">
              <p className="text-sm text-ink-2 flex gap-2"><Info className="size-5 text-accent shrink-0" />{tr('Le vendeur et ses contacts sont réservés aux membres de ce pays : {pays}.', { pays })}</p>
              <Link to="/ailleurs" className="btn-ghost w-full">{tr('Acheter Dans Ce Pays')}</Link>
            </div>
          ) : l.shop.provisional ? (
            <p className="rounded bg-warnf text-warn text-sm p-4 flex gap-3"><Construction className="size-5 shrink-0" /><span>{tr('Article provisoire : il montre le marché avant son ouverture et ne se commande pas.')} <Link prefetch="intent" to="/vendre" className="font-bold underline">{tr('Vendre Le Vôtre')}</Link></span></p>
          ) : mine ? (
            <Alert tone="info">{tr('C’est votre annonce.')} <Link prefetch="intent" to="/ma-boutique/annonces" className="underline font-semibold">{tr('Gérer Mes Annonces')}</Link></Alert>
          ) : !me ? (
            <div className="grid grid-cols-2 gap-3">
              <Link prefetch="intent" to={`/connexion?suite=/a/${l.id}`} className="btn-primary"><ShoppingBag className="size-4" />{tr('Commander')}</Link>
              <Link prefetch="intent" to={`/connexion?suite=/a/${l.id}`} className="btn-ghost"><MessageCircle className="size-4" />{tr('Écrire Via Tsena Chat')}</Link>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-3">
                {l.stock > 0 && l.status === 'active'
                  ? <Link prefetch="intent" to={`/a/${l.id}/commander`} viewTransition className="btn-primary press"><ShoppingBag className="size-4" />{tr('Commander')}</Link>
                  : <button className="btn-primary" disabled><ShoppingBag className="size-4" />{tr('Indisponible')}</button>}
                <button onClick={() => setMode(mode === 'message' ? null : 'message')} className="btn-ghost press"><MessageCircle className="size-4" />{tr('Écrire Via Tsena Chat')}</button>
              </div>
              {ia?.ouvert && l.stock > 0 && l.status === 'active' && <button onClick={() => setMode(mode === 'ia' ? null : 'ia')} aria-expanded={mode === 'ia'} className="btn-indigo w-full press"><Bot className="size-4" />{tr('Mon IA Négocie Pour Moi')}</button>}
              {mode === 'ia' && ia && (
                <Form method="post" className="card p-5 space-y-3 animate-slide-down">
                  <input type="hidden" name="idem" value={idem} /><input type="hidden" name="intent" value="negotiate" />
                  <Field label={tr('Budget maximum ({devise})', { devise })} name="budget" type="number" min={1} max={l.promo_price_fcfa ?? l.price_fcfa} inputMode="numeric" required error={err?.fields?.budget} hint={tr('Le vendeur ne le voit jamais. Votre IA ne va jamais au-dessus.')} />
                  <CoutIA texte={tr('Une négociation coûte {n} crédits.', { n: ia.cout })} manque={ia.solde < ia.cout} />
                  <button className="btn-primary w-full" disabled={busy || ia.solde < ia.cout}>{busy ? tr('Un Instant…') : tr('Lancer La Négociation')}</button>
                  <p className="text-xs text-muted">{tr('Vous donnez votre accord avant toute commande.')}</p>
                </Form>
              )}
              {mode === 'message' && (
                <Form method="post" className="card p-5 space-y-3 animate-slide-down">
                  <input type="hidden" name="idem" value={idem} />
                  <input type="hidden" name="intent" value="message" />
                  <label className="block"><span className="label">{tr('Votre Message')}</span>
                    <textarea name="body" rows={3} required className="input h-auto py-2" defaultValue={tr('Bonjour, cet article est-il toujours disponible ?')} />
                  </label>
                  <button className="btn-indigo w-full" disabled={busy}>{tr('Envoyer Dans Tsena Chat')}</button>
                </Form>
              )}
            </>
          )}

          <div className="card p-5">
            <h2 className="font-display font-semibold text-titre mb-2">{tr('Description')}</h2>
            <p className="text-sm text-ink/85 whitespace-pre-line">{l.description || tr('Aucune description.')}</p>
            {Object.keys(l.attributes || {}).length > 0 && <dl className="mt-4 rounded bg-sable text-sm divide-y divide-line">{Object.entries(l.attributes).map(([k, v]: any) => <div key={k} className="px-4 py-2 flex justify-between gap-4"><dt className="text-muted">{tr(nomChamp(l.category.slug, k))}</dt><dd className="font-semibold text-right">{tr(v)}</dd></div>)}</dl>}
            <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
              <div><dt className="text-muted text-xs">{tr('Remise')}</dt><dd>{l.delivery.map((d: string) => tr(DELIVERY[d])).join(', ')}</dd></div>
              <div><dt className="text-muted text-xs">{tr('Paiements Acceptés')}</dt><dd>{l.pay_methods.map((p: string) => tr(PAY[p])).join(', ')}</dd></div>
              <div><dt className="text-muted text-xs">{tr('Publiée Le')}</dt><dd>{dateFr(l.created_at)}</dd></div>
              <div><dt className="text-muted text-xs">{tr('Vues')}</dt><dd>{l.views}</dd></div>
            </dl>
            {(l.shop.zones || []).length > 0 && <div className="mt-4"><h3 className="text-sm font-bold text-titre flex items-center gap-2"><Truck className="size-4 text-accent" />{tr('Zones De Livraison')}</h3><ul className="mt-1 text-[13px] divide-y divide-line">{l.shop.zones.map((z: any) => <li key={z.zone} className="py-2 flex justify-between gap-3"><span>{tr(z.zone)}{z.delay && <span className="text-muted"> · {tr(z.delay)}</span>}</span><b>{z.price ? fcfa(z.price) : tr('Gratuit')}</b></li>)}</ul></div>}
          </div>
          {me && !mine && (
            <Link prefetch="intent" to={`/signaler?type=listing&id=${l.id}`} className="text-xs text-muted inline-flex items-center gap-1 hover:text-err"><Flag className="size-3.5" />{tr('Signaler Cette Annonce')}</Link>
          )}
        </div>
      </div>
    </div>
  );
}
