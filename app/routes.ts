import { type RouteConfig, index, route, layout } from '@react-router/dev/routes';

export default [
  index('routes/home.tsx'),
  route('categories', 'routes/categories.tsx'),
  route('recherche', 'routes/catalog.tsx', { id: 'search' }),
  route('c/:cat/:sub?', 'routes/catalog.tsx', { id: 'category' }),
  route('a/:id', 'routes/listing.tsx'),
  route('a/:id/commander', 'routes/order-new.tsx'),
  route('boutiques', 'routes/shops.tsx'),
  route('b/:slug', 'routes/shop.tsx'),
  route('pages/:slug', 'routes/page.tsx'),
  route('blog', 'routes/blog.tsx', { id: 'blog' }),
  route('blog/:id', 'routes/blog.tsx', { id: 'blog-post' }),

  route('connexion', 'routes/login.tsx'),
  route('inscription', 'routes/register.tsx'),
  route('verification', 'routes/verification.tsx'),
  route('deconnexion', 'routes/logout.tsx'),

  route('mot-de-passe-oublie', 'routes/forgot.tsx'),
  route('pays', 'routes/countries.tsx'),
  route('ailleurs', 'routes/elsewhere.tsx'),

  route('messages', 'routes/messages.tsx', [route(':id', 'routes/messages.thread.tsx')]),
  route('paiement/:ref', 'routes/payment.tsx'),
  route('profil', 'routes/account/profil-redirect.tsx'),

  // Espace membre (P13 à P19) : barre latérale du compte
  layout('routes/account/layout.tsx', [
    route('compte', 'routes/profile.tsx'),
    route('compte/favoris', 'routes/account/favorites.tsx'),
    route('compte/avis', 'routes/account/reviews.tsx'),
    route('membres/:id', 'routes/account/member.tsx'),
    route('compte/securite', 'routes/account/security.tsx'),
    route('compte/pays', 'routes/account/countries.tsx'),
    route('compte/demenager', 'routes/account/move.tsx'),
    route('commandes', 'routes/orders.tsx'),
    route('commandes/:id', 'routes/order.tsx'),
    route('commandes/:id/avis', 'routes/order-review.tsx'),
    route('signalements', 'routes/my-reports.tsx'),
    route('signalements/:id', 'routes/my-report.tsx'),
    route('signaler', 'routes/report.tsx'),
    route('notifications', 'routes/notifications.tsx'),
  ]),

  route('ma-boutique', 'routes/seller/layout.tsx', [
    index('routes/seller/dashboard.tsx'),
    route('annonces', 'routes/seller/listings.tsx'),
    route('annonces/nouvelle', 'routes/seller/new-listing.tsx'),
    route('commandes', 'routes/seller/orders.tsx'),
    route('abonnement', 'routes/seller/subscription.tsx'),
    route('visibilite', 'routes/seller/visibility.tsx'),
    route('tsena-ia', 'routes/seller/smia.tsx'),
    route('tsena-ia/commandes', 'routes/seller/smia-orders.tsx'),
    route('tsena-ia/recharger', 'routes/seller/recharge.tsx'),
    route('avis', 'routes/seller/reviews.tsx'),
    route('parametres', 'routes/seller/settings.tsx'),
    route('tsena-chat', 'routes/messages.tsx', { id: 'seller-chat' }, [route(':id', 'routes/messages.thread.tsx', { id: 'seller-chat-thread' })]),
  ]),

  route('admin', 'routes/admin/layout.tsx', [
    index('routes/admin/dashboard.tsx'),
    route('verifications', 'routes/admin/verifications.tsx'),
    route('annonces', 'routes/admin/listings.tsx'),
    route('signalements', 'routes/admin/reports.tsx'),
    route('signalements/:id', 'routes/admin/report.tsx'),
    route('revenus', 'routes/admin/revenue.tsx'),
    route('tsena-ia', 'routes/admin/smia.tsx'),
    route('journal', 'routes/admin/audit.tsx'),
    route('parametres', 'routes/admin/settings.tsx'),
    route('pays', 'routes/admin/countries.tsx'),
    route('recherche', 'routes/admin/search.tsx'),
  ]),

  // Ressources : images de l'API et fichiers privés de vérification (administration seulement)
  // Anciennes adresses « sm-… » (liens déjà envoyés)
  route('ma-boutique/sm-ia/*', 'routes/old-links.ts', { id: 'old-ia' }),
  route('ma-boutique/sm-chat/*', 'routes/old-links.ts', { id: 'old-chat' }),
  route('admin/sm-ia', 'routes/old-links.ts', { id: 'old-admin' }),
  route('favicon.ico', 'routes/favicon.ts'),
  route('files/*', 'routes/files.ts'),
  route('kyc/:id/:kind', 'routes/kyc.ts'),
  route('preuve/:id', 'routes/evidence.ts'),
  route('pub/:id', 'routes/ad-click.ts'),
  route('exports/:name', 'routes/exports.ts'),
] satisfies RouteConfig;
