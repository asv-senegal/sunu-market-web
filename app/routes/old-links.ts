// Anciennes adresses « sm-ia » et « sm-chat » : redirection vers les pages actuelles
import { redirect } from 'react-router';
import { adresse } from '~/lib/zone.server';

export const loader = ({ request }: { request: Request }) => {
  return redirect(adresse(request).chemin.replace('/sm-ia', '/tsena-ia').replace('/sm-chat', '/tsena-chat'), 301);
};
