import { randomBytes } from 'node:crypto';
import { fileURLToPath } from 'node:url';
// Charge le fichier .env de la racine du projet en développement
try { process.loadEnvFile(fileURLToPath(new URL('../../.env', import.meta.url))); } catch { /* variables déjà fournies */ }
export const API_URL = process.env.API_URL || 'http://localhost:4000';
// Sans clé en production, le site refuse de démarrer : une clé connue permettrait de fabriquer de fausses sessions.
// En développement, une clé au hasard est créée à chaque démarrage.
if (process.env.NODE_ENV === 'production' && (process.env.SESSION_SECRET || '').length < 32) throw new Error('SESSION_SECRET manquant ou trop court (32 caractères au moins).');
export const SESSION_SECRET = process.env.SESSION_SECRET || randomBytes(32).toString('hex');
