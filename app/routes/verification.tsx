// Étapes 2 et 3 : vérification d'identité obligatoire (pas de « Plus tard »)
import { titre, useTr } from '~/lib/i18n';
import { Form, Link, useActionData, useLoaderData, useNavigation, redirect } from 'react-router';
import { useEffect, useRef, useState } from 'react';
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
  if (!r.ok) return { ...formError(r), photo: { photo_document: 'document', photo_selfie: 'selfie' }[r.data?.code as string] };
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
        <p className="text-sm text-muted">{tr('Dossier envoyé le {submitted_at}. Nous vérifions vos documents. La réponse arrive dans vos notifications.', { submitted_at: dateFr(v.last.submitted_at) })}</p>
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
          <Tile n={1} icon={IdCard} name="document" label={tr('Pièce D’Identité')} hint={tr('Recto lisible, sans reflet')} preview={doc} onPick={setDoc} refaire={a?.photo === 'document'} />
          <Tile n={2} icon={ScanFace} name="selfie" label={tr('Selfie En Direct')} hint={tr('Visage de face, bien éclairé')} preview={selfie} onPick={setSelfie} refaire={a?.photo === 'selfie'} capture="user" />
        </div>
        <p className="rounded-xl bg-indigo-50 text-titre text-[13px] p-3 flex gap-2"><ShieldCheck className="size-4 shrink-0 mt-0.5" />{tr('Documents consultés uniquement par l’équipe de vérification et jamais montrés aux autres membres. Chaque consultation est journalisée ; les images sont supprimées dès la décision (loi n° 2008-12, CDP).')}</p>
        <button className="btn-primary w-full h-12 press shadow-[0_8px_20px_-10px_rgb(201_67_16/.8)]" disabled={busy || !doc || !selfie}>
          <Camera className="size-4" />{busy ? tr('Envoi…') : !doc ? tr('Ajoutez Votre Pièce') : !selfie ? tr('Prenez Votre Selfie') : tr('Envoyer Pour Vérification')}</button>
      </Form>
    </AuthFrame>
  );
}

function Tile({ n, icon: Icon, name, label, hint, preview, onPick, refaire, capture }: any) {
  const { tr } = useTr();
  const champ = useRef<HTMLInputElement>(null);
  const [camera, setCamera] = useState(false);
  const [change, setChange] = useState(false);
  useEffect(() => { if (refaire) setChange(false); }, [refaire]);
  const arefaire = refaire && !change;
  const choisir = (f?: File) => { onPick((avant: string | null) => { if (avant) URL.revokeObjectURL(avant); return f ? URL.createObjectURL(f) : null; }); setChange(true); };
  return (
    <div className={`relative rounded-2xl border-2 transition-colors ${arefaire ? 'border-err bg-errf/40' : preview ? 'border-turquoise bg-surf' : 'border-dashed border-orange/50 bg-orange-50/30 hover:border-orange'}`}>
      <label className="block cursor-pointer p-3 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent rounded-2xl" onClick={(e) => {
        // Selfie en direct : la caméra s'ouvre dans la page ; sans caméra, on choisit une photo
        if (capture && navigator.mediaDevices?.getUserMedia && e.target !== champ.current) { e.preventDefault(); setCamera(true); }
      }}>
        <span className="flex items-start justify-between gap-1"><span className="text-[13px] font-semibold text-ink leading-tight">{n}. {label} <span className="text-accent" aria-hidden="true">*</span></span>
          <span className={`chip text-[12px] ${arefaire ? 'bg-errf text-err' : preview ? 'bg-turquoise-50 text-ok' : 'bg-orange-50 text-accent-d'}`}>{arefaire ? tr('À Refaire') : preview ? tr('✓ Reçue') : tr('À Faire')}</span></span>
        <span className="mt-2 block aspect-[4/3] rounded-xl overflow-hidden bg-sable-2">
          {preview ? <img src={preview} alt="" className="size-full object-cover" decoding="async" />
            : <span className="size-full flex flex-col items-center justify-center gap-1 text-accent"><Icon className="size-7" /><span className="text-[12px] font-medium text-center px-2">{hint}</span></span>}
        </span>
        <input ref={champ} type="file" name={name} accept="image/jpeg,image/png,image/webp" capture={capture} required className="sr-only" onChange={(e) => choisir(e.target.files?.[0])} />
      </label>
      {camera && <FenetreCamera onClose={() => setCamera(false)} onFile={() => { setCamera(false); champ.current?.click(); }} onPhoto={(f) => {
        const t = new DataTransfer(); t.items.add(f); champ.current!.files = t.files; choisir(f); setCamera(false);
      }} />}
    </div>
  );
}

// Fenêtre de la caméra : image en miroir, une photo, ou le choix d'un fichier si l'accès est refusé
function FenetreCamera({ onPhoto, onFile, onClose }: { onPhoto: (f: File) => void; onFile: () => void; onClose: () => void }) {
  const { tr } = useTr();
  const boite = useRef<HTMLDialogElement>(null), video = useRef<HTMLVideoElement>(null);
  const [etat, setEtat] = useState<'ouvre' | 'pret' | 'refus'>('ouvre');
  useEffect(() => {
    let flux: MediaStream | null = null, fini = false;
    boite.current?.showModal();
    navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 960 } }, audio: false })
      .then((s) => { if (fini) { s.getTracks().forEach((t) => t.stop()); return; } flux = s; if (video.current) { video.current.srcObject = s; video.current.play().catch(() => {}); } })
      .catch(() => { if (!fini) setEtat('refus'); });
    return () => { fini = true; flux?.getTracks().forEach((t) => t.stop()); };
  }, []);
  const prendre = () => {
    const v = video.current!; const c = document.createElement('canvas'); c.width = v.videoWidth; c.height = v.videoHeight;
    c.getContext('2d')!.drawImage(v, 0, 0);
    c.toBlob((b) => b && onPhoto(new File([b], 'selfie.jpg', { type: 'image/jpeg' })), 'image/jpeg', 0.92);
  };
  return (
    <dialog ref={boite} onClose={onClose} aria-label={tr('Selfie En Direct')} className="m-auto w-[min(92vw,440px)] rounded-2xl bg-surf text-ink p-4 backdrop:bg-black/60">
      <p className="font-display font-semibold text-ink">{tr('Selfie En Direct')}</p>
      <p className="text-[13px] text-muted mt-1">{etat === 'refus' ? tr('La caméra n’est pas accessible. Autorisez-la dans votre navigateur, ou choisissez une photo.') : tr('Regardez la caméra, le visage au centre, sans lunettes de soleil.')}</p>
      {etat !== 'refus' && <video ref={video} playsInline muted onLoadedData={() => setEtat('pret')} className="mt-3 w-full aspect-[4/3] rounded-xl bg-black object-cover -scale-x-100" />}
      <div className="flex flex-wrap gap-2 mt-4">
        {etat === 'refus' ? <button type="button" onClick={onFile} className="btn-primary flex-1">{tr('Choisir Une Photo')}</button>
          : <button type="button" onClick={prendre} disabled={etat !== 'pret'} className="btn-primary flex-1"><Camera className="size-4" />{etat === 'pret' ? tr('Prendre La Photo') : tr('Un Instant…')}</button>}
        <button type="button" onClick={onClose} className="btn-ghost">{tr('Annuler')}</button>
      </div>
    </dialog>
  );
}
