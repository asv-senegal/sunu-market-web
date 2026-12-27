// Étapes 2 et 3 : vérification d'identité obligatoire (pas de « Plus tard »)
import { titre, useTr } from '~/lib/i18n';
import { Form, Link, useActionData, useLoaderData, useNavigation, redirect } from 'react-router';
import { useState } from 'react';
import { IdCard, Camera, Clock, BadgeCheck, ShieldCheck, XCircle, Lock, Gift, ScanFace } from 'lucide-react';
import { api, requireMe, formError } from '~/lib/api.server';
import { Alert } from '~/components/ui';
import { AuthFrame } from './_auth';
import { Select } from '~/components/Select';

export const meta = titre('Vérification');

export async function loader({ request }: any) {
  const me = await requireMe(request, { verified: false });
  const v = await api(request, '/me/verification');
  return { me, v: v.data };
}

export async function action({ request }: any) {
  const form = await request.formData();
  const r = await api(request, '/me/verification', { form });
  if (!r.ok) return formError(r);
  return redirect('/verification');
}

export default function Verification() {
  const { tr, dateFr } = useTr();
  const { me, v } = useLoaderData<typeof loader>();
  const a = useActionData<typeof action>() as any;
  const busy = useNavigation().state === 'submitting';
  const [doc, setDoc] = useState<string | null>(null);
  const [selfie, setSelfie] = useState<string | null>(null);
  const status = v.status;

  if (status === 'verified') {
    return (
      <AuthFrame step={3} title={tr('Compte Vérifié')} image="baskets_stack" caption={tr('Bienvenue dans le centre commercial en ligne.')}>
        <span className="size-14 rounded-2xl bg-turquoise-50 text-ok flex items-center justify-center"><BadgeCheck className="size-7" /></span>
        <p className="mt-4 text-ink-2">{tr('Bienvenue {firstName} ! Vous pouvez acheter, échanger dans Tsena Chat et ouvrir votre boutique avec 14 jours d’essai gratuit.', { firstName: me.user.firstName })}</p>
        <div className="flex flex-wrap gap-3 mt-6"><Link prefetch="intent" to="/ma-boutique" className="btn-primary h-12 px-5">{tr('Ouvrir Ma Boutique')}</Link><Link prefetch="intent" to="/" className="btn-ghost h-12 px-5">{tr('Découvrir')}</Link></div>
      </AuthFrame>
    );
  }
  if (status === 'pending') {
    return (
      <AuthFrame step={3} title={tr('Votre Compte Est En Cours De Validation')} image="baskets_stack" caption={tr('Pendant ce temps, découvrez les boutiques vérifiées.')}>
        <span className="size-14 rounded-2xl bg-turquoise-50 text-ok flex items-center justify-center -mt-2 mb-4"><Clock className="size-7" /></span>
        <p className="text-sm text-muted">{tr('Dossier envoyé le {submitted_at}. Un modérateur vérifie vos documents ; vous recevez un SMS dès la validation.', { submitted_at: dateFr(v.last.submitted_at) })}</p>
        <div className="mt-5 rounded-2xl bg-warnf p-4 flex gap-3 text-warn"><Gift className="size-5 shrink-0" />
          <div><p className="font-semibold text-sm">{tr('14 Jours D’Essai Gratuit')}</p><p className="text-[13px]">{tr('Dès la validation. Ensuite, abonnement annuel de {abonnement} pour garder votre boutique active. Acheter reste gratuit.')}</p></div></div>
        <div className="flex flex-wrap gap-3 mt-6"><Link prefetch="intent" to="/recherche" className="btn-primary h-12 px-5">{tr('Explorer Le Catalogue')}</Link><Link prefetch="intent" to="/pages/abonnement" className="btn-ghost h-12 px-5">{tr('Voir L’Abonnement')}</Link></div>
      </AuthFrame>
    );
  }
  return (
    <AuthFrame step={2} title={tr('Vérification D’Identité & Faciale')} image="tailor_sewing" caption={tr('Une vérification unique pour un marché de confiance.')}>
      {status === 'rejected' && <div className="mb-4"><Alert><span className="inline-flex items-center gap-1 font-semibold"><XCircle className="size-4" />{tr('Dossier refusé')}</span> {tr(': {reason}. Vous pouvez en soumettre un nouveau.', { reason: v.last?.reason })}</Alert></div>}
      <Form method="post" encType="multipart/form-data" className="space-y-4">
        <p className="rounded-xl bg-orange-50 text-accent-d text-[13px] p-3 flex gap-2"><Lock className="size-4 shrink-0 mt-0.5" /><span><b>{tr('Étape obligatoire.')}</b> {tr('Sans pièce d’identité et selfie validés, le compte n’est pas activé.')}</span></p>
        {a?.error && <Alert>{a.error}</Alert>}
        <label className="block"><span className="label">{tr('Type de pièce')}</span>
          <Select name="docType" defaultValue="cni" options={[{ value: 'cni', label: tr('Carte D’Identité CEDEAO') }, { value: 'passport', label: tr('Passeport') }, { value: 'residence', label: tr('Carte De Séjour') }]} />
        </label>
        <div className="grid grid-cols-2 gap-3">
          <Tile n={1} icon={IdCard} name="document" label={tr('Pièce D’Identité')} hint={tr('Recto lisible, sans reflet')} preview={doc} onPick={setDoc} />
          <Tile n={2} icon={ScanFace} name="selfie" label={tr('Selfie En Direct')} hint={tr('Visage de face, bien éclairé')} preview={selfie} onPick={setSelfie} capture="user" />
        </div>
        <p className="rounded-xl bg-indigo-50 text-titre text-[13px] p-3 flex gap-2"><ShieldCheck className="size-4 shrink-0 mt-0.5" />{tr('Documents consultés uniquement par l’équipe de vérification et jamais montrés aux autres membres. Chaque consultation est journalisée ; les images sont supprimées dès la décision (loi n° 2008-12, CDP).')}</p>
        <button className="btn-primary w-full h-12 press shadow-[0_8px_20px_-10px_rgb(201_67_16/.8)]" disabled={busy || !doc || !selfie}>
          <Camera className="size-4" />{busy ? tr('Envoi…') : !doc ? tr('Ajoutez Votre Pièce') : !selfie ? tr('Prenez Votre Selfie') : tr('Envoyer Pour Vérification')}</button>
      </Form>
    </AuthFrame>
  );
}

