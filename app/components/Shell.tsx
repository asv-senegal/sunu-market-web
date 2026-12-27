import { useTr } from '~/lib/i18n';
import { Form, Link, NavLink, useLocation } from 'react-router';
import { useEffect, useState } from 'react';
import {
  Shirt, User, Baby, Armchair, Smartphone, HandHeart, Store, ShoppingBasket, BookOpen, Dumbbell, Car, Shapes,
  Search, Plus, House, MessageCircle, Bell, Menu, X, Phone, ChevronRight, Star, Heart, MapPin, ChevronDown, BadgeCheck, ShoppingBag, ShieldCheck, Lock, LogOut,
} from 'lucide-react';
import { Brand } from './Brand';
import { Logo } from './Logo';
import { ThemeButton } from './Theme';
import { ChoixPays } from './Pays';
import { enPyramide } from '~/lib/largeur';

export const CAT_ICON: Record<string, any> = {
  shirt: Shirt, user: User, baby: Baby, armchair: Armchair, smartphone: Smartphone, 'hand-heart': HandHeart, store: Store,
  'shopping-basket': ShoppingBasket, 'book-open': BookOpen, dumbbell: Dumbbell, car: Car, shapes: Shapes,
};
// Photo d'illustration de chaque catégorie (Pexels)
export const CAT_IMG: Record<string, string> = {
  femmes: 'print_dress', hommes: 'man_phone', enfants: 'kids_clothes', 'maison-et-bureau': 'living_room', electronique: 'phone_table',
  artisanat: 'basket_close', boutiques: 'artisan_stall', supermarche: 'supermarket2', 'livres-et-loisirs': 'books_stack',
  'sports-et-sante': 'football', voitures: 'cars_parked', 'autres-categories': 'baskets_angola',
};

export type Cat = { id: number; slug: string; name: string; icon: string; is_shops: boolean; subs: { id: number; slug: string; name: string; items: string[] }[] };

export const catHref = (c: Cat, sub?: string) => (c.is_shops ? `/boutiques${sub ? '?vue=' + sub : ''}` : `/c/${c.slug}${sub ? '/' + sub : ''}`);

export { Logo };

// Pages de l'espace membre : en-tête sans barre de catégories (maquette P12 à P19)
export const isAccountPath = (p: string) => /^\/(compte|commandes|notifications|signalements|signaler|messages|profil|paiement)(\/|$)/.test(p);
const STAFF = ['admin', 'moderator', 'finance', 'support'];

const ASV = 'https://beta.asv-senegal.sn/';
const ext = { target: '_blank', rel: 'noopener' };
export const NAV: [string, string][] = [
  ['Boutiques', '/boutiques'], ['Carte', '/carte'], ['Vendre', '/vendre'], ['Blog', '/blog'], ['Aide', '/pages/faq'], ['Équipe', `${ASV}equipe`], ['Contact', '/contact'],
];

