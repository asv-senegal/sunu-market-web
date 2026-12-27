// Vendre : trois façons de vendre, ce que contient une boutique, trois étapes, puis l'invitation à ouvrir la sienne
import { titre, useTr } from '~/lib/i18n';
import { Link } from 'react-router';
import { BadgeCheck, BookOpen, CircleHelp, Globe, IdCard, MapPinned, Megaphone, MessageCircle, Palette, Plus, Sparkles, Store, Tags, Truck, User } from 'lucide-react';
import { Banner, BlockTitle } from '~/components/ui';

export const meta = titre('Vendre', 'Ouvrez votre boutique en trois étapes : 14 jours gratuits, aucune commission sur vos ventes.');

const TYPES: [any, string, string, string, string[]][] = [
  [Store, 'fixed', 'Boutique Fixe', 'Un local, un atelier ou une table au marché.', ['Adresse et horaires affichés', 'Votre place sur la carte', 'Itinéraire pour vos clients']],
  [Globe, 'online', 'Vente En Ligne', 'Une activité régulière, sans local ouvert au public.', ['Adresse facultative', 'Zones, prix et délais de livraison', 'Lieu de remise au choix']],
  [User, 'individual', 'Particulier', 'Quelques articles à vendre de temps en temps.', ['Une page simple', 'Remise en main propre', 'Notes et avis des acheteurs']],
];
const OUTILS: [any, string, string][] = [
  [Palette, 'Une Boutique À Votre Image', 'Logo, bannière, couleur, annonce et trois présentations au choix.'], [Tags, 'Annonces Illimitées', 'Des champs prévus pour chaque catégorie, donc de meilleurs filtres.'],
  [MapPinned, 'Sur La Carte', 'Les acheteurs proches vous trouvent et viennent à vous.'], [Truck, 'Vos Zones De Livraison', 'Vous décidez où vous livrez, à quel prix et en combien de temps.'],
  [MessageCircle, 'Tsena Chat', 'Questions, commandes et remise au même endroit.'], [Sparkles, 'Tsena IA', 'Elle rédige vos annonces et répond à vos clients, avec votre accord.'],
];
const ETAPES: [any, string, string][] = [
  [IdCard, 'Créez Votre Compte', 'Avec votre numéro, puis la vérification de votre identité et de votre visage, obligatoire pour tous.'],
  [Store, 'Ouvrez Votre Boutique', 'Un nom, une bannière, votre quartier et vos moyens de paiement.'], [Plus, 'Publiez Votre Première Annonce', 'Une photo, un prix, un texte. Tsena IA peut rédiger avec vous.'],
];

export default function Vendre() {
  const { tr } = useTr();
  const ouvrir = <Link prefetch="intent" to="/ma-boutique" className="btn-primary px-6"><Store className="size-4" />{tr('Ouvrir Ma Boutique')}</Link>;
  return (
    <>
      <Banner img="bn_accueil" pos="50% 30%" title={tr('Vendez Dans Tout Votre Pays')} text={tr('14 jours gratuits, puis {abonnement} par an. Aucune commission sur vos ventes.')}>{ouvrir}<Link prefetch="intent" to="/pages/abonnement" className="btn bg-white text-[#1B2A6B] hover:bg-white/90">{tr('Nos Tarifs')}</Link></Banner>
      <section className="container-x py-10">
        <BlockTitle icon={Store} title={tr('Trois Façons De Vendre')} />
        <div className="grid md:grid-cols-3 gap-4">
          {TYPES.map(([Icon, k, t, txt, points]) => (
            <div key={k} className="card p-5 flex flex-col items-center text-center" data-reveal=""><span className="size-14 rounded-full bg-orange-50 text-accent-d flex items-center justify-center"><Icon className="size-6" /></span>
              <h3 className="font-display font-bold text-[17px] text-titre mt-3">{tr(t)}</h3><p className="text-sm text-muted mt-1">{tr(txt)}</p>
              <ul className="text-sm text-left space-y-1.5 my-4">{points.map((p) => <li key={p} className="flex gap-2"><BadgeCheck className="size-4 text-accent shrink-0 mt-0.5" />{tr(p)}</li>)}</ul>
              <Link prefetch="intent" to={`/ma-boutique?type=${k}`} className="btn-ghost mt-auto w-full">{tr('Choisir')}</Link></div>
          ))}
        </div>
      </section>
      <section className="bg-sable py-10"><div className="container-x">
        <BlockTitle icon={Sparkles} title={tr('Tout Est Compris')} />
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">{OUTILS.map(([Icon, t, txt]) => <div key={t} className="card p-5 flex gap-4" data-reveal=""><Icon className="size-6 text-accent shrink-0" /><div><h3 className="font-display font-bold text-[15px] text-titre">{tr(t)}</h3><p className="text-[13px] text-muted mt-1">{tr(txt)}</p></div></div>)}</div>
      </div></section>
      <section className="container-x py-10 grid md:grid-cols-2 gap-8 items-center">
        <div><h2 className="font-display text-lg md:text-xl font-extrabold text-titre mb-5">{tr('Ouvrir En Trois Étapes')}</h2>
          <ol className="space-y-5">{ETAPES.map(([Icon, t, txt], i) => <li key={t} className="flex gap-4"><span className="size-12 rounded bg-orange text-white flex items-center justify-center shrink-0"><Icon className="size-5" /></span><div><h3 className="font-display font-bold text-[15px] text-titre">{i + 1}. {tr(t)}</h3><p className="text-sm text-muted mt-0.5">{tr(txt)}</p></div></li>)}</ol>
          <div className="mt-7 flex flex-wrap gap-3">{ouvrir}<Link prefetch="intent" to="/blog/choisir-sa-facon-de-vendre" className="btn-ghost"><BookOpen className="size-4" />{tr('Quel Type Choisir ?')}</Link></div></div>
        <img src="/photos/bn_artisan.webp" alt="" className="w-full h-[280px] md:h-[380px] object-cover rounded" loading="lazy" decoding="async" />
      </section>
      <section className="bg-[#1B2A6B] text-white py-9"><div className="container-x flex flex-wrap items-center gap-4">
        <div className="flex-1 min-w-[240px]"><h2 className="font-display text-xl font-extrabold">{tr('Vos Clients Vous Cherchent Déjà')}</h2><p className="text-sm mt-1">{tr('Essayez 14 jours, sans payer.')}</p></div>
        {ouvrir}<Link prefetch="intent" to="/pages/campagnes" className="btn border border-white/40 hover:bg-white/10"><Megaphone className="size-4" />{tr('Lancer Une Campagne')}</Link><Link prefetch="intent" to="/pages/faq" className="btn border border-white/40 hover:bg-white/10"><CircleHelp className="size-4" />{tr('Aide')}</Link>
      </div></section>
    </>
  );
}
