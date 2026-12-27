// P31 : annonces signalées, boutiques, catégories, articles interdits
import { useTr } from '~/lib/i18n';
import { Form, Link, useLoaderData, useSearchParams, useActionData } from 'react-router';
import { Megaphone, EyeOff, Eye, Plus, Ban, Trash2, TriangleAlert, Clock } from 'lucide-react';
import { useState } from 'react';
import { api, apiOrThrow } from '~/lib/api.server';
import { img, REPORT_REASON } from '~/lib/format';
import { Alert, Seg } from '~/components/ui';

export const handle = { title: 'Annonces & Boutiques' };
export async function loader({ request }: any) {
  const url = new URL(request.url);
  const vue = url.searchParams.get('vue') || 'signalees';
  const q = url.searchParams.get('q') || '';
  const out: any = { vue, q };
  if (vue === 'signalees' || vue === 'toutes') { const r = await apiOrThrow(request, `/admin/listings?${vue === 'signalees' ? 'flagged=1&' : ''}${q ? `q=${encodeURIComponent(q)}` : ''}`); out.items = r.items; out.stats = r.stats; }
  if (vue === 'boutiques') out.shops = (await apiOrThrow(request, '/admin/shops')).items;
  if (vue === 'categories') out.cats = (await apiOrThrow(request, '/admin/categories')).items;
  if (vue === 'interdits') { const s = await api(request, '/admin/settings'); out.prohibited = s.ok ? s.data.items.find((x: any) => x.key === 'prohibited_items')?.value : null; out.canEdit = s.ok; }
  return out;
}
export async function action({ request }: any) {
  const f = await request.formData();
  const i = f.get('intent');
  let r: any;
  if (i === 'remove') r = await api(request, `/admin/listings/${f.get('id')}/remove`, { json: { reason: f.get('reason') } });
  if (i === 'shop') r = await api(request, `/admin/shops/${f.get('id')}/status`, { json: { status: f.get('status'), reason: f.get('reason') } });
  if (i === 'sub') r = await api(request, `/admin/subcategories/${f.get('id')}`, { method: 'PATCH', json: { hidden: f.get('hidden') === '1' } });
  if (i === 'rename') r = await api(request, `/admin/subcategories/${f.get('id')}`, { method: 'PATCH', json: { name: f.get('name') } });
  if (i === 'addsub') r = await api(request, `/admin/categories/${f.get('id')}/subcategories`, { json: { name: f.get('name') } });
  if (i === 'prohibited') r = await api(request, '/admin/settings/prohibited_items', { method: 'PATCH', json: { value: String(f.get('items')).split('\n').map((x) => x.trim()).filter(Boolean) } });
  return r && !r.ok ? { error: r.data.error } : { ok: true };
}
const TABS = [['signalees', 'Annonces Signalées'], ['toutes', 'Toutes Les Annonces'], ['boutiques', 'Boutiques'], ['categories', 'Catégories (12)'], ['interdits', 'Articles Interdits']];

