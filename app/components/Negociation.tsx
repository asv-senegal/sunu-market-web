// Négociations de Tsena IA : prix trouvé, accord des deux membres, arrêt. Le même bloc sert dans la discussion et dans « Tsena IA ».
import { Link, useFetcher } from 'react-router';
import { BadgeCheck, Check, CircleHelp, Coins, Handshake, Hourglass, MessageCircle, Sparkles, X } from 'lucide-react';
import { useTr } from '~/lib/i18n';
import { DELIVERY, PAY, img } from '~/lib/format';
import { Alert, Seg } from './ui';
import { Select } from './Select';

/** Onglets de l'espace « Tsena IA » d'un membre. */
export function OngletsIA({ on }: { on: 'acheter' | 'vendre' | 'credits' }) {
  const { tr } = useTr();
  return <Seg className="w-full sm:w-fit [&>*]:flex-1 sm:[&>*]:flex-none" items={[
    { label: tr('J’achète'), to: '/compte/tsena-ia', on: on === 'acheter' }, { label: tr('Je vends'), to: '/compte/tsena-ia?vue=vendre', on: on === 'vendre' },
    { label: tr('Mes crédits'), to: '/compte/credits', on: on === 'credits' }]} />;
}

/** Coût affiché avant chaque action de l'IA ; propose la recharge quand le solde ne suffit pas. */
export function CoutIA({ texte, manque }: { texte: string; manque: boolean }) {
  const { tr } = useTr();
  return <p className="text-xs text-muted flex flex-wrap items-center gap-x-2 gap-y-1"><Coins className="size-3.5" />{texte}
    {manque && <Link prefetch="intent" to="/compte/credits" className="font-semibold text-accent underline underline-offset-2">{tr('Crédits insuffisants, recharger')}</Link>}</p>;
}

const ETAT: Record<string, [string, string]> = {
  running: ['En Cours', 'bg-indigo-50 text-titre'], agreed: ['Prix Trouvé', 'bg-orange-50 text-accent-d'], confirmed: ['Accord Conclu', 'bg-turquoise-50 text-ok'],
  no_deal: ['Sans Accord', 'bg-sable-2 text-muted'], declined: ['Refusée', 'bg-sable-2 text-muted'], stopped: ['Arrêtée', 'bg-sable-2 text-muted'],
};
export const EtatNego = ({ n }: { n: any }) => { const { tr } = useTr(); const [l, c] = ETAT[n.status] || ETAT.running; return <span className={`chip ${c}`}>{tr(l)}</span>; };

