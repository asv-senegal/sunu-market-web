import { createCookieSessionStorage, redirect } from 'react-router';
import { SESSION_SECRET } from './env.server';

// Le jeton de l'API reste côté serveur, dans un cookie httpOnly signé, valable 7 jours
export const sessionStorage = createCookieSessionStorage({
  cookie: {
    name: '__tsena', httpOnly: true, sameSite: 'lax', path: '/', secrets: [SESSION_SECRET],
    secure: process.env.NODE_ENV === 'production', maxAge: 60 * 60 * 24 * 7,
  },
});

export async function getToken(request: Request): Promise<string | null> {
  const s = await sessionStorage.getSession(request.headers.get('Cookie'));
  return s.get('token') || null;
}

export async function login(token: string, to = '/', remember = true) {
  const s = await sessionStorage.getSession();
  s.set('token', token);
  return redirect(to, { headers: { 'Set-Cookie': await sessionStorage.commitSession(s, remember ? undefined : { maxAge: undefined }) } });
}

export async function logout(request: Request) {
  const s = await sessionStorage.getSession(request.headers.get('Cookie'));
  return redirect('/', { headers: { 'Set-Cookie': await sessionStorage.destroySession(s) } });
}

export async function flash(request: Request, message: string) {
  const s = await sessionStorage.getSession(request.headers.get('Cookie'));
  s.flash('flash', message);
  return { 'Set-Cookie': await sessionStorage.commitSession(s) };
}

// Mot de passe changé : l'API ferme les anciennes sessions et donne un nouveau jeton pour celle-ci
export async function renewToken(request: Request, token: string) {
  const s = await sessionStorage.getSession(request.headers.get('Cookie'));
  s.set('token', token);
  return { 'Set-Cookie': await sessionStorage.commitSession(s) };
}