export function Header({ me, cats }: { me: any; cats: Cat[] }) {
  const { tr } = useTr();
  const loc = useLocation();
  const q = new URLSearchParams(loc.search).get('q') || '';
  const [menu, setMenu] = useState(false);
  useEffect(() => setMenu(false), [loc.pathname, loc.search]);
  return (
    <header className="sticky top-0 z-40 bg-surf border-b border-line">
      <div className="bg-[#1B2A6B] text-white">
      <div className="container-x flex items-center gap-2 md:gap-5 h-16 md:h-[76px]">
        <Logo light />
        <Form action="/recherche" className="hidden md:flex flex-1 min-w-0 h-11 items-stretch rounded bg-white text-[#161C3A] overflow-hidden focus-within:ring-3 focus-within:ring-[#F0642B]" role="search">
          <input key={q} name="q" type="search" defaultValue={q} placeholder={tr('Rechercher un article ou une boutique')} className="flex-1 min-w-0 h-full bg-transparent px-4 text-[15px] outline-none placeholder:text-[#535A78]" aria-label={tr('Rechercher')} />
          <button className="w-14 shrink-0 bg-[#E0521A] hover:bg-[#C94310] text-white flex items-center justify-center transition-colors" aria-label={tr('Rechercher')}><Search className="size-5" /></button>
        </Form>
        <div className="ml-auto flex items-center gap-1 lg:gap-2 shrink-0">
          <ChoixPays className="hidden md:flex min-h-11 px-2 rounded-full items-center gap-1.5 text-[13px] font-semibold hover:bg-white/10 transition-colors" />
          <ThemeButton className="hidden md:flex size-11 rounded-full items-center justify-center hover:bg-white/10 transition-colors" />
          {me ? (
            <>
              <NavIcon to="/compte/favoris" label={tr('Favoris')} className="hidden lg:flex"><Heart className="size-5" /></NavIcon>
              <NavIcon to="/messages" label={tr('Tsena Chat')} count={me.unread?.messages} className="hidden md:flex"><MessageCircle className="size-5" /></NavIcon>
              <NavIcon to="/notifications" label={tr('Notifications')} count={me.unread?.notifications}><Bell className="size-5" /></NavIcon>
              <UserMenu me={me} />
            </>
          ) : (
            <Link prefetch="intent" to="/connexion" className="btn px-3 whitespace-nowrap text-white hover:bg-white/10 max-[359px]:px-2"><span className="max-[399px]:hidden">{tr('Se Connecter')}</span><span className="min-[400px]:hidden">{tr('Entrer')}</span></Link>
          )}
          <Link prefetch="intent" to="/ma-boutique/annonces/nouvelle" aria-label={tr('Poser Une Annonce')} className="hidden md:inline-flex btn-primary px-3 xl:px-4"><Plus className="size-4" strokeWidth={2.4} /><span className="hidden xl:inline">{tr('Poser Une Annonce')}</span></Link>
          <button type="button" className="lg:hidden size-11 rounded-full flex items-center justify-center text-white hover:bg-white/10" onClick={() => setMenu(!menu)} aria-expanded={menu} aria-controls="menu-site" aria-label={menu ? tr('Fermer le menu') : tr('Ouvrir le menu')}>
            {menu ? <X className="size-6" /> : <Menu className="size-6" />}</button>
        </div>
      </div>
      </div>
      <nav className="hidden lg:block" aria-label={tr('Menu principal')}>
        <ul className="container-x flex justify-center gap-2">
          <CategoryMenu cats={cats} />
          {NAV.map(([l, to]) => <li key={to}>{to.startsWith('/') ? <NavLink prefetch="intent" to={to} className={navCls}>{tr(l)}</NavLink> : <a href={to} {...ext} className={navCls({ isActive: false })}>{tr(l)}</a>}</li>)}
        </ul>
      </nav>
      {menu && (
        <nav id="menu-site" className="lg:hidden absolute inset-x-0 top-full bg-surf border-b border-line shadow-xl max-h-[calc(100dvh-64px)] overflow-y-auto animate-[dropdown_.16s_ease-out]" aria-label={tr('Menu principal')}>
          <div className="container-x py-3 pb-24 md:pb-4 grid sm:grid-cols-2 gap-x-4">
            {[[tr('Catégories'), '/categories'] as [string, string], ...NAV, ...(me ? [] : [[tr('Créer Un Compte'), '/inscription'] as [string, string]])].map(([l, to]) => !to.startsWith('/') ? (
              <a key={to} href={to} {...ext} className="flex items-center justify-between min-h-12 px-3 rounded-xl text-[15px] font-semibold text-ink hover:bg-sable">{tr(l)}<ChevronRight className="size-4 text-muted" /></a>
            ) : (
              <NavLink key={to} to={to} className={({ isActive }) => `flex items-center justify-between min-h-12 px-3 rounded-xl text-[15px] font-semibold ${isActive ? 'bg-orange-50 text-accent-d' : 'text-ink hover:bg-sable'}`}>{tr(l)}<ChevronRight className="size-4 text-muted" /></NavLink>
            ))}
            <ChoixPays label className="flex items-center gap-3 min-h-12 px-3 rounded-xl text-[15px] font-semibold text-ink hover:bg-sable" />
            <ThemeButton label className="flex items-center gap-3 min-h-12 px-3 rounded-xl text-[15px] font-semibold text-ink hover:bg-sable" />
          </div>
        </nav>
      )}
    </header>
  );
}
const navCls = ({ isActive }: { isActive: boolean }) => `flex items-center h-12 px-4 text-[15px] font-semibold whitespace-nowrap border-b-3 transition-colors ${isActive ? 'border-orange text-titre' : 'border-transparent text-ink hover:border-line'}`;

