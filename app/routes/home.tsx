// Accueil : catégories à gauche, bannières qui changent, cinq messages, rangées d'articles qui défilent, thèmes, carte, boutiques, conseils
import { Suspense } from 'react';
import { langueMeta, traduire, useTr } from '~/lib/i18n';
import { Form, Link, useLoaderData, useRouteLoaderData } from 'react-router';
import { BadgeCheck, BookOpen, MessageCircle, HandCoins, Map as Plan, Store, Search, Sparkles, MapPin, Megaphone, Handshake, Smartphone, Truck } from 'lucide-react';
import { api } from '~/lib/api.server';
import { ListingCard, ShopCard, AdBanner, BlockTitle, Empty } from '~/components/ui';
import { CAT_IMG, CatColumn, catHref, type Cat } from '~/components/Shell';
import { ArticleDuMoment, Bannieres, Themes } from '~/components/Accueil';
import { Carousel } from '~/components/motion';
import { BLOG } from '~/lib/blog';
import { LogoMark } from '~/components/Logo';
import { InstallButton } from '~/components/Pwa';

export const meta = (args: any) => [
  { title: traduire('Tsena Market | Un Centre Commercial Pour Tous', langueMeta(args)) },
  { name: 'description', content: traduire('Achetez et vendez entre membres vérifiés de votre pays. Discutez dans Tsena Chat et payez directement le vendeur.', langueMeta(args)) },
];

// Seulement les champs affichés sur l'accueil : la page envoyée au navigateur est plus légère
const garder = (champs: string[]) => (o: any) => Object.fromEntries(champs.filter((c) => o[c] != null).map((c) => [c, o[c]]));
const annonce = garder(['id', 'title', 'photo', 'price_fcfa', 'promo_price_fcfa', 'featured', 'provisional', 'quarter', 'shop_name', 'shop_rating', 'condition']);
const boutique = garder(['id', 'slug', 'name', 'logo', 'banner', 'kind', 'provisional', 'rating', 'description', 'quarter', 'listings']);

export async function loader({ request }: { request: Request }) {
  const [promo, recent, shops, ads] = await Promise.all([
    api(request, '/listings?promo=1'), api(request, '/listings?sort=relevance'), api(request, '/shops'), api(request, '/ads?placement=home'),
  ]);
  const allShops: any[] = shops.data.items || [];
  const quarters = new Map<string, number>();
  for (const s of allShops) if (s.quarter && s.listings) quarters.set(s.quarter, (quarters.get(s.quarter) || 0) + s.listings);
  return {
    promo: (promo.data.items || []).slice(0, 12).map(annonce), recent: (recent.data.items || []).slice(0, 14).map(annonce), shops: allShops.slice(0, 12).map(boutique),
    quarters: [...quarters].sort((a, b) => b[1] - a[1]).slice(0, 12), ads: ads.data.items || [],
  };
}

const TRUST = [
  [BadgeCheck, 'Comptes Vérifiés', 'Identité et visage contrôlés'], [MessageCircle, 'Tsena Chat Intégré', 'Vous parlez au vendeur'], [HandCoins, 'Zéro Commission', 'Vous payez le vendeur'],
  [MapPin, 'Vendeurs De Votre Pays', 'Un marché par pays'], [Truck, 'Livré Ou À Récupérer', 'Selon la zone du vendeur'],
] as const;
const STEPS = [
  ['Inscrivez-Vous', 'Avec votre numéro, votre pièce d’identité et une photo de votre visage.'],
  ['Échangez', 'Posez vos questions et commandez dans Tsena Chat.'],
  ['Payez & Notez', 'Réglez directement le vendeur. Notez-vous ensuite l’un l’autre.'],
];
const PARTNERS = [['African New Dream', 'african-new-dream'], ['RODING iTech', 'roding-itech'], ['Self Travel', 'self-travel'], ['Aïcha Beauty', 'enseigne-beaute'], ['Couna Fashion', 'enseigne-mode'], ['Terranga Space', 'terranga-space'], ['NA-Immo', 'enseigne-immo']];

const carte = 'w-[158px] sm:w-[190px] shrink-0 snap-start';

