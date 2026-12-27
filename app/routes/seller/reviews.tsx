// Avis Clients : notes reçues par la boutique, répartition, points forts, acheteurs à noter en retour
import { titre, useTr } from '~/lib/i18n';
import { Link, useLoaderData } from 'react-router';
import { Star } from 'lucide-react';
import { apiOrThrow } from '~/lib/api.server';
import { ReviewsBlock } from '~/components/ui';

export const meta = titre('Avis Clients');
export const handle = { title: 'Avis Clients' };
export const loader = ({ request }: any) => apiOrThrow(request, '/me/reviews');

export default function Reviews() {
  const { tr } = useTr();
  const d = useLoaderData<typeof loader>();
  return (
    <div className="space-y-5">
      <section className="card p-5">
        <h2 className="font-display font-semibold text-ink flex items-center gap-2"><Star className="size-5 text-accent" />{tr('Acheteurs À Noter')}</h2>
        <p className="text-xs text-muted mt-0.5">{tr('Les deux avis s’ouvrent ensemble, dès que chacun a noté, ou après 14 jours.')}</p>
        {d.toReview.length ? (
          <ul className="divide-y divide-line mt-2">
            {d.toReview.map((o: any) => (
              <li key={o.id} className="flex items-center gap-3 py-3 text-sm">
                <span className="flex-1 min-w-0"><b>{o.first_name} {o.last_name[0]}.</b> <span className="text-muted">· {o.ref}, {o.title_snapshot}</span>{o.received && <span className="block text-xs text-ok font-semibold">{tr('Vous a déjà noté')}</span>}</span>
                <Link prefetch="intent" to={`/commandes/${o.id}/avis`} className="btn btn-sm bg-indigo-50 text-titre hover:bg-indigo-100"><Star className="size-3.5" />{tr('Noter')}</Link>
              </li>
            ))}
          </ul>
        ) : <p className="text-sm text-muted mt-2">{tr('Aucun acheteur en attente de note.')}</p>}
      </section>
      <ReviewsBlock d={d} empty={tr('Pas Encore D’Avis')} />
    </div>
  );
}
