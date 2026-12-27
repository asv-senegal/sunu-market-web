// Fichier de démarrage pour l'hébergement Node.js de cPanel / N0C (Phusion Passenger).
// Même serveur que « react-router-serve » (compression, fichiers statiques, journal), avec une différence :
// sur N0C, LiteSpeed reçoit les visiteurs en HTTPS et transmet la requête à Node en HTTP. React Router compare
// l'adresse de la requête avec l'en-tête Origin du navigateur avant chaque formulaire (protection CSRF) :
// sans les en-têtes du proxy, il voit « http » au lieu de « https » et refuse tout formulaire (400 Bad Request).
// Les variables (API_URL, SESSION_SECRET) viennent du fichier .env placé à côté de ce fichier sur le serveur.
const path = require('node:path');
const { pathToFileURL } = require('node:url');

try { process.loadEnvFile(path.join(__dirname, '.env')); } catch { /* variables fournies par l'hébergeur */ }
process.env.NODE_ENV ??= 'production';

const express = require('express');
const compression = require('compression');
const morgan = require('morgan');
const { createRequestHandler } = require('@react-router/express');

const production = process.env.NODE_ENV === 'production';
const client = path.join(__dirname, 'build', 'client');

// Un marché par pays et par langue, dans l'adresse : /sn, /sn/en, /ci, /ci/en…
const ZONE = /^\/([a-z]{2})(\/en)?(?=\/|$)/i;
const COOKIE = /(?:^|;\s*)tsena_zone=([a-z]{2})-(fr|en)(?:;|$)/;
// Fichiers et adresses techniques : pas de pays devant
const SANS_ZONE = /^\/((files|assets)\/|favicon\.ico$)/;

/** Marché à ouvrir quand l'adresse n'en porte pas : le dernier visité, sinon le Sénégal dans la langue du navigateur. */
function zoneParDefaut(req) {
  const m = COOKIE.exec(req.headers.cookie || '');
  const [pays, langue] = m ? [m[1], m[2]] : ['sn', req.acceptsLanguages('fr', 'en') === 'en' ? 'en' : 'fr'];
  return `/${pays}${langue === 'en' ? '/en' : ''}`;
}

async function start() {
  const build = await import(pathToFileURL(path.join(__dirname, 'build', 'server', 'index.js')).href);
  const app = express();
  app.disable('x-powered-by');

  // Protections du navigateur : pas d'affichage dans un cadre, pas de type deviné, HTTPS forcé en production
  app.use((_req, res, next) => {
    res.set({
      'Content-Security-Policy': "base-uri 'self'; object-src 'none'; frame-ancestors 'none'",
      'X-Frame-Options': 'DENY', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'strict-origin-when-cross-origin',
      'Permissions-Policy': 'camera=(self), microphone=(self), geolocation=(self), payment=()',
    });
    if (production) res.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    next();
  });

  // Le site n'est joignable que par le proxy de l'hébergeur : on lit X-Forwarded-Proto / X-Forwarded-Host.
  app.set('trust proxy', true);
  // Si le proxy n'indique pas le protocole, on considère le HTTPS en production
  // (le site l'exige de toute façon : le cookie de connexion n'est envoyé qu'en HTTPS).
  if (production && process.env.ASSUME_HTTPS !== '0') {
    app.use((req, _res, next) => {
      if (!req.headers['x-forwarded-proto']) req.headers['x-forwarded-proto'] = 'https';
      next();
    });
  }
  // Nom public transmis par le proxy : il remplace l'en-tête Host interne, sinon l'adaptateur de React Router
  // garderait le port interne (ex. « sunumarket.rodingit.com:3000 ») et l'adresse ne correspondrait plus.
  app.use((req, _res, next) => {
    const forwardedHost = req.get('x-forwarded-host')?.split(',')[0].trim();
    if (forwardedHost) req.headers.host = forwardedHost;
    next();
  });
  // Diagnostic : un formulaire dont l'origine ne correspond toujours pas à l'adresse vue par le serveur
  // sera refusé par React Router ; on l'écrit dans le journal pour corriger la configuration.
  app.use((req, _res, next) => {
    const origin = req.get('origin');
    if (req.method !== 'GET' && req.method !== 'HEAD' && origin && origin !== 'null') {
      const seen = `${req.protocol}://${req.get('host')}`;
      if (origin !== seen) console.warn(`[origine] formulaire refusé : Origin=${origin}, adresse vue=${seen}`);
    }
    next();
  });

  app.use(compression());
  app.use('/assets', express.static(path.join(client, 'assets'), { immutable: true, maxAge: '1y' }));
  app.use('/fonts', express.static(path.join(client, 'fonts'), { immutable: true, maxAge: '1y' }));
  app.use('/photos', express.static(path.join(client, 'photos'), { maxAge: '30d' }));
  app.use(express.static(client, { maxAge: '1h' }));
  app.use(morgan('tiny'));

  // Une même application sert tous les marchés ; seule la base des adresses change.
  // Vingt marchés gardés en mémoire au plus : n'importe quel code de deux lettres peut être demandé.
  const mode = process.env.NODE_ENV;
  const sansZone = createRequestHandler({ build, mode });
  const marches = new Map();
  const marche = (basename) => {
    const handler = marches.get(basename) || createRequestHandler({ build: { ...build, basename }, mode });
    marches.delete(basename);
    marches.set(basename, handler);
    if (marches.size > 20) marches.delete(marches.keys().next().value);
    return handler;
  };
  app.all('*', (req, res, next) => {
    if (SANS_ZONE.test(req.path)) return sansZone(req, res, next);
    const m = ZONE.exec(req.path);
    if (!m) {
      res.set('Cache-Control', 'no-store').vary('Cookie').vary('Accept-Language');
      // 307 garde la méthode et le contenu d'un formulaire
      return res.redirect(req.method === 'GET' || req.method === 'HEAD' ? 302 : 307, zoneParDefaut(req) + (req.url.startsWith('/?') ? req.url.slice(1) : req.url === '/' ? '' : req.url));
    }
    const base = m[0].toLowerCase(), reste = req.url.slice(m[0].length);
    // Une seule adresse par page : /SN et /sn/fr mènent à /sn
    if (m[0] !== base) return res.redirect(301, base + reste);
    if (!m[2] && /^\/fr(\/|\?|$)/.test(reste)) return res.redirect(301, base + reste.slice(3));
    const zone = `${m[1]}-${m[2] ? 'en' : 'fr'}`;
    if (!(req.headers.cookie || '').includes(`tsena_zone=${zone}`)) {
      res.cookie('tsena_zone', zone, { path: '/', maxAge: 365 * 86_400_000, sameSite: 'lax', httpOnly: true, secure: req.secure });
    }
    return marche(base)(req, res, next);
  });

  // Passenger choisit lui-même le port ; PORT sert aux essais en local
  const port = Number(process.env.PORT) || 3000;
  app.listen(port, () => console.log(`[tsena-market-web] prêt sur le port ${port}`));
}

start().catch((err) => {
  console.error('Démarrage du site impossible :', err);
  process.exit(1);
});
