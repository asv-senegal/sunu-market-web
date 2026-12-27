// « Mes Crédits » : la recharge, pour chaque membre, avec ou sans boutique
import { titre, useTr } from '~/lib/i18n';
import { PageTitle } from '~/components/ui';
import { OngletsIA } from '~/components/Negociation';
import Recharge, { action, loader } from '../seller/recharge';

export { action, loader };
export const meta = titre('Mes Crédits');
export default function Credits() {
  const { tr } = useTr();
  return <><PageTitle title={tr('Mes Crédits')} sub={tr('Ils font travailler votre IA. {credits} crédits pour {mille}.')} /><OngletsIA on="credits" /><Recharge /></>;
}
