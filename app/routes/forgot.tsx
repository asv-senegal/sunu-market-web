// Mot de passe oublié : code SMS puis nouveau mot de passe (lien depuis P07)
import { titre, useTr } from '~/lib/i18n';
import { Form, Link, useActionData, useNavigation, redirect } from 'react-router';
import { api, formError, getMe } from '~/lib/api.server';
import { login } from '~/lib/session.server';
import { Alert } from '~/components/ui';
import { AuthFrame, OtpInput, PasswordField, PhoneField } from './_auth';

export const meta = titre('Mot De Passe Oublié');
export async function loader({ request }: any) { return (await getMe(request)) ? redirect('/compte/securite') : null; }
export async function action({ request }: any) {
  const f = await request.formData();
  if (f.get('intent') === 'send') {
    const r = await api(request, '/auth/otp', { json: { phone: f.get('phone'), purpose: 'reset' } });
    return r.ok ? { sent: true, phone: f.get('phone'), devCode: r.data.devCode } : formError(r);
  }
  if (f.get('password') !== f.get('password2')) return { error: 'Les deux mots de passe ne sont pas identiques.', sent: true, phone: f.get('phone') };
  const r = await api(request, '/auth/reset-password', { json: { phone: f.get('phone'), code: f.get('code'), password: f.get('password') } });
  if (!r.ok) return { ...formError(r), sent: true, phone: f.get('phone') };
  return login(request, r.data.token, r.data.user.verificationStatus === 'verified' ? '/?reinitialise=1' : '/verification');
}

export default function Forgot() {
  const { tr, zone } = useTr();
  const a = useActionData<typeof action>() as any;
  const busy = useNavigation().state === 'submitting';
  return (
    <AuthFrame title={tr('Mot De Passe Oublié')} sub={a?.sent ? tr('Saisissez le code envoyé au {phone} et choisissez un nouveau mot de passe.', { phone: `${zone.dialCode} ${a.phone}` }) : tr('Recevez un code par SMS pour choisir un nouveau mot de passe.')}
      image="dakar_phone" caption={tr('Votre compte reste protégé par votre numéro.')}>
      {a?.error && <div className="mb-4"><Alert>{a.error}</Alert></div>}
      {!a?.sent ? (
        <Form method="post" className="space-y-4">
          <input type="hidden" name="intent" value="send" />
          <PhoneField name="phone" required />
          <button className="btn-primary w-full h-12 press" disabled={busy}>{busy ? tr('Envoi…') : tr('Recevoir Le Code')}</button>
          <p className="text-xs text-muted">{tr('Pour votre sécurité, nous n’indiquons pas si le numéro possède un compte. Le code est valable 10 minutes.')}</p>
        </Form>
      ) : (
        <Form method="post" className="space-y-4 animate-fade-up">
          <input type="hidden" name="intent" value="reset" /><input type="hidden" name="phone" value={a.phone} />
          <OtpInput hint={a.devCode ? tr('Mode développement : code {devCode}', { devCode: a.devCode }) : tr('Valable 10 minutes.')} />
          <PasswordField label={tr('Nouveau mot de passe')} name="password" autoComplete="new-password" minLength={8} required hint={tr('Au moins 8 caractères.')} />
          <PasswordField label={tr('Confirmer le mot de passe')} name="password2" autoComplete="new-password" minLength={8} required />
          <button className="btn-primary w-full h-12 press" disabled={busy}>{busy ? tr('Enregistrement…') : tr('Changer Mon Mot De Passe')}</button>
        </Form>
      )}
      <p className="text-[13px] text-center text-ink-2 mt-6"><Link prefetch="intent" to="/connexion" className="text-accent font-semibold">{tr('Retour À La Connexion')}</Link></p>
    </AuthFrame>
  );
}