/** Négociation ouverte : en cours, ou prix à confirmer par chaque membre. */
export function Accord({ n, idem, compact = false }: { n: any; idem: string; compact?: boolean }) {
  const { tr, fcfa } = useTr();
  const f = useFetcher();
  const busy = f.state !== 'idle', err = (f.data as any)?.error, acheteur = n.role === 'buyer', gain = n.asking - (n.price ?? n.asking);
  const choix = (o: string[], noms: Record<string, string>) => o.map((value) => ({ value, label: tr(noms[value]) }));
  if (n.status === 'running') return (
    <f.Form method="post" action="/compte/tsena-ia" className="flex flex-wrap items-center gap-3 rounded-xl bg-turquoise-50 px-3 py-2">
      <input type="hidden" name="id" value={n.id} />
      <span className="flex-1 min-w-[200px] text-[13px] text-ok flex items-center gap-2"><Hourglass className="size-4 shrink-0" />
        {acheteur && n.turn === 'seller' ? tr('Votre IA a fait une offre. Elle attend la réponse du vendeur.') : acheteur ? tr('Votre IA négocie. Votre budget reste secret : {budget}.', { budget: n.budget ? fcfa(n.budget) : '' }) : tr('L’IA de l’acheteur vous propose un prix. Répondez, ou laissez votre IA répondre.')}</span>
      {acheteur && <button name="intent" value="decline" className="btn-ghost btn-sm" disabled={busy}><X className="size-3.5" />{tr('Arrêter')}</button>}
      {err && <p role="alert" className="w-full text-xs text-err">{tr(err)}</p>}
    </f.Form>
  );
  if (n.status !== 'agreed') return null;
  return (
    <f.Form method="post" action="/compte/tsena-ia" className={compact ? 'space-y-3' : 'card p-4 space-y-3 border-turquoise/40'}>
      <input type="hidden" name="id" value={n.id} /><input type="hidden" name="idem" value={idem} />
      <div className="flex gap-3">
        <BadgeCheck className="size-5 text-ok shrink-0 mt-0.5" />
        <div className="min-w-0"><p className="font-semibold text-sm text-ink">{tr('Accord à {prix}', { prix: fcfa(n.price) })}</p>
          <p className="text-[13px] text-muted">{gain > 0 ? (acheteur ? tr('Prix affiché : {prix}. Vous économisez {gain}.', { prix: fcfa(n.asking), gain: fcfa(gain) }) : tr('Prix affiché : {prix}, soit {gain} de moins.', { prix: fcfa(n.asking), gain: fcfa(gain) })) : tr('C’est le prix affiché.')}</p></div>
      </div>
      {n.myOk ? <Alert tone="success">{acheteur ? tr('Vous avez accepté. Nous attendons l’accord du vendeur.') : tr('Vous avez accepté. Nous attendons l’accord de l’acheteur.')}</Alert> : (
        <>
          {n.theirOk && <p className="text-[13px] font-semibold text-ok flex items-center gap-1"><Check className="size-4" />{acheteur ? tr('Le vendeur est d’accord.') : tr('L’acheteur est d’accord.')}</p>}
          {acheteur && (
            <div className="grid sm:grid-cols-2 gap-3">
              <div><span className="label">{tr('Remise')}<span className="text-accent" aria-hidden="true"> *</span></span><Select name="deliveryMode" aria-label={tr('Remise')} required defaultValue={n.delivery[0]} options={choix(n.delivery, DELIVERY)} /></div>
              <div><span className="label">{tr('Paiement')}<span className="text-accent" aria-hidden="true"> *</span></span><Select name="payMethod" aria-label={tr('Paiement')} required defaultValue={n.payMethods[0]} options={choix(n.payMethods, PAY)} /></div>
            </div>
          )}
          <p className="text-xs text-muted">{tr('Rien n’est commandé sans l’accord des deux membres. Le paiement se fait directement entre vous.')}</p>
        </>
      )}
      <div className="flex flex-wrap gap-2">
        {!n.myOk && <button name="intent" value="agree" className="btn-primary press max-sm:flex-1" disabled={busy}><Handshake className="size-4" />{acheteur ? tr('Accepter & Commander') : tr('Accepter Ce Prix')}</button>}
        <button name="intent" value="decline" className="btn-ghost max-sm:flex-1" disabled={busy}><X className="size-4" />{n.myOk ? tr('Annuler') : tr('Refuser')}</button>
      </div>
      {err && <p role="alert" className="text-xs text-err">{tr(err)}</p>}
    </f.Form>
  );
}

/** Une négociation dans une liste : article, prix, état, et l'accord à donner. */
export function LigneNego({ n, idem }: { n: any; idem: string }) {
  const { tr, fcfa, ago } = useTr();
  return (
    <li className="card p-4 space-y-3">
      <div className="flex items-center gap-3">
        <img src={img(n.photo)} alt="" className="size-14 rounded-xl object-cover bg-sable-2 shrink-0" loading="lazy" decoding="async" />
        <div className="flex-1 min-w-0"><p className="font-semibold text-sm text-ink truncate">{n.title}</p>
          <p className="text-xs text-muted truncate" suppressHydrationWarning>{[n.role === 'buyer' ? n.shop : null, fcfa(n.asking), ago(n.createdAt)].filter(Boolean).join(' · ')}</p></div>
        <EtatNego n={n} />
      </div>
      <Accord n={n} idem={idem} compact />
      {n.status === 'no_deal' && n.role === 'buyer' && <p className="text-[13px] text-ink-2 flex gap-2"><CircleHelp className="size-4 text-accent shrink-0 mt-0.5" />{tr('Pas d’accord dans votre budget. Votre IA s’arrête là.')}</p>}
      {n.status === 'confirmed' && <p className="text-[13px] text-ok font-semibold flex items-center gap-1"><Sparkles className="size-4" />{tr('Conclu à {prix}.', { prix: fcfa(n.price) })}</p>}
      <div className="flex flex-wrap gap-2">
        {n.orderId && <Link prefetch="intent" to={n.role === 'buyer' ? `/commandes/${n.orderId}` : '/ma-boutique/commandes'} className="btn-indigo btn-sm">{tr('Suivre La Commande')}</Link>}
        <Link prefetch="intent" to={`/messages/${n.conversationId}`} className="btn-ghost btn-sm"><MessageCircle className="size-3.5" />{tr('Voir La Discussion')}</Link>
      </div>
    </li>
  );
}