// Menu du compte (avatar + chevron) : profil, achats, boutique, administration, déconnexion
function UserMenu({ me }: { me: any }) {
  const { tr } = useTr();
  const [open, setOpen] = useState(false);
  const loc = useLocation();
  useEffect(() => setOpen(false), [loc.pathname]);
  useEffect(() => {
    if (!open) return;
    const f = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', f); return () => window.removeEventListener('keydown', f);
  }, [open]);
  const ini = `${me.user.firstName[0]}${me.user.lastName[0]}`;
  const item = 'flex items-center gap-3 px-3 py-3 rounded-xl text-sm text-ink-2 hover:bg-sable';
  return (
    <div className="relative hidden md:block">
      <button onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-haspopup="menu" className="flex items-center gap-1 p-1 rounded-full hover:bg-white/10" aria-label={tr('Menu du compte')}>
        <span className="size-[34px] rounded-full bg-orange text-white flex items-center justify-center text-[13px] font-semibold">{ini}</span>
        <ChevronDown className={`size-3.5 transition-transform ${open ? 'rotate-180' : ''}`} strokeWidth={2.2} />
      </button>
      {open && (
        <>
          <button className="fixed inset-0 z-40 cursor-default" aria-hidden tabIndex={-1} onClick={() => setOpen(false)} />
          <div role="menu" className="absolute right-0 top-full mt-2 z-50 w-64 card p-2 shadow-xl animate-[dropdown_.16s_ease-out]">
            <div className="px-3 py-2 mb-1 border-b border-line">
              <p className="font-semibold text-ink text-sm">{me.user.firstName} {me.user.lastName}</p>
              {me.user.verificationStatus === 'verified' && <p className="text-xs text-ok flex items-center gap-1"><BadgeCheck className="size-3.5" />{tr('Compte Vérifié')}</p>}
            </div>
            <Link prefetch="intent" to="/compte" className={item} role="menuitem"><User className="size-4" />{tr('Mon Profil')}</Link>
            <Link prefetch="intent" to="/commandes" className={item} role="menuitem"><ShoppingBag className="size-4" />{tr('Mes Commandes')}</Link>
            <Link prefetch="intent" to="/compte/avis" className={item} role="menuitem"><Star className="size-4" />{tr('Notes & Avis')}</Link>
            <Link prefetch="intent" to="/ma-boutique" className={item} role="menuitem"><Store className="size-4" />{tr('Ma Boutique')}</Link>
            {STAFF.includes(me.user.role) && <Link prefetch="intent" to="/admin" className={item} role="menuitem"><ShieldCheck className="size-4" />{tr('Espace Administrateur')}</Link>}
            <Link prefetch="intent" to="/compte/securite" className={item} role="menuitem"><Lock className="size-4" />{tr('Sécurité & Données')}</Link>
            <Form method="post" action="/deconnexion"><button className={`${item} w-full text-err`} role="menuitem"><LogOut className="size-4" />{tr('Se Déconnecter')}</button></Form>
          </div>
        </>
      )}
    </div>
  );
}

function NavIcon({ to, label, count, children, className = '' }: any) {
  return (
    <Link prefetch="intent" to={to} className={`relative size-11 rounded-full items-center justify-center hover:bg-white/10 transition-colors ${className || 'flex'}`} aria-label={label}>
      {children}
      {count > 0 && <span className="absolute top-1 right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-orange text-white text-[12px] font-bold flex items-center justify-center ring-2 ring-[#1B2A6B]">{count > 9 ? '9+' : count}</span>}
    </Link>
  );
}

