// Retour de paiement (Wave, Orange Money) et suivi d'un paiement déclaré
import { titre, useTr } from '~/lib/i18n';
import { Link, useLoaderData, useRevalidator } from 'react-router';
import { useEffect } from 'react';
import { CheckCircle2, Clock, XCircle } from 'lucide-react';
import { apiOrThrow } from '~/lib/api.server';

export const meta = titre('Paiement');
export const loader = ({ request, params }: any) => apiOrThrow(request, `/payments/${params.ref}`);
const NEXT: Record<string, string> = { subscription: '/ma-boutique/abonnement', credits: '/ma-boutique/tsena-ia', featured: '/ma-boutique/visibilite', campaign: '/ma-boutique/visibilite', ad: '/ma-boutique/visibilite' };

export default function Payment() {
  const { tr, fcfa, dateFr } = useTr();
  const { payment: p } = useLoaderData<typeof loader>();
  const rv = useRevalidator();
  useEffect(() => {
    if (p.status !== 'pending' || p.provider === 'manual') return;
    const t = setInterval(() => rv.state === 'idle' && rv.revalidate(), 4000);
    return () => clearInterval(t);
  }, [p.status, p.provider, rv]);
  const S = p.status === 'paid' ? { I: CheckCircle2, c: 'text-ok', t: tr('Paiement Confirmé') }
    : p.status === 'pending' ? { I: Clock, c: 'text-accent', t: p.provider === 'manual' ? tr('Paiement En Cours De Vérification') : tr('En Attente De Confirmation') }
    : { I: XCircle, c: 'text-err', t: tr('Paiement Non Abouti') };
  return (
    <div className="container-x py-12 max-w-lg">
      <div className="card p-8 text-center animate-fade-up">
        <S.I className={`size-16 mx-auto ${S.c} ${p.status === 'paid' ? 'animate-pop' : ''}`} />
        <h1 className="font-display text-2xl font-bold text-titre mt-4">{S.t}</h1>
        <p className="text-muted mt-1">{p.label} · {p.ref}</p>
        <p className="font-display text-2xl font-bold text-accent mt-4">{fcfa(p.total_fcfa)}</p>
        {p.commission_fcfa > 0 && <p className="text-xs text-muted">{tr('dont {commission_fcfa} de commission', { commission_fcfa: fcfa(p.commission_fcfa) })}</p>}
        {p.status === 'pending' && p.provider === 'manual' && <p className="text-sm text-muted mt-4">{tr('L’équipe vérifie votre référence {provider_ref} sur le relevé. Vous recevrez une notification.', { provider_ref: p.provider_ref })}</p>}
        {p.status === 'pending' && p.checkout_url && <a href={p.checkout_url} className="btn-primary mt-5">{tr('Reprendre Le Paiement')}</a>}
        {p.paid_at && <p className="text-sm text-muted mt-3">{tr('Payé le {paid_at}', { paid_at: dateFr(p.paid_at) })}</p>}
        <Link prefetch="intent" to={NEXT[p.purpose]} className="btn-ghost mt-6">{tr('Continuer')}</Link>
      </div>
    </div>
  );
}
