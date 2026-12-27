import { API_URL } from './env.server';
import { logApiUnreachable } from './api.server';
import type { Langue } from './i18n';
import { langueEn } from './langue';
let cache: { at: number; fr: any[]; en: any[] } | null = null;
// Les catégories changent rarement : mise en cache 5 minutes côté serveur.
// Si l'API ne répond pas, on garde la dernière liste connue (ou une liste vide) : l'en-tête ne fait jamais planter le site.
export async function getCategories(langue: Langue = 'fr') {
  if (cache && Date.now() - cache.at < 300_000) return cache[langue];
  const url = `${API_URL}/api/categories`;
  try {
    const r = await fetch(url);
    if (!r.ok) return cache?.[langue] || [];
    const { items } = await r.json();
    cache = { at: Date.now(), fr: items, en: langueEn(items) };
    return cache[langue];
  } catch (err) {
    logApiUnreachable(url, err);
    return cache?.[langue] || [];
  }
}
