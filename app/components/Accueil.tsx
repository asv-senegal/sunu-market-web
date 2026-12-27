// Accueil vivant : bannières qui changent, article du moment, blocs par thème
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { useTr } from '~/lib/i18n';
import { img } from '~/lib/format';

const BANNIERES: { img: string; pos: string; titre: string; texte: string; cta: [string, string] }[] = [
  { img: 'bn_accueil', pos: '50% 34%', titre: 'Le Marché Vient À Vous', texte: 'Des boutiques et des vendeurs vérifiés, tout près de chez vous.', cta: ['Commencer Mes Achats', '/recherche'] },
  { img: 'bn_tissus', pos: '50% 40%', titre: 'Les Prix Réduits Du Marché', texte: 'Des articles baissés par leurs vendeurs, pour quelques jours.', cta: ['Voir Les Campagnes', '/recherche?promo=1'] },
  { img: 'bn_lagos', pos: '50% 50%', titre: 'Les Boutiques Près De Vous', texte: 'Ouvrez la carte, touchez une boutique, allez-y.', cta: ['Ouvrir La Carte', '/carte'] },
  { img: 'bn_artisan', pos: '50% 30%', titre: 'Votre Boutique En Ligne', texte: '14 jours gratuits, puis {abonnement} par an. Aucune commission.', cta: ['Ouvrir Ma Boutique', '/vendre'] },
  { img: 'bn_livreur', pos: '50% 40%', titre: 'Livré Ou À Récupérer', texte: 'Chaque vendeur fixe ses zones, son prix et son délai.', cta: ['Comprendre La Livraison', '/pages/livraison'] },
];
const doux = () => !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function Bannieres() {
  const { tr } = useTr();
  const [i, setI] = useState(0);
  const [pret, setPret] = useState(false); // les autres photos ne sont demandées qu'une fois la page lisible
  const [joue, setJoue] = useState(false);
  const boite = useRef<HTMLElement>(null);
  const x0 = useRef(0);
  const n = BANNIERES.length, aller = (k: number) => setI((k + n) % n);
  useEffect(() => { const t = setTimeout(() => { setPret(true); setJoue(doux()); }, 1500); return () => clearTimeout(t); }, []);
  useEffect(() => {
    if (!joue) return;
    const t = setInterval(() => { if (!document.hidden && !boite.current?.matches(':hover, :focus-within')) setI((k) => (k + 1) % n); }, 5500);
    return () => clearInterval(t);
  }, [joue, i]);
  const rond = 'size-11 rounded-full bg-black/45 hover:bg-black/70 text-white flex items-center justify-center transition-colors';
  return (
    <section ref={boite} aria-roledescription={tr('carrousel')} aria-label={tr('À la une')} className="relative overflow-hidden rounded bg-[#13204F] h-[300px] sm:h-[360px] lg:h-full min-h-0"
      onTouchStart={(e) => { x0.current = e.touches[0].clientX; }} onTouchEnd={(e) => { const d = e.changedTouches[0].clientX - x0.current; if (Math.abs(d) > 45) aller(i + (d < 0 ? 1 : -1)); }}>
      {BANNIERES.map((b, k) => {
        const T = k ? 'h2' : 'h1';
        return (
          <div key={b.img} inert={k !== i} className={`absolute inset-0 transition-opacity duration-700 ${k === i ? 'opacity-100' : 'opacity-0'}`}>
            {(k === 0 || pret) && <img src={`/photos/${b.img}.webp`} alt="" style={{ objectPosition: b.pos }} className="absolute inset-0 size-full object-cover" loading="eager" fetchPriority={k ? 'low' : 'high'} decoding="async" />}
            <div className="absolute inset-0 bg-[linear-gradient(0deg,rgb(13_22_58/.88)_0,rgb(13_22_58/.5)_60%,rgb(13_22_58/.05)_100%)] md:bg-[linear-gradient(90deg,rgb(13_22_58/.86)_0,rgb(13_22_58/.55)_45%,rgb(13_22_58/0)_80%)]" />
            <div className="absolute inset-0 flex flex-col justify-end md:justify-center items-start p-5 pb-16 md:px-14 md:py-8 text-white">
              <T className="font-display text-[26px] md:text-[34px] font-extrabold leading-[1.08] max-w-[13ch]">{tr(b.titre)}</T>
              <p className="mt-2 md:mt-3 text-[15px] max-w-[36ch]">{tr(b.texte)}</p>
              <Link prefetch="intent" to={b.cta[1]} className="btn-primary mt-4">{tr(b.cta[0])}</Link>
            </div>
          </div>
        );
      })}
      <div className="absolute bottom-2.5 right-2.5 flex items-center gap-1.5">
        <button type="button" onClick={() => aller(i - 1)} className={rond} aria-label={tr('Bannière précédente')}><ChevronLeft className="size-5" /></button>
        <button type="button" onClick={() => setJoue(!joue)} className={rond} aria-label={joue ? tr('Arrêter le défilement') : tr('Lancer le défilement')}>{joue ? <Pause className="size-4" /> : <Play className="size-4" />}</button>
        <button type="button" onClick={() => aller(i + 1)} className={rond} aria-label={tr('Bannière suivante')}><ChevronRight className="size-5" /></button>
      </div>
      <div className="absolute bottom-6 left-5 md:left-14 flex gap-1.5" aria-hidden="true">{BANNIERES.map((b, k) => <span key={b.img} className={`h-1.5 rounded-full transition-all ${k === i ? 'w-6 bg-[#F0642B]' : 'w-1.5 bg-white/70'}`} />)}</div>
    </section>
  );
}

