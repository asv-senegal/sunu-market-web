// P07 : connexion par mot de passe ou par code SMS
import { titre, useTr } from '~/lib/i18n';
import { Form, Link, useActionData, useNavigation, useSearchParams, redirect } from 'react-router';
import { useState } from 'react';
import { KeyRound, Phone } from 'lucide-react';
import { api, formError, getMe } from '~/lib/api.server';
import { login } from '~/lib/session.server';
import { Alert } from '~/components/ui';
import { AuthFrame, OtpInput, PasswordField, PhoneField } from './_auth';

export const meta = titre('Se Connecter');
export async function loader({ request }: any) { return (await getMe(request)) ? redirect('/') : null; }

export async function action({ request }: any) {
  const f = await request.formData();
  const intent = f.get('intent');
  if (intent === 'otp-send') {
    const r = await api(request, '/auth/otp', { json: { phone: f.get('phone'), purpose: 'login' } });
    return r.ok ? { sent: true, phone: f.get('phone'), devCode: r.data.devCode } : formError(r);
  }
  const r = intent === 'otp-login'
    ? await api(request, '/auth/login-otp', { json: { phone: f.get('phone'), code: f.get('code') } })
    : await api(request, '/auth/login', { json: { phone: f.get('phone'), password: f.get('password') } });
  if (!r.ok) return { ...formError(r), sent: intent === 'otp-login', phone: f.get('phone') };
  return login(request, r.data.token, await landingPage(request, r.data.user, r.data.token, f.get('suite')), { remember: intent === 'otp-login' || f.get('remember') === 'on' });
}

// Page d'arrivée après connexion :
// compte non vérifié → vérification ; page protégée demandée → cette page ;
// équipe (administration, modération, finance, support) → espace administrateur ;
// commerçant avec boutique → Ma Boutique ; sinon → accueil.
const STAFF = ['admin', 'moderator', 'finance', 'support'];
async function landingPage(request: Request, user: any, token: string, suiteIn: FormDataEntryValue | null) {
  if (user?.verificationStatus !== 'verified') return '/verification';
  const suite = typeof suiteIn === 'string' ? suiteIn : '';
  // Uniquement un chemin du site (pas « //autre-site.com » ni « /\autre-site.com »), et pas la page de connexion elle-même
  if (/^\/(?![/\\])/.test(suite) && !suite.startsWith('/connexion') && suite !== '/') return suite;
  if (STAFF.includes(user.role)) return '/admin';
  const shop = await api(request, '/me/shop', { token });
  return shop.ok ? '/ma-boutique' : '/';
}

export default function Login() {
  const { tr } = useTr();
  const a = useActionData<typeof action>() as any;
  const [sp] = useSearchParams();
  const busy = useNavigation().state === 'submitting';
  const [mode, setMode] = useState<'password' | 'sms'>(a?.sent ? 'sms' : 'password');
  const suite = <input type="hidden" name="suite" value={sp.get('suite') || '/'} />;
  return (
    <AuthFrame title={tr('Bon Retour Parmi Nous')} sub={mode === 'password' ? tr('Connectez-vous avec votre numéro de téléphone.') : tr('Recevez un code à 6 chiffres par SMS.')}
      image="man_phone_park" caption={tr('Retrouvez vos boutiques préférées et vos commandes.')}>
      {a?.error && <div className="mb-4"><Alert>{a.error}</Alert></div>}
      {sp.get('reinitialise') && <div className="mb-4"><Alert tone="success">{tr('Mot de passe modifié. Vous êtes connecté.')}</Alert></div>}
      {mode === 'password' ? (
        <Form method="post" className="space-y-4 animate-fade-up" key="pw">
          <input type="hidden" name="intent" value="password" />{suite}
          <PhoneField name="phone" required defaultValue={a?.phone || ''} />
          <PasswordField name="password" autoComplete="current-password" required />
          <div className="flex items-center justify-between text-[13px]">
            <label className="flex items-center gap-2 text-ink-2"><input type="checkbox" name="remember" defaultChecked className="size-4 accent-indigo" />{tr('Rester connecté 7 jours')}</label>
            <Link prefetch="intent" to="/mot-de-passe-oublie" className="text-accent font-semibold hover:underline">{tr('Mot De Passe Oublié')}</Link>
          </div>
          <button className="btn-primary w-full h-12 press shadow-[0_8px_20px_-10px_rgb(201_67_16/.8)]" disabled={busy}>{busy ? tr('Connexion…') : tr('Se Connecter')}</button>
          <button type="button" onClick={() => setMode('sms')} className="btn-ghost w-full h-12 text-ink"><Phone className="size-4" />{tr('Recevoir Un Code Par SMS')}</button>
        </Form>
      ) : (
        <div className="space-y-4 animate-fade-up" key="sms">
          <Form method="post" className="space-y-3">
            <input type="hidden" name="intent" value="otp-send" />
            <PhoneField name="phone" required defaultValue={a?.phone || ''} />
            <button className="btn-ghost w-full h-12" disabled={busy}>{a?.sent ? tr('Renvoyer Le Code') : tr('Recevoir Le Code')}</button>
          </Form>
          {a?.sent && (
            <Form method="post" className="space-y-4 animate-fade-up">
              <input type="hidden" name="intent" value="otp-login" /><input type="hidden" name="phone" value={a.phone} />{suite}
              <OtpInput hint={a.devCode ? tr('Mode développement : code {devCode}', { devCode: a.devCode }) : tr('Valable 10 minutes.')} />
              <button className="btn-primary w-full h-12 press" disabled={busy}>{tr('Se Connecter')}</button>
            </Form>
          )}
          <button type="button" onClick={() => setMode('password')} className="text-[13px] text-titre font-semibold w-full flex items-center justify-center gap-1"><KeyRound className="size-4" />{tr('Utiliser Mon Mot De Passe')}</button>
        </div>
      )}
      <p className="text-[13px] text-center text-ink-2 mt-6">{tr('Pas encore de compte ?')} <Link prefetch="intent" to="/inscription" className="text-accent font-semibold">{tr('Créer Un Compte')}</Link></p>
    </AuthFrame>
  );
}
