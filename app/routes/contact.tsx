// Contact : téléphone, WhatsApp, courriel, adresse. Le message s'ouvre dans WhatsApp ou dans la messagerie du visiteur : le site ne garde rien.
import { titre, useTr } from '~/lib/i18n';
import { Link, useSearchParams } from 'react-router';
import { useState } from 'react';
import { CircleHelp, Mail, MapPin, MessageCircle, Phone, Send, Users } from 'lucide-react';
import { Banner, BlockTitle, Field } from '~/components/ui';
import { Select } from '~/components/Select';
import { CONTACT } from '~/components/Shell';

export const meta = titre('Contact', 'Écrivez-nous ou appelez-nous : une personne de l’équipe vous répond.');
const SUJETS: [string, string][] = [['acheter', 'Une Question Sur Un Achat'], ['vendre', 'Une Question Sur Ma Boutique'], ['probleme', 'Un Problème À Signaler'], ['idee', 'Une Idée À Proposer'], ['partenaire', 'Un Partenariat'], ['autre', 'Autre Sujet']];

export default function Contact() {
  const { tr } = useTr();
  const [sp] = useSearchParams();
  const [sujet, setSujet] = useState(SUJETS.some(([k]) => k === sp.get('sujet')) ? sp.get('sujet')! : 'acheter');
  const [texte, setTexte] = useState('');
  const objet = tr(SUJETS.find(([k]) => k === sujet)![1]);
  const corps = `${tr('Tsena Market')}, ${objet}\n\n${texte}`;
  const vide = texte.trim().length < 5;
  const carte = 'card p-5 flex flex-col items-center text-center gap-1 hover:border-accent transition-colors';
  const ico = 'size-6 text-accent mb-1', b = 'font-display font-bold text-[15px] text-titre';
  return (
    <>
      <Banner img="bn_lagos" pos="50% 22%" title={tr('Contact')} text={tr('Écrivez-nous ou appelez-nous : une personne de l’équipe vous répond.')} />
      <section className="container-x py-10 space-y-8">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
          <a href={CONTACT.whatsapp} target="_blank" rel="noopener" className={carte}><MessageCircle className={ico} /><b className={b}>{tr('WhatsApp')}</b><span>{CONTACT.tel}</span></a>
          <div className={carte}><Phone className={ico} /><b className={b}>{tr('Téléphone')}</b><a href={CONTACT.telHref} className="hover:underline">{CONTACT.tel}</a><a href={CONTACT.tel2Href} className="hover:underline">{CONTACT.tel2}</a></div>
          <a href={`mailto:${CONTACT.mail}`} className={carte}><Mail className={ico} /><b className={b}>{tr('Courriel')}</b><span className="break-all">{CONTACT.mail}</span></a>
          <div className={carte}><MapPin className={ico} /><b className={b}>{tr('Adresse')}</b><span>{CONTACT.adresse}</span></div>
        </div>
        <div className="grid lg:grid-cols-[1.3fr_1fr] gap-6 items-start">
          <div className="card p-5 md:p-6 space-y-4">
            <BlockTitle icon={Send} title={tr('Écrire Un Message')} />
            <Field label={tr('Sujet')}><Select value={sujet} onChange={setSujet} aria-label={tr('Sujet')} options={SUJETS.map(([k, l]) => ({ value: k, label: tr(l) }))} /></Field>
            <Field label={tr('Votre Message')}><textarea value={texte} onChange={(e) => setTexte(e.target.value)} rows={5} maxLength={1000} className="input h-auto py-3" placeholder={tr('Dites-nous en quelques lignes ce dont vous avez besoin.')} /></Field>
            <div className="flex flex-wrap gap-3">
              <a aria-disabled={vide} href={vide ? undefined : `${CONTACT.whatsapp}?text=${encodeURIComponent(corps)}`} target="_blank" rel="noopener" className={`btn-primary ${vide ? 'opacity-50 pointer-events-none' : ''}`}><MessageCircle className="size-4" />{tr('Envoyer Par WhatsApp')}</a>
              <a aria-disabled={vide} href={vide ? undefined : `mailto:${CONTACT.mail}?subject=${encodeURIComponent(objet)}&body=${encodeURIComponent(texte)}`} className={`btn-ghost ${vide ? 'opacity-50 pointer-events-none' : ''}`}><Mail className="size-4" />{tr('Envoyer Par Courriel')}</a>
            </div>
            <p className="text-xs text-muted">{tr('Votre message s’ouvre dans votre application, prêt à partir. Le site ne le garde pas.')}</p>
          </div>
          <div className="space-y-4">
            <img src="/photos/conseillere.webp" alt="" width={96} height={96} className="size-24 rounded-full object-cover mx-auto" />
            <Link prefetch="intent" to="/pages/faq" className="btn-ghost w-full"><CircleHelp className="size-4" />{tr('Lire Les Questions Fréquentes')}</Link>
            <a href="https://beta.asv-senegal.sn/equipe" target="_blank" rel="noopener" className="btn-ghost w-full"><Users className="size-4" />{tr('Découvrir L’Équipe')}</a>
          </div>
        </div>
      </section>
    </>
  );
}
