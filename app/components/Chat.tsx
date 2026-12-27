// Aide en bas à droite : réponses préparées par l'équipe, recherche sur le marché, puis une personne sur WhatsApp. Rien n'est envoyé ni gardé.
import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { MessageCircle, Search, Send, X } from 'lucide-react';
import { useTr } from '~/lib/i18n';
import { CONTACT } from './Shell';

// [mots reconnus en français et en anglais, réponse, lien]
const REPONSES: [RegExp, string, [string, string]][] = [
  [/livr|delivery|deliver|exped|colis|coursier|shipping/, 'Chaque vendeur écrit ses zones, son prix et son délai de livraison sur sa boutique. Vous pouvez aussi récupérer l’article sur place.', ['Comprendre La Livraison', '/pages/livraison']],
  [/ouvrir|open|vendre|sell|commercant|boutique en ligne|my shop|ma boutique/, 'Créez votre compte, ouvrez votre boutique, puis publiez une première annonce. L’essai dure 14 jours.', ['Ouvrir Ma Boutique', '/vendre']],
  [/prix|tarif|cout|combien|price|cost|abonnement|subscription|commission/, 'Une boutique coûte {abonnement} par an, après 14 jours gratuits. Il n’y a aucune commission sur les ventes, et acheter est gratuit.', ['Nos Tarifs', '/pages/abonnement']],
  [/pay|wave|orange money|espece|cash|argent|money/, 'Vous payez directement le vendeur, avec le moyen indiqué sur l’annonce. Tsena Market ne garde jamais l’argent d’une vente.', ['Comment Ça Marche', '/pages/comment-ca-marche']],
  [/carte|proche|pres de|near|map|quartier|adresse/, 'La carte montre les boutiques autour de vous, avec leurs horaires et l’itinéraire.', ['Ouvrir La Carte', '/carte']],
  [/arnaque|probleme|problem|signal|scam|rembours|refund|conforme|recu/, 'Ouvrez la commande et choisissez « Signaler Un Problème ». Une personne de l’équipe lit les échanges et vous répond.', ['Mes Commandes', '/commandes']],
  [/identite|verif|piece|visage|identity|badge/, 'Chaque membre envoie sa pièce d’identité et une photo de son visage. Les images sont supprimées après la décision.', ['Confidentialité', '/pages/confidentialite']],
  [/inscri|compte|account|sign up|register|mot de passe|password/, 'Un seul compte sert à acheter et à vendre. Le mot de passe se change avec un code reçu par SMS.', ['Se Connecter', '/connexion']],
  [/note|avis|review|rating|etoile/, 'L’acheteur note le vendeur et le vendeur note l’acheteur, après une commande terminée. Les deux avis s’ouvrent ensemble.', ['Lire L’Aide', '/pages/faq']],
  [/tsena ia|credit|intelligence|negoci/, 'Tsena IA cherche et négocie pour l’acheteur, répond et rédige pour le vendeur. Vous donnez votre accord avant chaque vente.', ['Lire L’Aide', '/pages/faq']],
  [/pays|country|langue|language|anglais|english/, 'Chaque pays a son marché. Le Sénégal est ouvert, les autres suivront. Le site existe en français et en anglais.', ['Pays & Langue', '/pays']],
  [/livreur|courier|moto/, 'L’espace des livreurs est en préparation.', ['Devenir Livreur', '/pages/devenir-livreur']],
];
const QUESTIONS = ['Comment ouvrir ma boutique ?', 'Comment se passe la livraison ?', 'Comment payer un article ?'];
const PERSONNE = 'Parler à une personne';
type Msg = { moi?: boolean; texte: string; lien?: [string, string]; cherche?: string; humain?: boolean };
const simple = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export function Chat() {
  const { tr } = useTr();
  const [ouvert, setOuvert] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [q, setQ] = useState('');
  const fin = useRef<HTMLDivElement>(null), champ = useRef<HTMLInputElement>(null), bulle = useRef<HTMLButtonElement>(null);
  const chemin = useLocation().pathname;
  useEffect(() => { if (window.innerWidth < 768) setOuvert(false); }, [chemin]);
  useEffect(() => { if (msgs.length) fin.current?.scrollIntoView({ block: 'nearest' }); }, [msgs]);
  useEffect(() => {
    if (!ouvert) return;
    if (window.innerWidth >= 768) champ.current?.focus();
    const f = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOuvert(false); bulle.current?.focus(); } };
    window.addEventListener('keydown', f); return () => window.removeEventListener('keydown', f);
  }, [ouvert]);
  const demander = (texte: string) => {
    const t = texte.trim(); if (!t) return;
    const s = simple(t);
    const humain = t === tr(PERSONNE) || /personne|humain|human|person|agent|whatsapp|telephon|phone number|appel/.test(s);
    const r = !humain && REPONSES.find(([re]) => re.test(s));
    setMsgs((m) => [...m, { moi: true, texte: t }, humain ? { texte: tr('Une personne de l’équipe vous répond sur WhatsApp.'), humain: true } : r ? { texte: tr(r[1]), lien: r[2] }
      : { texte: tr('Je n’ai pas de réponse prête à cette question. Je peux chercher ces mots sur le marché, ou vous passer une personne de l’équipe.'), cherche: t, humain: true }]);
    setQ('');
  };
  // La page de paiement et les discussions gardent tout leur écran
  if (/^\/(messages\/|paiement)/.test(chemin)) return null;
  const pastille = 'min-h-11 md:min-h-9 px-3 rounded-full border border-line bg-surf text-[13px] font-semibold text-titre hover:border-accent text-left';
  return (
    <div data-chat className="fixed z-[45] right-4 bottom-[84px] md:right-6 md:bottom-6 print:hidden">
      {ouvert && (
        <section role="dialog" aria-label={tr('Aide Tsena Market')} className="absolute right-0 bottom-[72px] w-[min(360px,calc(100vw-32px))] h-[min(520px,calc(100dvh-190px))] card shadow-2xl flex flex-col overflow-hidden animate-[dropdown_.18s_ease-out]">
          <header className="bg-[#1B2A6B] text-white p-3 flex items-center gap-3"><img src="/photos/conseillere.webp" alt="" width={44} height={44} className="size-11 rounded-full object-cover" /><div className="flex-1"><b className="block text-[15px]">{tr('Aide Tsena Market')}</b><span className="text-xs">{tr('Réponses de l’équipe, tout de suite')}</span></div>
            <button type="button" onClick={() => setOuvert(false)} aria-label={tr('Fermer l’aide')} className="size-11 rounded-full hover:bg-white/10 flex items-center justify-center"><X className="size-5" /></button></header>
          <div className="flex-1 overflow-y-auto overscroll-contain bg-sable p-3 space-y-3 text-sm" aria-live="polite">
            <p className="bg-surf rounded-lg p-3 mr-8">{tr('Bonjour, bienvenue sur Tsena Market. Que cherchez-vous ?')}</p>
            {msgs.map((m, i) => m.moi ? <p key={i} className="bg-[#1B2A6B] text-white rounded-lg p-3 ml-8 break-words">{m.texte}</p> : (
              <div key={i} className="bg-surf rounded-lg p-3 mr-8 space-y-2"><p>{m.texte}</p>
                {m.lien && <Link prefetch="intent" to={m.lien[1]} className="btn-ghost btn-sm">{tr(m.lien[0])}</Link>}
                {m.cherche && <Link to={`/recherche?q=${encodeURIComponent(m.cherche)}`} className="btn-ghost btn-sm w-full"><Search className="size-4" />{tr('Chercher Sur Le Marché')}</Link>}
                {m.humain && <a href={CONTACT.whatsapp} target="_blank" rel="noopener" className="btn-primary btn-sm w-full"><MessageCircle className="size-4" />{tr('Écrire Sur WhatsApp')}</a>}</div>
            ))}
            <div className="flex flex-wrap gap-2">{[...QUESTIONS, PERSONNE].filter((x) => !msgs.some((m) => m.texte === tr(x))).map((x) => <button key={x} type="button" onClick={() => demander(tr(x))} className={pastille}>{tr(x)}</button>)}</div>
            <div ref={fin} />
          </div>
          <form onSubmit={(e) => { e.preventDefault(); demander(q); }} className="p-2 border-t border-line flex gap-2"><input ref={champ} value={q} onChange={(e) => setQ(e.target.value)} maxLength={200} className="input flex-1" placeholder={tr('Votre question')} aria-label={tr('Votre question')} /><button className="btn-primary px-3" aria-label={tr('Envoyer')}><Send className="size-4" /></button></form>
        </section>
      )}
      <button ref={bulle} type="button" onClick={() => setOuvert(!ouvert)} aria-expanded={ouvert} aria-label={ouvert ? tr('Fermer l’aide') : tr('Ouvrir l’aide')} className="relative size-14 md:size-[60px] rounded-full border-[3px] border-[#C94310] bg-surf shadow-xl hover:scale-105 transition-transform">
        <img src="/photos/conseillere.webp" alt="" width={56} height={56} className="size-full rounded-full object-cover" /><span className="absolute -top-1 -left-1 size-6 rounded-full bg-orange text-white flex items-center justify-center"><MessageCircle className="size-3.5" /></span>
      </button>
    </div>
  );
}
