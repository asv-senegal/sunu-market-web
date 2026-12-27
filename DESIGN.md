# Direction du design : Tsena Market

Référence validée le 27/12/2026 : maquette Tsena Market v1.3. Les valeurs vivent dans `app/app.css` (`@theme`) ; ce fichier dit comment s'en servir.

## Intention

Une allée de marché couverte : des étals clairs, des photos vraies, un auvent rayé au-dessus de chaque boutique. L'écran reste sobre et laisse la place aux articles, aux prix et aux notes.

## Signature

L'auvent rayé (`Auvent`, classes `.auvent`, `.auvent-fin`) : en haut des bannières, des boutiques, des écrans vides et du pied de page. Chaque boutique garde la même couleur (`shopTone`). Pas d'autre décor.

## Couleurs

| Rôle | Classe | Clair | Sombre |
|---|---|---|---|
| Fond, carte | `bg-fond`, `bg-surf` | #FFFFFF | #0E1430, #1A2249 |
| Bande douce | `bg-sable` | #FBF4E9 | #141B3D |
| Titre | `text-titre` | #1B2A6B | #F6F2E9 |
| Texte, texte second | `text-ink`, `text-muted` | #161C3A, #535A78 | #F1F2FA, #B4BAD6 |
| Action | `btn-primary` | #C94310 | #C94310 |
| Accent en texte ou icône | `text-accent` | #C94310 | #FF9A6E |
| Vérifié, réussite | `text-ok` | #086561 | #8FE3DA |
| Erreur, attention | `text-err`, `text-warn` | #B3261E, #8A5A00 | #FFB4AB, #FFD27A |
| Étoile | `text-star` | #D98A00 | #FFC24D |

Une couleur écrite en dur ne change pas en mode sombre : utiliser les classes ci-dessus.

## Textes

Montserrat pour les titres et les prix, Inter pour le reste. Titre de page 22 à 28 px, titre de bloc 18 à 20 px, texte 14 à 15 px, note 12 à 13 px, jamais sous 11 px. Majuscule à chaque mot et « & » dans les titres, menus et boutons.

## Mise en page

Largeur utile 1 240 px (`container-x`), identique pour l'en-tête, les pages et le pied de page. Cartes d'une rangée de même hauteur, contenu centré. Arrondi 14 px pour les cartes, 12 px pour les boutons et les champs. Boutons et liens principaux de 44 px de haut.

## Composants

`Banner`, `BlockTitle`, `ListingCard`, `ShopCard`, `Rating`, `Stars`, `ReviewsBlock`, `AdBanner`, `Empty`, `Field` dans `app/components/ui.tsx` ; `Select` à la place de la liste du navigateur. Un écran vide dit quoi faire ensuite, sans exemple inventé.

## Notes

La note est visible partout où un membre choisit : article, boutique, commande, discussion. L'acheteur note le vendeur et le vendeur note l'acheteur ; les deux avis s'ouvrent ensemble, ou après 14 jours.

## Contrôle avant livraison

`npm run controle:ecrans` : 320, 360, 390, 601, 768, 1 280, 1 366 et 1 920 px, en clair et en sombre, visiteur, membre et équipe. Résultat attendu : 0 défaut.
