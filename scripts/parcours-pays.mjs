// Parcours « Pays & Langues » dans un vrai navigateur : adresses, ouverture d'un marché, second compte, passage d'un compte à l'autre, déménagement.
// Usage : ORIGINE=… MDP=… TEL_ADMIN=70… MEMBRE=70… PARTANT=70… node scripts/parcours-pays.mjs   (base de test seulement, code SMS affiché)
// MEMBRE et PARTANT : deux comptes vérifiés du Sénégal, sans compte en Côte d'Ivoire ; PARTANT n'a aucune commande en cours.
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const { chromium } = createRequire(import.meta.url)('playwright');

const O = process.env.ORIGINE || 'http://localhost:5173';
const browser = await chromium.launch();
const erreurs = [];
const page = async (options = {}) => {
  const c = await browser.newContext({ reducedMotion: 'reduce', serviceWorkers: 'block', viewport: { width: 1366, height: 900 }, locale: 'fr-FR', ...options });
  const p = await c.newPage(); p.setDefaultTimeout(10_000);
  p.on('pageerror', (e) => erreurs.push(`${p.url()} : ${e.message}`));
  p.on('dialog', (d) => d.accept());
  return p;
};
const chemin = (p) => new URL(p.url()).pathname;
const aller = async (p, u) => { const r = await p.goto(O + u); await p.waitForLoadState('networkidle'); return r; };
const texte = (p) => p.locator('main').innerText();
const connexion = async (p, tel) => {
  await aller(p, '/sn/connexion'); await p.fill('input[name=phone]', tel); await p.fill('input[name=password]', process.env.MDP);
  await p.click('form button.btn-primary'); await p.waitForURL((u) => !u.pathname.endsWith('/connexion'));
};
const numero = () => `07${String(Math.floor(Math.random() * 1e8)).padStart(8, '0')}`;
/** Demande le code SMS affiché en développement et le saisit. */
const codeSms = async (p) => {
  await p.click('button:has-text("Recevoir Le Code")');
  const code = (await p.locator('text=/Mode développement\\s:\\s\\d{6}/').innerText()).match(/\d{6}/)[0];
  await p.locator('[role=group] input[inputmode=numeric]').first().fill(code);
};
const etape = (t) => console.log(`✓ ${t}`);

// 1. Adresses et langues
const v = await page();
await aller(v, '/'); assert.equal(chemin(v), '/sn');
await aller(v, '/SN/en/recherche'); assert.equal(chemin(v), '/sn/en/recherche'); assert.equal(await v.getAttribute('html', 'lang'), 'en');
await aller(v, '/boutiques'); assert.equal(chemin(v), '/sn/en/boutiques', 'le dernier marché visité est gardé');
assert.equal((await aller(v, '/zz')).status(), 404);
const anglais = await page({ locale: 'en-GB' }); await aller(anglais, '/'); assert.equal(chemin(anglais), '/sn/en');
etape('Adresses et langues');

// 2. L'administrateur ouvre la Côte d'Ivoire
const admin = await page(); await connexion(admin, process.env.TEL_ADMIN);
await aller(admin, '/sn/admin/pays?pays=CI');
if (await admin.locator('button:has-text("Ouvrir Ce Marché")').count()) {
  await aller(v, '/ci'); assert.match(await texte(v), /Bientôt Disponible/);
  await admin.click('button:has-text("Ouvrir Ce Marché")'); await admin.waitForSelector('button:has-text("Fermer Ce Marché")');
  etape('Marché ouvert par l’administration');
}
await aller(v, '/ci'); assert.doesNotMatch(await texte(v), /Bientôt Disponible\s:/);
assert.equal(await v.locator('main a[href*="/a/"]').count(), 0, 'aucune annonce du Sénégal en Côte d’Ivoire');

// 3. Un membre du Sénégal visite la Côte d'Ivoire, puis y ajoute un compte
const m = await page(); await connexion(m, process.env.MEMBRE);
await aller(m, '/ci'); await m.waitForSelector('text=Revenir À Mon Marché');
await aller(m, '/ci/messages'); assert.equal(chemin(m), '/ci/ailleurs');
await m.click('main a:has-text("Ajouter Un Compte Dans Ce Pays")'); await m.waitForURL('**/ci/inscription'); await m.waitForLoadState('networkidle');
assert.equal(await m.locator('input[name=firstName]').count(), 0, 'le nom vient de l’identité vérifiée');
await m.fill('input[name=phone]', numero()); await codeSms(m);
await m.fill('input[name=city]', 'Abidjan'); await m.fill('input[name=password]', process.env.MDP);
if (await m.locator('input[name=password2]').count()) await m.fill('input[name=password2]', process.env.MDP);
await m.check('form input[type=checkbox][required]'); await m.click('form button.btn-primary');
await m.waitForURL('**/ci/compte/pays'); await m.waitForSelector('text=Passer Sur Ce Compte'); assert.match(await texte(m), /Sénégal[\s\S]*Passer Sur Ce Compte|Passer Sur Ce Compte[\s\S]*Sénégal/);
etape('Second compte ajouté');
await m.click('button:has-text("Passer Sur Ce Compte")'); await m.waitForURL('**/sn/compte'); await m.waitForLoadState('networkidle');
await aller(m, '/ci/compte'); assert.equal(chemin(m), '/ci/compte', 'les deux comptes restent ouverts');
etape('Passage d’un compte à l’autre');

// 4. Déménagement : l'ancien compte est fermé, l'identité suit
const d = await page(); await connexion(d, process.env.PARTANT);
await aller(d, '/sn/compte/demenager'); await d.click('main a:has-text("Côte d")'); await d.waitForSelector('input[name=phone]');
await d.fill('input[name=phone]', numero()); await codeSms(d);
await d.fill('input[name=city]', 'Bouaké'); await d.check('input[name=confirm]');
await d.click('button:has-text("Déménager Mon Compte")'); await d.waitForURL('**/ci/compte/pays'); await d.waitForSelector('text=Compte Actif');
assert.doesNotMatch(await texte(d), /Passer Sur Ce Compte/);
await aller(d, '/sn/compte'); assert.equal(chemin(d), '/sn/ailleurs', 'l’ancien compte est fermé');
etape('Déménagement');

// 5. L'administrateur passe d'un pays à l'autre
await aller(admin, '/sn/admin/pays'); await admin.click('button[value=CI]:has-text("Administrer")'); await admin.waitForSelector('text=L’administration affiche maintenant ce pays.');
await aller(admin, '/sn/admin/annonces?vue=boutiques'); assert.doesNotMatch(await texte(admin), /Moussa Tech/, 'aucune boutique du Sénégal');
await aller(admin, '/sn/admin/pays'); await admin.click('button[value=SN]:has-text("Administrer")'); await admin.waitForSelector('text=L’administration affiche maintenant ce pays.');
etape('Pays administré');

assert.deepEqual(erreurs, []);
await browser.close();
console.log('Parcours « Pays & Langues » réussi.');
