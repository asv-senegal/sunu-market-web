// Cadre plein écran des écrans de connexion et d'inscription (P07 à P10) : photo à gauche, formulaire à droite
import { useTr } from '~/lib/i18n';
import { Logo } from '~/components/Logo';
import { Drapeau } from '~/components/Drapeau';
import { ThemeButton } from '~/components/Theme';
import { useRef, useState } from 'react';
import { Check, CheckCircle2, Eye, EyeOff, Lock } from 'lucide-react';

const STEPS = ['Vos Informations', 'Vérification Obligatoire', 'Validation'];

export function AuthFrame({ title, sub, step, image = 'man_phone_park', caption, children }: {
  title: string; sub?: string; step?: number; image?: string; caption?: string; children: React.ReactNode;
}) {
  return (
    <div className="min-h-dvh flex bg-surf">
      <div className="hidden lg:block relative w-[41.5%] shrink-0 overflow-hidden">
        <img src={`/photos/${image}.webp`} alt="" className="absolute inset-0 size-full object-cover kenburns" loading="eager" fetchPriority="high" decoding="async" />
        <div className="absolute inset-0 bg-gradient-to-t from-indigo-900/90 via-indigo-900/10 to-transparent" />
        <span className="absolute top-7 left-7 bg-surf rounded-xl px-3 py-2 shadow-lg"><Logo /></span>
        {caption && <p className="absolute bottom-10 left-8 right-10 text-white font-display text-[28px] font-semibold leading-tight animate-fade-up">{caption}</p>}
      </div>
      <div className="flex-1 min-w-0 flex flex-col">
        <div className="flex items-center justify-between px-5 pt-4"><span className="lg:invisible"><Logo /></span><ThemeButton /></div>
        <main className="flex-1 flex items-center justify-center px-5 py-8 md:py-12">
          <div className="w-full max-w-[420px] animate-fade-up">
            {step && <Stepper step={step} />}
            <h1 className="font-display text-[28px] md:text-[28px] font-semibold text-ink leading-tight">{title}</h1>
            {sub && <p className="text-sm text-muted mt-2 mb-6">{sub}</p>}
            {!sub && <div className="mb-6" />}
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}

function Stepper({ step }: { step: number }) {
  const { tr } = useTr();
  return (
    <ol className="flex items-center gap-1 sm:gap-2 mb-7" aria-label={tr('Étape {step} sur 3', { step })}>
      {STEPS.map((l, i) => {
        const n = i + 1, done = n < step, on = n === step;
        return (
          <li key={l} className="flex items-center gap-1 sm:gap-2 flex-1 min-w-0 last:flex-none">
            <span className={`size-6 rounded-full text-[12px] font-bold flex items-center justify-center shrink-0 ${done ? 'bg-turquoise text-white' : on ? 'bg-orange text-white' : 'bg-sable-2 text-muted'}`}>{done ? <Check className="size-3.5" strokeWidth={3} /> : n}</span>
            <span className={`text-[12px] leading-tight ${on ? 'font-semibold text-ink' : 'text-muted'}`}>{tr(l)}</span>
            {n < 3 && <span className={`h-0.5 flex-1 min-w-3 rounded ${done ? 'bg-turquoise' : 'bg-line'}`} />}
          </li>
        );
      })}
    </ol>
  );
}

// Numéro du pays affiché, avec son indicatif
export function PhoneField({ label = 'Numéro de téléphone', error, ...p }: any) {
  const { tr, zone } = useTr();
  return (
    <label className="block">
      <span className="label">{tr(label)}</span>
      <span className={`flex items-center h-12 rounded-xl border bg-surf focus-within:border-titre focus-within:ring-2 focus-within:ring-indigo/15 transition ${error ? 'border-err/40' : 'border-line'}`}>
        <span className="px-3 text-sm font-medium text-ink border-r border-line flex items-center gap-2 whitespace-nowrap"><Drapeau code={zone.code} />{zone.dialCode}</span>
        <input type="tel" inputMode="tel" autoComplete="tel-national" placeholder={zone.phoneExample || undefined} className="flex-1 min-w-0 h-full bg-transparent px-3 text-sm outline-none placeholder:text-muted/70" aria-invalid={!!error} {...p} />
      </span>
      {error && <span className="mt-1 block text-xs text-err">{tr([].concat(error)[0])}</span>}
    </label>
  );
}

export function PasswordField({ label = 'Mot de passe', error, hint, ...p }: any) {
  const { tr } = useTr();
  const [show, setShow] = useState(false);
  return (
    <label className="block">
      <span className="label">{tr(label)}</span>
      <span className={`flex items-center h-12 rounded-xl border bg-surf focus-within:border-titre focus-within:ring-2 focus-within:ring-indigo/15 transition ${error ? 'border-err/40' : 'border-line'}`}>
        <Lock className="size-4 text-muted ml-3.5" />
        <input type={show ? 'text' : 'password'} className="flex-1 min-w-0 h-full bg-transparent px-3 text-sm outline-none" aria-invalid={!!error} {...p} />
        <button type="button" onClick={() => setShow(!show)} className="px-3 h-full text-muted hover:text-ink" aria-label={show ? tr('Masquer le mot de passe') : tr('Afficher le mot de passe')}>{show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}</button>
      </span>
      {hint && !error && <span className="mt-1 block text-xs text-muted">{hint}</span>}
      {error && <span className="mt-1 block text-xs text-err">{tr([].concat(error)[0])}</span>}
    </label>
  );
}

// Code SMS à 6 chiffres en cases séparées (collage accepté) ; la valeur part dans un champ caché
export function OtpInput({ name = 'code', label = 'Code reçu par SMS', error, hint }: { name?: string; label?: string; error?: any; hint?: string }) {
  const { tr } = useTr();
  const [v, setV] = useState<string[]>(Array(6).fill(''));
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const set = (i: number, d: string) => {
    const digits = d.replace(/\D/g, '');
    if (digits.length > 1) { // collage du code complet
      const n = [...v]; digits.slice(0, 6 - i).split('').forEach((c, k) => { n[i + k] = c; }); setV(n);
      refs.current[Math.min(5, i + digits.length)]?.focus(); return;
    }
    const n = [...v]; n[i] = digits; setV(n);
    if (digits && i < 5) refs.current[i + 1]?.focus();
  };
  return (
    <div>
      <span className="label">{tr(label)}</span>
      <input type="hidden" name={name} value={v.join('')} />
      <div className="flex gap-2 sm:gap-2" role="group" aria-label={tr(label)}>
        {v.map((c, i) => (
          <input key={i} ref={(el) => { refs.current[i] = el; }} value={c} inputMode="numeric" autoComplete={i === 0 ? 'one-time-code' : 'off'} maxLength={6}
            aria-label={tr('Chiffre {i}', { i: i + 1 })} onChange={(e) => set(i, e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Backspace' && !c && i > 0) refs.current[i - 1]?.focus(); }}
            onFocus={(e) => e.target.select()}
            className={`h-12 w-12 min-w-0 shrink rounded-xl border bg-surf text-center font-display text-lg font-semibold outline-none transition focus:border-titre focus:ring-2 focus:ring-indigo/15 ${error ? 'border-err/40' : 'border-line'}`} />
        ))}
      </div>
      {hint && !error && <span className="mt-2 block text-xs text-muted">{hint}</span>}
      {error && <span className="mt-2 block text-xs text-err">{tr([].concat(error)[0])}</span>}
    </div>
  );
}

/** Ligne sous le numéro : état de l'envoi du code et bouton pour le recevoir. */
export function CodeSms({ o, phone, occupe, demander }: { o: any; phone: string; occupe: boolean; demander: () => void }) {
  const { tr } = useTr();
  return (
    <div className="flex items-center justify-between mt-2 gap-2">
      <span className="text-xs">{o?.error ? <span className="text-err">{tr(o.error)}</span>
        : o?.sent ? <span className="text-ok flex items-center gap-1 animate-fade-up"><CheckCircle2 className="size-3.5" />{tr('Code envoyé par SMS.')}{o.devCode ? ` ${tr('Mode développement : {devCode}', { devCode: o.devCode })}` : ''}</span>
          : <span className="text-muted">{tr('Un code vous sera envoyé par SMS.')}</span>}</span>
      <button type="button" className="min-h-11 md:min-h-8 text-[13px] font-semibold text-accent disabled:text-muted whitespace-nowrap" disabled={!phone || occupe} onClick={demander}>
        {occupe ? tr('Envoi…') : o?.sent ? tr('Renvoyer') : tr('Recevoir Le Code')}</button>
    </div>
  );
}
