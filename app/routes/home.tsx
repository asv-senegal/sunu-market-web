// Accueil (maquette v2.0) : photo et message, catégories, vendre, campagnes en cours, nouveautés, boutiques, comment ça marche, partenaires
import { langueMeta, traduire, useTr } from '~/lib/i18n';
import { Form, Link, useLoaderData, useRouteLoaderData } from 'react-router';
import { BadgeCheck, MessageCircle, HandCoins, Store, Search, Sparkles, MapPin, Megaphone, LayoutGrid, Handshake, Smartphone } from 'lucide-react';
import { api } from '~/lib/api.server';
import { ListingCard, ShopCard, AdBanner, BlockTitle, Empty } from '~/components/ui';
import { CAT_IMG, CAT_ICON, catHref, type Cat } from '~/components/Shell';
import { LogoMark } from '~/components/Logo';
import { InstallButton } from '~/components/Pwa';

export const meta = (args: any) => [
  { title: traduire('Tsena Market | Votre Centre Commercial En Ligne', langueMeta(args)) },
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

const TRUST = [[BadgeCheck, 'Comptes Vérifiés'], [MessageCircle, 'Tsena Chat Intégré'], [HandCoins, 'Zéro Commission'], [MapPin, 'Vendeurs De Votre Pays']] as const;
const STEPS = [
  ['Inscrivez-Vous', 'Avec votre numéro, votre pièce d’identité et une photo de votre visage.'],
  ['Échangez', 'Posez vos questions et commandez dans Tsena Chat.'],
  ['Payez & Notez', 'Réglez directement le vendeur. Notez-vous ensuite l’un l’autre.'],
];
const PARTNERS = [['African New Dream', 'african-new-dream'], ['RODING iTech', 'roding-itech'], ['Self Travel', 'self-travel'], ['Aïcha Beauty', 'enseigne-beaute'], ['Couna Fashion', 'enseigne-mode'], ['Terranga Space', 'terranga-space'], ['NA-Immo', 'enseigne-immo']];

const row5 = 'grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-x-4 gap-y-6';
const tile = 'flex flex-col items-center justify-center text-center gap-1 p-4 rounded border border-line bg-surf hover:border-accent transition-colors';

export default function Home() {
  const { tr, fcfa, zone } = useTr();
  const d = useLoaderData<typeof loader>();
  const { cats } = useRouteLoaderData('root') as { cats: Cat[] };
  return (
    <>
      <section className="relative md:h-[430px] bg-[#13204F]">
        <img src="/photos/bn_accueil.webp" alt="" className="w-full h-60 md:h-full object-cover object-[50%_34%]" loading="eager" fetchPriority="high" decoding="async" />
        <div className="md:absolute md:inset-0"><div className="container-x h-full flex items-center max-md:px-0">
          <div className="bg-surf w-full md:w-[400px] md:rounded p-5 md:p-8">
            <h1 className="font-display text-[28px] md:text-[34px] font-extrabold leading-[1.08] tracking-tight text-titre">{tr('Le Marché Vient À Vous')}</h1>
            <p className="mt-3 text-[15px] text-muted">{tr('Des boutiques et des vendeurs vérifiés, tout près de chez vous. Vous payez directement le vendeur, sans commission.')}</p>
            <Link prefetch="intent" to="/recherche" className="btn-primary w-full mt-5 text-[15px]">{tr('Commencer Mes Achats')}</Link>
            <Link prefetch="intent" to="/boutiques" className="btn-ghost w-full mt-2.5 text-[15px]"><Store className="size-4" />{tr('Voir Les Boutiques')}</Link>
          </div>
        </div></div>
      </section>
      <div className="bg-sable">
      <div className="container-x pt-4">
        <Form action="/recherche" className="md:hidden flex gap-2 mb-3" role="search">
          <input name="q" type="search" placeholder={tr('Robe, téléphone, panier…')} className="input flex-1" aria-label={tr('Rechercher')} />
          <button className="btn-primary" aria-label={tr('Rechercher')}><Search className="size-5" /></button>
        </Form>
        <ul className="card px-5 py-3 grid grid-cols-2 lg:flex justify-between gap-x-4 gap-y-3 text-[13px] md:text-sm font-semibold">
          {TRUST.map(([Icon, t]) => <li key={t} className="flex items-center gap-2"><Icon className="size-5 text-accent shrink-0" />{tr(t)}</li>)}
        </ul>
      </div>

      <div className="container-x py-4 space-y-4">
        {d.promo.length > 0 && (
          <section className="card p-4 md:p-5">
            <BlockTitle icon={Megaphone} title={tr('Campagnes En Cours')} to="/recherche?promo=1" />
            <div className={row5}>
              {d.promo.map((l: any) => <ListingCard key={l.id} l={l} />)}
              {d.promo.length < 5 && <Link prefetch="intent" to="/ma-boutique/visibilite" className={`${tile} border-dashed min-h-40 ${d.promo.length % 2 ? '' : 'max-sm:col-span-2'} ${['', 'lg:col-span-4', 'lg:col-span-3', 'lg:col-span-2', ''][d.promo.length]}`}><Megaphone className="size-6 text-accent" /><b className="font-display text-[15px] text-titre">{tr('Votre Campagne Ici')}</b><small className="text-[13px] text-muted">{tr('Vos articles en promotion, dès la page d’accueil.')}</small></Link>}
            </div>
          </section>
        )}

        <section className="card p-4 md:p-5">
          <BlockTitle icon={LayoutGrid} title={tr('Explorer Par Catégorie')} to="/categories" />
          <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-3">
            {cats.map((c) => (
              <Link prefetch="intent" key={c.slug} to={catHref(c)} viewTransition className="group block">
                <img src={`/photos/${CAT_IMG[c.slug]}.webp`} alt="" loading="lazy" decoding="async" className="w-full aspect-[4/3] object-cover rounded" />
                <span className="block mt-2 text-[13px] sm:text-sm font-semibold leading-tight text-ink group-hover:text-accent group-hover:underline">{c.name}</span>
              </Link>
            ))}
          </div>
        </section>

        <section className="card p-4 md:p-5">
          <BlockTitle icon={Sparkles} title={tr('Nouveautés')} to="/recherche" />
          {d.recent.length ? <div className={row5}>{d.recent.map((l: any) => <ListingCard key={l.id} l={l} />)}</div>
            : <Empty title={tr('Ce Marché Attend Ses Premiers Vendeurs')} text={tr('Aucune annonce pour le moment. Ouvrez la première boutique.')} action={<Link to="/ma-boutique" className="btn-primary">{tr('Ouvrir Ma Boutique')}</Link>} />}
        </section>

        {d.ads.length > 0 && <AdBanner ads={d.ads} />}

        {d.quarters.length > 0 && (
          <section className="card p-4 md:p-5">
            <BlockTitle icon={MapPin} title={tr('Chercher Par Quartier')} />
            <div className="flex flex-wrap gap-2">{d.quarters.map(([q, n]) => <Link prefetch="intent" key={q} to={`/recherche?quarter=${encodeURIComponent(q)}`} className="tabchip min-h-11">{q}<b>{n}</b></Link>)}</div>
          </section>
        )}

        {d.shops.length > 0 && (
          <section className="card p-4 md:p-5">
            <BlockTitle icon={Store} title={tr('Boutiques Vérifiées')} to="/boutiques" />
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">{d.shops.map((s: any) => <ShopCard key={s.id} s={s} />)}</div>
          </section>
        )}

        <section className="card p-4 md:p-5 grid md:grid-cols-[1fr_auto_auto] gap-4 items-center">
          <div><h2 className="font-display text-lg md:text-xl font-extrabold text-titre">{tr('Ouvrez Votre Boutique En Ligne')}</h2><p className="text-sm text-muted mt-1">{tr('14 jours gratuits, puis {prix} par an. Vos ventes vous reviennent en entier.', { prix: fcfa(zone.tarifs.abonnement ?? 0) })}</p></div>
          <Link prefetch="intent" to="/ma-boutique" className="btn-primary"><Store className="size-4" />{tr('Commencer À Vendre')}</Link>
          <Link prefetch="intent" to="/ma-boutique/visibilite" className="btn-ghost"><Megaphone className="size-4" />{tr('Lancer Une Campagne : {prix} Par Jour', { prix: fcfa(zone.tarifs.campagne ?? 0) })}</Link>
        </section>
      </div>
      </div>

      <section className="bg-surf py-10">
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
              <li key={f + k} aria-hidden={k === 1 || undefined}><a href="https://beta.asv-senegal.sn/" target="_blank" rel="noopener" tabIndex={k ? -1 : undefined} className="flex items-center justify-center w-[190px] h-24 bg-white border border-line rounded p-3"><img src={`/partenaires/${f}.webp`} alt={name} className="max-h-[70px] max-w-[160px] object-contain" loading="lazy" /></a></li>
            )))}
          </ul></div>
        </section>
      </div>
    </>
  );
}
