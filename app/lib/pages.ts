// Pages d'information du pied de page et articles du blog (textes de la maquette v1.3, validée le 27/12/2026)
export type Bloc = [icon: string, title: string, text: string];
export type InfoPage = { title: string; text: string; img: string; img2: string; blocs?: Bloc[]; faq?: [string, string][]; soon?: string; cta: [string, string]; empty?: [string, string]; pricing?: boolean };

const WA = 'https://wa.me/221781223778';
export const FAQ: [string, string][] = [
  ['Combien Coûte Une Boutique ?', '{abonnement} par an, après 14 jours d’essai gratuit. Il n’y a aucune commission sur vos ventes. Acheter est gratuit.'],
  ['À Qui Est-Ce Que Je Paie Un Article ?', 'Au vendeur, directement. Tsena Market ne garde jamais l’argent d’une vente. Chaque signalement est examiné par une personne de l’équipe.'],
  ['Pourquoi Vérifier Mon Identité & Mon Visage ?', 'Pour que chaque membre soit une vraie personne. La vérification est obligatoire à l’inscription, puis les images sont supprimées après la décision.'],
  ['Qui Peut Donner Une Note ?', 'Seulement deux membres qui ont terminé une commande ensemble. L’acheteur note le vendeur et le vendeur note l’acheteur.'],
  ['Quand Un Avis Devient-Il Visible ?', 'Dès que vous avez noté tous les deux. Si l’un des deux ne note pas, l’avis s’ouvre après 14 jours.'],
  ['Que Faire Si Un Article Ne Correspond Pas ?', 'Ouvrez la commande et choisissez « Signaler Un Problème ». Un modérateur lit les échanges et vous répond.'],
  ['Que Fait Tsena IA ?', 'Elle cherche et négocie pour l’acheteur. Elle répond aux clients et rédige les annonces du vendeur, sans jamais descendre sous son prix minimum. Vous donnez votre accord avant chaque vente. Elle fonctionne avec des crédits : {mille} donnent {credits} crédits.'],
];

