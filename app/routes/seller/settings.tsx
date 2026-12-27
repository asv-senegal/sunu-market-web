// Paramètres de la boutique : images, couleur et présentation avec aperçu, type de vendeur et adresse, position sur la carte, zones de livraison, horaires, lieu de remise, modes de remise et paiements acceptés, mode vacances
import { titre, useTr } from '~/lib/i18n';
import { useRef, useState } from 'react';
import { Form, Link, useActionData, useLoaderData, useNavigation, useRouteLoaderData } from 'react-router';
import { Store, Clock, MapPin, Wallet, Palmtree, ExternalLink, ImagePlus, LocateFixed, MapPinned, Palette, Save, Users } from 'lucide-react';
import { api, apiOrThrow, formError } from '~/lib/api.server';
import { PAY, DELIVERY } from '~/lib/format';
import { Alert, Field } from '~/components/ui';
import { ChoixType } from '~/components/ChoixType';
import { Carte } from '~/components/Carte';
import { ZonesLivraison } from '~/components/ZonesLivraison';
import { COULEURS, EnTeteBoutique, PRESENTATIONS, themeDe } from '~/components/Boutique';
import { Select } from '~/components/Select';
import type { Cat } from '~/components/Shell';

export const meta = titre('Paramètres De La Boutique');
export const handle = { title: 'Paramètres' };
export async function loader({ request }: any) { return apiOrThrow(request, '/me/shop?range=7'); }
export async function action({ request }: any) {
  const f = await request.formData();
  if (f.get('intent') === 'images') {
    const g = new FormData();
    for (const k of ['banner', 'logo']) { const v = f.get(k); if (v && typeof v === 'object' && (v as File).size) g.append(k, v); }
    const r = await api(request, '/me/shop/images', { form: g });
    return r.ok ? { ok: true } : formError(r);
  }
  const lat = f.get('lat'), lng = f.get('lng'), lien = (k: string) => String(f.get(k) || '').trim() || undefined;
  const r = await api(request, '/me/shop', { method: 'PATCH', json: {
    name: f.get('name'), description: f.get('description') ?? undefined, quarter: f.get('quarter') || undefined,
    universe: f.get('universe') ? Number(f.get('universe')) : undefined, hours: f.get('hours') ?? undefined, meetingPlace: f.get('meetingPlace') ?? undefined,
    deliveryModes: f.getAll('deliveryModes'), payMethods: f.getAll('payMethods'), vacation: f.get('vacation') === 'on',
    kind: f.get('kind') || undefined, region: f.get('region') || '', commune: f.get('commune') || '', address: f.get('address') || '', deliveryZones: JSON.parse(String(f.get('deliveryZones') || '[]')),
    position: lat && lng ? { lat: Number(lat), lng: Number(lng) } : null,
    theme: { color: f.get('color'), template: f.get('template'), announcement: lien('announcement'), facebook: lien('facebook'), instagram: lien('instagram'), tiktok: lien('tiktok') },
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
  const t0 = themeDe(shop);
  const [couleur, setCouleur] = useState(t0.color), [modele, setModele] = useState(t0.template), [annonce, setAnnonce] = useState(t0.announcement || '');
  const [nom, setNom] = useState(shop.name), [type, setType] = useState(shop.kind || 'online');
  const [pos, setPos] = useState<{ lat: number; lng: number } | null>(shop.lat != null ? { lat: Number(shop.lat), lng: Number(shop.lng) } : null);
  const [carte, setCarte] = useState(false);
  const images = useRef<HTMLFormElement>(null);
  return (
    <div className="grid xl:grid-cols-[1fr_360px] gap-5 items-start">
    <div className="space-y-5 min-w-0">
      {a?.ok && <Alert tone="success">{tr('Paramètres enregistrés.')}</Alert>}
      {a?.error && <Alert>{a.error}</Alert>}
      <Form ref={images} method="post" encType="multipart/form-data" className={box}>
        <input type="hidden" name="intent" value="images" />
        <h2 className={h}><ImagePlus className="size-5 text-accent" />{tr('Logo & Bannière')}</h2>
        <div className="grid sm:grid-cols-2 gap-3">{([['logo', 'Changer le logo', shop.logo, 'Carré, 512 × 512 conseillé.'], ['banner', 'Changer la bannière', shop.banner, 'Large, 1600 × 600 conseillé.']] as const).map(([k, l, u, aide]) => (
          <label key={k} className="flex items-center gap-3 rounded border border-dashed border-sable-dark p-3 cursor-pointer hover:border-accent">{u ? <img src={u} alt="" className="size-14 rounded object-cover" /> : <span className="size-14 rounded bg-sable-2 flex items-center justify-center"><ImagePlus className="size-5 text-muted" /></span>}
            <span className="text-sm"><b className="block text-titre">{tr(l)}</b><span className="text-xs text-muted">{tr(aide)}</span></span><input type="file" name={k} accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={() => images.current?.requestSubmit()} /></label>))}</div>
      </Form>
      <Form method="post" className="space-y-5">
      <section className={box}>
        <h2 className={h}><Palette className="size-5 text-accent" />{tr('Couleur & Présentation')}</h2>
        <fieldset><legend className="label">{tr('Couleur de la boutique')}</legend><div className="flex flex-wrap gap-2">{COULEURS.map(([c, l]) => <label key={c} title={tr(l)} style={{ background: c }} className={`size-11 rounded-full cursor-pointer border-4 border-surf has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-ok ${couleur === c ? 'ring-3 ring-orange' : 'ring-1 ring-line'}`}><input type="radio" name="color" value={c} checked={couleur === c} onChange={() => setCouleur(c)} aria-label={tr(l)} className="sr-only" /></label>)}</div></fieldset>
        <fieldset><legend className="label">{tr('Présentation des articles')}</legend><div className="grid sm:grid-cols-3 gap-2">{PRESENTATIONS.map(([k, l, aide]) => <label key={k} className={`cursor-pointer rounded border p-3 has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-ok ${modele === k ? 'border-accent bg-orange-50' : 'border-line hover:border-titre/40'}`}><input type="radio" name="template" value={k} checked={modele === k} onChange={() => setModele(k)} className="sr-only" /><Schema modele={k} /><b className="block text-sm text-titre mt-2">{tr(l)}</b><span className="text-xs text-ink-2">{tr(aide)}</span></label>)}</div></fieldset>
        <Field label={tr('Annonce en haut de la boutique')} name="announcement" value={annonce} onChange={(e: any) => setAnnonce(e.target.value)} maxLength={120} placeholder={tr('Ex. nouvelle collection samedi')} />
        <div className="grid sm:grid-cols-3 gap-3">{([['facebook', 'Facebook', 'https://www.facebook.com/…'], ['instagram', 'Instagram', 'https://www.instagram.com/…'], ['tiktok', 'TikTok', 'https://www.tiktok.com/@…']] as const).map(([k, l, ex]) => <Field key={k} label={l} name={k} type="url" defaultValue={(t0 as any)[k] || ''} maxLength={200} placeholder={ex} />)}</div>
      </section>
      <section className={box}>
        <h2 className={h}><Users className="size-5 text-accent" />{tr('Type & Adresse')}</h2>
        <ChoixType shop={shop} erreur={a?.fields?.address} onChange={setType} />
        <input type="hidden" name="lat" value={pos?.lat ?? ''} /><input type="hidden" name="lng" value={pos?.lng ?? ''} />
        <div className="rounded bg-sable p-4 space-y-3"><p className="text-sm font-bold text-titre flex items-center gap-2"><MapPinned className="size-4 text-accent" />{pos ? tr('Votre boutique est sur la carte') : tr('Votre boutique n’est pas encore sur la carte')}</p>
          <p className="text-xs text-ink-2">{type === 'fixed' ? tr('Touchez la carte à l’endroit exact de votre boutique.') : tr('Facultatif. Placez un point de remise plutôt que votre domicile : il sera visible de tous.')}</p>
          {carte && <Carte moi={pos} onPlacer={setPos} className="h-72 rounded border border-line" />}
          <div className="flex flex-wrap gap-2">{!carte && <button type="button" onClick={() => setCarte(true)} className="btn-ghost btn-sm"><MapPinned className="size-4" />{pos ? tr('Modifier La Position') : tr('Placer Ma Boutique')}</button>}
            <button type="button" onClick={() => { setCarte(true); navigator.geolocation?.getCurrentPosition((p) => setPos({ lat: +p.coords.latitude.toFixed(6), lng: +p.coords.longitude.toFixed(6) }), () => {}, { enableHighAccuracy: true, timeout: 10000 }); }} className="btn-ghost btn-sm"><LocateFixed className="size-4" />{tr('Je Suis Sur Place')}</button>
            {pos && <button type="button" onClick={() => setPos(null)} className="btn-ghost btn-sm">{tr('Retirer De La Carte')}</button>}</div></div>
      </section>
      <section className={box} data-reveal="">
        <div className="flex items-center justify-between gap-3"><h2 className={h}><Store className="size-5 text-ok" />{tr('Vitrine')}</h2>
          <Link prefetch="intent" to={`/b/${shop.slug}`} className="text-[13px] text-accent font-semibold flex items-center gap-1">{tr('Voir ma vitrine')}<ExternalLink className="size-3.5" /></Link></div>
        <Field label={tr('Nom de la boutique')} name="name" value={nom} onChange={(e: any) => setNom(e.target.value)} required minLength={3} maxLength={60} error={a?.fields?.name} />
        <Field label={tr('Description')}><textarea name="description" rows={3} maxLength={600} defaultValue={shop.description || ''} className="input h-auto py-3" placeholder={tr('Ce que vous vendez, vos points forts.')} /></Field>
        <div>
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
        <ZonesLivraison defaut={shop.delivery_zones || []} />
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
    </div>
    <aside className="xl:sticky xl:top-24 max-xl:order-first card overflow-hidden"><p className="px-4 py-3 text-sm font-bold text-titre border-b border-line">{tr('Aperçu De Ma Boutique')}</p>
      <div className="pb-4"><EnTeteBoutique apercu shop={{ ...shop, name: nom, kind: type, theme: { ...t0, color: couleur, template: modele, announcement: annonce } }} /><div className="px-3 mt-3" style={{ color: couleur }}><Schema modele={modele} grand /></div></div></aside>
    </div>
  );
}
// Dessin des trois présentations
function Schema({ modele, grand = false }: { modele: string; grand?: boolean }) {
  const c = `bg-current opacity-25 rounded-sm ${grand ? 'h-14' : 'h-5'}`;
  return <span aria-hidden="true" className={`block ${grand ? 'dark:text-ink' : 'text-titre'}`}>{modele === 'vitrine' ? <span className="grid grid-cols-3 gap-1">{[1, 2, 3, 4, 5, 6].map((i) => <span key={i} className={c} />)}</span>
    : modele === 'magazine' ? <span className="grid grid-cols-3 gap-1"><span className={`${c} col-span-3`} />{[1, 2, 3].map((i) => <span key={i} className={c} />)}</span>
    : <span className="grid gap-1">{[1, 2, 3, 4].map((i) => <span key={i} className={`bg-current opacity-25 rounded-sm ${grand ? 'h-6' : 'h-2'}`} />)}</span>}</span>;
}
