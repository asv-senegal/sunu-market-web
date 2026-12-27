// File de vérification : décision humaine, images supprimées après décision
import { useTr } from '~/lib/i18n';
import { useHref, Form, useActionData, useLoaderData, useNavigation, useSearchParams, Link } from 'react-router';
import { useState } from 'react';
import { Sparkles, Lock, Check, X, RefreshCw, TriangleAlert, IdCard, ScanFace, Eye } from 'lucide-react';
import { api, apiOrThrow } from '~/lib/api.server';
import { Alert, Empty, Seg } from '~/components/ui';

export const handle = { title: 'Vérifications D’Identité' };
export async function loader({ request }: any) {
  const st = new URL(request.url).searchParams.get('statut') || 'pending';
  return { ...(await apiOrThrow(request, `/admin/verifications?status=${st}`)), st };
}
export async function action({ request }: any) {
  const f = await request.formData();
  const r = await api(request, `/admin/verifications/${f.get('id')}/decision`, { json: { decision: f.get('decision'), reason: f.get('reason') || undefined } });
  return r.ok ? null : { error: r.data.error };
}
const DOC: Record<string, string> = { cni: 'Carte D’Identité', passport: 'Passeport', residence: 'Carte De Séjour' };

const wait = (d: string) => { const m = Math.round((Date.now() - new Date(d).getTime()) / 6e4); return m < 60 ? `${m} min` : m < 1440 ? `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}` : `${Math.floor(m / 1440)} j`; };
const ini = (v: any) => `${v.first_name[0]}${v.last_name[0]}`.toUpperCase();

export default function Verifications() {
  const { tr } = useTr();
  const { items, st } = useLoaderData<typeof loader>();
  const [sp] = useSearchParams();
  const v = items.find((x: any) => x.id === sp.get('id')) || items[0];
  return (
    <div className="grid lg:grid-cols-[250px_1fr] xl:grid-cols-[250px_1fr_300px] gap-4 items-start">
      <aside className="card p-3 lg:sticky lg:top-24">
        <div className="flex items-center justify-between px-2 pt-1 pb-2"><h2 className="font-display font-semibold text-ink">{tr('File D’Attente')}</h2>{st === 'pending' && <span className="chip bg-orange-50 text-accent-d">{items.length}</span>}</div>
        <Seg className="w-full mb-2 [&>*]:flex-1 [&>*]:px-1.5 [&>*]:text-xs" items={[['pending', tr('En Attente')], ['approved', tr('Validées')], ['rejected', tr('Refusées')]].map(([k, l]) => ({ label: l, to: `?statut=${k}`, on: st === k }))} />
        <ul className="space-y-1 max-h-[60vh] overflow-y-auto">
          {items.map((x: any) => (
            <li key={x.id}><Link prefetch="intent" to={`?statut=${st}&id=${x.id}`} replace preventScrollReset
              className={`flex items-center gap-2 p-2 rounded-xl transition-colors ${x.id === v?.id ? 'bg-orange-50/70 ring-1 ring-orange/25' : 'hover:bg-sable'}`}>
              <span className="size-8 rounded-full bg-sable-2 text-titre text-[12px] font-bold flex items-center justify-center shrink-0">{ini(x)}</span>
              <span className="flex-1 min-w-0"><b className="block text-[13px] truncate">{x.first_name} {x.last_name[0]}.</b><span className="block text-[12px] text-muted truncate">{x.quarter || tr('Dakar')}</span></span>
              <span className="text-[12px] text-muted whitespace-nowrap">{wait(x.submitted_at)}</span>
            </Link></li>
          ))}
          {!items.length && <li className="text-sm text-muted p-4 text-center">{tr('Aucun dossier.')}</li>}
        </ul>
      </aside>
      {v ? <Dossier key={v.id} v={v} /> : <div className="xl:col-span-2"><Empty title={tr('Aucun Dossier')} text={tr('La file est vide.')} /></div>}
    </div>
  );
}

