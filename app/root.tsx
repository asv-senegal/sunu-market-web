import { useTr, ZoneProvider, type Langue, type Zone } from '~/lib/i18n';
import { Links, Meta, Outlet, Scripts, ScrollRestoration, data, isRouteErrorResponse, useHref, useRouteLoaderData, useLoaderData, useRouteError, useMatches, Link, useNavigation, useLocation } from 'react-router';
import type { ShouldRevalidateFunctionArgs } from 'react-router';
import type { LinksFunction } from 'react-router';
import './app.css';
import { getMe } from './lib/api.server';
import { getCompte } from './lib/session.server';
import { adresse, getPays } from './lib/zone.server';
import { getCategories } from './lib/catalog.server';
import { Header, Footer, TabBar } from './components/Shell';
import { BandeauAilleurs, Bientot } from './components/Pays';
import { Chat } from './components/Chat';
import { NavProgress, PageSpinner, useBusyButtons, useRevealOnScroll } from './components/motion';
import { THEME_HEAD_SCRIPT } from './components/Theme';
import { InstallPrompt, PWA_HEAD_SCRIPT, useServiceWorker } from './components/Pwa';

export const links: LinksFunction = () => [
  { rel: 'preload', href: '/fonts/hanken-latin.woff2', as: 'font', type: 'font/woff2', crossOrigin: 'anonymous' },
  { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' },
  { rel: 'manifest', href: '/manifest.webmanifest' },
  { rel: 'apple-touch-icon', href: '/icons/apple-touch-icon.png?v=2' },
];

// Écran d'accueil : affiché à chaque ouverture ou actualisation (rendu serveur, avant le chargement du code),
// jamais lors des changements de page. Styles et script en ligne pour apparaître dès le premier octet.
const SPLASH_CSS = `
#splash{position:fixed;inset:0;z-index:100;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:24px;text-align:center;background:#fff;transition:opacity .45s ease,visibility .45s}
html:not(.js) #splash,html.splash-done #splash{display:none}
html.splash-out #splash{opacity:0;visibility:hidden}
html.splash-lock{overflow:hidden}
/* Les animations de la page attendent que le logo s'efface */
html.splash-lock body>:not(#splash),html.splash-lock body>:not(#splash) *{animation-play-state:paused!important}
#splash .sp-icon{width:84px;height:84px;border-radius:22px;box-shadow:0 18px 40px -18px rgb(27 42 107/.55);animation:sp-pop .6s cubic-bezier(.2,.8,.2,1.2) both}
#splash .sp-logo{font:800 24px/1.2 'Hanken Grotesk',ui-sans-serif,system-ui,sans-serif;color:#1B2A6B;letter-spacing:-.01em;animation:sp-up .5s .15s cubic-bezier(.2,.7,.2,1) both}
#splash .sp-msg{font:500 14px/1.5 'Hanken Grotesk',ui-sans-serif,system-ui,sans-serif;color:#535A78;max-width:300px;animation:sp-up .5s .3s cubic-bezier(.2,.7,.2,1) both}
#splash .sp-spin{margin-top:10px;width:28px;height:28px;border-radius:50%;border:3px solid #DCE0F0;border-top-color:#C94310;animation:spin .7s linear infinite}
@keyframes sp-pop{from{opacity:0;transform:scale(.8)}to{opacity:1;transform:none}}
@keyframes sp-up{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
@keyframes spin{to{transform:rotate(360deg)}}
[data-theme=dark] #splash{background:#0E1430}[data-theme=dark] #splash .sp-logo{color:#F6F2E9}[data-theme=dark] #splash .sp-msg{color:#B4BAD6}
@media (prefers-reduced-motion:reduce){#splash *{animation-duration:.01ms!important}}
`;
// Il s'efface dès que la page est lisible, sans attendre les photos ni le code.
const SPLASH_JS = `
(function(){var d=document.documentElement,t0=Date.now(),done=false;d.classList.add('splash-lock');
function end(){if(done)return;done=true;d.classList.add('splash-out');d.classList.remove('splash-lock');dispatchEvent(new Event('tsena:splash-out'));
setTimeout(function(){d.classList.add('splash-done');dispatchEvent(new Event('tsena:splash-done'));},450);}
function hide(){setTimeout(end,Math.max(0,400-(Date.now()-t0)));}
if(document.readyState!=='loading')hide();else addEventListener('DOMContentLoaded',hide);
setTimeout(end,3000);})();
`;

export async function loader({ request }: { request: Request }) {
  const { pays: code, langue } = adresse(request);
  const [me, cats, { items, fermees }, { ailleurs }] = await Promise.all([getMe(request), getCategories(langue), getPays(), getCompte(request)]);
  const zone = items.find((z) => z.code === code);
  if (!zone) throw data('Ce pays n’existe pas.', { status: 404 });
  return { me, cats, langue, zone, fermees, ouverts: items.filter((z) => z.state === 'open'), ailleurs: items.find((z) => z.code === ailleurs) || null, origine: new URL(request.url).origin };
}

// Le profil et le menu ne sont rechargés qu'après une action (formulaire) ou en ouvrant
// Tsena Chat et les notifications : une requête de moins à chaque changement de page.
export function shouldRevalidate({ formMethod, nextUrl, defaultShouldRevalidate }: ShouldRevalidateFunctionArgs) {
  if (formMethod && formMethod !== 'GET') return defaultShouldRevalidate;
  return /^\/([a-z]{2}(\/en)?\/)?(messages|notifications|connexion|deconnexion|verification|compte|ma-boutique\/tsena-chat)/.test(nextUrl.pathname);
}

// Pages lisibles même quand le marché du pays n'est pas encore ouvert
const LIBRES = /^\/(vendre|contact|pages|blog|pays|deconnexion)(\/|$)/;
// Pages sans adresse publique : ni moteur de recherche, ni version dans les autres pays
const PRIVEES = /^\/(ma-boutique|admin|compte|commandes|membres|messages|notifications|signal|paiement|profil|verification|ailleurs|deconnexion|a\/[^/]+\/)/;
const BARE = /^\/(ma-boutique|admin|connexion|inscription|verification|mot-de-passe-oublie)(\/|$)/;

export function Layout({ children }: { children: React.ReactNode }) {
  const { tr, langue } = useTr();
  return (
    <html lang={langue} suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#1B2A6B" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-title" content={tr('Tsena Market')} />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <Meta />
        <Links />
        <Versions />
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
        <script dangerouslySetInnerHTML={{ __html: THEME_HEAD_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: PWA_HEAD_SCRIPT }} />
        <style dangerouslySetInnerHTML={{ __html: SPLASH_CSS }} />
      </head>
      <body>
        <div id="splash" role="status" aria-label={tr('Chargement de Tsena Market')}>
          <img className="sp-icon" src="/icons/icon-192.png?v=2" alt="" width={84} height={84} />
          <div className="sp-logo">{tr('Bienvenue Sur Tsena Market')}</div>
          <p className="sp-msg">{tr('Un Centre Commercial Pour Tous')}</p>
          <div className="sp-spin" />
        </div>
        <script dangerouslySetInnerHTML={{ __html: SPLASH_JS }} />
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

// Adresse de référence et versions par pays et par langue, pour les moteurs de recherche
function Versions() {
  const d = useRouteLoaderData<typeof loader>('root');
  const chemin = useLocation().pathname.replace(/\/$/, ''), base = useHref('/').replace(/\/$/, '');
  const provisoire = useMatches().some((m: any) => { const x = m.data ?? m.loaderData; return x?.shop?.provisional || x?.l?.shop?.provisional; });
  if (!d) return null;
  // Les boutiques de présentation ne doivent pas apparaître dans les moteurs de recherche
  if (PRIVEES.test(chemin) || provisoire || d.zone.state !== 'open') return <meta name="robots" content="noindex" />;
  // Une annonce ou une boutique n'existe que dans son pays
  const zones = /^\/[ab]\//.test(chemin) ? [d.zone] : d.ouverts;
  const url = (z: Zone, l: Langue) => `${d.origine}/${z.code.toLowerCase()}${l === 'en' ? '/en' : ''}${chemin}`;
  return (
    <>
      <link rel="canonical" href={`${d.origine}${base || `/${d.zone.code.toLowerCase()}`}${chemin}`} />
      {zones.flatMap((z) => (['fr', 'en'] as const).map((l) => <link key={z.code + l} rel="alternate" hrefLang={`${l}-${z.code}`} href={url(z, l)} />))}
      <link rel="alternate" hrefLang="x-default" href={url(zones[0], 'fr')} />
    </>
  );
}

export default function App() {
  const { me, cats, zone, ailleurs } = useLoaderData<typeof loader>();
  useRevealOnScroll();
  useBusyButtons();
  useServiceWorker();
  const nav = useNavigation();
  const loading = nav.state === 'loading' && !nav.formMethod;
  const path = useLocation().pathname;
  // Espaces « application » (commerçant, administration) et écrans d'inscription : pleine page, sans en-tête ni pied du site
  const ferme = zone.state !== 'open' && !LIBRES.test(path);
  if (BARE.test(path) && !ferme) return (<ZoneProvider value={zone}><NavProgress /><PageSpinner /><Outlet /></ZoneProvider>);
  return (
    <ZoneProvider value={zone}>
      <NavProgress />
      <PageSpinner />
      <InstallPrompt />
      {ailleurs && !ferme && <BandeauAilleurs pays={ailleurs} />}
      <Header me={me} cats={cats} />
      <main className={`min-h-[60vh] transition-opacity duration-200 ${loading ? 'opacity-60 delay-150' : 'opacity-100'}`} aria-busy={loading}>{ferme ? <Bientot /> : <Outlet />}</main>
      <Footer />
      <TabBar me={me} />
      <Chat />
    </ZoneProvider>
  );
}

export function ErrorBoundary() {
  const { tr } = useTr();
  const error = useRouteError();
  const root = useRouteLoaderData<typeof loader>('root');
  // Marché pas encore ouvert : l'API refuse ses pages, le visiteur voit l'annonce de l'ouverture
  if (root && root.zone.state !== 'open') return <ZoneProvider value={root.zone}><main><Bientot /></main></ZoneProvider>;
  const status = isRouteErrorResponse(error) ? error.status : 500;
  const msg = isRouteErrorResponse(error) ? tr(typeof error.data === 'string' ? error.data : error.statusText) : tr('Une erreur inattendue est survenue.');
  return (
    <main className="container-x py-20 text-center">
      <p className="font-display text-6xl font-bold text-accent">{status}</p>
      <h1 className="font-display text-2xl font-bold text-titre mt-4">{status === 404 ? tr('Page Introuvable') : tr('Un Problème Est Survenu')}</h1>
      <p className="text-muted mt-2">{status === 404 ? tr('Cette page n’existe pas ou a été retirée.') : msg}</p>
      <Link prefetch="intent" to="/" className="btn-primary mt-6">{tr('Retour À L’Accueil')}</Link>
    </main>
  );
}
