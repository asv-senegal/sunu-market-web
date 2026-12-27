# Direction du design : Tsena Market

Référence validée le 27/12/2026 : maquette Tsena Market v2.0 (logo choisi le même jour, slogan changé par le Dr. NGONGANG à 14:49). Les valeurs vivent dans `app/app.css` (`@theme`) ; ce fichier dit comment s'en servir.

## Intention

Un vrai magasin en ligne : en-tête bleu avec une grande recherche, menu blanc centré, page grise et panneaux blancs, photos vraies, prix en premier. Rien de décoratif sans utilité.

## Signature

Le sac bleu dont le T est l'initiale, anse orange (`Logo.tsx`). Nom en Outfit 800, slogan « Un Centre Commercial Pour Tous » à la largeur du nom. L'auvent rayé de la version 1.3 est retiré. Icônes bleues ou orange, jamais vertes : le vert est réservé à ASV.

## Couleurs

| Rôle | Classe | Clair | Sombre |
|---|---|---|---|
| Fond, carte | `bg-fond`, `bg-surf` | #FFFFFF | #0E1430, #1A2249 |
| Bande douce | `bg-sable` | #EEF0F5 | #141B3D |
| Titre | `text-titre` | #1B2A6B | #F6F2E9 |
| Texte, texte second | `text-ink`, `text-muted` | #161C3A, #535A78 | #F1F2FA, #B4BAD6 |
| Action | `btn-primary` | #C94310 | #C94310 |
| Accent en texte ou icône | `text-accent` | #C94310 | #FF9A6E |
| Vérifié, réussite | `text-ok` | #1D4E9E | #A9C4FF |
| Erreur, attention | `text-err`, `text-warn` | #B3261E, #8A5A00 | #FFB4AB, #FFD27A |
| Étoile | `text-star` | #D98A00 | #FFC24D |

Une couleur écrite en dur ne change pas en mode sombre : utiliser les classes ci-dessus.

## Textes

Hanken Grotesk partout, servie par le site (`public/fonts`). Titre de page 22 à 28 px, titre de bloc 18 à 20 px, texte 14 à 15 px, note 12 à 13 px, jamais sous 11 px. Majuscule à chaque mot et « & » dans les titres, menus et boutons.

## Mise en page

Largeur utile 1 240 px (`container-x`), identique pour l'en-tête, les pages et le pied de page. Cartes d'une rangée de même hauteur, contenu centré. Arrondi de 4 px pour les cartes, les boutons et les champs. Boutons et liens principaux de 44 px de haut.

## Composants

`Banner`, `BlockTitle`, `ListingCard`, `ShopCard`, `Rating`, `Stars`, `ReviewsBlock`, `AdBanner`, `Empty`, `Field` dans `app/components/ui.tsx` ; `Select` à la place de la liste du navigateur. Un écran vide dit quoi faire ensuite, sans exemple inventé.

## Notes

La note est visible partout où un membre choisit : article, boutique, commande, discussion. L'acheteur note le vendeur et le vendeur note l'acheteur ; les deux avis s'ouvrent ensemble, ou après 14 jours.

## Contrôle avant livraison

`npm run controle:ecrans` : 320, 360, 390, 601, 768, 1 280, 1 366 et 1 920 px, en clair et en sombre, visiteur, membre et équipe. Résultat attendu : 0 défaut.
