# Tsena Market : site web (frontend)

Site et application web de Tsena Market, le centre commercial en ligne, un marché par pays, départ au Sénégal. Ce dépôt contient uniquement l'interface ; les données viennent de l'API (dépôt **sunu-market-api**). Document confidentiel, réservé à l'équipe.

## Technologies

React 19, React Router 7 (mode framework, rendu serveur SSR), Vite, Tailwind CSS 4, icônes Lucide.

Le navigateur ne parle qu'à ce serveur web : les loaders et actions appellent l'API côté serveur avec le jeton de session (cookie httpOnly signé). L'API n'est donc jamais exposée au navigateur et il n'y a pas de CORS à gérer.

## Démarrage

Prérequis : Node.js 22 ou plus, et l'API **sunu-market-api** lancée (par défaut sur http://localhost:4000).

```bash
npm install
cp .env.example .env      # API_URL et SESSION_SECRET
npm run dev               # développement : http://localhost:5173
```

| Commande | Rôle |
|---|---|
| `npm run dev` | Développement avec rechargement à chaud (plus lent, compile à la demande) |
| `npm run preview` | Construit puis lance la version de production : **c'est elle qui donne la vraie fluidité** |
| `npm run build` puis `npm start` | Production (port `PORT`, 3000 par défaut) |
| `npm run typecheck` | Vérification des types |
| `npm run controle` | Cherche une clé, un mot de passe ou un ancien nom oublié dans le code |
| `npm run controle:ecrans` | Contrôle les écrans de 320 à 1 920 px, en clair et en sombre (Playwright, base de test) |
| `npm run parcours` | Joue le parcours complet : commande, remise, réception, notes dans les deux sens (base de test) |

## Organisation

```
app/root.tsx            mise en page, en-tête, pied de page, barre de progression
app/routes.ts           liste des routes (maquette Tsena Market v1.3)
app/routes/             pages publiques, seller/ (Ma Boutique), admin/ (Espace Administrateur)
app/components/         Shell (en-tête, menu, pied de page), Logo, Theme (clair, sombre), ui (cartes, notes, bannières), Select, motion
app/lib/                api.server (appels à l'API), session.server (7 jours), pages (textes d'information et blog), format
public/demo/            photos de démonstration (Pexels, voir CREDITS-pexels.txt)
```

## Composants clés

- **`Select`** (`app/components/Select.tsx`) : liste déroulante de la charte, à utiliser à la place de `<select>`.
  - Accessible au clavier (flèches, Entrée, Échap, première lettre), recherche intégrée au-delà de 10 options.
  - Compatible avec les formulaires (`name`, `required`), mode contrôlé (`value`, `onChange`) ou non (`defaultValue`).
  - `autoSubmit` envoie le formulaire à chaque choix (filtres du catalogue).
  - Panneau du bas sur téléphone, s'ouvre vers le haut s'il manque de place.
  ```tsx
  <Select name="quarter" options={QUARTERS} placeholder="Choisir votre quartier" required />
  <Select value={cat} onChange={setCat} options={[{ value: 'femmes', label: 'Femmes', hint: 'Mode et beauté' }]} />
  ```
- **`motion`** : apparitions au défilement, carrousels, compteurs, anneaux de progression.

Le design (couleurs, tailles, composants) est décrit dans **[DESIGN.md](DESIGN.md)**.

## Mise en ligne

Déploiement automatique sur PlanetHoster N0C par GitHub Actions (build, FTP, SSH) : voir **[DEPLOYMENT.md](DEPLOYMENT.md)** et `.github/workflows/deploy.yml`. Démarrage par Passenger : `server.cjs`.

## Fluidité

- Préchargement des pages au survol ou au toucher des liens (`prefetch="intent"`).
- Le profil et le menu ne sont pas rechargés à chaque changement de page.
- Animations courtes (0,2 à 0,45 s), désactivées si l'appareil demande moins d'animations.
- Images en chargement différé, photos compressées par l'API.

Pour juger la fluidité, utilisez `npm run preview` : le mode `dev` compile chaque page au premier affichage.

## Pays & langues

- Une adresse par marché et par langue : `/sn`, `/sn/en`, `/ci`, `/ci/en`… `server.cjs` sert la même application sous chaque adresse et envoie les adresses sans pays vers le dernier marché visité (cookie `tsena_zone`, le Sénégal par défaut).
- `app/lib/zone.server.ts` lit le pays et la langue dans l'adresse et les transmet à l'API (`X-Pays`, `X-Langue`). `app/lib/session.server.ts` garde une connexion par pays.
- Textes : le français est écrit dans le code, `tr('Texte français')` ; l'anglais est dans `app/i18n/en.json`. `npm run controle` refuse un texte sans traduction. Valeurs communes à tous les textes : `{abonnement}`, `{jour}`, `{mille}`, `{credits}`, `{devise}`, `{loi}`.
- Montants, dates et numéros passent par `useTr()` (`fcfa`, `dateFr`, `telephone`…) : monnaie, fuseau et indicatif viennent du pays.
- Un pays s'ouvre dans Espace Administrateur, Pays & Langues. Tant qu'il est fermé, son adresse affiche « Bientôt Disponible ».
- `npm run dev` sert un seul marché, sans préfixe. Pour essayer les pays et l'anglais : `npm run preview`.
- Parcours à rejouer avant une mise en ligne (base de test) : `scripts/parcours.mjs`, `scripts/parcours-pays.mjs`, `scripts/parcours-ia.mjs` (IA simulée), et `scripts/controle-ecrans.mjs` avec `SITE=…/sn` puis `SITE=…/sn/en`.
