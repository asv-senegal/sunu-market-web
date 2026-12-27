// Choix du pays et de la langue : un marché séparé par pays
import { useState } from 'react';
import { useLoaderData } from 'react-router';
import { Clock, Globe, Search, Store } from 'lucide-react';
import { titre, useTr } from '~/lib/i18n';
import { getPays } from '~/lib/zone.server';
import { adresseMarche, Code } from '~/components/Pays';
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
          <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-x-4 gap-y-1 text-sm text-ink-2">
            {bientot.map((z) => <li key={z.code} className="flex items-center gap-2 min-h-9 min-w-0"><Globe className="size-4 text-muted shrink-0" /><span className="truncate" title={nomPays(z)}>{nomPays(z)}</span></li>)}
          </ul>
        ) : <p className="text-sm text-muted">{tr('Aucun pays ne porte ce nom.')}</p>}
      </section>
    </div>
  );
}
