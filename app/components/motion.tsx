// Effets visuels : apparition au défilement, compteurs animés, carrousels, barre de progression
import { useTr } from '~/lib/i18n';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useLocation, useNavigation, useFetchers, Link } from 'react-router';
import { ChevronLeft, ChevronRight } from 'lucide-react';

// Lance fn quand l'écran d'accueil (logo) s'efface : une animation jouée derrière lui ne serait vue par personne.
export function afterSplash(fn: () => void): () => void {
  if (!document.documentElement.classList.contains('splash-lock')) { fn(); return () => {}; }
  window.addEventListener('tsena:splash-out', fn, { once: true });
  return () => window.removeEventListener('tsena:splash-out', fn);
}

// Apparition au défilement de tous les éléments [data-reveal], y compris ceux ajoutés après coup
// (commande qui change de colonne, filtre, onglet, réponse d'un formulaire).
// L'état est noté dans l'attribut data-shown, que React ne gère pas : contrairement à une classe,
// il n'est pas effacé quand un composant change de className (carte sélectionnée, bascule…).
//   data-shown="in"  : animé ; data-shown="now" : affiché sans animation (déjà dépassé par le défilement).
export function useRevealOnScroll() {
  useEffect(() => {
    // Le contenu n'est masqué qu'à partir d'ici (classe reveal-on) : tant que React n'a pas démarré
    // (téléphone lent, réseau coupé), toute la page reste visible et lisible.
    if (!('IntersectionObserver' in window)) return;
    const html = document.documentElement;
    if (!html.classList.contains('splash-lock')) {
      // Logo déjà effacé : ce que le visiteur a sous les yeux ne doit pas disparaître pour réapparaître
      document.querySelectorAll('[data-reveal]:not([data-shown])').forEach((e) => { if (e.getBoundingClientRect().top < window.innerHeight) e.setAttribute('data-shown', 'now'); });
    }
    html.classList.add('reveal-on');
    const pending = (e: Element) => !e.hasAttribute('data-shown');
    const show = (e: HTMLElement, how: 'in' | 'now', rank = 0) => {
      if (!pending(e)) return;
      e.style.setProperty('--rd', `${Math.min(rank, 6) * 55}ms`);
      e.setAttribute('data-shown', how);
      main.unobserve(e); strip.unobserve(e);
    };
    // Déclenchement un peu après l'entrée dans l'écran (7 % du bas). La cascade est calculée sur les éléments
    // arrivés ensemble : une carte de la 5e rangée n'attend pas son rang dans toute la liste.
    // La grande marge du haut inclut ce qui a été dépassé d'un coup (touche Fin, retour arrière, lien).
    const main = new IntersectionObserver((entries) => {
      let rank = 0;
      for (const en of entries) {
        if (!en.isIntersecting) continue;
        const past = en.boundingClientRect.bottom <= 0;
        show(en.target as HTMLElement, past ? 'now' : 'in', past ? 0 : rank++);
      }
    }, { rootMargin: '100000px 0px -7% 0px' });
    // Élément qui reste dans la bande du bas (fin de page, page courte) : affiché après un court instant
    const timers = new Set<ReturnType<typeof setTimeout>>();
    const strip = new IntersectionObserver((entries) => {
      const els = entries.filter((en) => en.isIntersecting).map((en) => en.target as HTMLElement);
      if (!els.length) return;
      const t = setTimeout(() => {
        timers.delete(t);
        let rank = 0;
        for (const e of els) {
          if (!pending(e)) continue;
          const b = e.getBoundingClientRect();
          if (b.top < window.innerHeight && b.bottom > 0) show(e, 'in', rank++);
          else { strip.unobserve(e); strip.observe(e); } // sorti entre-temps : on le resurveille
        }
      }, 350);
      timers.add(t);
    });
    const watch = (e: Element) => { if (pending(e)) { main.observe(e); strip.observe(e); } };
    const scan = (n: ParentNode & Node) => {
      if (n instanceof Element && n.matches('[data-reveal]')) watch(n);
      n.querySelectorAll?.('[data-reveal]').forEach(watch);
    };
    const added = new MutationObserver((list) => {
      for (const m of list) m.addedNodes.forEach((n) => { if (n instanceof Element) scan(n); });
    });
    const cancel = afterSplash(() => { scan(document); added.observe(document.body, { childList: true, subtree: true }); });
    return () => { html.classList.remove('reveal-on'); cancel(); added.disconnect(); main.disconnect(); strip.disconnect(); timers.forEach(clearTimeout); };
  }, []);
}

// Élément d'une série : la cascade est calculée à l'apparition (useRevealOnScroll)
export const stagger = (_i?: number, _step?: number) => ({ 'data-reveal': '' });

