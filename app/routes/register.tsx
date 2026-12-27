// P08 : inscription, étape 1 sur 3, avec confirmation du numéro par code SMS
import { titre, useTr } from '~/lib/i18n';
import { Form, Link, useActionData, useLoaderData, useNavigation, redirect, useFetcher } from 'react-router';
import { useMemo, useState } from 'react';
import { BookOpen, Clock, Search } from 'lucide-react';
import { api, formError, getMe } from '~/lib/api.server';
import { getCompte, login } from '~/lib/session.server';
import { getPays } from '~/lib/zone.server';
import { Alert, Field } from '~/components/ui';
import { AuthFrame, CodeSms, OtpInput, PasswordField, PhoneField } from './_auth';
import { Quartier, Select } from '~/components/Select';
import { adresseMarche } from '~/components/Pays';
import { parRegion } from '~/lib/regions';

export const meta = titre('S’inscrire');
export async function loader({ request }: any) {
  if (await getMe(request)) return redirect('/');
  const [{ fermees, items }, { ailleurs }] = await Promise.all([getPays(), getCompte(request)]);
  // Membre d'un autre pays : le second compte s'ouvre à son nom, son identité est déjà vérifiée
  const u = ailleurs ? (await api(request, '/me', { pays: ailleurs })).data?.user : null;
  return { fermees, pays: fermees ? [] : items.map(({ code, name, nameEn, dialCode, state }) => ({ code, name, nameEn, dialCode, state })), membre: u ? { nom: `${u.firstName} ${u.lastName}`, verifie: u.verificationStatus === 'verified' } : null };
}

export async function action({ request }: any) {
  const f = await request.formData();
  if (f.get('intent') === 'otp') {
    const r = await api(request, '/auth/otp', { json: { phone: f.get('phone'), purpose: 'register' } });
    return r.ok ? { sent: true, devCode: r.data.devCode } : formError(r);
  }
  if (f.get('password') !== f.get('password2')) return { error: 'Les deux mots de passe ne correspondent pas.', fields: { password2: ['Différent du mot de passe.'] } };
  const r = await api(request, '/auth/register', { json: {
    firstName: f.get('firstName') || undefined, lastName: f.get('lastName') || undefined, city: f.get('city') || undefined, phone: f.get('phone'), password: f.get('password'),
    quarter: f.get('quarter') || undefined, consent: f.get('consent') === 'on', code: f.get('code') || undefined,
  } });
  if (!r.ok) return formError(r);
  return login(request, r.data.token, r.data.user.verificationStatus === 'verified' ? '/compte/pays' : '/verification');
}

export default function Register() {
  const { fermees, membre, pays } = useLoaderData<typeof loader>() as { fermees: boolean; pays: any[]; membre: { nom: string; verifie: boolean } | null };
  return fermees ? <Fermees /> : <Formulaire membre={membre} liste={pays} />;
}

// Inscriptions fermées : annoncé dès l'ouverture de la page, sans demander ni nom ni numéro
function Fermees() {
  const { tr } = useTr();
  return (
    <AuthFrame title={tr('Les Inscriptions Ouvriront Bientôt')} sub={tr('Nous préparons l’ouverture du marché. Aucun nom ni numéro ne vous est demandé pour le moment.')}
      image="fabric_stacks" caption={tr('Ouvrez votre boutique et vendez dans tout votre pays.')}>
      <div className="space-y-3">
        <p className="rounded-xl bg-warnf text-warn text-sm p-4 flex gap-2"><Clock className="size-5 shrink-0" />{tr('Vous pouvez déjà parcourir le marché et lire comment acheter ou vendre.')}</p>
        <Link prefetch="intent" to="/recherche" className="btn-primary w-full h-12"><Search className="size-4" />{tr('Parcourir Les Articles')}</Link>
        <Link prefetch="intent" to="/pages/comment-ca-marche" className="btn-ghost w-full h-12"><BookOpen className="size-4" />{tr('Comment Ça Marche')}</Link>
        <p className="text-[13px] text-center text-ink-2 pt-2">{tr('Déjà membre ?')} <Link prefetch="intent" to="/connexion" className="text-accent font-semibold">{tr('Se Connecter')}</Link></p>
      </div>
    </AuthFrame>
  );
}

