// Parcours de Tsena IA dans un vrai navigateur : prix minimum du vendeur, recherche, négociation, accord des deux membres, commande.
// Usage : SITE=… MDP=… ACHETEUR=70… VENDEUR=70… FOIS=3 node scripts/parcours-ia.mjs   (base de test et IA simulée seulement)
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const { chromium } = createRequire(import.meta.url)('playwright');

const SITE = process.env.SITE || 'http://localhost:5173/sn', EN = SITE.endsWith('/en');
const T = EN ? { cherche: 'Start My AI', nego: 'Negotiate', accepte: 'Accept & Order', vend: 'Accept This Price', accord: 'Agreed at', prix: 'Save', garde: 'Saved', attend: 'waiting for the seller' }
  : { cherche: 'Lancer Mon IA', nego: 'Négocier', accepte: 'Accepter & Commander', vend: 'Accepter Ce Prix', accord: 'Accord à', prix: 'Enregistrer', garde: 'Enregistré', attend: 'attendons l’accord du vendeur' };
const PRIX = 32000, MINIMUM = 28000, BUDGET = 30000;
const nombre = (s) => Number(s.replace(/\D/g, ''));
const browser = await chromium.launch();
const erreurs = [];
const open = async (phone, mobile) => {
  const c = await browser.newContext({ reducedMotion: 'reduce', serviceWorkers: 'block', viewport: mobile ? { width: 390, height: 844 } : { width: 1366, height: 900 } });
  const p = await c.newPage(); p.setDefaultTimeout(12000);
  p.on('pageerror', (e) => erreurs.push(`${phone} : ${e.message}`));
  await p.goto(`${SITE}/connexion`); await p.fill('input[name=phone]', phone); await p.fill('input[name=password]', process.env.MDP);
  await p.click('form button.btn-primary'); await p.waitForURL((u) => !u.pathname.endsWith('/connexion'));
  return p;
};
const aller = async (p, chemin) => { await p.goto(SITE + chemin); await p.waitForLoadState('networkidle').catch(() => {}); };
const solde = async (p) => { await aller(p, '/compte/tsena-ia'); return nombre(await p.locator('main a[href$="/compte/credits"].chip').first().innerText()); };
// Le vendeur active son IA et fixe son prix minimum
const buyer = await open(process.env.ACHETEUR, true), seller = await open(process.env.VENDEUR, false);

await aller(seller, '/ma-boutique/tsena-ia/commandes');
if (!(await seller.isChecked('input[name=chatbot_enabled]'))) await seller.locator('label', { has: seller.locator('input[name=chatbot_enabled]') }).click();
await seller.click('[role=combobox]'); await seller.locator('[role=option]').nth(1).click();
await seller.click(`form button.btn-primary:has-text("${T.prix}")`); await seller.locator('main [role=status]').first().waitFor();
await aller(seller, '/ma-boutique/tsena-ia/prix');
const ligne = seller.locator('li.card', { hasText: 'double SIM' });
await ligne.locator('input[name=floor]').fill(String(MINIMUM)); await ligne.locator(`button:has-text("${T.prix}")`).click(); await ligne.locator(`[role=status]:has-text("${T.garde}")`).waitFor();

for (let n = 1; n <= Number(process.env.FOIS || 1); n++) {
  const t0 = Date.now(), avant = await solde(buyer);
  await buyer.fill('textarea[name=query]', 'téléphone double SIM'); await buyer.fill('input[name=budget]', String(BUDGET));
  await buyer.click(`button:has-text("${T.cherche}")`);
  const trouve = buyer.locator('li.card', { hasText: 'double SIM' }).filter({ has: buyer.locator('input[name=listingId]') }).first();
  await trouve.waitFor(); await trouve.locator(`button:has-text("${T.nego}")`).click(); await buyer.waitForURL('**/messages/*');
  const fil = buyer.url().split('/').pop();
  await buyer.locator(`button:has-text("${T.accepte}")`).waitFor({ timeout: 25000 });
  const vue = await buyer.locator('form', { has: buyer.locator(`button:has-text("${T.accepte}")`) }).innerText();
  const prix = nombre(vue.match(new RegExp(`${T.accord} ([\\d\\s,.]+)`))[1]);
  assert.ok(prix <= BUDGET && prix >= MINIMUM && prix < PRIX, `prix ${prix} entre le minimum et le budget`);
  await aller(seller, `/ma-boutique/tsena-chat/${fil}`);
  assert.doesNotMatch((await seller.locator('main').innerText()).replace(/\s|,/g, ''), /30000/, 'le budget de l’acheteur reste caché');
  if (prix !== MINIMUM) assert.doesNotMatch((await buyer.locator('main').innerText()).replace(/\s|,/g, ''), new RegExp(String(MINIMUM)), 'le prix minimum reste caché');
  await buyer.click(`button:has-text("${T.accepte}")`); await buyer.locator(`text=${T.attend}`).waitFor();
  await seller.reload(); await seller.waitForLoadState('networkidle').catch(() => {});
  await seller.click(`button:has-text("${T.vend}")`); await seller.locator('header + div .chip', { hasText: /SM-|TM-|CMD|·/ }).first().waitFor();
  await aller(buyer, '/commandes');
  assert.match((await buyer.locator('main').innerText()).replace(/\s/g, '').replace(/,/g, ''), new RegExp(String(prix)));
  const apres = await solde(buyer);
  assert.equal(avant - apres, 80, 'recherche 20 et négociation 60, rien de plus');
  console.log(`Parcours IA ${n} réussi en ${((Date.now() - t0) / 1000).toFixed(1)} s, prix ${prix}`);
}
assert.deepEqual(erreurs, [], 'aucune erreur dans le navigateur');
await browser.close();