export default function AdminListings() {
  const { tr } = useTr();
  const d = useLoaderData<typeof loader>();
  const a = useActionData<typeof action>() as any;
  const [sp] = useSearchParams();
  return (
    <>
      {a?.error && <div className="mb-4"><Alert>{a.error}</Alert></div>}
      <Seg className="mb-4 max-w-full overflow-x-auto no-scrollbar" items={TABS.map(([k, l]) => ({ label: k === 'signalees' && d.items && d.vue === k ? `${tr(l)} (${d.items.length})` : tr(l), to: `?vue=${k}`, on: d.vue === k }))} />
      {d.items && (
        <>
          {d.vue === 'toutes' && <Form className="mb-3"><input type="hidden" name="vue" value="toutes" /><input name="q" defaultValue={d.q} placeholder={tr('Rechercher une annonce ou une boutique…')} className="input max-w-sm" /></Form>}
          <div className="card tbl-box">
            <table className="tbl tbl-wide">
              <thead><tr><th>{tr('Annonce')}</th><th>{tr('Catégorie')}</th><th>{tr('Motif Principal')}</th><th className="num">{tr('Signalements')}</th><th>{tr('État')}</th><th className="num">{tr('Décision')}</th></tr></thead>
              <tbody>
                {d.items.length === 0 && <tr><td colSpan={6}>{tr('Aucune annonce à examiner.')}</td></tr>}
                {d.items.map((l: any, i: number) => <Row key={l.id} l={l} i={i} />)}
              </tbody>
            </table>
          </div>
          {d.stats && (
            <div className="grid sm:grid-cols-3 gap-3 mt-4">
              {[[Trash2, 'bg-errf text-err', d.stats.removed_month, tr('Annonces retirées ce mois')], [TriangleAlert, 'bg-warnf text-warn', d.stats.warned_month, tr('Commerçants avertis ce mois')],
                [Clock, 'bg-indigo-50 text-titre', d.stats.avg_hours != null ? `${d.stats.avg_hours} h` : '–', tr('Délai moyen de traitement (30 jours)')]].map(([I, tone, v, l]: any) => (
                <div key={l} className="card p-4 flex items-center gap-3" data-reveal=""><span className={`size-11 rounded-xl flex items-center justify-center ${tone}`}><I className="size-5" /></span>
                  <div><p className="font-display text-xl font-semibold text-ink">{v}</p><p className="text-xs text-muted">{l}</p></div></div>
              ))}
            </div>
          )}
        </>
      )}
      {d.shops && (
        <div className="card tbl-box animate-fade-up">
          <table className="tbl tbl-wide">
            <thead><tr><th>{tr('Boutique')}</th><th>{tr('Commerçant')}</th><th>{tr('Abonnement')}</th><th className="num">{tr('Annonces')}</th><th className="num">{tr('Signalements')}</th><th className="num">{tr('Action')}</th></tr></thead>
            <tbody>
              {d.shops.map((s: any) => (
                <tr key={s.id}><td data-main=""><Link prefetch="intent" to={`/b/${s.slug}`} className="font-semibold hover:underline">{s.name}</Link><p className="text-xs text-muted">{s.quarter}</p></td><td data-label={tr('Commerçant')}>{s.owner}</td>
                  <td data-label={tr('Abonnement')}>{s.subscription ? tr('{split} jusqu’au {split2}', { split: s.subscription.split(':')[0] === 'trial' ? tr('Essai') : tr('Annuel'), split2: s.subscription.split(':')[1] }) : <span className="text-err">{tr('Expiré')}</span>}</td>
                  <td data-label={tr('Annonces')} className="num">{s.listings}</td><td data-label={tr('Signalements')} className="num">{s.reports}</td>
                  <td data-act=""><Form method="post" className="flex items-center gap-1"><input type="hidden" name="intent" value="shop" /><input type="hidden" name="id" value={s.id} /><input type="hidden" name="status" value={s.status === 'active' ? 'suspended' : 'active'} />
                    <input name="reason" required minLength={3} placeholder={tr('Motif')} className="input h-9 w-36 text-[13px]" /><button className={`btn-sm btn ${s.status === 'active' ? 'bg-red-700 text-white' : 'btn-primary'}`}>{s.status === 'active' ? tr('Suspendre') : tr('Réactiver')}</button></Form></td></tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {d.cats && (
        <div className="grid lg:grid-cols-2 gap-4">
          {d.cats.map((c: any, i: number) => (
            <div key={c.id} className="card p-4" data-reveal="" style={{ '--d': `${(i % 4) * 60}ms` } as React.CSSProperties}>
              <p className="font-display font-semibold text-ink mb-2">{c.name} <span className="text-xs text-muted font-normal">{tr('{length} sous-catégories', { length: c.subs.length })}</span></p>
              <ul className="divide-y divide-sable-dark text-sm">
                {c.subs.map((s: any) => (
                  <li key={s.id} className={`py-2 flex items-center gap-2 ${s.hidden ? 'opacity-50' : ''}`}>
                    <Form method="post" className="flex-1 min-w-0 flex gap-1"><input type="hidden" name="intent" value="rename" /><input type="hidden" name="id" value={s.id} />
                      <input name="name" defaultValue={s.name} className="flex-1 min-w-0 bg-transparent border-b border-transparent focus:border-turquoise outline-none" aria-label={tr('Nom de la sous-catégorie')} /></Form>
                    <span className="text-[12px] text-muted shrink-0">{s.source}</span><span className="text-xs text-muted w-8 text-right">{s.listings}</span>
                    <Form method="post"><input type="hidden" name="intent" value="sub" /><input type="hidden" name="id" value={s.id} /><input type="hidden" name="hidden" value={s.hidden ? '0' : '1'} />
                      <button className="p-1 text-muted hover:text-titre" aria-label={s.hidden ? tr('Afficher') : tr('Masquer')}>{s.hidden ? <Eye className="size-4" /> : <EyeOff className="size-4" />}</button></Form>
                  </li>
                ))}
              </ul>
              <Form method="post" className="flex gap-2 mt-2"><input type="hidden" name="intent" value="addsub" /><input type="hidden" name="id" value={c.id} />
                <input name="name" required minLength={2} placeholder={tr('Nouvelle sous-catégorie')} className="input h-9 text-[13px]" /><button className="btn-ghost btn-sm shrink-0" aria-label={tr('Ajouter la sous-catégorie')}><Plus className="size-3.5" /></button></Form>
            </div>
          ))}
        </div>
      )}
      {d.vue === 'interdits' && (
        <Form method="post" className="card p-5 max-w-xl space-y-3 animate-fade-up">
          <input type="hidden" name="intent" value="prohibited" />
          <p className="font-display font-semibold text-ink flex items-center gap-2"><Ban className="size-4 text-err" />{tr('Articles Interdits')}</p>
          <p className="text-xs text-muted">{tr('Un article par ligne. Cette liste guide la modération humaine et la modération automatique de Tsena IA. À faire valider par un juriste.')}</p>
          <textarea name="items" rows={8} defaultValue={(d.prohibited || []).join('\n')} className="input h-auto py-2" disabled={!d.canEdit} />
          {d.canEdit ? <button className="btn-indigo btn-sm">{tr('Enregistrer')}</button> : <p className="text-xs text-muted">{tr('Modification réservée à l’administrateur.')}</p>}
          {a?.ok && <Alert tone="success">{tr('Liste enregistrée.')}</Alert>}
        </Form>
      )}
    </>
  );
}

const STATE: Record<string, [string, string]> = { active: ['En Ligne', 'bg-turquoise-50 text-ok'], removed: ['Retirée', 'bg-errf text-err'], paused: ['En Pause', 'bg-sable-2 text-ink-2'], sold: ['Vendue', 'bg-indigo-50 text-titre'], draft: ['Brouillon', 'bg-sable-2 text-ink-2'] };
function Row({ l, i }: { l: any; i: number }) {
  const { tr } = useTr();
  const [remove, setRemove] = useState(false);
  const st = l.open_reports && l.status === 'active' ? [tr('À Examiner'), 'bg-warnf text-warn'] : STATE[l.status] || [l.status, 'bg-sable-2'];
  return (
    <tr data-reveal="">
      <td data-main=""><div className="flex items-center gap-3"><img src={img(l.photo)} alt="" className="size-11 shrink-0 rounded-lg object-cover bg-sable-2" loading="lazy" decoding="async" />
        <div className="min-w-0"><Link prefetch="intent" to={`/a/${l.id}`} className="font-semibold hover:underline line-clamp-2">{l.title}</Link><p className="text-xs text-muted flex items-center gap-1">{l.shop_name}{l.featured && <Megaphone className="size-3 text-titre" aria-label={tr('Mis en avant')} />}</p></div></div></td>
      <td data-label={tr('Catégorie')} className="text-muted">{l.category} / {l.sub}</td>
      <td data-label={tr('Motif Principal')}>{l.top_reason ? tr(REPORT_REASON[l.top_reason]) || l.top_reason : <span className="text-muted">–</span>}</td>
      <td data-label={tr('Signalements')} className="num font-semibold">{l.open_reports || 0}</td>
      <td data-label={tr('État')}><span className={`chip ${st[1]}`}>{tr(st[0])}</span></td>
      <td data-act=""><div className="flex items-center gap-1">
        {l.status !== 'removed' && (remove ? (
          <Form method="post" className="flex gap-1"><input type="hidden" name="intent" value="remove" /><input type="hidden" name="id" value={l.id} />
            <input name="reason" required minLength={3} autoFocus placeholder={tr('Motif du retrait')} className="input h-9 w-40 text-[13px]" /><button className="btn-sm btn bg-red-700 text-white">{tr('Confirmer')}</button></Form>
        ) : <button onClick={() => setRemove(true)} className="btn-sm btn border border-err/40 bg-surf text-err hover:bg-errf">{tr('Retirer')}</button>)}
        {l.report_id && !remove && <Link prefetch="intent" to={`/admin/signalements/${l.report_id}`} className="btn-ghost btn-sm">{tr('Classer')}</Link>}
      </div></td>
    </tr>
  );
}
