// Profil d'un acheteur, visible par les vendeurs qui échangent avec ce membre
import { useLoaderData } from 'react-router';
import { BadgeCheck, Calendar, ShoppingBag } from 'lucide-react';
import { apiOrThrow } from '~/lib/api.server';
import { dateFr } from '~/lib/format';
import { Auvent, ReviewsBlock } from '~/components/ui';

export const meta = ({ data: d }: any) => [{ title: `${d?.member?.name || 'Membre'} | Tsena Market` }];
export const loader = ({ request, params }: any) => apiOrThrow(request, `/members/${params.id}`);

export default function Member() {
  const d = useLoaderData<typeof loader>();
  const m = d.member;
  return (
    <>
      <div className="card overflow-hidden text-center pb-6 flex flex-col items-center gap-2">
        <Auvent className="w-full mb-3" />
        <span className="size-16 rounded-full bg-indigo text-white font-display font-bold text-xl flex items-center justify-center">{m.name[0]}</span>
        <h1 className="font-display text-[22px] font-extrabold text-titre">{m.name}</h1>
        {m.verified && <span className="chip bg-turquoise-50 text-ok rounded-lg"><BadgeCheck className="size-3.5" />Compte Vérifié</span>}
        <p className="text-sm text-muted flex flex-wrap justify-center gap-x-5 gap-y-1"><span className="flex items-center gap-1"><Calendar className="size-4" />Membre depuis le {dateFr(m.created_at)}</span><span className="flex items-center gap-1"><ShoppingBag className="size-4" />{m.purchases} achat{m.purchases > 1 ? 's' : ''} terminé{m.purchases > 1 ? 's' : ''}</span></p>
      </div>
      <h2 className="font-display text-lg font-extrabold text-titre">Avis Des Vendeurs</h2>
      <ReviewsBlock d={d} empty="Pas Encore D’Avis Comme Acheteur" />
    </>
  );
}