/** Un article différent toutes les 4 secondes, à droite de la bannière. */
export function ArticleDuMoment({ items }: { items: any[] }) {
  const { tr, fcfa } = useTr();
  const [i, setI] = useState(0);
  const ref = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    if (items.length < 2 || !doux()) return;
    const t = setInterval(() => { if (!document.hidden && !ref.current?.matches(':hover, :focus')) setI((k) => (k + 1) % items.length); }, 4000);
    return () => clearInterval(t);
  }, [items.length]);
  const l = items[i % items.length];
  if (!l) return null;
  return (
    <Link ref={ref} prefetch="intent" to={`/a/${l.id}`} className="card p-3 flex-1 min-h-0 flex flex-col hover:border-accent transition-colors">
      <span className="flex items-center justify-between text-sm font-bold text-titre mb-2">{tr('À Découvrir')}<ArrowRight className="size-4 text-accent" /></span>
      <img key={l.id} src={img(l.photo)} alt="" className="w-full flex-1 min-h-0 object-cover rounded animate-[fade-in_.5s_ease-out]" decoding="async" />
      <b className="mt-2 text-sm text-ink truncate">{l.title}</b>
      <span className="text-sm font-extrabold text-accent">{fcfa(l.promo_price_fcfa ?? l.price_fcfa)}</span>
    </Link>
  );
}

type Theme = { titre: string; lien: string; vues: [string, string, string][] };
const THEMES: Theme[] = [
  { titre: 'Porter Local', lien: '/c/femmes', vues: [['kaftan', 'Tenues', '/c/hommes/tenues-traditionnelles'], ['print_dress', 'Robes', '/c/femmes/vetements'], ['sandals_craft', 'Sandales', '/c/femmes/chaussures'], ['beads_bracelets', 'Bijoux', '/c/artisanat/bijoux-artisanaux']] },
  { titre: 'Aménager La Maison', lien: '/c/maison-et-bureau', vues: [['table2', 'Meubles', '/c/maison-et-bureau/meubles'], ['casseroles', 'Cuisine', '/c/maison-et-bureau/cuisine-et-arts-de-la-table'], ['baskets_b', 'Décoration', '/c/maison-et-bureau/decoration'], ['outils', 'Bricolage', '/c/maison-et-bureau/bricolage-et-jardin']] },
  { titre: 'Rester Connecté', lien: '/c/electronique', vues: [['phone_dark', 'Téléphones', '/c/electronique/telephones'], ['ordinateur', 'Ordinateurs', '/c/electronique/ordinateurs'], ['casque', 'Audio', '/c/electronique/audio'], ['montre', 'Objets Connectés', '/c/electronique/objets-connectes']] },
  { titre: 'Remplir Le Panier', lien: '/c/supermarche', vues: [['riz2', 'Riz & Céréales', '/c/supermarche/riz-et-cereales'], ['spices_market', 'Épices', '/c/supermarche/epices-et-assaisonnements'], ['jus', 'Boissons', '/c/supermarche/boissons'], ['supermarket', 'Épicerie', '/c/supermarche/epicerie-salee']] },
];
export function Themes() {
  const { tr } = useTr();
  return (
    <div className="flex sm:grid sm:grid-cols-2 lg:grid-cols-4 gap-4 max-sm:overflow-x-auto max-sm:snap-x no-scrollbar max-sm:-mx-4 max-sm:px-4">
      {THEMES.map((t) => (
        <section key={t.titre} className="card p-4 flex flex-col max-sm:w-[82%] max-sm:shrink-0 max-sm:snap-center" data-reveal="">
          <h2 className="font-display font-extrabold text-[17px] text-titre mb-3">{tr(t.titre)}</h2>
          <div className="grid grid-cols-2 gap-3">
            {t.vues.map(([p, nom, to]) => <Link key={p} prefetch="intent" to={to} className="group block text-[13px] font-semibold text-ink"><img src={`/photos/${p}.webp`} alt="" loading="lazy" decoding="async" className="w-full aspect-square object-cover rounded mb-1" /><span className="group-hover:text-accent group-hover:underline">{tr(nom)}</span></Link>)}
          </div>
          <Link prefetch="intent" to={t.lien} className="mt-auto pt-3 inline-flex items-center gap-1 min-h-11 text-sm font-bold text-titre underline underline-offset-4">{tr('Tout Voir')}<ArrowRight className="size-4" /></Link>
        </section>
      ))}
    </div>
  );
}
