// P21 : Mes Annonces, filtres et suggestions Tsena IA soumises à accord
import { titre, useTr } from '~/lib/i18n';
import { Form, Link, useLoaderData, useSearchParams, useNavigation, useActionData } from 'react-router';
import { Megaphone, Sparkles, Check, X, Plus, MoreHorizontal, Pause, Play, Trash2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { api, apiOrThrow, idemOf, newIdem } from '~/lib/api.server';
import { img } from '~/lib/format';
import { Alert, Empty, Seg } from '~/components/ui';
import { stagger } from '~/components/motion';

export const meta = titre('Mes Annonces');
export const handle = { title: 'Mes Annonces' };
export const loader = async ({ request }: any) => ({ ...(await apiOrThrow(request, '/me/shop/listings')), idem: newIdem() });
export async function action({ request }: any) {
  const f = await request.formData();
  const id = f.get('id'); const intent = f.get('intent');
  if (intent === 'delete') await api(request, `/listings/${id}`, { method: 'DELETE' });
  else if (intent === 'improve') { const r = await api(request, `/me/smia/listings/${id}/improve`, { method: 'POST', idem: idemOf(f) }); if (!r.ok) return { error: r.data.error }; return { info: r.data.action.status === 'done' ? 'Tsena IA a mis à jour le texte (niveau Délégué Encadré).' : 'Proposition de Tsena IA prête : validez-la ci-dessous.' }; }
  else if (intent === 'approve' || intent === 'reject') await api(request, `/me/smia/actions/${id}/${intent}`, { method: 'POST' });
  else { const r = await api(request, `/listings/${id}`, { method: 'PATCH', json: { status: f.get('status'), ...(f.get('priceFcfa') && { priceFcfa: Number(f.get('priceFcfa')) }) } }); if (!r.ok) return { error: r.data.error }; }
  return null;
}
const ST: Record<string, [string, string]> = { active: ['En Ligne', 'bg-turquoise-50 text-ok'], paused: ['En Pause', 'bg-sable-dark text-muted'], sold: ['Vendue', 'bg-indigo-50 text-titre'], draft: ['Brouillon', 'bg-orange-50 text-accent-d'] };
const TABS: [string, string, (l: any) => boolean][] = [['toutes', 'Toutes', () => true], ['en-ligne', 'En Ligne', (l) => l.status === 'active'], ['stock-bas', 'Stock Bas', (l) => l.status === 'active' && l.stock <= 3], ['brouillons', 'Brouillons', (l) => l.status === 'draft']];

export default function MyListings() {
  const { tr, fcfa } = useTr();
  const { items, pendingSuggestions, idem } = useLoaderData<typeof loader>();
  const a = useActionData<typeof action>() as any;
  const [sp] = useSearchParams();
  const q = (sp.get('q') || '').toLowerCase();
  const tab = TABS.find(([k]) => k === (sp.get('vue') || sp.get('filtre'))) || TABS[0];
  const list = items.filter(tab[2]).filter((l: any) => !q || `${l.title} ${l.category} ${l.sub}`.toLowerCase().includes(q));
  const byId = Object.fromEntries(items.map((l: any) => [l.id, l]));
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Seg items={TABS.map(([k, l, fn]) => ({ label: `${tr(l)} (${items.filter(fn).length})`, to: `?vue=${k}`, on: tab[0] === k }))} className="max-w-full overflow-x-auto no-scrollbar" />
        <Link prefetch="intent" to="/ma-boutique/annonces/nouvelle" className="btn-primary h-11 md:h-10 press shadow-[0_6px_16px_-8px_rgb(201_67_16/.7)]"><Plus className="size-4" />{tr('Poser Une Annonce')}</Link>
      </div>
      {q && <p className="text-sm text-muted">{tr('Résultats pour « {get} » : {length}', { get: sp.get('q'), length: list.length })} <Link to="?" className="text-accent font-semibold ml-2">{tr('Effacer')}</Link></p>}
      {a?.error && <Alert>{a.error}</Alert>}
      {a?.info && <Alert tone="success">{a.info}</Alert>}
      {list.length ? (
        <div className="card tbl-box">
          <table className="tbl tbl-wide">
            <thead>
              <tr><th>{tr('Annonce')}</th><th className="num">{tr('Prix')}</th><th className="num">{tr('Stock')}</th>
                <th>{tr('État')}</th><th>{tr('Visibilité')}</th><th className="num">{tr('Vues')}</th><th className="num">{tr('Actions')}</th></tr>
            </thead>
            <tbody>
              {list.map((l: any, i: number) => {
                const days = l.featured && l.featured_until ? Math.max(1, Math.ceil((new Date(l.featured_until).getTime() - Date.now()) / 864e5)) : 0;
                const low = l.status === 'active' && l.stock <= 3;
                return (
                  <tr key={l.id} {...stagger(i, 30)}>
                    <td data-main=""><div className="flex items-center gap-3">
                      <img src={img(l.photo)} alt="" className="size-12 shrink-0 rounded-[10px] object-cover bg-sable-2" loading="lazy" decoding="async" />
                      <div className="min-w-0"><Link prefetch="intent" to={`/a/${l.id}`} className="font-semibold text-ink hover:underline line-clamp-2">{l.title}</Link><p className="text-xs text-muted">{l.category} / {l.sub}</p></div>
                    </div></td>
                    <td data-label={tr('Prix')} className="num font-semibold">{l.price_to_confirm ? (
                      <Form method="post" className="flex gap-1.5 justify-end"><input type="hidden" name="id" value={l.id} /><input type="hidden" name="status" value="active" />
                        <input name="priceFcfa" type="number" min={1} required className="input h-9 w-28" placeholder={tr('Prix à fixer')} aria-label={tr('Prix en {devise}')} />
                        <button className="btn-primary btn-sm" aria-label={tr('Fixer Le Prix & Remettre En Ligne')} title={tr('Fixer Le Prix & Remettre En Ligne')}><Play className="size-3.5" /></button></Form>
                    ) : fcfa(l.price_fcfa)}</td>
                    <td data-label={tr('Stock')} className={`num ${low ? 'text-accent font-semibold' : ''}`}>{l.stock}</td>
                    <td data-label={tr('État')}><span className={`chip ${low ? 'bg-errf text-err' : ST[l.status][1]}`}>{low ? tr('Stock Bas') : tr(ST[l.status][0])}</span></td>
                    <td data-label={tr('Visibilité')}>{l.featured ? <span className="chip bg-indigo text-white"><Megaphone className="size-3" />{tr('Mis En Avant, {days} jour{s}', { days, s: days > 1 ? 's' : '' })}</span> : <span className="text-muted">{tr('Standard')}</span>}</td>
                    <td data-label={tr('Vues')} className="num">{l.views}</td>
                    <td data-act=""><div className="flex items-center gap-1">
                      {l.status === 'active' && <Link prefetch="intent" to={`/ma-boutique/visibilite?annonce=${l.id}`} className="btn btn-sm bg-indigo-50 text-titre hover:bg-indigo-100"><Megaphone className="size-3.5" />{tr('Mettre En Avant')}</Link>}
                      <RowMenu l={l} idem={`${idem}-${l.id}`} />
                    </div></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : <Empty title={tr('Aucune Annonce Ici')} text={tr('Publiez un article : il apparaîtra dans le catalogue.')} action={<Link prefetch="intent" to="/ma-boutique/annonces/nouvelle" className="btn-primary">{tr('Poser Une Annonce')}</Link>} />}
      {pendingSuggestions.map((s: any) => (
        <div key={s.id} className="rounded-2xl bg-indigo-50 border border-indigo-100 p-4 flex flex-wrap items-center gap-3 animate-fade-up">
          <Sparkles className="size-5 text-titre shrink-0" />
          <div className="flex-1 min-w-[240px] text-[13px] text-ink-2"><b className="text-ink">{tr('Suggestion de Tsena IA')}</b> {tr('pour « {title} » : {title2}', { title: byId[s.listing_id]?.title, title2: s.payload.title })}
            {s.payload.description && <span className="block text-muted line-clamp-2 mt-0.5">{s.payload.description}</span>}
            <span className="block text-[12px] text-muted mt-0.5">{tr('Rien ne sera modifié sans votre accord.')}</span></div>
          <Form method="post" className="flex gap-2"><input type="hidden" name="id" value={s.id} />
            <button name="intent" value="approve" className="btn-indigo btn-sm"><Check className="size-3.5" />{tr('Appliquer')}</button>
            <button name="intent" value="reject" className="btn-ghost btn-sm"><X className="size-3.5" />{tr('Refuser')}</button>
          </Form>
        </div>
      ))}
    </div>
  );
}

// Menu « … » d'une annonce : Tsena IA, pause, vendue, suppression (confirmation en deux temps)
function RowMenu({ l, idem }: { l: any; idem: string }) {
  const { tr } = useTr();
  const [open, setOpen] = useState(false);
  const [confirmDel, setConfirmDel] = useState(false);
  const busy = useNavigation().state === 'submitting';
  // Fermeture au clic à l'extérieur ou avec Échap
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const out = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('pointerdown', out); document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('pointerdown', out); document.removeEventListener('keydown', esc); };
  }, [open]);
  const item = 'w-full flex items-center gap-2 px-3 py-2 rounded-lg text-left text-[13px] hover:bg-sable';
  return (
    <div ref={box} className="relative ml-auto">
      <button type="button" onClick={() => { setOpen(!open); setConfirmDel(false); }} className="size-11 md:size-9 rounded-lg border border-line hover:bg-sable flex items-center justify-center text-ink-2" aria-label={tr('Plus d’actions')} aria-expanded={open}><MoreHorizontal className="size-4" /></button>
      {open && (
        <>
          <Form method="post" className="absolute right-0 top-full mt-1 z-50 w-60 max-w-[80vw] card p-2 shadow-xl animate-[dropdown_.16s_ease-out]" onSubmit={() => setOpen(false)}>
            <input type="hidden" name="id" value={l.id} /><input type="hidden" name="idem" value={idem} />
            <button name="intent" value="improve" className={`${item} text-ok`} disabled={busy}><Sparkles className="size-4" />{tr('Améliorer Avec Tsena IA')}</button>
            {l.status === 'active' && <button name="status" value="paused" className={item}><Pause className="size-4" />{tr('Mettre En Pause')}</button>}
            {l.status !== 'active' && !l.price_to_confirm && <button name="status" value="active" className={item}><Play className="size-4" />{l.status === 'draft' ? tr('Publier') : tr('Remettre en ligne')}</button>}
            {!['sold', 'draft'].includes(l.status) && <button name="status" value="sold" className={item}><Check className="size-4" />{tr('Marquer Comme Vendue')}</button>}
            {confirmDel
              ? <button name="intent" value="delete" className={`${item} bg-errf text-err font-semibold`}><Trash2 className="size-4" />{tr('Confirmer La Suppression')}</button>
              : <button type="button" onClick={() => setConfirmDel(true)} className={`${item} text-err`}><Trash2 className="size-4" />{tr('Supprimer')}</button>}
          </Form>
        </>
      )}
    </div>
  );
}
