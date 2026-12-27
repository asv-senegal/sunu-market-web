// Recherche et catalogue d'une catégorie / sous-catégorie
import { langueMeta, traduire, useTr } from '~/lib/i18n';
import { Form, Link, useLoaderData, useRouteLoaderData, useSearchParams, useSubmit, data } from 'react-router';
import { SlidersHorizontal } from 'lucide-react';
import { useState } from 'react';
import { api } from '~/lib/api.server';
import { ListingCard, Grid, Empty, AdBanner } from '~/components/ui';
import { X } from 'lucide-react';
import { CONDITION } from '~/lib/format';
import type { Cat } from '~/components/Shell';
import { Lieu, Select } from '~/components/Select';
import { CHAMPS, SANS_ETAT } from '~/lib/champs';
import { KIND, KINDS } from '~/lib/format';

export async function loader({ request, params }: { request: Request; params: { cat?: string; sub?: string } }) {
  const url = new URL(request.url);
  const q = new URLSearchParams(url.search);
  // Les filtres vides (« Tous », prix non saisi) ne sont pas transmis à l'API
  for (const k of [...q.keys()]) if (!q.get(k)) q.delete(k);
  if (params.cat) q.set('category', params.cat);
  if (params.sub) q.set('sub', params.sub);
  const [r, ads] = await Promise.all([api(request, `/listings?${q}`), params.cat ? api(request, `/ads?placement=category&category=${params.cat}`) : Promise.resolve({ data: { items: [] } } as any)]);
  if (!r.ok) throw data(r.data?.error || 'Recherche impossible', { status: r.status });
  return { ...r.data, params, ads: ads.data.items || [] };
}

export const meta = (args: any) => {
  const { data: d, matches } = args;
  const cats: Cat[] = matches.find((m: any) => m.id === 'root')?.data?.cats || [];
  const c = cats.find((x) => x.slug === d?.params?.cat);
  const s = c?.subs.find((x) => x.slug === d?.params?.sub);
  return [{ title: `${s?.name || c?.name || traduire('Recherche', langueMeta(args))} | Tsena Market` }];
};

