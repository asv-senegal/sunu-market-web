// Accueil (maquette v1.3) : catégories, bannières, prix, campagnes en cours, nouveautés, boutiques, comment ça marche, partenaires
import { langueMeta, traduire, useTr } from '~/lib/i18n';
import { Form, Link, useLoaderData, useRouteLoaderData } from 'react-router';
import { BadgeCheck, MessageCircle, HandCoins, Store, Search, Sparkles, MapPin, Megaphone, LayoutGrid, Handshake, Smartphone } from 'lucide-react';
import { api } from '~/lib/api.server';
import { ListingCard, ShopCard, AdBanner, BlockTitle, Empty } from '~/components/ui';
import { CAT_IMG, CAT_ICON, catHref, type Cat } from '~/components/Shell';
import { LogoMark } from '~/components/Logo';
import { InstallButton } from '~/components/Pwa';
import { HeroSlider, type Slide } from '~/components/motion';

export const meta = (args: any) => [
  { title: traduire('Tsena Market | Votre Marché, Notre Priorité', langueMeta(args)) },
  { name: 'description', content: traduire('Achetez et vendez entre membres vérifiés de votre pays. Discutez dans Tsena Chat et payez directement le vendeur.', langueMeta(args)) },
];

export async function loader({ request }: { request: Request }) {
  const [promo, recent, shops, ads] = await Promise.all([
    api(request, '/listings?promo=1'), api(request, '/listings?sort=relevance'), api(request, '/shops'), api(request, '/ads?placement=home'),
  ]);
  const allShops: any[] = shops.data.items || [];
  const quarters = new Map<string, number>();
  for (const s of allShops) if (s.quarter && s.listings) quarters.set(s.quarter, (quarters.get(s.quarter) || 0) + s.listings);
  return {
    promo: (promo.data.items || []).slice(0, 5), recent: (recent.data.items || []).slice(0, 10), shops: allShops.slice(0, 4),
    quarters: [...quarters].sort((a, b) => b[1] - a[1]).slice(0, 12), ads: ads.data.items || [],
  };
}

const SLIDES: Slide[] = [
  { img: '/demo/bn_hero.webp', kicker: 'Marketplace Entre Membres Vérifiés', title: 'Le Centre Commercial En Ligne', text: 'Chaque commerçant y tient sa boutique. Trouvez un article, discutez dans Tsena Chat et payez directement le vendeur, sans commission.', cta: 'Voir Les Boutiques', to: '/boutiques' },
  { img: '/demo/print_dress.jpg', kicker: 'Mode & Tenues Traditionnelles', title: 'Boubous, Wax & Bazin De Nos Ateliers', text: 'Des couturières et des créateurs de vos quartiers, des tenues pour les fêtes et pour chaque jour.', cta: 'Découvrir Femmes', to: '/c/femmes' },
  { img: '/demo/bn_artisan.webp', kicker: '14 Jours D’Essai', title: 'Ouvrez Votre Boutique En Ligne', text: 'Ensuite {abonnement} par an. Vos ventes vous reviennent en entier.', cta: 'Commencer À Vendre', to: '/ma-boutique' },
];
const TRUST = [[BadgeCheck, 'Comptes Vérifiés'], [MessageCircle, 'Tsena Chat Intégré'], [HandCoins, 'Zéro Commission'], [MapPin, 'Vendeurs De Votre Pays']] as const;
const STEPS = [
  ['Inscrivez-Vous', 'Avec votre numéro, votre pièce d’identité et une photo de votre visage.'],
  ['Échangez', 'Posez vos questions et commandez dans Tsena Chat.'],
  ['Payez & Notez', 'Réglez directement le vendeur. Notez-vous ensuite l’un l’autre.'],
];
const PARTNERS = [['African New Dream', 'african-new-dream'], ['RODING iTech', 'roding-itech'], ['Self Travel', 'self-travel'], ['Aïcha Beauty', 'enseigne-beaute'], ['Couna Fashion', 'enseigne-mode'], ['Terranga Space', 'terranga-space'], ['NA-Immo', 'enseigne-immo']];

