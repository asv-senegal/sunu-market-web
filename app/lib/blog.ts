// Articles « Conseils Du Marché » : résumé, parties avec photos, conseils à retenir, conclusion et invitation à agir
export type Article = {
  id: string; theme: string; img: string; img2: string; img3: string; title: string; intro: string; resume: string[];
  parties: { titre: string; textes: string[] }[]; conseils: string[]; conclusion: string; cta: [string, string]; cta2: [string, string];
};
export const BLOG: Article[] = [
  { id: 'photos', theme: 'Vendre', img: 'bn_telephone', img2: 'cream_basket', img3: 'print_dress', title: 'Réussir Ses Photos Avec Un Téléphone', intro: 'Une photo nette répond à la moitié des questions d’un client.',
    resume: ['Cherchez une lumière douce, près d’une fenêtre ou à l’ombre.', 'Prenez trois vues : l’ensemble, un détail, l’article en usage.', 'Montrez les défauts, vous éviterez un retour.'],
    parties: [
      { titre: 'La Lumière D’Abord', textes: ['Placez l’article près d’une fenêtre ou à l’ombre, jamais en plein soleil. La lumière douce garde les vraies couleurs du tissu.', 'Le matin et la fin d’après-midi donnent les meilleurs résultats dehors. Le soir, une ampoule jaune change la couleur : attendez plutôt le lendemain.'] },
      { titre: 'Un Fond Qui Se Fait Oublier', textes: ['Choisissez un fond uni : un drap, un mur, une table propre. Rangez ce qui traîne autour, l’acheteur ne doit voir que votre article.', 'Prenez une vue d’ensemble, puis un détail, puis l’article porté ou utilisé. La première photo sert de couverture dans le catalogue.'] },
      { titre: 'Dire La Vérité', textes: ['Montrez aussi le défaut s’il y en a un. L’acheteur vous fera confiance, et la commande se terminera par une bonne note.'] }],
    conseils: ['Essuyez l’objectif du téléphone avant de commencer.', 'Tenez le téléphone à la hauteur de l’article.', 'Gardez la même distance pour toutes vos annonces.'],
    conclusion: 'Trois photos bien prises demandent cinq minutes et restent en ligne pendant toute la vie de l’annonce.', cta: ['Poser Une Annonce', '/ma-boutique/annonces/nouvelle'], cta2: ['Voir Des Exemples', '/recherche'] },
  { id: 'confiance', theme: 'Acheter', img: 'bn_perles', img2: 'phone_table', img3: 'phone_people', title: 'Acheter En Confiance Entre Membres', intro: 'Trois gestes simples avant de payer un vendeur que vous ne connaissez pas.',
    resume: ['Regardez le badge « Compte Vérifié » et les notes.', 'Posez vos questions dans Tsena Chat, jamais ailleurs.', 'Payez à la remise quand c’est possible.'],
    parties: [
      { titre: 'Regarder Qui Vend', textes: ['Le badge « Compte Vérifié » indique que notre équipe a contrôlé la pièce d’identité et le visage. Lisez aussi les notes : elles viennent toujours d’une commande terminée.'] },
      { titre: 'Poser Ses Questions', textes: ['Demandez la taille exacte, l’état, une photo de plus. Restez dans Tsena Chat : les échanges gardés là aident l’équipe à trancher en cas de désaccord.'] },
      { titre: 'Payer Au Bon Moment', textes: ['Quand c’est possible, choisissez le paiement à la remise de l’article. Vous voyez, puis vous payez.', 'Si l’article ne correspond pas, ouvrez la commande et choisissez « Signaler Un Problème ».'] }],
    conseils: ['Donnez rendez-vous dans un lieu passant, en journée.', 'Vérifiez l’article avant de payer.', 'Notez le vendeur ensuite : votre avis aide le prochain acheteur.'],
    conclusion: 'Un vendeur sérieux répond volontiers à ces questions. S’il refuse, passez à l’annonce suivante.', cta: ['Commencer Mes Achats', '/recherche'], cta2: ['Comment Ça Marche', '/pages/comment-ca-marche'] },
  { id: 'livraison', theme: 'Livrer', img: 'bn_livreur', img2: 'moto_parcel', img3: 'moto_delivery', title: 'Livrer Dans Tout Le Pays', intro: 'Votre boutique est vue partout. Voici comment préparer un premier envoi.',
    resume: ['Fixez vos zones, vos prix et vos délais dans les paramètres.', 'Emballez, puis gardez le reçu jusqu’à la remise.', 'Prévenez l’acheteur à chaque étape.'],
    parties: [
      { titre: 'Annoncer Ses Zones', textes: ['Dans les paramètres de votre boutique, écrivez les zones que vous servez, avec un prix et un délai pour chacune. L’acheteur les voit sur chaque annonce.', 'Commencez par votre quartier et les communes voisines. Vous ajouterez les autres régions quand vous connaîtrez un transporteur.'] },
      { titre: 'Préparer Le Colis', textes: ['Protégez ce qui casse, fermez bien, puis notez le nom et le numéro de l’acheteur. Une photo du colis fermé évite les discussions.'] },
      { titre: 'Suivre Jusqu’À La Remise', textes: ['Demandez le prix au coursier avant de confirmer la commande. Gardez le reçu, et écrivez à l’acheteur au départ puis à l’arrivée.'] }],
    conseils: ['Proposez toujours une remise en main propre.', 'Ajoutez un jour de marge au délai annoncé.', 'Regroupez les envois d’une même zone.'],
    conclusion: 'Une livraison tenue vaut mieux qu’une livraison rapide promise trop vite.', cta: ['Régler Mes Zones', '/ma-boutique/parametres'], cta2: ['Comprendre La Livraison', '/pages/livraison'] },
  { id: 'fixer-un-prix', theme: 'Vendre', img: 'bn_tissus', img2: 'fabric_stacks', img3: 'hands_sewing', title: 'Fixer Un Prix Juste', intro: 'Comptez ce que l’article vous coûte avant de regarder celui du voisin.',
    resume: ['Additionnez la matière, le temps et l’emballage.', 'Comparez avec cinq annonces proches.', 'Gardez une marge pour la négociation.'],
    parties: [
      { titre: 'Compter Ses Coûts', textes: ['Écrivez le prix de la matière, vos heures de travail, l’emballage et le transport. En dessous de ce total, vous perdez de l’argent à chaque vente.'] },
      { titre: 'Regarder Le Marché', textes: ['Cherchez cinq annonces qui ressemblent à la vôtre, dans le même état. Un prix plus haut se défend si la photo et la description montrent pourquoi.'] },
      { titre: 'Prévoir La Discussion', textes: ['Fixez pour vous-même un prix minimum. Tsena IA peut répondre aux acheteurs sans jamais descendre en dessous, et vous donnez votre accord avant la vente.'] }],
    conseils: ['Affichez un prix rond, facile à préparer en espèces.', 'Annoncez le prix de la livraison à part.', 'Baissez un prix avec une campagne : l’ancien reste affiché, barré.'],
    conclusion: 'Un prix expliqué se négocie moins qu’un prix sans raison.', cta: ['Ouvrir Ma Boutique', '/vendre'], cta2: ['Voir Nos Tarifs', '/pages/abonnement'] },
  { id: 'decrire-un-article', theme: 'Vendre', img: 'bn_couture', img2: 'tailor_sewing', img3: 'kaftan', title: 'Décrire Un Article En Cinq Lignes', intro: 'Une bonne description évite dix messages et rassure l’acheteur.',
    resume: ['Commencez par le nom exact de l’article.', 'Donnez les mesures, la matière et l’état.', 'Terminez par la remise et le délai.'],
    parties: [
      { titre: 'Le Titre', textes: ['Écrivez les mots que l’acheteur va chercher : le type d’article, la matière, la taille. « Boubou en bazin brodé, taille M » se trouve mieux que « Très beau boubou ».'] },
      { titre: 'Les Détails Utiles', textes: ['Remplissez les champs de la catégorie : taille, couleur, mémoire, carburant. Ils servent de filtres et font apparaître votre annonce au bon moment.', 'Précisez ce qui est compris dans le prix et ce qui ne l’est pas.'] },
      { titre: 'La Remise', textes: ['Dites où l’article se récupère, si vous livrez et en combien de temps.'] }],
    conseils: ['Relisez à voix haute avant de publier.', 'Évitez les lettres capitales partout.', 'Demandez une première version à Tsena IA, puis corrigez-la.'],
    conclusion: 'Cinq lignes précises suffisent. Le reste se dit dans Tsena Chat.', cta: ['Poser Une Annonce', '/ma-boutique/annonces/nouvelle'], cta2: ['Lire Les Tutoriels', '/pages/tutoriels'] },
  { id: 'choisir-sa-facon-de-vendre', theme: 'Démarrer', img: 'bn_artisan', img2: 'artisan_stall', img3: 'lagos_market', title: 'Boutique Fixe, Vente En Ligne Ou Particulier ?', intro: 'Trois façons de vendre sur le marché. Choisissez celle qui vous ressemble.',
    resume: ['Boutique fixe : une adresse où les clients viennent.', 'Vente en ligne : une activité régulière, sans local ouvert au public.', 'Particulier : quelques articles à vendre de temps en temps.'],
    parties: [
      { titre: 'La Boutique Fixe', textes: ['Vous avez un local, un atelier ou une table au marché. L’adresse et les horaires sont demandés : votre boutique apparaît sur la carte et le client peut s’y rendre.'] },
      { titre: 'La Vente En Ligne', textes: ['Vous vendez régulièrement depuis chez vous ou un bureau. L’adresse reste facultative. Vous choisissez un lieu de remise et vos zones de livraison.'] },
      { titre: 'Le Particulier', textes: ['Vous vendez un téléphone, des vêtements d’enfant, un meuble. Votre page reste simple, avec vos annonces et vos notes.'] }],
    conseils: ['Changez de type dans les paramètres quand votre activité évolue.', 'N’affichez votre adresse personnelle que si vous recevez vos clients.', 'Indiquez vos horaires, même pour la vente en ligne.'],
    conclusion: 'Les trois types ont les mêmes outils : annonces illimitées, Tsena Chat, notes et avis.', cta: ['Ouvrir Ma Boutique', '/vendre'], cta2: ['Voir La Carte', '/carte'] },
];