function Tile({ n, icon: Icon, name, label, hint, preview, onPick, capture }: any) {
  const { tr } = useTr();
  return (
    <label className={`block cursor-pointer rounded-2xl p-3 border-2 transition-colors ${preview ? 'border-turquoise bg-surf' : 'border-dashed border-orange/50 bg-orange-50/30 hover:border-orange'}`}>
      <span className="flex items-start justify-between gap-1"><span className="text-[13px] font-semibold text-ink leading-tight">{n}. {label}</span>
        <span className={`chip text-[12px] ${preview ? 'bg-turquoise-50 text-ok' : 'bg-orange-50 text-accent-d'}`}>{preview ? tr('✓ Reçue') : tr('À Faire')}</span></span>
      <span className="mt-2 block aspect-[4/3] rounded-xl overflow-hidden bg-sable-2">
        {preview ? <img src={preview} alt="" className="size-full object-cover" loading="lazy" decoding="async" />
          : <span className="size-full flex flex-col items-center justify-center gap-1 text-accent"><Icon className="size-7" /><span className="text-[12px] font-medium text-center px-2">{hint}</span></span>}
      </span>
      <input type="file" name={name} accept="image/jpeg,image/png,image/webp" capture={capture} required className="sr-only"
        onChange={(e) => { const f = e.target.files?.[0]; onPick(f ? URL.createObjectURL(f) : null); }} />
    </label>
  );
}