const row5 = 'grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-x-4 gap-y-6';
const tile = 'flex flex-col items-center justify-center text-center gap-1 p-4 rounded-[14px] border border-line bg-surf hover:border-accent transition-colors';

export default function Home() {
  const { tr, fcfa, zone } = useTr();
  const d = useLoaderData<typeof loader>();
  const { cats } = useRouteLoaderData('root') as { cats: Cat[] };
  return (
    <>
      <section className="bg-sable py-4 md:py-6">
        <div className="container-x grid gap-3 md:gap-4 lg:grid-cols-[232px_minmax(0,1fr)_220px]">
          <nav className="hidden lg:flex flex-col justify-between bg-surf border border-line rounded-[14px] p-2" aria-label={tr('Catégories')}>
            {cats.map((c) => { const Icon = CAT_ICON[c.icon]; return <Link prefetch="intent" key={c.slug} to={catHref(c)} className="flex items-center gap-3 min-h-[30px] px-3 rounded-lg text-[13px] font-semibold hover:bg-orange-50">{Icon && <Icon className="size-[18px] text-accent" />}{c.name}</Link>; })}
          </nav>
          <h1 className="sr-only">{tr('Tsena Market, Le Centre Commercial En Ligne')}</h1>
          <HeroSlider slides={SLIDES} />
          <div className="grid grid-cols-2 lg:grid-cols-1 gap-3 md:gap-4">
            <Link prefetch="intent" to="/ma-boutique" className={tile}><Store className="size-6 text-accent" /><b className="text-sm">{tr('Ma Boutique')}</b><span className="font-display font-extrabold text-lg text-titre">{fcfa(zone.tarifs.abonnement ?? 0)}</span><small className="text-[13px] text-muted">{tr('par an, 14 jours d’essai')}</small></Link>
            <Link prefetch="intent" to="/ma-boutique/visibilite" className={tile}><Megaphone className="size-6 text-accent" /><b className="text-sm">{tr('Lancer Une Campagne')}</b><span className="font-display font-extrabold text-lg text-titre">{fcfa(zone.tarifs.campagne ?? 0)}</span><small className="text-[13px] text-muted">{tr('par jour')}</small></Link>
          </div>
          <Form action="/recherche" className="md:hidden order-first flex gap-2" role="search">
            <input name="q" type="search" placeholder={tr('Robe, téléphone, panier…')} className="input flex-1" aria-label={tr('Rechercher')} />
            <button className="btn-primary" aria-label={tr('Rechercher')}><Search className="size-5" /></button>
          </Form>
          <ul className="lg:col-span-3 grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
            {TRUST.map(([Icon, t]) => <li key={t} className="flex items-center gap-3 bg-surf border border-line rounded-[14px] px-3 py-3 text-[13px]"><span className="size-10 rounded-[10px] bg-turquoise-50 text-ok flex items-center justify-center shrink-0"><Icon className="size-5" /></span><b className="leading-tight">{tr(t)}</b></li>)}
          </ul>
        </div>
      </section>

      <div className="container-x py-9 space-y-10">
        {d.promo.length > 0 && (
          <section>
            <BlockTitle icon={Megaphone} title={tr('Campagnes En Cours')} to="/recherche?promo=1" />
            <div className={row5}>
              {d.promo.map((l: any) => <ListingCard key={l.id} l={l} />)}
              {d.promo.length < 5 && <Link prefetch="intent" to="/ma-boutique/visibilite" className={`${tile} border-dashed min-h-40`}><Megaphone className="size-6 text-accent" /><b className="font-display text-[15px] text-titre">{tr('Votre Campagne Ici')}</b><small className="text-[13px] text-muted">{tr('Vos articles en promotion, dès la page d’accueil.')}</small></Link>}
            </div>
          </section>
        )}

        <section>
          <BlockTitle icon={LayoutGrid} title={tr('Explorer Par Catégorie')} to="/categories" />
          <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-3">
            {cats.map((c) => (
              <Link prefetch="intent" key={c.slug} to={catHref(c)} viewTransition className="group relative aspect-[4/3] rounded-[14px] overflow-hidden bg-[#13204F]" data-reveal="">
                <img src={`/demo/${CAT_IMG[c.slug]}.jpg`} alt="" loading="lazy" decoding="async" className="absolute inset-0 size-full object-cover group-hover:scale-105 transition-transform duration-500" />
                <span className="absolute inset-0 bg-gradient-to-t from-[#13204F] via-[#13204F]/35 to-transparent" />
                <span className="absolute bottom-2 inset-x-2 text-center text-white text-[13px] sm:text-sm font-bold leading-tight">{c.name}</span>
              </Link>
            ))}
          </div>
        </section>

        <section>
          <BlockTitle icon={Sparkles} title={tr('Nouveautés')} to="/recherche" />
          {d.recent.length ? <div className={row5}>{d.recent.map((l: any) => <ListingCard key={l.id} l={l} />)}</div>
            : <Empty title={tr('Ce Marché Attend Ses Premiers Vendeurs')} text={tr('Aucune annonce pour le moment. Ouvrez la première boutique.')} action={<Link to="/ma-boutique" className="btn-primary">{tr('Ouvrir Ma Boutique')}</Link>} />}
        </section>

        {d.ads.length > 0 && <AdBanner ads={d.ads} />}

        {d.quarters.length > 0 && (
          <section>
            <BlockTitle icon={MapPin} title={tr('Chercher Par Quartier')} />
            <div className="flex flex-wrap gap-2">{d.quarters.map(([q, n]) => <Link prefetch="intent" key={q} to={`/recherche?quarter=${encodeURIComponent(q)}`} className="tabchip min-h-11">{q}<b>{n}</b></Link>)}</div>
          </section>
        )}

        {d.shops.length > 0 && (
          <section>
            <BlockTitle icon={Store} title={tr('Boutiques Vérifiées')} to="/boutiques" />
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">{d.shops.map((s: any) => <ShopCard key={s.id} s={s} />)}</div>
          </section>
        )}
      </div>

      <section className="bg-sable py-10">
        <div className="container-x grid md:grid-cols-2 gap-8 items-center">
          <img src="/demo/bn_telephone.webp" alt="" className="w-full max-h-[380px] object-cover object-[50%_30%] rounded-[14px]" loading="lazy" decoding="async" />
          <div>
            <h2 className="font-display text-lg md:text-xl font-extrabold text-titre mb-5">{tr('Comment Ça Marche')}</h2>
            <ol className="space-y-5">
              {STEPS.map(([t, txt], i) => <li key={t} className="flex gap-4"><span className="size-11 rounded-xl bg-orange text-white font-display font-extrabold flex items-center justify-center shrink-0">{i + 1}</span><div><h3 className="font-display font-bold text-[15px] text-titre">{tr(t)}</h3><p className="text-sm text-muted mt-0.5">{tr(txt)}</p></div></li>)}
            </ol>
          </div>
        </div>
      </section>

      <div className="container-x py-10 space-y-10">
        <section className="card p-5 flex flex-wrap items-center gap-4">
          <LogoMark className="size-12" />
          <div className="flex-1 min-w-[200px]"><h2 className="font-display font-bold text-[15px] text-titre">{tr('Installer Tsena Market')}</h2><p className="text-sm text-muted">{tr('Ouvrez le marché en un geste depuis votre écran d’accueil.')}</p></div>
          <InstallButton className="btn-primary"><Smartphone className="size-4" />{tr('Installer')}</InstallButton>
          <span className="chip bg-sable-2 text-ink rounded-lg py-2">{tr('App Store & Google Play : Bientôt Disponible')}</span>
        </section>
        <section>
          <BlockTitle icon={Handshake} title={tr('Nos Partenaires')} />
          <div className="defile"><ul>
            {[0, 1].map((k) => PARTNERS.map(([name, f]) => (
              <li key={f + k} aria-hidden={k === 1 || undefined}><a href="https://beta.asv-senegal.sn/" target="_blank" rel="noopener" tabIndex={k ? -1 : undefined} className="flex items-center justify-center w-[190px] h-24 bg-white border border-line rounded-[14px] p-3"><img src={`/partenaires/${f}.webp`} alt={name} className="max-h-[70px] max-w-[160px] object-contain" loading="lazy" /></a></li>
            )))}
          </ul></div>
        </section>
      </div>
    </>
  );
}
