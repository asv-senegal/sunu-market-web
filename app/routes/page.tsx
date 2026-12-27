// Pages d'information du pied de page (contenus dans ~/lib/pages)
import { langueMeta, traduire, useTr } from '~/lib/i18n';
import { Link, useLoaderData, data } from 'react-router';
import { BadgeCheck, Ban, Camera, ChevronDown, CircleHelp, CircleUser, Clock, Gauge, Globe, GraduationCap, HandCoins, HandHeart, Handshake, IdCard, Image, KeyRound, Lightbulb, MapPin, Megaphone, MessageCircle, Moon, Plug, Plus, Share2, ShieldCheck, ShoppingBag, Sparkles, Star, Store, Tags, Truck } from 'lucide-react';
import { PAGES, type InfoPage } from '~/lib/pages';
import { Banner, Empty } from '~/components/ui';

const ICONS: Record<string, any> = { 'badge-check': BadgeCheck, ban: Ban, camera: Camera, 'circle-user': CircleUser, clock: Clock, gauge: Gauge, globe: Globe, 'graduation-cap': GraduationCap, 'hand-coins': HandCoins, 'hand-heart': HandHeart, handshake: Handshake, 'id-card': IdCard, 'key-round': KeyRound, lightbulb: Lightbulb, 'map-pin': MapPin, megaphone: Megaphone, 'message-circle': MessageCircle, moon: Moon, plug: Plug, plus: Plus, 'share-2': Share2, 'shield-check': ShieldCheck, 'shopping-bag': ShoppingBag, sparkles: Sparkles, star: Star, store: Store, tags: Tags, truck: Truck };

export function loader({ params }: any) {
  const page = Object.hasOwn(PAGES, params.slug) ? PAGES[params.slug] : null;
  if (!page) throw data('Page introuvable.', { status: 404 });
  return { page };
}
export const meta = (args: any) => {
  const d = args.data;
  return [{ title: `${traduire(d?.page?.title || 'Page Introuvable', langueMeta(args))} | Tsena Market` }, { name: 'description', content: traduire(d?.page?.text, langueMeta(args)) }];
};

function Cta({ cta: [label, to] }: { cta: InfoPage['cta'] }) {
  const { tr } = useTr();
  return to.startsWith('/')
    ? <Link prefetch="intent" to={to} className="btn-primary">{tr(label)}</Link>
    : <a href={to} target="_blank" rel="noopener" className="btn-primary">{tr(label)}</a>;
}

export default function Page() {
  const { tr } = useTr();
  const { page: p } = useLoaderData<typeof loader>();
  return (
    <>
      <Banner img={p.img} title={p.title} text={p.text}>{p.pricing && <Cta cta={p.cta} />}</Banner>
      {p.pricing && <Pricing />}
      <section className={`py-10 ${p.pricing ? 'bg-sable' : ''}`}>
        <div className="container-x grid md:grid-cols-2 gap-8 items-start">
          <div className="space-y-6">
            {p.pricing && <h2 className="font-display text-lg md:text-xl font-extrabold text-titre">{tr('Ouvrir En Trois Étapes')}</h2>}
            {p.soon && <p className="rounded-xl bg-warnf text-warn text-sm p-4 flex gap-2"><Clock className="size-5 shrink-0" /><span><b>{tr('Bientôt Disponible.')}</b> {tr(p.soon)}</span></p>}
            {p.blocs?.map(([icon, t, txt]) => { const Icon = ICONS[icon]; return (
              <div key={t} className="flex gap-4">
                <span className="size-14 rounded bg-orange-50 text-accent-d flex items-center justify-center shrink-0"><Icon className="size-6" /></span>
                <div><h2 className="font-display font-bold text-[15px] text-titre">{tr(t)}</h2><p className="text-sm text-muted mt-1 leading-relaxed">{tr(txt)}</p></div>
              </div>
            ); })}
            {p.pricing && <Link prefetch="intent" to="/ma-boutique" className="btn-primary px-6"><Store className="size-4" />{tr('Ouvrir Ma Boutique')}</Link>}
            {p.faq && (
              <div>
                <h2 className="font-display text-lg font-extrabold text-titre flex items-center gap-2 mb-2"><CircleHelp className="size-5 text-accent" />{tr('Questions Fréquentes')}</h2>
                {p.faq.map(([q, r], i) => (
                  <details key={q} open={!i} className="border-b border-line group"><summary className="min-h-14 flex items-center justify-between gap-3 font-bold text-sm cursor-pointer list-none [&::-webkit-details-marker]:hidden">{tr(q)}<ChevronDown className="size-5 shrink-0 transition-transform group-open:rotate-180" /></summary><p className="pb-5 text-sm text-muted leading-relaxed">{tr(r)}</p></details>
                ))}
              </div>
            )}
            {p.empty && <Empty title={p.empty[0]} text={p.empty[1]} />}
          </div>
          <div className="space-y-4">
            <img src={`/photos/${p.img2}.webp`} alt="" className="w-full max-h-[400px] object-cover rounded" loading="lazy" decoding="async" />
            {!p.pricing && <Cta cta={p.cta} />}
          </div>
        </div>
      </section>
    </>
  );
}

