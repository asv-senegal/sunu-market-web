// Anciennes adresses « sm-ia » et « sm-chat » : redirection vers les pages actuelles
import { redirect } from 'react-router';

export const loader = ({ request }: { request: Request }) => {
  const u = new URL(request.url);
  return redirect(u.pathname.replace('/sm-ia', '/tsena-ia').replace('/sm-chat', '/tsena-chat') + u.search, 301);
};