// Nombre qui défile jusqu'à sa valeur quand il devient visible
export function CountUp({ value, format = (n: number) => n.toLocaleString('fr-FR').replace(/ /g, ' '), duration = 900 }: { value: number; format?: (n: number) => string; duration?: number }) {
  const { nb } = useTr();
  const [n, setN] = useState(value);
  const ref = useRef<HTMLSpanElement>(null);
  const shown = useRef(0); // dernière valeur affichée : un changement (crédits 500 → 497) part de là, pas de zéro
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) { shown.current = value; setN(value); return; }
    const from = shown.current;
    if (from === value) { setN(value); return; }
    setN(from);
    let raf = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const tick = (t: number) => {
        const p = Math.min(1, Math.max(0, (t - t0) / duration));
        shown.current = Math.round(from + (value - from) * (1 - Math.pow(1 - p, 3)));
        setN(shown.current);
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    });
    const cancel = afterSplash(() => io.observe(el));
    return () => { cancel(); io.disconnect(); cancelAnimationFrame(raf); };
  }, [value, duration]);
  return <span ref={ref}>{(format || nb)(n)}</span>;
}

// Une action est en cours : changement de page, formulaire ou envoi en arrière-plan (fetcher).
// Le rafraîchissement automatique (Tsena Chat, paiement) passe par le revalidateur et n'est pas compté.
export function useBusy() {
  const nav = useNavigation();
  const fetchers = useFetchers();
  const submitting = fetchers.some((f) => f.state === 'submitting' || (f.state === 'loading' && f.formMethod && f.formMethod !== 'GET'));
  return { page: nav.state !== 'idle', any: nav.state !== 'idle' || submitting };
}

// Barre fine en haut de l'écran pendant les chargements de page et les envois
export function NavProgress() {
  const { any } = useBusy();
  if (!any) return null;
  return <div className="fixed top-0 inset-x-0 z-[60] h-0.5"><div className="nav-progress h-full bg-orange" /></div>;
}

// Roue de chargement au centre de l'écran. Elle n'apparaît qu'après 300 ms (délai CSS),
// pour ne pas clignoter sur les pages déjà préchargées.
export function Spinner({ className = 'size-6' }: { className?: string }) {
  const { tr } = useTr();
  return <span className={`spinner ${className}`} role="status" aria-label={tr('Chargement')} />;
}
export function PageSpinner() {
  const { tr } = useTr();
  const { any } = useBusy();
  if (!any) return null;
  return (
    <div className="page-spinner fixed z-[70] left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none" aria-live="polite">
      <div className="rounded-2xl bg-surf/95 shadow-xl border border-sable-dark p-4 flex flex-col items-center gap-2">
        <Spinner className="size-8" />
        <span className="text-xs font-medium text-titre">{tr('Chargement…')}</span>
      </div>
    </div>
  );
}

// Le bouton qui a envoyé un formulaire affiche une roue jusqu'à la fin de l'envoi
export function useBusyButtons() {
  const { any } = useBusy();
  const busy = useRef(any);
  busy.current = any;
  useEffect(() => {
    const onSubmit = (e: SubmitEvent) => {
      const b = e.submitter as HTMLElement | null;
      if (!b || b.tagName !== 'BUTTON') return;
      b.setAttribute('aria-busy', 'true');
      // Envoi annulé (confirmation refusée…) : rien n'a démarré, on retire la roue
      setTimeout(() => { if (!busy.current) b.removeAttribute('aria-busy'); }, 400);
    };
    document.addEventListener('submit', onSubmit, true);
    return () => document.removeEventListener('submit', onSubmit, true);
  }, []);
  useEffect(() => {
    if (!any) document.querySelectorAll('button[aria-busy="true"]').forEach((b) => b.removeAttribute('aria-busy'));
  }, [any]);
}

