// « Mes Prix Minimum » : le prix sous lequel l'IA du vendeur ne descend jamais, connu de lui seul
import { titre, useTr } from '~/lib/i18n';
import { Link, useFetcher, useLoaderData } from 'react-router';
import { Lock } from 'lucide-react';
import { api, apiOrThrow, formError } from '~/lib/api.server';
import { img } from '~/lib/format';
import { Empty } from '~/components/ui';

export const handle = { title: 'Mes Prix Minimum' };
export const meta = titre('Mes Prix Minimum');
export const loader = ({ request }: any) => apiOrThrow(request, '/me/ia/floors');
export async function action({ request }: any) {
  const f = await request.formData(), v = String(f.get('floor') || '').trim();
  const r = await api(request, `/me/ia/floors/${f.get('id')}`, { method: 'PUT', json: { floor: v ? Number(v) : null } });
  return r.ok ? { ok: true } : formError(r);
}

export default function Floors() {
  const { tr } = useTr();
  const { items } = useLoaderData<typeof loader>() as any;
  return (
    <div className="space-y-4 max-w-3xl">
      <p className="rounded-xl bg-indigo-50 text-titre text-[13px] p-3 flex gap-2"><Lock className="size-4 shrink-0 mt-0.5" /><span>{tr('Votre IA ne descend jamais en dessous. L’acheteur ne voit pas ce prix. Sans prix minimum, elle garde le prix affiché.')} <Link prefetch="intent" to="/ma-boutique/tsena-ia/commandes" className="underline font-semibold">{tr('Activer Mon IA')}</Link></span></p>
      {items.length ? <ul className="space-y-3">{items.map((l: any) => <Ligne key={l.id} l={l} />)}</ul>
        : <Empty title={tr('Aucune Annonce')} text={tr('Publiez une annonce pour fixer son prix minimum.')} action={<Link to="/ma-boutique/annonces/nouvelle" className="btn-primary">{tr('Nouvelle Annonce')}</Link>} />}
    </div>
  );
}

function Ligne({ l }: { l: any }) {
  const { tr, fcfa, devise } = useTr();
  const f = useFetcher(), r = f.data as any;
  return (
    <li className="card p-4 flex flex-wrap items-center gap-4">
      <img src={img(l.photo)} alt="" className="size-14 rounded-xl object-cover bg-sable-2" loading="lazy" decoding="async" />
      <div className="flex-1 min-w-[150px]"><p className="font-semibold text-sm truncate">{l.title}</p><p className="text-xs text-muted">{tr('Prix affiché : {prix}', { prix: fcfa(l.price_fcfa) })}{l.status === 'paused' ? ` · ${tr('En Pause')}` : ''}</p></div>
      <f.Form method="post" className="flex items-end gap-2 max-sm:w-full">
        <input type="hidden" name="id" value={l.id} />
        <label className="flex-1"><span className="label">{tr('Prix minimum ({devise})', { devise })}</span><input name="floor" type="number" min={1} max={l.price_fcfa} inputMode="numeric" defaultValue={l.floor_fcfa ?? ''} className="input sm:w-40" aria-invalid={!!r?.error} /></label>
        <button className="btn-indigo" disabled={f.state !== 'idle'}>{f.state !== 'idle' ? tr('Un Instant…') : tr('Enregistrer')}</button>
      </f.Form>
      {r?.error ? <p role="alert" className="w-full text-xs text-err">{r.error}</p> : r?.ok && f.state === 'idle' && <p role="status" className="w-full text-xs text-ok">{tr('Enregistré')}</p>}
    </li>
  );
}
