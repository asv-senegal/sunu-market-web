// Zones de livraison d'une boutique : une ligne par zone, avec son prix et son délai
import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useTr } from '~/lib/i18n';

type Z = { zone: string; price: number | string; delay: string };
export function ZonesLivraison({ defaut }: { defaut: Z[] }) {
  const { tr, devise } = useTr();
  const [z, setZ] = useState<(Z & { k: number })[]>(defaut.map((x, k) => ({ ...x, k })));
  const maj = (k: number, p: Partial<Z>) => setZ(z.map((x) => (x.k === k ? { ...x, ...p } : x)));
  return (
    <fieldset className="space-y-2">
      <legend className="label">{tr('Zones de livraison')}</legend>
      <input type="hidden" name="deliveryZones" value={JSON.stringify(z.filter((x) => x.zone.trim().length > 1).map(({ zone, price, delay }) => ({ zone, price: Number(price) || 0, delay })))} />
      {z.map((x) => (
        <div key={x.k} className="grid grid-cols-[1fr_1fr_44px] sm:grid-cols-[1.4fr_1fr_1fr_44px] gap-2">
          <input value={x.zone} onChange={(e) => maj(x.k, { zone: e.target.value })} maxLength={60} className="input max-sm:col-span-3" aria-label={tr('Zone')} placeholder={tr('Ex. Dakar Plateau')} />
          <input value={x.price} onChange={(e) => maj(x.k, { price: e.target.value })} type="number" min={0} max={1000000} inputMode="numeric" className="input" aria-label={tr('Prix ({devise})', { devise })} placeholder={tr('Prix ({devise})', { devise })} />
          <input value={x.delay} onChange={(e) => maj(x.k, { delay: e.target.value })} maxLength={40} className="input" aria-label={tr('Délai')} placeholder={tr('Ex. 24 h')} />
          <button type="button" onClick={() => setZ(z.filter((y) => y.k !== x.k))} aria-label={tr('Retirer cette zone')} className="size-11 rounded border border-line flex items-center justify-center text-err"><Trash2 className="size-4" /></button>
        </div>
      ))}
      {z.length < 12 && <button type="button" onClick={() => setZ([...z, { zone: '', price: '', delay: '', k: Date.now() }])} className="btn-ghost btn-sm"><Plus className="size-4" />{tr('Ajouter Une Zone')}</button>}
    </fieldset>
  );
}