// Rangée défilante horizontale avec flèches (accroche magnétique)
export function Carousel({ children, label }: { children: React.ReactNode; label: string }) {
  const { tr } = useTr();
  const ref = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: true, end: false });
  const update = () => {
    const el = ref.current; if (!el) return;
    const start = el.scrollLeft < 8, end = el.scrollLeft + el.clientWidth >= el.scrollWidth - 8;
    setEdges((o) => (o.start === start && o.end === end ? o : { start, end })); // pas de rendu à chaque pixel défilé
  };
  useEffect(() => {
    update();
    if (!ref.current || !('ResizeObserver' in window)) return;
    const ro = new ResizeObserver(update); ro.observe(ref.current); // flèches justes après un redimensionnement
    return () => ro.disconnect();
  }, [children]);
  const go = (dir: number) => ref.current?.scrollBy({ left: dir * ref.current.clientWidth * 0.85, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  return (
    <div className="relative group/car" role="region" aria-label={label}>
      <div ref={ref} onScroll={update} className="flex gap-4 overflow-x-auto snap-x snap-proximity scroll-px-4 md:scroll-px-0 overscroll-x-contain no-scrollbar pt-2 -mt-2 pb-5 -mb-3 -mx-4 px-4 md:mx-0 md:px-0">
        {children}
      </div>
      {!edges.start && <button onClick={() => go(-1)} aria-label={tr('Précédent')} className="hidden md:flex absolute -left-4 top-1/3 size-10 rounded-full bg-surf shadow-lg items-center justify-center text-titre opacity-0 group-hover/car:opacity-100 focus-visible:opacity-100 transition-opacity"><ChevronLeft className="size-5" /></button>}
      {!edges.end && <button onClick={() => go(1)} aria-label={tr('Suivant')} className="hidden md:flex absolute -right-4 top-1/3 size-10 rounded-full bg-surf shadow-lg items-center justify-center text-titre opacity-0 group-hover/car:opacity-100 focus-visible:opacity-100 transition-opacity"><ChevronRight className="size-5" /></button>}
    </div>
  );
}

// Carrousel principal de l'accueil : fondu enchaîné, zoom lent, défilement automatique, glisser au doigt
export type Slide = { img: string; kicker: string; title: string; text: string; cta: string; to: string; tone?: string };
export function HeroSlider({ slides, children }: { slides: Slide[]; children?: React.ReactNode }) {
  const { tr } = useTr();
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const touch = useRef<number | null>(null);
  useEffect(() => {
    if (paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setTimeout(() => setI((i + 1) % slides.length), 6500);
    return () => clearTimeout(t);
  }, [i, paused, slides.length]);
  const go = (n: number) => setI((n + slides.length) % slides.length);
  return (
    <section className="relative overflow-hidden rounded-[14px] bg-[#13204F] text-white h-[380px] lg:h-auto lg:min-h-[380px]" aria-roledescription={tr('carrousel')} aria-label={tr('À la une')}
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}
      onTouchStart={(e) => { touch.current = e.touches[0].clientX; }} onTouchEnd={(e) => { if (touch.current == null) return; const dx = e.changedTouches[0].clientX - touch.current; if (Math.abs(dx) > 40) go(i + (dx < 0 ? 1 : -1)); touch.current = null; }}>
      {slides.map((s, k) => (
        <div key={s.title} className={`absolute inset-0 transition-opacity duration-1000 ${k === i ? 'opacity-100 z-10' : 'opacity-0'}`} aria-hidden={k !== i} role="group" aria-roledescription={tr('diapositive')} aria-label={tr('{k} sur {length}', { k: k + 1, length: slides.length })}>
          <img src={s.img} alt="" className={`absolute inset-0 size-full md:left-auto md:w-[62%] object-cover object-[50%_18%]`} loading={k ? 'lazy' : 'eager'} decoding="async" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#13204F] via-[#13204F]/75 to-[#13204F]/20 md:bg-gradient-to-r md:from-38% md:via-[#13204F]/70 md:via-58% md:to-[#13204F]/5" />
          <div className="relative h-full flex flex-col justify-end md:justify-center p-5 pb-14 md:px-9 md:pb-14 max-w-[470px]">
            {k === i && (
              <>
                <p className="chip bg-white/15 text-white w-fit animate-fade-up">{tr(s.kicker)}</p>
                <h2 className="font-display text-[22px] md:text-[28px] font-extrabold leading-[1.14] mt-3 animate-fade-up" style={{ animationDelay: '80ms' }}>{tr(s.title)}</h2>
                <p className="mt-3 text-sm md:text-[15px] text-white/90 animate-fade-up" style={{ animationDelay: '160ms' }}>{tr(s.text)}</p>
                <Link prefetch="intent" to={s.to} className="btn-primary w-fit mt-5 press animate-fade-up" style={{ animationDelay: '240ms' }} tabIndex={k === i ? 0 : -1}>{tr(s.cta)}</Link>
              </>
            )}
          </div>
        </div>
      ))}
      {children && <div className="hidden md:block absolute z-20 left-12 bottom-14 w-[440px]">{children}</div>}
      <div className="absolute z-20 bottom-1 left-3 md:left-7 flex items-center">
        {slides.map((s, k) => (
          <button key={s.title} onClick={() => go(k)} aria-label={tr('Diapositive {k}', { k: k + 1 })} aria-current={k === i}
            className="size-11 flex items-center justify-center"><span className={`h-1 w-7 rounded-sm ${k === i ? 'bg-[#F0642B]' : 'bg-white/45'}`} /></button>
        ))}
      </div>
      <div className="absolute z-20 bottom-3 right-4 hidden md:flex gap-2">
        <button onClick={() => go(i - 1)} aria-label={tr('Précédent')} className="size-10 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center"><ChevronLeft className="size-5" /></button>
        <button onClick={() => go(i + 1)} aria-label={tr('Suivant')} className="size-10 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center"><ChevronRight className="size-5" /></button>
      </div>
    </section>
  );
}

// Anneau de progression (solde de crédits, essai)
export function Ring({ value, max, size = 96, stroke = 9, color = 'var(--color-turquoise)', children }: { value: number; max: number; size?: number; stroke?: number; color?: string; children?: React.ReactNode }) {
  const r = (size - stroke) / 2; const c = 2 * Math.PI * r;
  const [p, setP] = useState(0);
  useEffect(() => { const t = setTimeout(() => setP(Math.max(0, Math.min(1, max ? value / max : 0))), 60); return () => clearTimeout(t); }, [value, max]);
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} stroke="currentColor" strokeWidth={stroke} fill="none" className="text-white/15" />
        <circle cx={size / 2} cy={size / 2} r={r} stroke={color} strokeWidth={stroke} fill="none" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - p)} style={{ transition: 'stroke-dashoffset 1.2s cubic-bezier(.2,.7,.2,1)' }} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">{children}</div>
    </div>
  );
}
