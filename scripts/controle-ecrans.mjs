// Contrôle des écrans : aucun débordement, aucune erreur, textes lisibles, à toutes les largeurs, en clair et en sombre.
// Usage : SITE=http://localhost:5173/sn/en TEL=77… MDP=… node scripts/controle-ecrans.mjs [dossier-des-captures]
// TEL et MDP : compte de test commerçant ; TEL_ADMIN (facultatif) : compte de l'équipe, même mot de passe.
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const SITE = process.env.SITE || 'http://localhost:5173/sn';
const BASE = new URL(SITE).pathname.replace(/\/$/, '');
const OUT = process.argv[2];
const WIDTHS = [320, 360, 390, 601, 768, 1280, 1366, 1920];
const SHOT = [390, 1366];
const INFO = ['a-propos', 'comment-ca-marche', 'abonnement', 'campagnes', 'mise-en-avant', 'faq', 'livraison', 'devenir-livreur', 'devenir-partenaire', 'devenir-investisseur', 'parrainage', 'formation', 'tutoriels', 'demos', 'api', 'temoignages', 'soutenir', 'cookies', 'confidentialite', 'conditions'];
const PUBLIC = ['/', '/categories', '/recherche', '/recherche?promo=1', '/c/femmes', '/boutiques', '/boutiques?vue=par-univers&type=fixed', '/b/point-mobile', '/carte', '/vendre', '/contact', '/connexion', '/inscription', '/mot-de-passe-oublie', '/pays', '/blog', '/blog/photos', '/blog/choisir-sa-facon-de-vendre', '/page-inconnue', ...INFO.map((x) => `/pages/${x}`)];
const MEMBER = ['/compte', '/compte/avis', '/compte/avis?vue=vendeur', '/compte/favoris', '/compte/tsena-ia', '/compte/tsena-ia?vue=vendre', '/compte/credits', '/compte/securite', '/compte/pays', '/compte/demenager', '/commandes', '/signalements', '/notifications', '/messages', '/ma-boutique', '/ma-boutique/annonces', '/ma-boutique/annonces/nouvelle', '/ma-boutique/commandes', '/ma-boutique/commandes?vue=liste', '/ma-boutique/abonnement', '/ma-boutique/visibilite', '/ma-boutique/tsena-ia', '/ma-boutique/tsena-ia/commandes', '/ma-boutique/tsena-ia/prix', '/ma-boutique/tsena-ia/recharger', '/ma-boutique/avis', '/ma-boutique/parametres', '/ma-boutique/tsena-chat'];
const ADMIN = ['/admin', '/admin/verifications', '/admin/annonces', '/admin/signalements', '/admin/revenus', '/admin/tsena-ia', '/admin/journal', '/admin/pays', '/admin/pays?pays=CI', '/admin/pays?pays=GH', '/admin/parametres', '/admin/parametres?vue=tarifs'];

const browser = await chromium.launch();
if (OUT) mkdirSync(OUT, { recursive: true });
const defects = new Map();
const add = (page, kind, detail, where) => { const k = `${page} | ${kind} | ${detail}`; defects.set(k, [...(defects.get(k) || []), where]); };