export const PAGES: Record<string, InfoPage> = {
  'a-propos': { title: 'Un Marché Pour Chaque Pays', text: '« Tsena » veut dire « marché » en malgache.', img: 'bn_couture', img2: 'bn_artisan', cta: ['Visiter Le Site D’ASV', 'https://beta.asv-senegal.sn/'], blocs: [
    ['store', 'Pourquoi Tsena Market', 'Acheter près de chez soi, c’est pouvoir parler au vendeur, voir l’article et payer avec les moyens du pays. Tsena Market réunit les commerçants et les acheteurs d’un même pays.'],
    ['map-pin', 'Nous Commençons Au Sénégal', 'La même application ouvrira ensuite un marché dans chaque pays, avec ses membres, ses annonces et ses moyens de paiement.'],
    ['handshake', 'Un Produit D’ASV', 'African Silicon Valley forme, incube et développe des solutions numériques depuis Dakar.']] },
  'comment-ca-marche': { title: 'Comment Ça Marche', text: 'Acheter ou vendre, tout se passe entre membres vérifiés.', img: 'bn_telephone', img2: 'bn_livreur', cta: ['Créer Un Compte', '/inscription'], blocs: [
    ['id-card', 'Inscrivez-Vous', 'Votre numéro, votre pièce d’identité et une photo de votre visage. Chaque membre passe par là.'],
    ['message-circle', 'Discutez Dans Tsena Chat', 'Posez vos questions, envoyez une photo et passez votre commande.'],
    ['hand-coins', 'Payez Le Vendeur', 'L’argent va directement au vendeur. Tsena Market ne prend aucune commission.'],
    ['star', 'Notez-Vous L’Un L’Autre', 'L’acheteur note le vendeur et le vendeur note l’acheteur. Les deux avis s’ouvrent ensemble.']] },
  abonnement: { title: 'Vendez Dans Tout Votre Pays', text: 'Une boutique en ligne pour les acheteurs de votre pays, sans commission sur vos ventes.', img: 'bn_artisan', img2: 'bn_livreur', pricing: true, cta: ['Essayer 14 Jours', '/ma-boutique'], blocs: [
    ['id-card', 'Créez Votre Compte', 'Avec votre numéro, puis la vérification de votre identité et de votre visage, obligatoire pour tous.'],
    ['store', 'Ouvrez Votre Boutique', 'Un nom, une bannière, votre quartier et vos moyens de paiement.'],
    ['plus', 'Publiez Votre Première Annonce', 'Une photo, un prix, un texte. Tsena IA peut rédiger avec vous.']] },
  campagnes: { title: 'Lancer Une Campagne', text: 'Votre prix réduit apparaît dans « Campagnes En Cours », dès la page d’accueil.', img: 'bn_tissus', img2: 'bn_artisan', cta: ['Lancer Une Campagne', '/ma-boutique/visibilite'], blocs: [
    ['tags', 'Choisissez L’Article & Le Prix', 'L’ancien prix reste affiché, barré, à côté du prix réduit.'],
    ['clock', 'Choisissez La Durée', '{jour} par jour. Le total s’affiche avant le paiement.'],
    ['hand-coins', 'Vendez Au Prix Réduit', 'Le prix de la campagne s’applique à chaque commande, sans commission.']] },
  'mise-en-avant': { title: 'Mettre Un Produit En Avant', text: 'Votre article passe devant les autres.', img: 'bn_perles', img2: 'bn_telephone', cta: ['Mettre En Avant', '/ma-boutique/visibilite'], blocs: [
    ['megaphone', 'En Tête Des Recherches', 'L’article s’affiche en premier dans les résultats et sur l’accueil, avec la mention « En Avant ».'],
    ['clock', '{jour} Par Jour', 'Vous choisissez le nombre de jours. Le total s’affiche avant le paiement.']] },
  faq: { title: 'Aide & Contact', text: 'Une réponse rapide, ou une personne qui vous écrit.', img: 'bn_telephone', img2: 'bn_couture', faq: FAQ, cta: ['Écrire Sur WhatsApp', WA] },
  'devenir-partenaire': { title: 'Devenir Partenaire', text: 'Transporteurs, écoles, associations, enseignes : construisons ensemble.', img: 'bn_artisan', img2: 'bn_perles', cta: ['Nous Écrire', WA], blocs: [
    ['truck', 'Transport', 'Livrez les commandes de nos vendeurs dans votre zone.'], ['graduation-cap', 'Formation', 'Accompagnez de nouveaux vendeurs vers leur première vente.'], ['plug', 'Technologie', 'Reliez votre application au marché avec notre API.']] },
  'devenir-investisseur': { title: 'Devenir Investisseur', text: 'Une même application, un marché pour chaque pays.', img: 'bn_lagos', img2: 'bn_epices', cta: ['Demander Le Dossier', WA], blocs: [
    ['store', 'Un Modèle Simple', 'Abonnements, publicité, campagnes et mises en avant. Aucune commission sur les ventes.'], ['globe', 'Une Seule Application', 'Un nouveau marché s’ouvre par réglage, avec ses propres membres.'], ['handshake', 'TontFunding', 'Le financement participatif d’African Silicon Valley.']] },
  parrainage: { title: 'Programme De Parrainage', text: 'Invitez un commerçant que vous connaissez à ouvrir sa boutique.', img: 'bn_perles', img2: 'bn_telephone', soon: 'Le lien personnel et le suivi des invités sont en préparation.', cta: ['Voir Les Tarifs', '/pages/abonnement'], blocs: [
    ['share-2', 'Partagez Votre Lien', 'Chaque membre aura son lien personnel, à envoyer où il veut.'], ['store', 'Il Ouvre Sa Boutique', 'Votre filleul profite des 14 jours d’essai.'], ['badge-check', 'Vous Suivez Vos Invités', 'Vous verrez qui s’est inscrit depuis votre compte.']] },
  formation: { title: 'Formation', text: 'Apprendre à vendre en ligne, pas à pas.', img: 'bn_couture', img2: 'bn_artisan', cta: ['Lire Les Conseils', '/blog'], blocs: [
    ['camera', 'Photographier', 'Lumière, fond, détails : une photo qui donne envie.'], ['tags', 'Fixer Un Prix', 'Compter la matière, le temps et la livraison.'], ['message-circle', 'Répondre Aux Clients', 'Aller vite, rester clair, conclure la vente.']] },
  tutoriels: { title: 'Tutoriels', text: 'Les gestes du quotidien, écran par écran.', img: 'bn_tissus', img2: 'bn_telephone', cta: ['Poser Une Annonce', '/ma-boutique/annonces/nouvelle'], blocs: [
    ['plus', 'Poser Une Annonce', 'Photo, titre, prix, quantité, puis publier.'], ['megaphone', 'Lancer Une Campagne', 'Choisir le produit, le prix réduit et le nombre de jours.'], ['sparkles', 'Travailler Avec Tsena IA', 'Décrire son idée, relire le texte, valider.']] },
  demos: { title: 'Démos', text: 'Découvrez chaque espace avant de vous inscrire.', img: 'bn_epices', img2: 'bn_couture', cta: ['Ouvrir Ma Boutique', '/ma-boutique'], blocs: [
    ['shopping-bag', 'L’Espace Acheteur', 'Commandes, favoris, discussions et avis.'], ['store', 'L’Espace Vendeur', 'Annonces, commandes, campagnes et Tsena IA.']] },
  api: { title: 'Une API Pour Votre Marché', text: 'Affichez les annonces, les boutiques et les commandes de Tsena Market dans votre propre application.', img: 'bn_perles', img2: 'bn_lagos', soon: 'L’API est en préparation. Écrivez-nous pour être prévenu de son ouverture.', cta: ['Être Prévenu', WA], blocs: [
    ['key-round', 'Un Essai Gratuit', 'Une clé d’essai pour tester avec des données fictives.'], ['hand-coins', '10 000 FCFA Par Mois', 'Le prix de la clé réelle, après l’essai.'], ['gauge', 'Votre Consommation', 'Le nombre de requêtes et les erreurs, dans votre espace.']] },
  temoignages: { title: 'Témoignages', text: 'La parole aux membres, avec leur accord.', img: 'bn_artisan', img2: 'bn_perles', empty: ['Votre Histoire Ici', 'Le premier témoignage sera publié avec l’accord de son auteur.'], cta: ['Donner Mon Témoignage', WA] },
  soutenir: { title: 'Soutenir Tsena Market', text: 'Trois façons d’aider le marché à grandir.', img: 'bn_lagos', img2: 'bn_livreur', cta: ['Donner Une Idée', WA], blocs: [
    ['share-2', 'Parlez-En', 'Partagez une boutique que vous aimez.'], ['lightbulb', 'Donnez Une Idée', 'Chaque proposition est lue par l’équipe.'], ['hand-heart', 'Participez', 'Rejoignez TontFunding, le financement participatif d’African Silicon Valley.']] },
  cookies: { title: 'Cookies', text: 'Ce que le site garde sur votre appareil.', img: 'bn_tissus', img2: 'bn_telephone', cta: ['Lire La Confidentialité', '/pages/confidentialite'], blocs: [
    ['shield-check', 'Votre Connexion', 'Un cookie nécessaire, qui vous garde connecté 7 jours.'], ['map-pin', 'Votre Pays & Votre Langue', 'Un cookie nécessaire, qui se souvient du marché et de la langue que vous avez choisis.'], ['moon', 'Votre Affichage', 'Le mode clair ou sombre que vous avez choisi reste sur votre appareil.'], ['gauge', 'Ni Publicité, Ni Suivi', 'Aucun cookie publicitaire ni mesure d’audience.']] },
  confidentialite: { title: 'Confidentialité', text: 'Vos données servent au service, et à rien d’autre.', img: 'bn_couture', img2: 'bn_telephone', cta: ['Gérer Mes Données', '/compte/securite'], blocs: [
    ['shield-check', 'Vos Données', 'Nous gardons votre numéro, votre nom, vos annonces et vos messages pour faire fonctionner le service, selon {loi} sur les données personnelles.'],
    ['id-card', 'Votre Identité', 'Les images de votre pièce d’identité et de votre visage sont supprimées après la décision.'],
    ['clock', 'Combien De Temps', 'Compte et annonces : 90 jours après la fermeture. Messages : un an après le dernier. Commandes et avis : trois ans. Paiements : dix ans.'],
    ['circle-user', 'Vos Droits', 'Vous pouvez consulter, corriger ou supprimer vos données depuis votre compte.']] },
  conditions: { title: 'Conditions', text: 'Les règles du marché, en clair.', img: 'bn_epices', img2: 'bn_artisan', cta: ['Poser Une Question', '/pages/faq'], blocs: [
    ['hand-coins', 'Les Ventes', 'La vente se conclut entre l’acheteur et le vendeur. Tsena Market ne reçoit pas l’argent des articles.'],
    ['ban', 'Les Produits Interdits', 'Alcool, médicaments, armes, contrefaçons et animaux protégés sont refusés.'],
    ['store', 'Les Boutiques', '14 jours d’essai, puis {abonnement} par an. Une boutique dont l’abonnement a expiré n’est plus visible.']] },
};

