// Français et anglais. Les textes restent écrits en français dans le code ; app/i18n/en.json donne leur version anglaise.
// Une phrase avec des valeurs s'écrit tr('{n} annonces', { n }). Contrôle : npm run controle.
import { createContext, useContext, useMemo } from 'react';
import { useHref } from 'react-router';

export type Langue = 'fr' | 'en';
export type Zone = {
  code: string; name: string; nameEn: string; currency: string; dialCode: string; phoneExample: string | null;
  timezone: string | null; payMethods: string[]; languages: string[]; state: 'open' | 'soon';
  tarifs: { abonnement: number | null; miseEnAvant: number | null; campagne: number | null; publicite: number | null; credits: number | null; essai: number | null };
};
/** Marché de départ, utilisé tant que l'API n'a pas répondu. */
export const SENEGAL: Zone = { code: 'SN', name: 'Sénégal', nameEn: 'Senegal', currency: 'XOF', dialCode: '+221', phoneExample: '77 123 45 67', timezone: 'Africa/Dakar', payMethods: ['wave', 'orange_money', 'cash'], languages: ['fr', 'en'], state: 'open',
  tarifs: { abonnement: 2500, miseEnAvant: 100, campagne: 100, publicite: 100, credits: 4000, essai: 14 } };

// Le dictionnaire anglais est toujours là côté serveur ; un navigateur ne le télécharge que sur les pages en anglais (entry.client).
let dict: Record<string, string> = {};
export const setDict = (d: Record<string, string>) => { dict = d; };
if (import.meta.env.SSR) setDict((await import('~/i18n/en.json')).default);

const vide = (v: unknown) => v === null || v === undefined || v === false || v === true;
/** Traduit un texte de l'application. Un texte inconnu, écrit par un membre, est rendu tel quel. */
export function traduire<T>(texte: T, langue: Langue, vars?: Record<string, unknown>): T {
  if (typeof texte !== 'string') return texte;
  let s: string = langue === 'en' ? dict[texte] ?? texte : texte;
  // En anglais, zéro prend la marque du pluriel : « 0 listings »
  if (vars && langue === 'en' && vars.s === '' && Object.values(vars).includes(0)) vars = { ...vars, s: 's' };
  if (vars) s = s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? (vide(vars[k]) ? '' : String(vars[k])) : m));
  // Espace insécable de la typographie française : « Ghana : » ne se coupe pas avant le deux-points
  if (langue === 'fr') s = s.replace(/ ([:;?!»])/g, '\u00a0$1').replace(/« /g, '«\u00a0');
  return s as T;
}

const LOCALE = { fr: 'fr-FR', en: 'en-GB' } as const;
const espaces = (s: string) => s.replace(/\s/g, ' ');
/** Francs CFA d'Afrique de l'Ouest et du Centre : même nom courant. */
export const deviseDe = (z: Zone) => (['XOF', 'XAF'].includes(z.currency) ? 'FCFA' : z.currency);

