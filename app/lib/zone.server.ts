// Pays et langue d'une demande : l'adresse d'abord (/sn, /sn/en, /ci…), sinon le dernier marché visité (cookie « tsena_zone »).
// server.cjs garde ce cookie et ajoute le préfixe aux adresses qui n'en ont pas.
import { API_URL } from './env.server';
import { SENEGAL, type Langue, type Zone } from './i18n';

export type Adresse = { pays: string; langue: Langue; prefixe: string; chemin: string };
const PREFIXE = /^\/([a-z]{2})(\/en)?(?=\/|$)/;
export const cookie = (request: Request, nom: string) => request.headers.get('Cookie')?.match(new RegExp(`(?:^|;\\s*)${nom}=([^;]*)`))?.[1];

export function adresse(request: Request): Adresse {
  const u = new URL(request.url);
  const m = PREFIXE.exec(u.pathname);
  if (m) return { pays: m[1].toUpperCase(), langue: m[2] ? 'en' : 'fr', prefixe: m[0], chemin: (u.pathname.slice(m[0].length) || '/') + u.search };
  const [pays, langue] = /^([a-z]{2})-(fr|en)$/.exec(cookie(request, 'tsena_zone') || '')?.slice(1) ?? ['sn', 'fr'];
  return { pays: pays.toUpperCase(), langue: langue as Langue, prefixe: '', chemin: u.pathname + u.search };
}
export const prefixe = (pays: string, langue: Langue) => `/${pays.toLowerCase()}${langue === 'en' ? '/en' : ''}`;
/** Adresse complète d'une page d'un autre marché : « redirect » ajouterait sinon le préfixe du marché courant. */
export const adresseDe = (request: Request, pays: string, langue: Langue, chemin = '/') => new URL(prefixe(pays, langue) + (chemin === '/' ? '' : chemin), request.url).href;

/** Pays administré : choisi par l'administrateur dans son espace, gardé dans un cookie. */
export const paysAdmin = (request: Request) => /^[A-Z]{2}$/.exec(cookie(request, 'tsena_admin_pays') || '')?.[0];

/** En-têtes communs à tous les appels de l'API. */
export function entetes(request: Request, token?: string | null, pays?: string): Record<string, string> {
  const a = adresse(request), admin = paysAdmin(request);
  return { 'X-Pays': pays || a.pays, 'X-Langue': a.langue, ...(admin && { 'X-Admin-Pays': admin }), ...(token && { Authorization: `Bearer ${token}` }) };
}

export type ListePays = { items: Zone[]; fermees: boolean };
let cache: { at: number; liste: ListePays } | null = null;
/** Pays et état des inscriptions, gardés une minute. Si l'API ne répond pas : dernière liste connue, sinon le Sénégal. */
export async function getPays(): Promise<ListePays> {
  if (cache && Date.now() - cache.at < 60_000) return cache.liste;
  try {
    const r = await fetch(`${API_URL}/api/countries`);
    if (r.ok) { const d = await r.json(); cache = { at: Date.now(), liste: { items: d.items, fermees: d.registrations === 'closed' } }; }
  } catch { /* l'appel suivant de la page écrit la cause dans le journal */ }
  return cache?.liste ?? { items: [SENEGAL], fermees: false };
}
/** Après un réglage dans l'administration : la prochaine page relit la liste. */
export const oublierPays = () => { cache = null; };
export const zoneOf = async (request: Request) => { const code = adresse(request).pays; return (await getPays()).items.find((z) => z.code === code) || null; };