function Dossier({ v }: { v: any }) {
  const { tr, dateFr, timeFr } = useTr();
  const racine = useHref('/').replace(/\/?$/, '/');
  const [mode, setMode] = useState<null | 'reject' | 'resubmit'>(null);
  const busy = useNavigation().state === 'submitting';
  const a = useActionData<typeof action>() as { error?: string } | null; // refus de l'API (ex. motif manquant)
  // Avis du service de vérification, quand il est activé ; sinon l'équipe contrôle elle-même
  const c = v.auto_checks || {};
  const avis = (l: string, k: string): [string, any, boolean | null] => [l, c[k] == null ? tr('À contrôler') : c[k] ? tr('Oui') : tr('À revoir'), c[k] ?? null];
  const checks: [string, any, boolean | null][] = [
    avis(tr('Pièce authentique et lisible'), 'document'), avis(tr('Nom identique à l’inscription'), 'nom'), avis(tr('Pièce jamais utilisée'), 'unique'),
    avis(tr('Personne présente devant la caméra'), 'vivant'), avis(tr('Visage identique à la pièce'), 'visage'),
    [tr('Numéro confirmé par SMS'), v.phone_verified ? tr('Oui') : tr('Non'), !!v.phone_verified],
    [tr('Type de pièce déclaré'), tr(DOC[v.doc_type]), true],
  ];
  return (
    <>
      <div className="card p-5 space-y-4 animate-fade-up">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div><p className="font-display font-semibold text-lg text-ink">{v.first_name} {v.last_name[0]}.</p>
            <p className="text-xs text-muted">{tr('Dossier VER-{toUpperCase}, {doc_type}, envoyé le {submitted_at} à {submitted_at2}', { toUpperCase: v.id.slice(0, 4).toUpperCase(), doc_type: tr(DOC[v.doc_type]), submitted_at: dateFr(v.submitted_at), submitted_at2: timeFr(v.submitted_at) })}</p></div>
          {v.status === 'pending' ? <span className="chip bg-orange-50 text-accent-d"><Lock className="size-3" />{tr('Inscription Bloquée Jusqu’à Décision')}</span>
            : <span className={`chip ${v.status === 'approved' ? 'bg-turquoise-50 text-ok' : 'bg-errf text-err'}`}>{tr('{status} le {decided_at}', { status: v.status === 'approved' ? tr('Validé') : tr('Refusé'), decided_at: dateFr(v.decided_at) })}</span>}
        </div>
        {v.has_files ? (
          <div className="grid grid-cols-[1.4fr_1fr] gap-3">
            {['document', 'selfie'].map((k) => (
              <figure key={k}><img src={`${racine}kyc/${v.id}/${k}`} alt={k === 'document' ? tr('Pièce d’identité') : tr('Selfie en direct')} className="w-full aspect-[4/3] object-cover rounded-xl bg-sable-2" loading="lazy" decoding="async" />
                <figcaption className="text-xs text-muted mt-1 flex items-center gap-1">{k === 'document' ? <IdCard className="size-3.5" /> : <ScanFace className="size-3.5" />}{tr('{k}, affichage journalisé', { k: k === 'document' ? tr('Pièce d’identité') : tr('Selfie en direct') })}</figcaption></figure>
            ))}
          </div>
        ) : <p className="rounded-xl bg-sable p-4 text-sm text-muted">{tr('Images supprimées après la décision (minimisation des données).')}</p>}
        <p className="rounded-xl bg-indigo-50 text-titre text-[13px] p-3 flex gap-2"><Lock className="size-4 shrink-0 mt-0.5" />{tr('Accès réservé aux modérateurs habilités, chaque affichage est inscrit au journal d’audit. Images supprimées dès la décision (loi n° 2008-12).')}</p>
      </div>
      <div className="space-y-4 lg:col-span-2 xl:col-span-1">
        <div className="card p-5" data-reveal="">
          <h3 className="font-display font-semibold text-ink mb-2">{tr('Contrôles Automatiques')}</h3>
          <ul className="divide-y divide-line text-[13px]">
            {checks.map(([l, val, ok]) => (
              <li key={l} className="flex items-center gap-2 py-3">{ok === false ? <TriangleAlert className="size-4 text-warn" /> : ok == null ? <Eye className="size-4 text-muted" /> : <Check className="size-4 text-ok" />}<span className="flex-1 text-ink-2">{l}</span>
                <b className={ok === false ? 'text-warn' : ok == null ? 'text-muted' : 'text-ok'}>{val}</b></li>
            ))}
          </ul>
          <p className="text-[12px] text-muted mt-2 flex gap-1"><Sparkles className="size-3.5 shrink-0 mt-0.5" />{v.auto_status === 'waiting' ? tr('Contrôle automatique en cours.') : c.indisponible ? tr('Le service de vérification n’a pas répondu : décidez à la main.') : v.auto_status ? tr('Avis du service de vérification.') : tr('Contrôle automatique inactif : comparez la pièce et le selfie.')}</p>
        </div>
        {v.status === 'pending' && (
          <Form method="post" className="card p-5 space-y-2.5" data-reveal="">
            <h3 className="font-display font-semibold text-ink mb-1">{tr('Décision')}</h3>
            {a?.error && <Alert>{a.error}</Alert>}
            <input type="hidden" name="id" value={v.id} />
            <button name="decision" value="approved" className="btn w-full bg-turquoise text-white hover:bg-turquoise/90 press" disabled={busy}><Check className="size-4" />{tr('Valider Le Compte')}</button>
            {mode ? (
              <div className="space-y-2 animate-slide-down">
                <input name="reason" required autoFocus defaultValue={mode === 'resubmit' ? tr('Nouveau document demandé : ') : ''} placeholder={tr('Motif (ex. photo illisible)')} className="input" />
                <button name="decision" value="rejected" className="btn w-full bg-red-700 text-white press" disabled={busy}>{mode === 'resubmit' ? tr('Envoyer La Demande') : tr('Confirmer Le Refus')}</button>
                <button type="button" onClick={() => setMode(null)} className="text-xs text-muted w-full">{tr('Annuler')}</button>
              </div>
            ) : (
              <>
                <button type="button" onClick={() => setMode('resubmit')} className="btn-ghost w-full"><RefreshCw className="size-4" />{tr('Demander Un Nouveau Document')}</button>
                <button type="button" onClick={() => setMode('reject')} className="btn w-full border border-err/40 bg-surf text-err hover:bg-errf"><X className="size-4" />{tr('Refuser Avec Motif')}</button>
              </>
            )}
            <p className="text-[12px] text-muted pt-1">{tr('La décision est humaine. Les contrôles automatiques ne sont qu’un avis.')}</p>
          </Form>
        )}
      </div>
    </>
  );
}