export const BLOG = [
  { id: 'photos', img: 'bn_telephone', img2: 'cream_basket.webp', title: 'Réussir Ses Photos Avec Un Téléphone', intro: 'Une photo nette répond à la moitié des questions d’un client.', body: [
    'Placez l’article près d’une fenêtre ou à l’ombre, jamais en plein soleil. La lumière douce garde les vraies couleurs du tissu.',
    'Choisissez un fond uni : un drap, un mur, une table propre. Prenez une vue d’ensemble, puis un détail, puis l’article porté ou utilisé.',
    'Montrez aussi le défaut s’il y en a un. L’acheteur vous fera confiance, et vous éviterez un retour.'] },
  { id: 'confiance', img: 'bn_perles', img2: 'phone_table.webp', title: 'Acheter En Confiance Entre Membres', intro: 'Trois gestes simples avant de payer un vendeur que vous ne connaissez pas.', body: [
    'Regardez le badge « Compte Vérifié ». Il indique que notre équipe a contrôlé la pièce d’identité. Lisez aussi les notes laissées par les autres acheteurs.',
    'Posez vos questions dans Tsena Chat. Les échanges restent visibles en cas de désaccord.',
    'Quand c’est possible, choisissez le paiement à la remise de l’article. Vous voyez, puis vous payez.'] },
  { id: 'livraison', img: 'bn_tissus', img2: 'moto_parcel.webp', title: 'Livrer Dans Tout Le Pays', intro: 'Votre boutique est vue partout. Voici comment préparer un premier envoi.', body: [
    'Indiquez dans l’annonce les villes où vous livrez et le délai habituel.',
    'Demandez le prix au coursier ou au transporteur avant de confirmer la commande, puis donnez-le dans Tsena Chat.',
    'Emballez l’article, notez le nom et le numéro de l’acheteur, et gardez le reçu jusqu’à la remise.'] },
];