async function login(phone) {
  const c = await browser.newContext(); const p = await c.newPage();
  await p.goto(`${SITE}/connexion`); await p.fill('input[name=phone]', phone); await p.fill('input[name=password]', process.env.MDP);
  await Promise.all([p.waitForURL((u) => !u.pathname.endsWith('/connexion')), p.click('main button.btn-primary, form button.btn-primary')]);
  const state = await c.storageState(); await c.close(); return state;
}
// Dans la page : débordement, contraste des textes, zones tactiles, images cassées, champs sans nom
function inspect() {
  const out = []; const w = document.documentElement.clientWidth;
  const name = (e) => (e.innerText || e.textContent || e.getAttribute('aria-label') || e.name || e.className || e.tagName).toString().trim().slice(0, 40).replace(/\s+/g, ' ');
  // La page masque ce qui dépasse (overflow-x: clip) : on cherche donc les éléments eux-mêmes, hors zones défilantes
  const cut = (x) => { for (let n = x.parentElement; n && n !== document.body; n = n.parentElement) if (getComputedStyle(n).overflowX !== 'visible') return true; return false; };
  const wide = [...document.querySelectorAll('body *')].filter((x) => { const r = x.getBoundingClientRect(); return r.width > 1 && r.height > 1 && (r.right > w + 1 || r.left < -1) && x.checkVisibility({ visibilityProperty: true, opacityProperty: true }) && !cut(x); });
  if (wide.length) out.push(['débordement', `${wide[0].tagName}.${String(wide[0].className).slice(0, 60)}`]);
  const cv = document.createElement('canvas'); cv.width = cv.height = 1; const g = cv.getContext('2d', { willReadFrequently: true });
  const rgb = (c) => { g.clearRect(0, 0, 1, 1); g.fillStyle = c; g.fillRect(0, 0, 1, 1); const d = g.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const lum = (c) => { const [r, v, b] = c.map((x) => { x /= 255; return x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * v + .0722 * b; };
  const seen = new Set();
  const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (tw.nextNode()) {
    const e = tw.currentNode.parentElement; if (!tw.currentNode.nodeValue.trim() || seen.has(e)) continue; seen.add(e);
    const s = getComputedStyle(e); const r = e.getBoundingClientRect();
    if (!r.width || r.width < 2 || s.visibility === 'hidden' || e.closest('[aria-hidden=true],:disabled,.sr-only,noscript,script,style')) continue;
    if (parseFloat(s.fontSize) < 10.5) out.push(['texte trop petit', `${s.fontSize} « ${name(e)} »`]);
    let bg = null, n = e, photo = false; const layers = [];
    while (n) { const q = getComputedStyle(n); if (q.backgroundImage !== 'none' || [...(n.parentElement?.children || [])].some((x) => x !== n && x.tagName === 'IMG' && getComputedStyle(x).position === 'absolute')) { photo = true; break; } const c = rgb(q.backgroundColor); if (c[3] > 0) { layers.push(c); if (c[3] === 1) break; } n = n.parentElement; }
    if (photo || n?.querySelector?.(':scope > img')) continue;
    bg = [255, 255, 255]; for (const l of layers.reverse()) bg = bg.map((x, i) => x * (1 - l[3]) + l[i] * l[3]);
    const f = rgb(s.color); const fg = bg.map((x, i) => x * (1 - f[3]) + f[i] * f[3]);
    const [a, b] = [lum(fg), lum(bg)].sort((x, y) => y - x); const ratio = (a + .05) / (b + .05);
    const big = parseFloat(s.fontSize) >= 24 || parseFloat(s.fontSize) >= 18.66 && +s.fontWeight >= 700;
    if (ratio < (big ? 3 : 4.5) - .05) out.push(['contraste', `${ratio.toFixed(1)} « ${name(e)} »`]);
  }
  for (const i of document.images) if (i.complete && !i.naturalWidth && i.src) out.push(['image cassée', i.src.slice(-50)]);
  for (const e of document.querySelectorAll('a,button')) if (e.checkVisibility({ visibilityProperty: true }) && e.getBoundingClientRect().width && !(e.innerText.trim() || e.getAttribute('aria-label') || e.title || e.querySelector('img[alt]:not([alt=""])'))) out.push(['bouton sans nom', e.outerHTML.slice(0, 80)]);
  for (const e of document.querySelectorAll('input:not([type=hidden]):not([aria-hidden=true]),select,textarea')) if (e.checkVisibility({ visibilityProperty: true }) && e.getBoundingClientRect().width && !(e.labels?.length || e.getAttribute('aria-label') || e.getAttribute('aria-labelledby'))) out.push(['champ sans nom', e.name || e.placeholder]);
  if (document.querySelectorAll('h1').length !== 1) out.push(['titre principal', `${document.querySelectorAll('h1').length} h1`]);
  if (/à confirmer|\[object|undefined|NaN|\bnull\b|SM.IA|Sunu.Market/.test(document.body.innerText)) out.push(['texte interdit', document.body.innerText.match(/.{0,20}(à confirmer|\[object|undefined|NaN|\bnull\b|SM.IA|Sunu.Market).{0,20}/)[0]]);
  return out;
}

const jobs = [];
const seller = process.env.TEL && await login(process.env.TEL);
const staff = process.env.TEL_ADMIN && await login(process.env.TEL_ADMIN);
const first = async (state, path, sel) => { const c = await browser.newContext({ storageState: state || undefined }); const p = await c.newPage(); await p.goto(SITE + path); const h = await p.locator(sel.replace('"/', `"${BASE}/`)).first().getAttribute('href').catch(() => null); await c.close(); return h?.slice(BASE.length); };
const extra = [await first(null, '/recherche', 'a[href^="/a/"]'), await first(null, '/boutiques', 'a[href^="/b/"]')].filter(Boolean);
for (const [who, state, paths] of [['visiteur', null, [...PUBLIC, ...extra]], ['membre', seller, [...MEMBER]], ['equipe', staff, [...ADMIN]]]) {
  if (who !== 'visiteur' && !state) continue;
  if (who === 'membre') { const o = await first(state, '/ma-boutique/commandes?vue=liste', 'a[href^="/commandes/"]'); const m = await first(state, '/ma-boutique/tsena-chat', 'a[href^="/ma-boutique/tsena-chat/"]'); paths.push(...[o, m].filter(Boolean)); if (process.env.PAGES) paths.push(...process.env.PAGES.split(',')); }
  if (process.env.SEULEMENT) paths.splice(0, paths.length, ...paths.filter((x) => process.env.SEULEMENT.split(',').includes(x)));
  for (const path of paths) for (const theme of ['light', 'dark']) jobs.push({ who, state, path, theme });
}
let seen = 0;
await Promise.all(Array.from({ length: Number(process.env.PAGES_EN_PARALLELE || 4) }, async () => {
  while (jobs.length) {
    const { who, state, path, theme } = jobs.shift();
    const c = await browser.newContext({ storageState: state || undefined, reducedMotion: 'reduce', serviceWorkers: 'block', deviceScaleFactor: 1, viewport: { width: 1366, height: 900 } });
    await c.addInitScript((t) => { try { localStorage.setItem('tsena-theme', t); } catch { /* stockage refusé */ } }, theme);
    const p = await c.newPage();
    p.on('pageerror', (e) => add(path, 'erreur', e.message.slice(0, 120), theme));
    p.on('console', (m) => m.type() === 'error' && !/404/.test(m.text()) && add(path, 'console', m.text().slice(0, 140), theme));
    const r = await p.goto(SITE + path, { waitUntil: 'load' });
    // Les blocs sous l'écran ne sont dessinés qu'au défilement : tout dessiner ici pour tout contrôler
    await p.addStyleTag({ content: '.dessin-differe, .plus-bas > * { content-visibility: visible !important; }' });
    if (r.status() >= 400 && path !== '/page-inconnue') add(path, 'statut', String(r.status()), theme);
    await p.waitForTimeout(700);
    for (const w of WIDTHS) {
      await p.setViewportSize({ width: w, height: w < 700 ? 844 : 900 }); await p.waitForTimeout(60);
      for (const [k, d] of await p.evaluate(inspect)) add(path, k, d, `${w} ${theme}`);
      if (OUT && SHOT.includes(w)) { await p.evaluate(async () => { document.querySelectorAll('img').forEach((i) => { i.loading = 'eager'; }); await Promise.race([Promise.all([...document.images].map((i) => i.decode().catch(() => {}))), new Promise((x) => setTimeout(x, 1500))]); }); await p.screenshot({ path: `${OUT}/${w}-${theme}-${who}-${path === '/' ? 'accueil' : path.replace(/[^a-z0-9]+/gi, '_').slice(1, 41)}.jpg`, type: 'jpeg', quality: 70, fullPage: true }); }
      seen += 1;
    }
    await c.close();
  }
}));
await browser.close();
for (const [k, v] of [...defects].sort()) console.log(`${k} | ${v.length} × (${v.slice(0, 3).join(', ')})`);
console.log(`${seen} écrans contrôlés, ${defects.size} défaut(s) distinct(s).`);
process.exit(defects.size ? 1 : 0);