function Formulaire({ membre, liste }: { liste: any[]; membre: { nom: string; verifie: boolean } | null }) {
  const { tr, zone, pays, langue } = useTr();
  const choixPays = useMemo(() => parRegion(liste, langue).flatMap((g) => g.pays.map((z) => ({ value: z.code, label: langue === 'en' ? z.nameEn : z.name, hint: z.state === 'open' ? z.dialCode : tr('Bientôt Disponible'), disabled: z.state !== 'open', groupe: g.nom, drapeau: z.code }))), [liste, langue]);
  const a = useActionData<typeof action>() as any;
  const otp = useFetcher<typeof action>();
  const o = otp.data as any;
  const e = a?.fields || {};
  const busy = useNavigation().state === 'submitting';
  const [phone, setPhone] = useState('');
  return (
    <AuthFrame step={membre?.verifie ? undefined : 1} title={membre ? tr('Ajoutez Un Compte : {pays}', { pays }) : tr('Créez Votre Compte')}
      sub={membre?.verifie ? tr('Votre identité est déjà vérifiée. Il suffit d’un numéro de ce pays.') : tr('Un seul compte pour acheter et vendre. La vérification d’identité suit, elle est obligatoire.')}
      image="fabric_stacks" caption={tr('Ouvrez votre boutique et vendez dans tout votre pays.')}>
      <Form method="post" className="space-y-4">
        {a?.error && <Alert>{a.error}</Alert>}
        {membre ? (
          <div className="rounded-xl bg-indigo-50 text-titre text-sm p-4"><p>{tr('Ce compte sera ouvert au nom de')} <b>{membre.nom}</b>.</p>
            <Link to="/deconnexion" reloadDocument className="text-[13px] underline inline-flex items-center min-h-11 md:min-h-8">{tr('Ce n’est pas vous ? Déconnectez-vous')}</Link></div>
        ) : <div className="grid grid-cols-2 gap-3">
          <Field label={tr('Prénom')} name="firstName" autoComplete="given-name" required error={e.firstName} className="input h-12" />
          <Field label={tr('Nom')} name="lastName" autoComplete="family-name" required error={e.lastName} className="input h-12" />
        </div>}
        <Field label={tr('Pays')}><Select value={zone.code} onChange={(v) => { if (v !== zone.code) window.location.assign(adresseMarche({ code: v }, langue, '/inscription')); }} aria-label={tr('Pays')} options={choixPays} /></Field>
        <div>
          <PhoneField name="phone" required error={e.phone} value={phone} onChange={(ev: any) => setPhone(ev.target.value)} />
          <CodeSms o={o} phone={phone} occupe={otp.state !== 'idle'} demander={() => otp.submit({ intent: 'otp', phone }, { method: 'post' })} />
        </div>
        <OtpInput error={e.code} />
        {zone.code !== 'SN' && <Field label={tr('Ville')} name="city" required minLength={2} maxLength={60} error={e.city} className="input h-12" />}
        <Field label={tr('Quartier')} error={e.quarter}>
          <Quartier />
        </Field>
        <div className="grid sm:grid-cols-2 gap-3">
          <PasswordField label={tr('Mot de passe')} name="password" autoComplete="new-password" minLength={8} required error={e.password} hint={tr('Au moins 8 caractères.')} />
          <PasswordField label={tr('Confirmation')} name="password2" autoComplete="new-password" required error={e.password2} />
        </div>
        <label className="flex gap-2 text-[13px] text-ink-2">
          <input type="checkbox" name="consent" required className="mt-0.5 size-4 accent-indigo shrink-0" />
          <span>{tr('J’accepte les')} <Link prefetch="intent" to="/pages/conditions" className="underline">{tr('conditions')}</Link> {tr('et la')} <Link prefetch="intent" to="/pages/confidentialite" className="underline">{tr('politique de confidentialité')}</Link> {tr('(selon {loi} sur les données personnelles).')}</span>
        </label>
        <button className="btn-primary w-full h-12 press shadow-[0_8px_20px_-10px_rgb(201_67_16/.8)]" disabled={busy}>{busy ? tr('Création…') : membre?.verifie ? tr('Ouvrir Ce Compte') : tr('Continuer Vers La Vérification')}</button>
        <p className="text-[13px] text-center text-ink-2">{tr('Déjà membre ?')} <Link prefetch="intent" to="/connexion" className="text-accent font-semibold">{tr('Se Connecter')}</Link></p>
      </Form>
    </AuthFrame>
  );
}
