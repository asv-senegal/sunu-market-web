import { createCookieSessionStorage, redirect, type Session } from 'react-router';
import { SESSION_SECRET } from './env.server';
import { adresse, adresseDe } from './zone.server';

// Les jetons de l'API restent côté serveur, dans un cookie httpOnly signé, valable 7 jours.
// Un jeton par pays (« t_SN », « t_CI »…) : une personne a un compte par pays et passe de l'un à l'autre.
export const sessionStorage = createCookieSessionStorage({
  cookie: {
    name: '__tsena', httpOnly: true, sameSite: 'lax', path: '/', secrets: [SESSION_SECRET],
    secure: process.env.NODE_ENV === 'production', maxAge: 60 * 60 * 24 * 7,
  },
});
const ouvrir = (request: Request) => sessionStorage.getSession(request.headers.get('Cookie'));
// « token » : sessions ouvertes avant la séparation des pays, toutes au Sénégal
const jetonDe = (s: Session, pays: string): string | null => s.get(`t_${pays}`) || (pays === 'SN' && s.get('token')) || null;

/** Compte du pays affiché ; à défaut, compte d'un autre pays (« ailleurs » : lecture seule). */
export async function getCompte(request: Request): Promise<{ token: string | null; ailleurs: string | null }> {
  const s = await ouvrir(request), { pays } = adresse(request);
  const ici = jetonDe(s, pays);
  if (ici) return { token: ici, ailleurs: null };
  const autres = [...new Set([s.get('actif'), ...Object.keys(s.data).filter((k) => k.startsWith('t_')).map((k) => k.slice(2)), 'SN'])];
  const code = autres.find((p) => p && jetonDe(s, p));
  return code ? { token: jetonDe(s, code), ailleurs: code } : { token: null, ailleurs: null };
}
export const getToken = async (request: Request) => (await getCompte(request)).token;

/** Garde le jeton d'un compte. Les comptes ouverts dans les autres pays restent dans la session. */
export async function login(request: Request, token: string, to = '/', { remember = true, pays = adresse(request).pays, quitte }: { remember?: boolean; pays?: string; quitte?: string } = {}) {
  const s = await ouvrir(request);
  if (quitte) { s.unset(`t_${quitte}`); if (quitte === 'SN') s.unset('token'); }
  s.set(`t_${pays}`, token); s.set('actif', pays);
  const a = adresse(request);
  return redirect(pays === a.pays ? to : adresseDe(request, pays, a.langue, to), { headers: { 'Set-Cookie': await sessionStorage.commitSession(s, remember ? undefined : { maxAge: undefined }) } });
}

export async function logout(request: Request) {
  return redirect('/', { headers: { 'Set-Cookie': await sessionStorage.destroySession(await ouvrir(request)) } });
}

// Mot de passe changé : l'API ferme les anciennes sessions et donne un nouveau jeton pour celle-ci
export async function renewToken(request: Request, token: string) {
  const s = await ouvrir(request);
  s.set(`t_${adresse(request).pays}`, token);
  return { 'Set-Cookie': await sessionStorage.commitSession(s) };
}
