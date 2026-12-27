// Parcours complet dans un vrai navigateur : commander, accepter, fixer la remise, recevoir, se noter dans les deux sens.
// Usage : SITE=… MDP=… ACHETEUR=70… VENDEUR=70… FOIS=3 node scripts/parcours.mjs   (base de test seulement)
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const { chromium } = createRequire(import.meta.url)('playwright');

const SITE = process.env.SITE || 'http://localhost:5173/sn';
const BASE = new URL(SITE).pathname.replace(/\/$/, '');
const browser = await chromium.launch();
const open = async (phone, mobile) => {
  const c = await browser.newContext({ reducedMotion: 'reduce', serviceWorkers: 'block', viewport: mobile ? { width: 390, height: 844 } : { width: 1366, height: 900 } });
  const p = await c.newPage(); p.setDefaultTimeout(10000);
  await p.goto(`${SITE}/connexion`); await p.fill('input[name=phone]', phone); await p.fill('input[name=password]', process.env.MDP);
  await p.click('form button.btn-primary'); await p.waitForURL((u) => !u.pathname.endsWith('/connexion'));
  return p;
};
const text = (p) => p.locator('main').innerText();
const rate = async (p, id, stars, comment) => {
  await p.goto(`${SITE}/commandes/${id}/avis`); await p.waitForLoadState('networkidle');
  await p.click(`[role=radio][aria-label="${stars} sur 5"]`); await p.fill('textarea[name=comment]', comment);
  await p.click('text=Envoyer Mon Avis'); await p.waitForSelector('text=Votre Note');
};
const buyer = await open(process.env.ACHETEUR, true); const seller = await open(process.env.VENDEUR, false);
await seller.goto(`${SITE}/ma-boutique/annonces`);
for (let n = 1; n <= Number(process.env.FOIS || 1); n++) {
  const t0 = Date.now();
  await buyer.goto(`${SITE}/b/${process.env.BOUTIQUE || 'moussa-tech'}`);
  await buyer.locator(`a[href^="${BASE}/a/"]`).first().click(); await buyer.waitForURL('**/a/*');
  await buyer.click('a:has-text("Commander")'); await buyer.waitForURL('**/commander'); await buyer.waitForLoadState('networkidle');
  await buyer.click('text=Envoyer La Commande'); await buyer.waitForURL((u) => !u.pathname.endsWith('/commander'));
  await buyer.goto(`${SITE}/commandes`);
  const id = (await buyer.locator(`a[href^="${BASE}/commandes/"]`).first().getAttribute('href')).split('/').pop();
  await seller.goto(`${SITE}/commandes/${id}`); await seller.waitForLoadState('networkidle');
  await seller.click('main button:has-text("Accepter")'); await seller.waitForSelector('text=Prévoir La Remise');
  await seller.click('text=Prévoir La Remise'); await seller.fill('input[name=meetingPlace]', 'Marché Sandaga'); await seller.click('text=Confirmer La Remise'); await seller.waitForSelector('text=Marché Sandaga');
  await buyer.goto(`${SITE}/commandes/${id}`); await buyer.waitForLoadState('networkidle');
  await buyer.click('button:has-text("Bien Reçu")'); await buyer.waitForSelector('text=Notez Le Vendeur');
  await rate(buyer, id, 5, `Vendeur ponctuel ${n}`);
  assert.match(await text(buyer), /Votre Note/); assert.match(await text(buyer), /Pas encore reçue/);
  await seller.goto(`${SITE}/commandes/${id}`); assert.match(await text(seller), /s’ouvre dès que vous notez/); assert.doesNotMatch(await text(seller), /Vendeur ponctuel/, 'avis caché avant la seconde note');
  await rate(seller, id, 4, `Acheteur sérieux ${n}`);
  assert.match(await text(seller), new RegExp(`Vendeur ponctuel ${n}`));
  await buyer.reload(); assert.match(await text(buyer), new RegExp(`Acheteur sérieux ${n}`));
  await buyer.goto(`${SITE}/compte/avis?vue=acheteur`); assert.match(await text(buyer), new RegExp(`Acheteur sérieux ${n}`));
  console.log(`Parcours ${n} réussi en ${((Date.now() - t0) / 1000).toFixed(1)} s`);
}
await browser.close();
