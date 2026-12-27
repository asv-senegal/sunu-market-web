// Page réservée ouverte dans un pays où le membre n'a pas de compte (écran B6)
import { Link, redirect, useRouteLoaderData } from 'react-router';
import { MapPin, Plus } from 'lucide-react';
import { titre, useTr } from '~/lib/i18n';
import { getCompte } from '~/lib/session.server';
import { adresseMarche, Code } from '~/components/Pays';
import { Auvent } from '~/components/ui';

export const meta = titre('Ce Marché N’Est Pas Le Vôtre');
export async function loader({ request }: { request: Request }) {
  if (!(await getCompte(request)).ailleurs) throw redirect('/');
  return null;
}

export default function Elsewhere() {
  const { tr, langue, zone, pays, nomPays } = useTr();
  const { ailleurs } = useRouteLoaderData('root') as any;
  return (
    <section className="container-x py-10 md:py-16">
      <div className="card overflow-hidden text-center pb-9 max-w-xl mx-auto">
        <Auvent className="mb-6" />
        <Code code={zone.code} className="mx-auto" />
        <h1 className="font-display font-extrabold text-titre text-[22px] md:text-[28px] mt-3 px-5">{tr('Ce Marché N’Est Pas Le Vôtre')}</h1>
        <p className="text-sm text-muted mt-2 max-w-md mx-auto px-5">{tr('Vous êtes membre d’un autre pays. Pour acheter, vendre ou écrire ici, il faut un compte dans ce pays : {pays}.', { pays })}</p>
        <div className="mt-6 flex flex-col gap-3 px-5 max-w-sm mx-auto">
          {ailleurs && <a href={adresseMarche(ailleurs, langue)} className="btn-primary"><MapPin className="size-4" />{tr('Revenir À Mon Marché : {nom}', { nom: nomPays(ailleurs) })}</a>}
          <Link to="/inscription" className="btn-ghost"><Plus className="size-4" />{tr('Ajouter Un Compte Dans Ce Pays')}</Link>
        </div>
      </div>
    </section>
  );
}