export default function Home() {
  const { tr, fcfa, zone } = useTr();
  const d = useLoaderData<typeof loader>();
  const { cats } = useRouteLoaderData('root') as { cats: Cat[] };
  return (
    <>
      <div className="bg-sable">
      <div className="container-x pt-4 space-y-4">
        <Form action="/recherche" className="md:hidden flex gap-2" role="search">
          <input name="q" type="search" placeholder={tr('Robe, téléphone, panier…')} className="input flex-1" aria-label={tr('Rechercher')} />
          <button className="btn-primary" aria-label={tr('Rechercher')}><Search className="size-5" /></button>
        </Form>
        <nav aria-label={tr('Catégories')} className="lg:hidden flex gap-3 overflow-x-auto no-scrollbar -mx-4 px-4">
          {cats.map((c) => <Link prefetch="intent" key={c.slug} to={catHref(c)} className="w-[76px] shrink-0 text-center text-xs font-semibold leading-tight text-ink"><img src={`/photos/${CAT_IMG[c.slug]}.webp`} alt="" decoding="async" loading="lazy" className="size-16 mx-auto rounded-full object-cover mb-1.5 border border-line" />{c.name}</Link>)}
        </nav>
        <div className="grid grid-cols-1 lg:grid-cols-[232px_1fr] xl:grid-cols-[232px_1fr_214px] gap-4 lg:h-[452px]">
          <CatColumn cats={cats} />
          <Bannieres />
          <div className="hidden xl:flex flex-col gap-4 min-h-0">
            <ArticleDuMoment items={d.recent.length ? d.recent : d.promo} />
            <Link prefetch="intent" to="/vendre" className="rounded bg-[#1B2A6B] text-white p-4 hover:bg-[#13204F] transition-colors"><Store className="size-6 text-[#FF9A6E]" /><b className="block mt-2 font-display text-[17px]">{tr('Vendre')}</b><span className="text-[13px]">{tr('Votre boutique en trois étapes.')}</span></Link>
          </div>
        </div>
        <ul className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
          {TRUST.map(([Icon, t, txt], i) => <li key={t} className={`card p-3 flex flex-col items-center text-center gap-0.5 ${i === 4 ? 'max-md:col-span-2' : ''}`}><Icon className="size-5 text-accent" /><b className="text-[13px] md:text-sm text-titre">{tr(t)}</b><span className="text-xs text-muted">{tr(txt)}</span></li>)}
        </ul>
      </div>

      {/* Chaque bloc du bas s'active à part : la bannière et les menus répondent sans attendre toute la page */}
      <Suspense>
      <div className="container-x py-4 space-y-4 plus-bas">
        {d.promo.length > 0 && (
          <section className="card p-4 md:p-5">
            <BlockTitle icon={Megaphone} title={tr('Campagnes En Cours')} to="/recherche?promo=1" />
            <Carousel auto label={tr('Campagnes En Cours')}>
              {d.promo.map((l: any) => <ListingCard key={l.id} l={l} className={carte} />)}
              <Link prefetch="intent" to="/ma-boutique/visibilite" className={`${carte} flex flex-col items-center justify-center text-center gap-1 p-4 rounded border border-dashed border-sable-dark hover:border-accent transition-colors`}><Megaphone className="size-6 text-accent" /><b className="font-display text-[15px] text-titre">{tr('Votre Campagne Ici')}</b><small className="text-[13px] text-muted">{tr('Vos articles en promotion, dès la page d’accueil.')}</small></Link>
            </Carousel>
          </section>
        )}

        <Themes />

        <section className="card p-4 md:p-5">
          <BlockTitle icon={Sparkles} title={tr('Nouveautés')} to="/recherche?sort=recent" />
          {d.recent.length ? <Carousel auto label={tr('Nouveautés')}>{d.recent.map((l: any) => <ListingCard key={l.id} l={l} className={carte} />)}</Carousel>
            : <Empty title={tr('Ce Marché Attend Ses Premiers Vendeurs')} text={tr('Aucune annonce pour le moment. Ouvrez la première boutique.')} action={<Link to="/vendre" className="btn-primary">{tr('Ouvrir Ma Boutique')}</Link>} />}
        </section>

        <Link prefetch="intent" to="/carte" className="card overflow-hidden grid sm:grid-cols-[1fr_1.1fr] hover:border-accent transition-colors" data-reveal="">
          <span className="p-5 md:p-7 flex flex-col items-start justify-center gap-2"><Plan className="size-7 text-accent" /><b className="font-display text-lg md:text-xl font-extrabold text-titre">{tr('Les Boutiques Près De Vous')}</b><span className="text-sm text-muted">{tr('Touchez une boutique sur la carte : photo, horaires, distance et itinéraire.')}</span><span className="btn-primary mt-2">{tr('Ouvrir La Carte')}</span></span>
          <span className="relative min-h-44 bg-indigo-50 flex items-center justify-center p-5"><span className="flex -space-x-3">{d.shops.slice(0, 5).map((s: any) => <img key={s.id} src={s.logo || s.banner || '/photos/artisan_stall.webp'} alt="" className="size-16 md:size-20 rounded-full object-cover border-4 border-surf shadow-lg" loading="lazy" decoding="async" />)}</span></span>
        </Link>

        {d.ads.length > 0 && <AdBanner ads={d.ads} />}

        {d.quarters.length > 0 && (
          <section className="card p-4 md:p-5">
            <BlockTitle icon={MapPin} title={tr('Chercher Par Quartier')} />
            <div className="flex flex-wrap gap-2">{d.quarters.map(([q, n]) => <Link prefetch="intent" key={q} to={`/recherche?quarter=${encodeURIComponent(q)}`} className="tabchip min-h-11">{q}<b>{n}</b></Link>)}</div>
          </section>
        )}

        {d.shops.length > 0 && (
          <section className="card p-4 md:p-5">
            <BlockTitle icon={Store} title={tr('Boutiques Du Marché')} to="/boutiques" />
            <Carousel auto label={tr('Boutiques Du Marché')}>{d.shops.map((s: any) => <ShopCard key={s.id} s={s} className="w-[250px] md:w-[282px] shrink-0 snap-start" />)}</Carousel>
          </section>
        )}

        <section className="card p-4 md:p-5 grid md:grid-cols-[1fr_auto_auto] gap-4 items-center">
          <div><h2 className="font-display text-lg md:text-xl font-extrabold text-titre">{tr('Ouvrez Votre Boutique En Ligne')}</h2><p className="text-sm text-muted mt-1">{tr('14 jours gratuits, puis {prix} par an. Vos ventes vous reviennent en entier.', { prix: fcfa(zone.tarifs.abonnement ?? 0) })}</p></div>
          <Link prefetch="intent" to="/vendre" className="btn-primary"><Store className="size-4" />{tr('Commencer À Vendre')}</Link>
          <Link prefetch="intent" to="/ma-boutique/visibilite" className="btn-ghost"><Megaphone className="size-4" />{tr('Lancer Une Campagne : {prix} Par Jour', { prix: fcfa(zone.tarifs.campagne ?? 0) })}</Link>
        </section>
      </div>
      </Suspense>
      </div>

      <Suspense>
      <section className="bg-surf py-10 dessin-differe">
        <div className="container-x grid md:grid-cols-2 gap-8 items-center">
          <img src="/photos/bn_telephone.webp" alt="" className="w-full max-h-[380px] object-cover object-[50%_30%] rounded" loading="lazy" decoding="async" />
          <div>
            <h2 className="font-display text-lg md:text-xl font-extrabold text-titre mb-5">{tr('Comment Ça Marche')}</h2>
            <ol className="space-y-5">
              {STEPS.map(([t, txt], i) => <li key={t} className="flex gap-4"><span className="size-11 rounded-xl bg-orange text-white font-display font-extrabold flex items-center justify-center shrink-0">{i + 1}</span><div><h3 className="font-display font-bold text-[15px] text-titre">{tr(t)}</h3><p className="text-sm text-muted mt-0.5">{tr(txt)}</p></div></li>)}
            </ol>
          </div>
        </div>
      </section>

      <div className="container-x py-10 space-y-10 plus-bas">
        <section>
          <BlockTitle icon={BookOpen} title={tr('Conseils Du Marché')} to="/blog" />
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">{BLOG.slice(0, 3).map((b) => (
            <Link prefetch="intent" key={b.id} to={`/blog/${b.id}`} className="card overflow-hidden hover:border-accent transition-colors sm:last:max-lg:col-span-2" data-reveal=""><img src={`/photos/${b.img}.webp`} alt="" className="h-40 w-full object-cover" loading="lazy" decoding="async" /><div className="p-4"><h3 className="font-display font-bold text-[15px] text-titre">{tr(b.title)}</h3><p className="text-[13px] text-muted mt-1 line-clamp-2">{tr(b.intro)}</p></div></Link>))}</div>
        </section>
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
              <li key={f + k} aria-hidden={k === 1 || undefined}><a href="https://beta.asv-senegal.sn/" target="_blank" rel="noopener" tabIndex={k ? -1 : undefined} className="flex items-center justify-center w-[190px] h-24 bg-white border border-line rounded p-3"><img src={`/partenaires/${f}.webp`} alt={name} className="max-h-[70px] max-w-[160px] object-contain" loading="lazy" /></a></li>
            )))}
          </ul></div>
        </section>
      </div>
      </Suspense>
    </>
  );
}
