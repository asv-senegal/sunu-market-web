import { redirect, data } from 'react-router';
import { API_URL } from './env.server';
import { langueEn } from './langue';
import { getCompte, getToken } from './session.server';
import { adresse, entetes } from './zone.server';

export type ApiResult<T = any> = { ok: boolean; status: number; data: T };

// Clé d'idempotence d'un formulaire : créée par le loader, renvoyée dans un champ caché « idem ».
// Un double clic ou un formulaire renvoyé réutilise la même clé : l'API ne crée rien deux fois.
export const newIdem = () => crypto.randomUUID();
export const idemOf = (f: FormData) => {
  const v = f.get('idem');
  return typeof v === 'string' && /^[A-Za-z0-9_-]{8,100}$/.test(v) ? v : undefined;
};

// L'API ne répond pas (arrêtée, adresse API_URL erronée, DNS, certificat…) : message clair au lieu d'une page 500,
// et la cause exacte dans le journal du serveur web.
export const API_UNREACHABLE = 'Le service est momentanément indisponible. Réessayez dans un instant.';
export function logApiUnreachable(url: string, err: unknown) {
  const e = err as { message?: string; cause?: { code?: string; message?: string } };
  console.error(`[API injoignable] ${url} : ${e?.cause?.code || e?.cause?.message || e?.message || err}`);
}

// Appel à l'API Express depuis le serveur web (loaders et actions).
// « token » remplace le jeton de session (juste après la connexion, avant que le cookie existe) ; « pays » remplace le pays de l'adresse.
export async function api<T = any>(request: Request, path: string, init: { method?: string; json?: unknown; form?: FormData; idem?: string; token?: string; pays?: string } = {}): Promise<ApiResult<T>> {
  const token = init.token ?? await getToken(request);
  const headers = entetes(request, token, init.pays);
  if (init.idem) headers['Idempotency-Key'] = init.idem;
  let body: BodyInit | undefined;
  if (init.json !== undefined) { headers['Content-Type'] = 'application/json'; body = JSON.stringify(init.json); }
  if (init.form) body = init.form;
  const method = init.method || (body ? 'POST' : 'GET');
  const url = `${API_URL}/api${path}`;
  // Même demande déjà en cours (double clic) : on attend sa réponse au lieu d'afficher une erreur
  for (let attempt = 0; ; attempt++) {
    let res: Response;
    try {
      res = await fetch(url, { method, headers, body });
    } catch (err) {
      logApiUnreachable(url, err);
      return { ok: false, status: 503, data: { error: API_UNREACHABLE, code: 'api_unreachable' } as T };
    }
    let d = await res.json().catch(() => ({}));
    if (headers['X-Langue'] === 'en' && !path.startsWith('/admin/')) d = langueEn(d);
    if (res.status === 409 && d?.code === 'request_in_progress' && init.idem && attempt < 30) {
      await new Promise((r) => setTimeout(r, 500));
      continue;
    }
    return { ok: res.ok, status: res.status, data: d };
  }
}

// Lecture obligatoire : redirige vers la connexion ou la vérification si nécessaire
export async function apiOrThrow<T = any>(request: Request, path: string): Promise<T> {
  const r = await api<T>(request, path);
  if (r.ok) return r.data;
  if (r.status === 401) throw await versConnexion(request);
  if (r.status === 403 && (r.data as any)?.code === 'not_verified') throw redirect('/verification');
  throw data((r.data as any)?.error || 'Erreur', { status: r.status });
}

// Page réservée : connexion, ou page « Ce marché n'est pas le vôtre » pour le membre d'un autre pays
export async function versConnexion(request: Request, chemin = adresse(request).chemin) {
  return redirect(`${(await getCompte(request)).ailleurs ? '/ailleurs' : '/connexion'}?suite=${encodeURIComponent(chemin)}`);
}

export async function getMe(request: Request) {
  const { token, ailleurs } = await getCompte(request);
  if (!token || ailleurs) return null;
  const r = await api(request, '/me');
  return r.ok ? r.data : null;
}

export async function requireMe(request: Request, opts: { verified?: boolean; role?: string[] } = {}) {
  const me = await getMe(request);
  if (!me) throw await versConnexion(request);
  if (opts.verified !== false && me.user.verificationStatus !== 'verified') throw redirect('/verification');
  if (opts.role && !opts.role.includes(me.user.role)) throw redirect('/');
  return me;
}

// Convertit la réponse d'erreur de l'API pour un formulaire
export const formError = (r: ApiResult) => ({ error: r.data?.error || 'Une erreur est survenue.', fields: r.data?.fields || {} });

// Lance l'IA de l'acheteur sur une annonce, puis ouvre la discussion. Une négociation déjà ouverte est rouverte, sans nouveau débit.
export async function negocier(request: Request, listingId: string, f: FormData, idem?: string) {
  const r = await api(request, '/me/ia/negotiations', { json: { listingId, budget: Number(f.get('budget')) }, idem });
  if (r.ok) return redirect(`/messages/${r.data.negotiation.conversationId}`);
  if (r.status === 403 && r.data?.code === 'not_verified') return redirect('/verification');
  if (r.data?.code === 'negotiation_open') {
    const m = await api(request, '/me/ia');
    const n = m.ok && m.data.negotiations.find((x: any) => x.role === 'buyer' && x.listingId === listingId && ['running', 'agreed'].includes(x.status));
    if (n) return redirect(`/messages/${n.conversationId}`);
  }
  return formError(r);
}
