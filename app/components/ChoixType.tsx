// Type de vendeur : boutique fixe, vente en ligne ou particulier. L'adresse n'est obligatoire que pour une boutique fixe.
import { useState } from 'react';
import { useTr } from '~/lib/i18n';
import { KIND, KINDS } from '~/lib/format';
import { Lieu } from './Select';
import { Field, KIND_ICON } from './ui';

const AIDE: Record<string, string> = { fixed: 'Un local où les clients viennent.', online: 'Une activité régulière, sans local ouvert.', individual: 'Quelques articles, de temps en temps.' };
export function ChoixType({ shop = {}, erreur, onChange }: { shop?: any; erreur?: any; onChange?: (k: string) => void }) {
  const { tr } = useTr();
  const [k, setK] = useState<string>(shop.kind || 'online');
  return (
    <>
      <fieldset><legend className="label">{tr('Type De Vendeur')}</legend>
        <div className="grid sm:grid-cols-3 gap-2">{KINDS.map((x) => { const Icon = KIND_ICON[x]; return (
          <label key={x} className={`cursor-pointer rounded border p-3 text-center has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-ok ${k === x ? 'border-accent bg-orange-50' : 'border-line bg-surf hover:border-titre/40'}`}><input type="radio" name="kind" value={x} checked={k === x} onChange={() => { setK(x); onChange?.(x); }} className="sr-only" /><Icon className="size-5 mx-auto text-accent" /><b className="block text-sm text-titre mt-1">{tr(KIND[x])}</b><span className="text-xs text-ink-2">{tr(AIDE[x])}</span></label>
        ); })}</div></fieldset>
      <Lieu region={shop.region || ''} commune={shop.commune || ''} quarter={shop.quarter || ''} />
      <Field label={tr('Adresse')} name="address" defaultValue={shop.address || ''} maxLength={160} required={k === 'fixed'} error={erreur} placeholder={tr('Ex. rue, marché, numéro, repère')} hint={k === 'fixed' ? tr('Affichée sur votre boutique et sur la carte.') : tr('Facultative. Laissez vide si vous vendez depuis votre domicile.')} />
    </>
  );
}
