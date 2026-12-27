// Contrôle des traductions : chaque texte français du code a sa version anglaise dans app/i18n/en.json,
// avec les mêmes valeurs entre accolades, et aucune traduction ne reste sans texte.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import ts from 'typescript';

const en = JSON.parse(readFileSync('app/i18n/en.json', 'utf8'));
// Textes qui ne sont pas affichés dans une page
const IGNORES = new Set(['SESSION_SECRET manquant ou trop court (32 caractères au moins).', 'Sénégal', 'ArrowDown', 'ArrowUp', 'Enter']);
// Noms de lieux et classes de lettres : rien à traduire
const fichiers = readdirSync('app', { recursive: true }).filter((f) => /\.tsx?$/.test(f) && !/^lib\/(lieux|largeur)\.ts$/.test(f));
const vus = new Set(), manques = [];

const variables = (s) => [...new Set([...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).filter((v) => v !== 's' && v !== 's2'))].sort().join();
for (const f of fichiers) {
  const source = ts.createSourceFile(f, readFileSync(join('app', f), 'utf8'), ts.ScriptTarget.Latest, true);
  const lire = (n, traduit, direct = false) => {
    if (ts.isImportDeclaration(n)) return;
    if (ts.isCallExpression(n) && /^(tr|titre|traduire)$/.test(n.expression.getText(source))) return n.arguments.forEach((a, i) => lire(a, i === 0 || n.expression.getText(source) === 'titre', i === 0));
    if (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n)) {
      const t = n.text;
      vus.add(t);
      // Dans tr(…) : toute phrase. Ailleurs : un texte accentué ou avec une apostrophe typographique est du français affiché.
      const francais = traduit ? /[A-Za-zÀ-ÿ]{2}/.test(t) && (direct || !/^[a-z_-]+$/.test(t)) : (/[À-ÿ’]/.test(t) || /^[\d{][^/]* (Par )?(Jours?|Mois)\b/.test(t)) && !/[{};]\s*\n|^\s*#splash/.test(t) && t.length < 600;
      if (francais && !(t in en) && !IGNORES.has(t)) manques.push(`${f}:${source.getLineAndCharacterOfPosition(n.getStart(source)).line + 1} « ${t.slice(0, 90)} »`);
    }
    // Une comparaison n'est pas un texte affiché
    const compare = ts.isBinaryExpression(n) && /===|!==/.test(n.operatorToken.getText(source));
    ts.forEachChild(n, (c) => lire(c, traduit && !compare));
  };
  lire(source, false);
}
const inutiles = Object.keys(en).filter((k) => !vus.has(k));
const valeurs = Object.entries(en).filter(([k, v]) => !v || variables(k) !== variables(v)).map(([k]) => k);
for (const [titre, liste] of [['Sans traduction anglaise', manques], ['Traduction sans texte', inutiles], ['Valeurs différentes', valeurs]]) if (liste.length) console.error(`${titre} (${liste.length}) :\n  ${liste.join('\n  ')}`);
if (manques.length || inutiles.length || valeurs.length) process.exit(1);
console.log(`${Object.keys(en).length} textes traduits.`);
