// Choix du pays et de la langue : un marché séparé par pays
import { useState, type ReactNode } from 'react';
import { useLoaderData } from 'react-router';
import { ChevronDown, Clock, Search, Store } from 'lucide-react';
import { titre, useTr } from '~/lib/i18n';
import { getPays } from '~/lib/zone.server';
import { adresseMarche, Code } from '~/components/Pays';
import { Drapeau } from '~/components/Drapeau';
import { parRegion } from '~/lib/regions';
import { BlockTitle, PageTitle } from '~/components/ui';

export const meta = titre('Pays & Langue', 'Choisissez votre marché et votre langue. Chaque pays a ses vendeurs, ses annonces et ses moyens de paiement.');
export const loader = () => getPays();

const sansAccent = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export default function Countries() {
  const { tr, langue, zone, nomPays } = useTr();
  const { items } = useLoaderData<typeof loader>();
  const [q, setQ] = useState('');
  const tri = [...items].sort((a, b) => nomPays(a).localeCompare(nomPays(b), langue));
  const ouverts = tri.filter((z) => z.state === 'open');
  const bientot = tri.filter((z) => z.state !== 'open' && (!q || sansAccent(`${z.name} ${z.nameEn} ${z.code}`).includes(sansAccent(q.trim()))));
  const groupes = parRegion(bientot, langue);
  return (
    <div className="container-x py-6 md:py-8 space-y-8">
      <PageTitle title={tr('Pays & Langue')} sub={tr('Un marché séparé par pays : ses vendeurs, ses annonces, sa monnaie et ses moyens de paiement.')} />
      <section>
        <BlockTitle icon={Store} title={tr('Marchés Ouverts')} />
        <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {ouverts.map((z) => (
            <li key={z.code} className={`card p-5 text-center flex flex-col items-center gap-2 ${z.code === zone.code ? 'border-accent' : ''}`}>
              <Code code={z.code} /><h3 className="font-display font-bold text-[15px] text-titre">{nomPays(z)}</h3>
              <p className="text-[13px] text-muted">{z.dialCode} · {['XOF', 'XAF'].includes(z.currency) ? 'FCFA' : z.currency}</p>
              <div className="mt-auto pt-2 flex gap-2">
                {([['fr', 'Français'], ['en', 'English']] as const).map(([l, nom]) => {
                  const ici = z.code === zone.code && l === langue;
                  return <a key={l} href={adresseMarche(z, l)} lang={l} hrefLang={l} aria-current={ici ? 'true' : undefined} className={ici ? 'btn-indigo' : 'btn-ghost'}>{nom}</a>;
                })}
              </div>
            </li>
          ))}
        </ul>
      </section>
      <section>
        <BlockTitle icon={Clock} title={tr('Bientôt Disponible')} />
        <label className="relative block max-w-sm mb-4"><Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted" />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} className="input pl-9" placeholder={tr('Chercher un pays')} aria-label={tr('Chercher un pays')} /></label>
        {bientot.length ? (
          <div className="space-y-6">
            {([[1, 'Les Premiers Pays'], [2, 'Le Reste De L’Afrique'], [3, 'Le Monde']] as const).map(([n, t]) => { const g = groupes.filter((x) => x.niveau === n); return g.length > 0 && (
              <div key={n}><h3 className="font-display font-extrabold text-titre mb-3">{tr(t)}</h3>
                <div className="grid lg:grid-cols-2 gap-4 items-start">{g.map((x) => <Region key={x.nom + !!q} nom={x.nom} nombre={x.pays.length} ouvert={n < 3 || !!q}>
                  <ul className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 text-sm text-ink-2">{x.pays.map((z) => <li key={z.code} className="flex items-center gap-2 min-h-9 min-w-0"><Drapeau code={z.code} /><span className="truncate" title={nomPays(z)}>{nomPays(z)}</span></li>)}</ul></Region>)}</div></div>
            ); })}
          </div>
        ) : <p className="text-sm text-muted">{tr('Aucun pays ne porte ce nom.')}</p>}
      </section>
    </div>
  );
}

function Region({ nom, nombre, ouvert, children }: { nom: string; nombre: number; ouvert: boolean; children: ReactNode }) {
  const { tr } = useTr();
  return <details open={ouvert} className="card p-4 group"><summary className="min-h-9 flex items-center justify-between gap-3 cursor-pointer list-none [&::-webkit-details-marker]:hidden"><b className="text-sm text-titre">{tr(nom)}</b><span className="flex items-center gap-2 text-[13px] text-muted">{tr('{n} pays', { n: nombre })}<ChevronDown className="size-4 transition-transform group-open:rotate-180" /></span></summary><div className="pt-2">{children}</div></details>;
}