export default function Catalog() {
  const { tr } = useTr();
  const { items, total, page, pages, params, ads } = useLoaderData<typeof loader>();
  const { cats } = useRouteLoaderData('root') as { cats: Cat[] };
  const [sp] = useSearchParams();
  const submit = useSubmit();
  const [showFilters, setShowFilters] = useState(false);
  const cat = cats.find((c) => c.slug === params.cat);
  const sub = cat?.subs.find((s) => s.slug === params.sub);
  const title = sub?.name || cat?.name || (sp.get('q') ? tr('Résultats Pour « {get} »', { get: sp.get('q') }) : sp.get('promo') ? tr('Campagnes En Cours') : tr('Tous Les Articles'));
  const champs = CHAMPS[params.cat || sp.get('category') || ''] || [];
  const actifs = [...sp].filter(([k, v]) => v && !['q', 'page', 'sort', 'promo', 'category'].includes(k));
  const sans = (k: string) => { const n = new URLSearchParams(sp); n.delete(k); if (k === 'region') { n.delete('commune'); n.delete('quarter'); } if (k === 'commune') n.delete('quarter'); n.delete('page'); return `?${n}`; };
  const libelle = (k: string, v: string) => (k === 'min' ? tr('Dès {v}', { v }) : k === 'max' ? tr('Jusqu’à {v}', { v }) : k === 'kind' ? tr(KIND[v]) : k === 'condition' ? tr(CONDITION[v]) : tr(v));
  const pageHref = (p: number) => { const n = new URLSearchParams(sp); n.set('page', String(p)); return `?${n}`; };

  return (
    <div className="container-x py-6">
      <nav className="text-xs text-muted mb-2" aria-label={tr('Fil d’Ariane')}>
        <Link prefetch="intent" to="/" className="inline-flex items-center min-h-8 hover:underline">{tr('Accueil')}</Link>
        {cat && <> / <Link prefetch="intent" to={`/c/${cat.slug}`} className="inline-flex items-center min-h-8 hover:underline">{cat.name}</Link></>}
        {sub && <> / <span>{sub.name}</span></>}
      </nav>
      <h1 className="font-display text-[22px] md:text-[28px] font-extrabold text-titre animate-fade-up">{title}</h1>
      <p className="text-sm text-muted mt-1">{tr('{total} article{s}', { total, s: total > 1 ? 's' : '' })}</p>

      {cat && (
        <div className="mt-4 flex gap-2 overflow-x-auto pb-2 -mx-4 px-4 md:mx-0 md:px-0 md:flex-wrap">
          <Link prefetch="intent" to={`/c/${cat.slug}`} className={`chip whitespace-nowrap py-2 px-3 ${!sub ? 'bg-indigo text-white' : 'bg-surf border border-sable-dark text-ink'}`}>{tr('Tout')}</Link>
          {cat.subs.map((s) => (
            <Link prefetch="intent" key={s.slug} to={`/c/${cat.slug}/${s.slug}`} className={`chip whitespace-nowrap py-2 px-3 ${sub?.slug === s.slug ? 'bg-indigo text-white' : 'bg-surf border border-sable-dark text-ink'}`}>{s.name}</Link>
          ))}
        </div>
      )}

      <div className="mt-4 md:mt-6 grid md:grid-cols-[230px_1fr] gap-4 md:gap-8">
        <div>
        <button type="button" onClick={() => setShowFilters(!showFilters)} className="md:hidden btn-ghost btn-sm" aria-expanded={showFilters}><SlidersHorizontal className="size-4" />{tr('Filtres & Tri')}</button>
        {showFilters && <div className="md:hidden fixed inset-0 z-50 bg-indigo/40 animate-[fade-in_.2s_ease-out]" onClick={() => setShowFilters(false)} aria-hidden="true" />}
        <Form method="get" onChange={(e) => submit(e.currentTarget, { preventScrollReset: true })}
          className={`space-y-5 md:mt-0 ${showFilters ? 'fixed md:static inset-x-0 bottom-0 z-50 bg-surf rounded-t-3xl p-5 pb-8 max-h-[80vh] overflow-y-auto sheet-in md:bg-transparent md:p-0 md:rounded-none md:max-h-none' : 'hidden'} md:block`}>
          <div className="md:hidden flex items-center justify-between"><p className="font-display font-semibold text-titre">{tr('Filtres & Tri')}</p><button type="button" onClick={() => setShowFilters(false)} aria-label={tr('Fermer')} className="p-2"><X className="size-5" /></button></div>
          <p className="hidden md:flex font-semibold text-titre items-center gap-2"><SlidersHorizontal className="size-4" />{tr('Filtres')}</p>
          {sp.get('q') && <input type="hidden" name="q" value={sp.get('q')!} />}
          {sp.get('promo') && <input type="hidden" name="promo" value="1" />}
          {!cat && (
            <label className="block"><span className="label">{tr('Catégorie')}</span>
              <Select name="category" defaultValue={sp.get('category') || ''} autoSubmit options={[{ value: '', label: tr('Toutes') }, ...cats.filter((c) => !c.is_shops).map((c) => ({ value: c.slug, label: c.name }))]} />
            </label>
          )}
          <label className="block"><span className="label">{tr('Trier Par')}</span>
            <Select name="sort" defaultValue={sp.get('sort') || 'relevance'} autoSubmit options={[{ value: 'relevance', label: tr('Pertinence') }, { value: 'recent', label: tr('Plus Récents') }, { value: 'price_asc', label: tr('Prix Croissant') }, { value: 'price_desc', label: tr('Prix Décroissant') }]} />
          </label>
          <div><span className="label">{tr('Prix (FCFA)')}</span>
            <div className="flex gap-2">
              <input name="min" type="number" min={0} inputMode="numeric" placeholder={tr('Min')} defaultValue={sp.get('min') || ''} className="input" aria-label={tr('Prix minimum')} />
              <input name="max" type="number" min={0} inputMode="numeric" placeholder={tr('Max')} defaultValue={sp.get('max') || ''} className="input" aria-label={tr('Prix maximum')} />
            </div>
          </div>
          {champs.map((c) => (
            <div key={`${params.cat}-${c.cle}-${sp.get(`attr.${c.cle}`) || ''}`}><span className="label">{tr(c.nom)}</span>
              <Select name={`attr.${c.cle}`} defaultValue={sp.get(`attr.${c.cle}`) || ''} autoSubmit aria-label={tr(c.nom)} options={[{ value: '', label: tr('Tous') }, ...c.valeurs.map((v) => ({ value: v, label: tr(v) }))]} /></div>
          ))}
          <div key={`t-${sp.get('kind') || ''}`}><span className="label">{tr('Vendeur')}</span>
            <Select name="kind" defaultValue={sp.get('kind') || ''} autoSubmit aria-label={tr('Vendeur')} options={[{ value: '', label: tr('Tous') }, ...KINDS.map((k) => ({ value: k, label: tr(KIND[k]) }))]} /></div>
          {!SANS_ETAT.has(params.cat || '') && <label key={`e-${sp.get('condition') || ''}`} className="block"><span className="label">{tr('État')}</span>
            <Select name="condition" defaultValue={sp.get('condition') || ''} autoSubmit options={[{ value: '', label: tr('Tous') }, ...Object.entries(CONDITION).map(([k, v]) => ({ value: k, label: tr(v) }))]} />
          </label>}
          <Lieu key={['region', 'commune', 'quarter'].map((k) => sp.get(k)).join('|')} filtre region={sp.get('region') || ''} commune={sp.get('commune') || ''} quarter={sp.get('quarter') || ''} />
          <noscript><button className="btn-indigo w-full">{tr('Appliquer')}</button></noscript>
          <button type="button" onClick={() => setShowFilters(false)} className="md:hidden btn-primary w-full">{tr('Voir Les {total} Articles', { total })}</button>
        </Form>
        </div>
        <div>
          {actifs.length > 0 && <div className="flex flex-wrap gap-2 mb-5">{actifs.map(([k, v]) => <Link key={k} to={sans(k)} preventScrollReset className="tabchip min-h-11 md:min-h-9" aria-label={tr('Retirer le filtre {v}', { v: libelle(k, v) })}>{libelle(k, v)}<X className="size-3.5" /></Link>)}<Link to={sp.get('q') ? `?q=${encodeURIComponent(sp.get('q')!)}` : '?'} preventScrollReset className="inline-flex items-center min-h-11 md:min-h-9 px-2 text-[13px] font-bold underline">{tr('Tout Effacer')}</Link></div>}
          {ads.length > 0 && <div className="mb-6"><AdBanner ads={ads} /></div>}
          {items.length ? <Grid>{items.map((l: any, i: number) => <ListingCard key={l.id} l={l} i={i} />)}</Grid>
            : <Empty title={tr('Aucun Article Pour Le Moment')} text={tr('Modifiez vos filtres ou revenez bientôt : de nouvelles annonces arrivent chaque jour.')} action={<Link prefetch="intent" to="/ma-boutique/annonces/nouvelle" className="btn-primary">{tr('Poser Une Annonce')}</Link>} />}
          {pages > 1 && (
            <div className="flex justify-center gap-2 mt-8">
              {page > 1 && <Link prefetch="intent" to={pageHref(page - 1)} className="btn-ghost btn-sm">{tr('Précédent')}</Link>}
              <span className="text-sm text-muted self-center">{tr('Page {page} sur {pages}', { page, pages })}</span>
              {page < pages && <Link prefetch="intent" to={pageHref(page + 1)} className="btn-ghost btn-sm">{tr('Suivant')}</Link>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