export function outils(langue: Langue, zone: Zone) {
  const loc = LOCALE[langue], fuseau = zone.timezone || 'UTC', devise = deviseDe(zone);
  const nb = (n: number) => espaces(Number(n || 0).toLocaleString(loc));
  // Le nom « fcfa » reste celui des montants du code ; la monnaie affichée est celle du pays
  const fcfa = (n: number) => `${nb(n)} ${devise}`;
  const nom = (z: Zone) => (langue === 'en' ? z.nameEn : z.name), t = zone.tarifs;
  // Valeurs propres au pays, disponibles dans tous les textes : {abonnement}, {jour}, {mille}, {credits}, {loi}
  const communs: Record<string, unknown> = {
    abonnement: fcfa(t.abonnement ?? 0), jour: fcfa(t.miseEnAvant ?? 0), mille: fcfa(1000), credits: nb(t.credits ?? 0), devise,
    loi: traduire(zone.code === 'SN' ? 'la loi sénégalaise n° 2008-12' : 'la loi de votre pays', langue),
  };
  const tr = <T,>(texte: T, vars?: Record<string, unknown>) => traduire(texte, langue, vars ? { ...communs, ...vars } : communs);
  const dateFr = (d: string | Date) => new Date(d).toLocaleDateString(loc, { day: 'numeric', month: 'long', year: 'numeric', timeZone: fuseau });
  return {
    tr, nb, langue, loc, zone, fuseau, devise, dateFr,
    pays: nom(zone), nomPays: nom, fcfa,
    // « +221 77 123 45 67 » : chiffres groupés comme dans l'exemple du pays
    telephone: (p?: string | null) => {
      if (!p?.startsWith(zone.dialCode)) return p || '';
      const reste = p.slice(zone.dialCode.length), groupes = (zone.phoneExample || '').split(' ').map((x) => x.length);
      if (groupes.reduce((a, b) => a + b, 0) !== reste.length) return `${zone.dialCode} ${reste}`;
      let i = 0;
      return [zone.dialCode, ...groupes.map((n) => reste.slice(i, (i += n)))].join(' ');
    },
    // Mois court d'un « 2026-12 » ou « 2026-12-01 »
    moisCourt: (d: string) => new Intl.DateTimeFormat(loc, { month: 'short', timeZone: 'UTC' }).format(new Date(`${d.slice(0, 7)}-01T00:00:00Z`)),
    moisLong: (d: string | Date) => new Intl.DateTimeFormat(loc, { month: 'long', year: 'numeric', timeZone: fuseau }).format(new Date(d)),
    jourCourt: (d: string | Date) => new Intl.DateTimeFormat(loc, { day: 'numeric', month: 'short', timeZone: fuseau }).format(new Date(d)),
    note: (n: number) => n.toLocaleString(loc, { minimumFractionDigits: 1, maximumFractionDigits: 1 }),
    kfmt: (v: number) => (v >= 1e6 ? `${(v / 1e6).toLocaleString(loc, { maximumFractionDigits: 1 })} M` : v >= 1000 ? `${Math.round(v / 1000)} k` : String(Math.round(v))),
    timeFr: (d: string | Date) => new Date(d).toLocaleTimeString(loc, { hour: '2-digit', minute: '2-digit', timeZone: fuseau }),
    ago: (d: string | Date) => {
      const s = (Date.now() - new Date(d).getTime()) / 1000;
      if (s < 60) return tr('À l’instant');
      if (s < 3600) return tr('Il y a {n} min', { n: Math.floor(s / 60) });
      if (s < 86400) return tr('Il y a {n} h', { n: Math.floor(s / 3600) });
      return dateFr(d);
    },
  };
}
export type Outils = ReturnType<typeof outils>;

const Ctx = createContext<Zone>(SENEGAL);
/** Pays affiché : celui de l'adresse, ou celui que l'administrateur a choisi dans son espace. */
export const ZoneProvider = Ctx.Provider;
/** Langue de l'adresse : /sn est en français, /sn/en en anglais. */
export const useLangue = (): Langue => (/^\/[a-z]{2}\/en$/.test(useHref('/').replace(/\/$/, '')) ? 'en' : 'fr');
export function useTr(): Outils {
  const langue = useLangue(), zone = useContext(Ctx);
  return useMemo(() => outils(langue, zone), [langue, zone]);
}

// Titres d'onglet et descriptions : « meta » n'a pas accès aux hooks, la langue vient des données de la page racine
export const langueMeta = (args: any): Langue => (args?.matches?.[0]?.data ?? args?.matches?.[0]?.loaderData)?.langue === 'en' ? 'en' : 'fr';
export const titre = (texte: string, description?: string) => (args: any) => {
  const l = langueMeta(args);
  return [{ title: `${traduire(texte, l)} | Tsena Market` }, ...(description ? [{ name: 'description', content: traduire(description, l) }] : [])];
};
