// Démarrage dans le navigateur. Le dictionnaire anglais n'est chargé que sur les pages en anglais (/sn/en, /ci/en…).
import { startTransition, StrictMode } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { HydratedRouter } from 'react-router/dom';
import { setDict } from '~/lib/i18n';

async function demarrer() {
  if (/^\/[a-z]{2}\/en(\/|$)/.test(location.pathname)) setDict((await import('~/i18n/en.json')).default);
  startTransition(() => { hydrateRoot(document, <StrictMode><HydratedRouter /></StrictMode>); });
}
demarrer();