// Contenu des panneaux de catégories : absent du premier affichage (120 liens de moins à lire et à dessiner),
// ajouté dès que la souris ou le clavier entre dans le menu
function usePanneaux() {
  const [prets, setPrets] = useState(false);
  const ouvrir = () => setPrets(true);
  return { prets, approche: { onPointerEnter: ouvrir, onFocus: ouvrir } };
}

// « Catégories » : panneau des 12 catégories et de leurs sous-catégories, au survol ou au clavier
function CategoryMenu({ cats }: { cats: Cat[] }) {
  const { tr } = useTr();
  // Après un clic, le panneau reste fermé tant que la souris ne quitte pas l'onglet
  const [shut, setShut] = useState(false);
  const { prets, approche } = usePanneaux();
  const open = shut ? 'pointer-events-none' : 'group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100';
  return (
    <li className="group" {...approche} onMouseLeave={() => setShut(false)} onClick={(e) => { if ((e.target as HTMLElement).closest('a')) { setShut(true); (document.activeElement as HTMLElement | null)?.blur(); } }}>
      <NavLink prefetch="intent" to="/categories" className={navCls}>{tr('Catégories')}<ChevronDown className="size-4 ml-1" /></NavLink>
      {prets && <div data-megamenu className={`invisible opacity-0 ${open} transition duration-200 delay-75 absolute left-0 right-0 top-full bg-surf border-t border-line shadow-xl max-h-[calc(100dvh-130px)] overflow-y-auto`}>
        <div className="container-x columns-5 gap-6 py-5">
          {cats.map((c) => {
            const Icon = CAT_ICON[c.icon] || Shapes;
            return (
              <div key={c.slug} className="break-inside-avoid pb-4">
                <Link prefetch="intent" to={catHref(c)} className="flex items-center gap-2 font-bold text-sm text-titre hover:text-accent"><Icon className="size-4 text-accent shrink-0" />{c.name}</Link>
                <ul className="mt-1 text-[13px] text-ink-2">{c.subs.map((x) => <li key={x.slug}><Link to={catHref(c, x.slug)} className="block py-0.5 hover:text-accent hover:underline">{x.name}</Link></li>)}</ul>
              </div>
            );
          })}
        </div>
      </div>}
    </li>
  );
}

