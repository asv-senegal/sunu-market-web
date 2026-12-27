// « Écrivez ou parlez » : le navigateur transforme la voix en texte, dans le champ indiqué. Rien n'est enregistré par Tsena Market.
import { useEffect, useRef, useState } from 'react';
import { Mic, Square } from 'lucide-react';
import { useTr } from '~/lib/i18n';

const moteur = () => (typeof window === 'undefined' ? null : (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition || null);

/** Bouton de note vocale. « champ » est l'identifiant du champ de texte à remplir. Absent si le navigateur ne sait pas écouter. */
export function Dictee({ champ, rond = false }: { champ: string; rond?: boolean }) {
  const { tr, langue } = useTr();
  const [pret, setPret] = useState(false);
  const [ecoute, setEcoute] = useState(false);
  const [refus, setRefus] = useState(false);
  const rec = useRef<any>(null);
  useEffect(() => { setPret(!!moteur()); return () => rec.current?.abort(); }, []);
  if (!pret) return null;
  const demarrer = () => {
    if (ecoute) { rec.current?.stop(); return; }
    const zone = document.getElementById(champ) as HTMLInputElement | HTMLTextAreaElement | null;
    if (!zone) return;
    const r = new (moteur())();
    r.lang = langue === 'en' ? 'en-GB' : 'fr-FR'; r.interimResults = false;
    r.onresult = (e: any) => {
      const dit = Array.from(e.results as any[]).map((x: any) => x[0].transcript).join(' ').trim();
      zone.value = [zone.value.trim(), dit].filter(Boolean).join(' ').slice(0, zone.maxLength > 0 ? zone.maxLength : undefined);
      zone.focus();
    };
    r.onerror = (e: any) => setRefus(e.error === 'not-allowed' || e.error === 'service-not-allowed');
    r.onend = () => setEcoute(false);
    rec.current = r; setRefus(false); setEcoute(true); r.start();
  };
  const label = ecoute ? tr('Arrêter La Note Vocale') : tr('Note Vocale');
  const Icon = ecoute ? Square : Mic;
  return rond
    ? <button type="button" onClick={demarrer} aria-label={label} title={refus ? tr('Micro refusé : écrivez votre message.') : label} className={`size-10 shrink-0 rounded-full flex items-center justify-center text-titre hover:bg-sable ${ecoute ? 'bg-errf text-err animate-pulse' : ''}`}><Icon className="size-5" /></button>
    : <span className="flex flex-wrap items-center gap-2"><button type="button" onClick={demarrer} className={`btn-ghost btn-sm ${ecoute ? 'text-err' : ''}`}><Icon className="size-3.5" />{label}</button>
        <span className="text-xs text-muted" role="status">{refus ? tr('Micro refusé : écrivez votre demande.') : ecoute ? tr('Parlez, nous écrivons.') : tr('Écrivez ou parlez.')}</span></span>;
}
