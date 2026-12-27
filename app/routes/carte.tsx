// Carte des boutiques proches : bulles à toucher, type, catégorie, distance et itinéraire
import { titre, useTr } from '~/lib/i18n';
import { Link, useLoaderData, useRouteLoaderData } from 'react-router';
import { useMemo, useState } from 'react';
import { Clock, LocateFixed, MapPin, Navigation, Store, X } from 'lucide-react';
import { api } from '~/lib/api.server';
import { KIND, KINDS } from '~/lib/format';
import { Carte, distance, itineraire } from '~/components/Carte';
import { Select } from '~/components/Select';
import { Provisoire, TypeVendeur } from '~/components/ui';
import type { Cat } from '~/components/Shell';

export const meta = titre('Carte Des Boutiques', 'Les boutiques autour de vous : photo, horaires, distance et itinéraire.');
export async function loader({ request }: any) {
  const r = await api(request, '/shops?map=1');
  return { items: (r.data.items || []) as any[] };
}

export default function CarteDesBoutiques() {
  const { tr, note } = useTr();
  const { items } = useLoaderData<typeof loader>();
  const { cats } = useRouteLoaderData('root') as { cats: Cat[] };
  const [kind, setKind] = useState(''), [cat, setCat] = useState('');
  const [choisi, setChoisi] = useState<string | null>(null);
  const [moi, setMoi] = useState<{ lat: number; lng: number } | null>(null);
  const [avis, setAvis] = useState('');
  const liste = useMemo(() => items.filter((s) => (!kind || s.kind === kind) && (!cat || s.universe_slug === cat)).map((s) => ({ ...s, photo: s.logo || s.banner || '/photos/artisan_stall.webp', km: moi ? distance(moi, s) : null })).sort((a, b) => (a.km ?? 0) - (b.km ?? 0)), [items, kind, cat, moi]);
  const s = liste.find((x) => x.id === choisi);
  const km = (n: number) => (n < 1 ? tr('{n} m', { n: Math.round(n * 100) * 10 }) : tr('{n} km', { n: note(n) }));
  const localiser = () => {
    setAvis('');
    if (!navigator.geolocation) return setAvis('Votre appareil ne donne pas sa position.');
    navigator.geolocation.getCurrentPosition((p) => setMoi({ lat: p.coords.latitude, lng: p.coords.longitude }), () => setAvis('Position refusée ou introuvable. Choisissez une boutique dans la liste.'), { enableHighAccuracy: true, timeout: 10000 });
  };
  const puce = (on: boolean) => `tabchip min-h-11 ${on ? '!bg-indigo !text-white !border-indigo' : ''}`;
  return (
    <div className="container-x py-5 space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div><h1 className="font-display text-[22px] md:text-[28px] font-extrabold text-titre">{tr('Les Boutiques Près De Vous')}</h1><p className="text-sm text-muted">{tr('Votre position reste sur votre appareil, elle ne nous est pas envoyée.')}</p></div>
        <button type="button" onClick={localiser} className="btn-primary"><LocateFixed className="size-4" />{tr('Me Localiser')}</button>
      </div>
      {avis && <p role="status" className="rounded bg-warnf text-warn text-sm p-3">{tr(avis)}</p>}
      <div className="flex flex-wrap gap-2 items-center">
        {['', ...KINDS].map((k) => <button key={k} type="button" aria-pressed={kind === k} onClick={() => setKind(k)} className={puce(kind === k)}>{tr(k ? KIND[k] : 'Toutes')}</button>)}
        <Select value={cat} onChange={setCat} aria-label={tr('Catégorie')} className="w-full sm:w-60" options={[{ value: '', label: tr('Toutes Les Catégories') }, ...cats.filter((c) => !c.is_shops).map((c) => ({ value: c.slug, label: c.name }))]} />
      </div>
      <div className="grid lg:grid-cols-[1fr_360px] gap-4">
        <div className="relative">
          <Carte points={liste} choisi={choisi} onChoisir={setChoisi} moi={moi} className="h-[60vh] min-h-[380px] lg:h-[620px] rounded border border-line" />
          {s && (
            <div className="absolute z-10 left-3 right-3 bottom-8 md:right-auto md:w-[360px] card shadow-2xl p-3 flex gap-3 animate-[dropdown_.18s_ease-out]" role="dialog" aria-label={s.name}>
              <img src={s.photo} alt="" className="size-24 rounded object-cover shrink-0" />
              <div className="min-w-0 flex-1 text-[13px]">
                <b className="block font-display text-[15px] text-titre pr-9 truncate">{s.name}</b>
                <span className="flex flex-wrap gap-1 my-1"><TypeVendeur kind={s.kind} />{s.provisional && <Provisoire />}</span>
                {s.hours && <span className="flex items-center gap-1 text-muted"><Clock className="size-3.5 shrink-0" />{tr(s.hours)}</span>}
                <span className="flex items-center gap-1 text-muted"><MapPin className="size-3.5 shrink-0" /><span className="truncate">{[s.address, s.quarter].filter(Boolean).join(', ')}{s.km != null && ` · ${km(s.km)}`}</span></span>
                <span className="flex gap-2 mt-2"><Link prefetch="intent" to={`/b/${s.slug}`} className="btn-primary btn-sm flex-1"><Store className="size-4" />{tr('Voir')}</Link><a href={itineraire(s)} target="_blank" rel="noopener" className="btn-ghost btn-sm flex-1"><Navigation className="size-4" />{tr('Y Aller')}</a></span>
              </div>
              <button type="button" onClick={() => setChoisi(null)} aria-label={tr('Fermer')} className="absolute top-0 right-0 size-11 flex items-center justify-center"><X className="size-4" /></button>
            </div>
          )}
        </div>
        <ul className="lg:h-[620px] lg:overflow-y-auto space-y-2" aria-label={tr('Boutiques')}>
          {liste.map((x) => (
            <li key={x.id}><button type="button" onClick={() => setChoisi(x.id)} aria-pressed={x.id === choisi} className={`w-full card p-2.5 flex items-center gap-3 text-left hover:border-accent ${x.id === choisi ? 'border-accent' : ''}`}>
              <img src={x.photo} alt="" loading="lazy" className="size-14 rounded object-cover shrink-0" /><span className="min-w-0 flex-1 text-[13px] text-muted"><b className="block text-sm text-titre truncate">{x.name}</b><span className="block truncate">{[tr(KIND[x.kind]), x.quarter].filter(Boolean).join(' · ')}</span>{x.provisional && <Provisoire className="mt-1" />}</span>{x.km != null && <b className="text-[13px] text-accent whitespace-nowrap">{km(x.km)}</b>}</button></li>
          ))}
          {!liste.length && <li className="card p-5 text-sm text-muted text-center">{tr('Aucune boutique ne correspond à ce choix.')}</li>}
        </ul>
      </div>
      <div className="card p-4 flex flex-wrap items-center gap-3 text-sm"><MapPin className="size-5 text-accent" /><p className="flex-1 min-w-[220px]">{tr('Vous avez un commerce ? Nzela Maps prépare aussi votre fiche sur les cartes que vos clients utilisent déjà.')}</p><Link prefetch="intent" to="/vendre" className="btn-primary">{tr('Ouvrir Ma Boutique')}</Link><a href="https://nzela.asv-senegal.sn/" target="_blank" rel="noopener" className="btn-ghost">{tr('Découvrir Nzela Maps')}</a></div>
    </div>
  );
}