// Accueil : colonne des catégories à gauche. Au survol ou au clavier, les sous-catégories s'ouvrent par-dessus la bannière.
export function CatColumn({ cats }: { cats: Cat[] }) {
  const { tr } = useTr();
  const { prets, approche } = usePanneaux();
  return (
    <nav aria-label={tr('Catégories')} {...approche} className="hidden lg:block relative card py-1.5 z-20">
      <ul className="h-full flex flex-col justify-between">
        {cats.map((c) => {
          const Icon = CAT_ICON[c.icon] || Shapes;
          return (
            <li key={c.slug} className="group/cat">
              <Link prefetch="intent" to={catHref(c)} className="flex items-center gap-2.5 h-9 px-3.5 text-sm font-semibold text-ink group-hover/cat:bg-orange-50 group-hover/cat:text-accent-d transition-colors"><Icon className="size-[18px] text-accent shrink-0" /><span className="flex-1 truncate">{c.name}</span><ChevronRight className="size-4 text-muted" /></Link>
              {prets && <div className="invisible opacity-0 group-hover/cat:visible group-hover/cat:opacity-100 group-focus-within/cat:visible group-focus-within/cat:opacity-100 transition-opacity duration-150 delay-75 absolute left-full top-0 min-h-full w-[560px] bg-surf border border-line shadow-xl rounded p-5">
                <p className="font-display font-extrabold text-[17px] text-titre mb-3">{c.name}</p>
                <div className="grid grid-cols-[1fr_1fr_150px] gap-5">
                  <ul className="col-span-2 columns-2 gap-5 text-sm">{c.subs.map((x) => <li key={x.slug} className="break-inside-avoid"><Link to={catHref(c, x.slug)} className="block py-1.5 text-ink-2 hover:text-accent hover:underline">{x.name}</Link></li>)}</ul>
                  <img src={`/photos/${CAT_IMG[c.slug]}.webp`} alt="" loading="lazy" decoding="async" className="w-full h-44 object-cover rounded" />
                </div>
              </div>}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

// Barre d'onglets Android
export function TabBar({ me }: { me: any }) {
  const { tr } = useTr();
  const tab = 'flex flex-col items-center gap-0.5 text-[12px] font-medium py-2 flex-1';
  const cls = ({ isActive }: any) => `${tab} ${isActive ? 'text-titre' : 'text-muted'}`;
  return (
    <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-surf border-t border-sable-dark flex items-center pb-[env(safe-area-inset-bottom)]" aria-label={tr('Navigation principale')}>
      <NavLink prefetch="intent" to="/" end className={cls}><House className="size-5" />{tr('Accueil')}</NavLink>
      <NavLink prefetch="intent" to="/recherche" className={cls}><Search className="size-5" />{tr('Chercher')}</NavLink>
      <Link prefetch="intent" to="/ma-boutique/annonces/nouvelle" className={tab} aria-label={tr('Poser Une Annonce')}>
        <span className="size-11 rounded bg-orange text-white flex items-center justify-center"><Plus className="size-6" /></span>
      </Link>
      <NavLink prefetch="intent" to="/messages" className={cls}>
        <span className="relative"><MessageCircle className="size-5" />{me?.unread?.messages > 0 && <span className="absolute -top-1 -right-2 size-2.5 rounded-full bg-orange" />}</span>{tr('Tsena Chat')}
      </NavLink>
      <NavLink prefetch="intent" to={me ? '/compte' : '/connexion'} className={cls}><User className="size-5" />{tr('Compte')}</NavLink>
    </nav>
  );
}

// Pied de page fixé par le Dr. NGONGANG : quatre blocs, puis « African Silicon Valley ». Chaque bloc se lit du lien le plus court au plus long (enPyramide).
const FOOT: [string, [string, string][]][] = [
  ['Tsena Market', [['Blog', '/blog'], ['Vendre', '/vendre'], ['À Propos', '/pages/a-propos'], ['Nos Tarifs', '/pages/abonnement'], ['Espace Membre', '/compte'], ['Comment Ça Marche', '/pages/comment-ca-marche']]],
  ['Bon À Savoir', [['Aide', '/pages/faq'], ['Livraison', '/pages/livraison'], ['Parrainage', '/pages/parrainage'], ['Devenir Livreur', '/pages/devenir-livreur'], ['Devenir Partenaire', '/pages/devenir-partenaire'], ['Devenir Investisseur', '/pages/devenir-investisseur']]],
  ['Ressources', [['API', '/pages/api'], ['Démos', '/pages/demos'], ['Contact', '/contact'], ['Tutoriels', '/pages/tutoriels'], ['Formation', '/pages/formation'], ['Proposer Une Idée', '/contact?sujet=idee']]],
  ['Nos Applications', [['Baobab', 'https://app.asv-senegal.sn/'], ['Kora Visio', 'https://kora.asv-senegal.sn/'], ['Self Travel', 'https://selftravel.asv-senegal.sn/'], ['Mboa Food', 'https://mboafood.asv-senegal.sn/'], ['Nzela Maps', 'https://nzela.asv-senegal.sn/'], ['Ikaya House', ASV]]],
  ['African Silicon Valley', [['Équipe', `${ASV}equipe`], ['Baobab', ASV], ['Start-Up', `${ASV}startups`], ['Incubation', `${ASV}incubation`], ['TontFunding', `${ASV}offre/tontfunding`], ['1000 Femmes IA', 'https://1000femmes.asv-senegal.sn/fr']]],
];
export const CONTACT = { whatsappTel: '+221 78 122 37 78', whatsapp: 'https://wa.me/221781223778', tel: '+221 78 794 05 00', telHref: 'tel:+221787940500', mail: 'contact@asv-senegal.sn', adresse: 'Rue Lib-90, 8027, Dakar, Sénégal' };
const SOCIAL: [string, string, string][] = [
  ['facebook', 'Facebook', 'https://www.facebook.com/profile.php?id=61589862585333'], ['instagram', 'Instagram', 'https://www.instagram.com/africansiliconvalleysenegal/'],
  ['linkedin', 'LinkedIn', 'https://www.linkedin.com/in/african-silicon-valley-s%C3%A9n%C3%A9gal'], ['youtube', 'YouTube', 'https://www.youtube.com/@AfricanSiliconValleySenegal'],
  ['x', 'X', 'https://x.com/ASV_Senegal'], ['tiktok', 'TikTok', 'https://www.tiktok.com/@asv_senegal'],
  ['telegram', 'Telegram', 'https://t.me/africansiliconvalleysenegal'], ['whatsapp', 'WhatsApp', 'https://whatsapp.com/channel/0029VbCLxJK42Dcb0gJn1o0F'],
];
const YEAR = new Date().getFullYear();

export function Footer() {
  const { tr } = useTr();
  const lk = 'inline-flex items-center min-h-11 md:min-h-9 hover:text-white hover:underline';
  return (
    <footer className="bg-[#13204F] text-[#E6E9F8] text-sm pt-8 pb-20 md:pb-0">
      <div className="container-x">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 pb-7">
          <Logo light />
          <a href={ASV} {...ext} className="inline-flex items-center gap-2 bg-white text-[#13204F] rounded pl-2 pr-3 min-h-11 font-bold text-[13px]"><img src="/icons/logo-asv.png" alt="" width={34} height={34} className="size-[34px] object-contain" loading="lazy" />{tr('Produit d’ASV')}</a>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-x-6 gap-y-7 pb-7">
          {FOOT.map(([title, links]) => (
            <nav key={title} aria-label={tr(title)}>
              <h2 className="font-display text-white font-bold text-[15px] mb-2">{tr(title)}</h2>
              <ul>{enPyramide(links, ([l]) => tr(l)).map(([l, href]) => <li key={l}>{href.startsWith('/') ? <Link prefetch="intent" to={href} className={lk}>{tr(l)}</Link> : <a href={href} {...ext} className={lk}>{tr(l)}</a>}</li>)}</ul>
            </nav>
          ))}
        </div>
        {/* Place gardée à droite : la bulle de l’assistant ne cache aucun lien */}
        <div className="border-t border-[#35417B] py-2 md:pr-20 min-[1420px]:pr-0 flex flex-wrap items-center gap-x-6 text-[13px]">
          <ChoixPays label className="flex items-center gap-2 min-h-11 hover:underline" />
          <span className="flex items-center gap-2 min-h-11"><MapPin className="size-4 text-[#FF9A6E]" />{CONTACT.adresse}</span>
          <a href={CONTACT.telHref} className="flex items-center gap-2 min-h-11 hover:underline"><Phone className="size-4 text-[#FF9A6E]" />{CONTACT.tel}</a>
          <a href={CONTACT.whatsapp} {...ext} className="flex items-center gap-2 min-h-11 hover:underline"><MessageCircle className="size-4 text-[#FF9A6E]" />WhatsApp {CONTACT.whatsappTel}</a>
          <div className="flex flex-wrap -mx-3 md:mx-0 lg:ml-auto">
            {SOCIAL.map(([k, name, url]) => <a key={k} href={url} {...ext} aria-label={name} className="size-11 rounded-full flex items-center justify-center hover:bg-white/10"><Brand name={k} className="size-[18px]" /></a>)}
          </div>
        </div>
        <div className="border-t border-[#35417B] py-3 md:pr-20 min-[1420px]:pr-0 flex flex-wrap items-center justify-between gap-x-5 text-[13px]">
          <p className="flex flex-wrap items-center gap-x-1.5">© {YEAR} <Link to="/" className={lk}>{tr('Tsena Market')}</Link> By <a href={ASV} {...ext} className={lk}>African Silicon Valley</a></p>
          <p className="flex flex-wrap gap-x-4">
            {enPyramide([['Confidentialité', 'confidentialite'], ['Cookies', 'cookies'], ['Conditions', 'conditions'], ['Témoignages', 'temoignages'], ['Soutenir', 'soutenir']], ([l]) => tr(l)).map(([l, k]) => (
              <Link prefetch="intent" key={k} to={`/pages/${k}`} className={lk}>{tr(l)}</Link>
            ))}
          </p>
        </div>
      </div>
    </footer>
  );
}
