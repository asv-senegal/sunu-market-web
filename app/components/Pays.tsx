// Un marché par pays : choix du pays et de la langue, marché pas encore ouvert, visite du marché d'un autre pays
import { Link, useLocation, useRouteLoaderData } from 'react-router';
import { ArrowRight, BookOpen, Clock, Globe, MapPin } from 'lucide-react';
import { useTr, type Langue, type Zone } from '~/lib/i18n';
import { Auvent } from './ui';

/** Adresse d'un marché. Changer de pays ou de langue recharge la page entière : c'est un autre site. */
export const adresseMarche = (z: { code: string }, langue: Langue, chemin = '') => `/${z.code.toLowerCase()}${langue === 'en' ? '/en' : ''}${chemin}`;

export const Code = ({ code, className = '' }: { code: string; className?: string }) => (
  <span className={`inline-flex items-center justify-center w-10 h-7 rounded-md bg-indigo-50 text-titre font-display font-bold text-xs shrink-0 ${className}`} aria-hidden="true">{code}</span>
);

/** « Sénégal · Français » : ouvre la page du choix. */
export function ChoixPays({ className, label = false }: { className: string; label?: boolean }) {
  const { tr, langue, zone, pays } = useTr();
  const nom = langue === 'en' ? 'English' : 'Français';
  return (
    <Link prefetch="intent" to="/pays" className={className} aria-label={tr('Pays et langue : {pays}, {nom}', { pays, nom })}>
      <Globe className={label ? 'size-5' : 'size-4'} />{label ? `${pays} · ${nom}` : `${zone.code} · ${langue.toUpperCase()}`}
    </Link>
  );
}

export function Bientot() {
  const { tr, langue, pays } = useTr();
  const ouverts = useRouteLoaderData<any>('root')?.ouverts as Zone[] | undefined;
  return (
    <section className="container-x py-10 md:py-16">
      <div className="card overflow-hidden text-center pb-9 max-w-2xl mx-auto">
        <Auvent className="mb-6" />
        <Clock className="size-9 text-accent mx-auto" />
        <h1 className="font-display font-extrabold text-titre text-[22px] md:text-[28px] mt-3 px-5">{tr('Bientôt Disponible : {pays}', { pays })}</h1>
        <p className="text-sm text-muted mt-2 max-w-md mx-auto px-5">{tr('Ce marché n’est pas encore ouvert. Chaque pays a ses vendeurs, ses annonces et ses moyens de paiement.')}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3 px-5">
          {ouverts?.map((z) => <a key={z.code} href={adresseMarche(z, langue)} className="btn-primary"><MapPin className="size-4" />{tr('Visiter Le Marché : {nom}', { nom: langue === 'en' ? z.nameEn : z.name })}</a>)}
          <Link prefetch="intent" to="/pages/comment-ca-marche" className="btn-ghost"><BookOpen className="size-4" />{tr('Comment Ça Marche')}</Link>
        </div>
      </div>
    </section>
  );
}

/** Rappel en haut des pages quand le membre visite le marché d'un autre pays. */
export function BandeauAilleurs({ pays: mien }: { pays: Zone }) {
  const { tr, langue, pays } = useTr();
  const chemin = useLocation().pathname;
  if (chemin === '/ailleurs') return null;
  const lien = 'inline-flex items-center min-h-11 md:min-h-8 font-bold underline underline-offset-4';
  return (
    <div className="bg-warnf text-warn text-[13px]" role="status">
      <p className="container-x py-1 flex flex-wrap items-center justify-center text-center gap-x-4">
        <span>{tr('Vous visitez le marché d’un autre pays ({pays}), en lecture seule.', { pays })}</span>
        <a href={adresseMarche(mien, langue)} className={lien}>{tr('Revenir À Mon Marché')}</a>
        <Link to="/inscription" className={lien}>{tr('Ajouter Un Compte Ici')}<ArrowRight className="size-4" /></Link>
      </p>
    </div>
  );
}