function Pricing() {
  const { tr, fcfa, zone } = useTr();
  const t = zone.tarifs;
  const features: [any, string][] = [[Store, tr('Une boutique à votre couleur')], [Tags, tr('Annonces illimitées')], [BadgeCheck, tr('Badge Compte Vérifié')], [MessageCircle, tr('Tsena Chat avec vos clients')], [Star, tr('Notes & avis de vos acheteurs')]];
  const rows: [any, string, number, string, string][] = [
    [Megaphone, tr('Mise En Avant'), t.miseEnAvant ?? 0, tr('par jour'), tr('En tête des recherches et sur l’accueil.')], [Tags, tr('Campagne Promotionnelle'), t.campagne ?? 0, tr('par jour'), tr('Votre prix réduit apparaît dans « Campagnes En Cours ».')],
    [Image, tr('Publicité'), t.publicite ?? 0, tr('par jour'), tr('Votre bannière sur les pages les plus vues.')], [Sparkles, tr('Crédits Tsena IA'), 1000, tr('= {credits} crédits'), tr('Pour les réponses automatiques et la rédaction. Plus 1 % de frais sur la recharge.')],
  ];
  return (
    <section className="container-x py-10 grid md:grid-cols-2 gap-6">
      <div className="card overflow-hidden text-center py-7 flex flex-col items-center gap-3">
        <h2 className="font-display text-lg font-extrabold text-titre">{tr('Ma Boutique')}</h2>
        <p className="font-display text-[28px] font-extrabold text-titre leading-none">{fcfa(t.abonnement ?? 0)}</p>
        <p className="text-sm text-muted">{tr('par an, après 14 jours gratuits')}</p>
        <Link prefetch="intent" to="/ma-boutique" className="btn-primary">{tr('Ouvrir Ma Boutique')}</Link>
        <ul className="text-left text-sm space-y-2.5 mt-2">{features.map(([Icon, t]) => <li key={t} className="flex items-center gap-3"><Icon className="size-5 text-ok" />{t}</li>)}</ul>
      </div>
      <div className="space-y-3">
        {rows.map(([Icon, nom, price, unit, txt]) => (
          <div key={nom} className="card p-4 grid grid-cols-[auto_1fr] sm:grid-cols-[auto_1fr_auto] gap-x-4 gap-y-1 items-center"><Icon className="size-6 text-accent" />
            <div><h3 className="font-display font-bold text-[15px] text-titre">{nom}</h3><p className="text-[13px] text-muted">{txt}</p></div>
            <p className="font-display font-extrabold text-lg text-titre whitespace-nowrap max-sm:col-start-2 sm:text-right">{fcfa(price)}<small className="font-sans font-medium text-xs text-muted sm:block max-sm:ml-1.5">{unit}</small></p></div>
        ))}
        <p className="rounded-xl bg-turquoise-50 text-ink text-sm p-4 flex gap-3"><HandCoins className="size-5 text-ok shrink-0" />{tr('0 % de commission sur vos ventes. L’acheteur vous paie directement.')}</p>
      </div>
    </section>
  );
}
