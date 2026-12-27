import { useTr } from '~/lib/i18n';
import { Link } from 'react-router';
import { ArrowRight, BadgeCheck, Construction, Globe, Megaphone, Store, User, MapPin, Star, ThumbsUp } from 'lucide-react';
import { img, CONDITION, KIND } from '~/lib/format';

export const Stars = ({ n, size = 'size-4' }: { n: number; size?: string }) => {
  const { tr, note } = useTr();
  return (
  <span className="inline-flex gap-0.5 text-star" role="img" aria-label={tr('{n} sur 5', { n: note(n) })}>{[1, 2, 3, 4, 5].map((i) => <Star key={i} className={`${size} ${n >= i - 0.25 ? 'fill-current' : ''}`} strokeWidth={1.8} />)}</span>
);
};
// Note courte : « ★ 4,7 (3) » ou « Sans avis »
export function Rating({ r, empty = 'Sans avis', className = '' }: { r?: { avg: number | null; count: number } | null; empty?: string | null; className?: string }) {
  const { tr, note } = useTr();
  if (!r?.count) return empty ? <span className={`text-xs text-muted whitespace-nowrap ${className}`}>{tr(empty)}</span> : null;
  return <span className={`inline-flex items-center gap-1 text-xs text-ink whitespace-nowrap ${className}`} aria-label={tr('Note : {avg} sur 5, {count} avis', { avg: note(r.avg!), count: r.count })}><Star className="size-3.5 fill-star text-star" /><b>{note(r.avg!)}</b> ({r.count})</span>;
}

// Bloc d'avis : moyenne, répartition, points forts, puis chaque avis
export function ReviewsBlock({ d, empty }: { d: { items: any[]; average: number | null; distribution: { stars: number; count: number }[]; tags: { tag: string; count: number }[] }; empty: string }) {
  const { tr, dateFr, note } = useTr();
  const total = d.distribution.reduce((a, x) => a + x.count, 0);
  if (!total) return <Empty title={empty} text={tr('Un avis vient toujours d’une commande terminée.')} />;
  return (
    <div className="space-y-4">
      <div className="card p-5 grid sm:grid-cols-[150px_1fr] md:grid-cols-[150px_1fr_1fr] gap-5 items-center">
        <div className="text-center"><p className="font-display text-4xl font-extrabold text-titre">{note(d.average!)}</p><Stars n={d.average!} /><p className="text-xs text-muted mt-1">{tr('{total} avis', { total })}</p></div>
        <ul className="space-y-1">
          {d.distribution.map((x) => (
            <li key={x.stars} className="flex items-center gap-2 text-xs"><span className="w-3">{x.stars}</span><Star className="size-3 fill-star text-star" />
              <span className="flex-1 h-2 rounded-full bg-sable-2 overflow-hidden"><span className="block h-full rounded-full bg-star bar-x" style={{ width: `${(x.count / total) * 100}%` }} /></span><span className="w-5 text-right text-muted">{x.count}</span></li>
          ))}
        </ul>
        {d.tags.length > 0 && <ul className="space-y-2 text-sm sm:col-span-2 md:col-span-1">{d.tags.slice(0, 4).map((t) => <li key={t.tag} className="flex items-center gap-2"><ThumbsUp className="size-4 text-ok" /><span className="flex-1">{tr(t.tag)}</span><b>{t.count}</b></li>)}</ul>}
      </div>
      <ul className="grid md:grid-cols-2 gap-3">
        {d.items.map((r) => (
          <li key={r.id} className="card p-4 space-y-2">
            <div className="flex items-center justify-between gap-3"><b className="text-sm truncate">{r.author}</b><Stars n={r.rating} size="size-3.5" /></div>
            {r.comment && <p className="text-sm text-ink-2 break-words">{r.comment}</p>}
            <p className="text-xs text-muted">{[...(r.tags || []).map((t: string) => tr(t)), dateFr(r.created_at)].join(' · ')}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

// Bannière d'une page : photo, titre et phrase
export function Banner({ img: src, title, text, pos, children }: { img: string; pos?: string; title: string; text?: string; children?: React.ReactNode }) {
  const { tr } = useTr();
  return (
    <div className="ban">
      <img src={`/photos/${src}.webp`} alt="" style={{ objectPosition: pos }} loading="eager" fetchPriority="high" decoding="async" />
      <div className="container-x py-10 md:py-14">
        <h1 className="font-display text-[22px] md:text-[28px] font-extrabold text-white max-w-[24ch] leading-tight">{tr(title)}</h1>
        {text && <p className="mt-2 text-[15px] text-white/90 max-w-[52ch]">{tr(text)}</p>}
        {children && <div className="mt-5 flex flex-wrap gap-3">{children}</div>}
      </div>
    </div>
  );
}

// Symbole des boutiques de présentation : elles disparaîtront à l'ouverture du marché
export function Provisoire({ className = '' }: { className?: string }) {
  const { tr } = useTr();
  return <span className={`chip bg-warnf text-warn rounded-lg py-1 whitespace-nowrap ${className}`} title={tr('Boutique de présentation, retirée à l’ouverture du marché.')}><Construction className="size-3.5" />{tr('Provisoire')}</span>;
}
export const KIND_ICON: Record<string, any> = { fixed: Store, online: Globe, individual: User };
export function TypeVendeur({ kind, className = '' }: { kind?: string; className?: string }) {
  const { tr } = useTr();
  if (!kind || !KIND[kind]) return null;
  const Icon = KIND_ICON[kind];
  return <span className={`chip bg-indigo-50 text-titre rounded-lg py-1 whitespace-nowrap ${className}`}><Icon className="size-3.5" />{tr(KIND[kind])}</span>;
}

// Titre de bloc : icône, titre, lien facultatif
export function BlockTitle({ icon: Icon, title, to, more = 'Tout Voir' }: { icon: any; title: string; to?: string; more?: string }) {
  const { tr } = useTr();
  return (
    <div className="flex items-center justify-between gap-3 mb-4">
      <h2 className="font-display text-lg md:text-xl font-extrabold text-titre flex items-center gap-2"><Icon className="size-5 md:size-6 text-accent shrink-0" />{title}</h2>
      {to && <Link prefetch="intent" to={to} className="inline-flex items-center gap-1 min-h-11 text-sm font-bold text-titre underline underline-offset-4 whitespace-nowrap">{tr(more)}<ArrowRight className="size-4" /></Link>}
    </div>
  );
}

export function ListingCard({ l, className = '' }: { l: any; i?: number; className?: string }) {
  const { tr, fcfa } = useTr();
  const promo = l.promo_price_fcfa != null;
  return (
    <Link prefetch="intent" to={`/a/${l.id}`} viewTransition className={`group flex flex-col ${className}`} data-reveal="">
      <div className="relative aspect-square rounded overflow-hidden bg-sable-2">
        <img src={img(l.photo)} alt={l.title} loading="lazy" decoding="async" className="size-full object-cover group-hover:scale-[1.04] transition-transform duration-300" style={{ viewTransitionName: `photo-${l.id}` }} />
        {promo ? <span className="chip absolute top-2.5 left-2.5 bg-orange text-white rounded-lg">-{Math.round(100 - (l.promo_price_fcfa / l.price_fcfa) * 100)} %</span>
          : l.featured && <span className="chip absolute top-2.5 left-2.5 bg-[#13204F] text-white rounded-lg"><Megaphone className="size-3.5" />{tr('En Avant')}</span>}
        {l.provisional && <Provisoire className="absolute bottom-2 left-2" />}
      </div>
      <p className="mt-2 font-display font-extrabold text-[15px] text-titre flex flex-wrap items-baseline gap-x-2">
        {fcfa(promo ? l.promo_price_fcfa : l.price_fcfa)}{promo && <s className="font-sans text-[13px] font-semibold text-muted">{fcfa(l.price_fcfa)}</s>}
      </p>
      <p className="mt-1 text-sm font-semibold text-ink line-clamp-2 min-h-[2.9em]">{l.title}</p>
      <p className="mt-1 text-xs text-muted flex items-center gap-1 min-w-0"><MapPin className="size-3.5 shrink-0" /><span className="truncate">{[l.quarter, l.shop_name].filter(Boolean).join(', ')}</span></p>
      <p className="mt-1 text-xs text-muted flex items-center justify-between gap-2"><Rating r={l.shop_rating} />{l.condition && <span className="truncate">{tr(CONDITION[l.condition])}</span>}</p>
    </Link>
  );
}

export function ShopCard({ s, className = '' }: { s: any; className?: string }) {
  const { tr, pays } = useTr();
  return (
    <Link prefetch="intent" to={`/b/${s.slug}`} viewTransition className={`card overflow-hidden flex flex-col hover:border-accent transition-colors ${className}`} data-reveal="">
      <img src={s.banner || '/photos/artisan_stall.webp'} alt="" className="h-40 w-full object-cover" loading="lazy" decoding="async" />
      <div className="p-4 flex-1 flex flex-col items-center text-center gap-2">
        <h3 className="font-display font-bold text-[15px] text-titre">{s.name}</h3>
        <span className="flex flex-wrap justify-center gap-1.5"><TypeVendeur kind={s.kind} />{s.provisional ? <Provisoire /> : <span className="chip bg-turquoise-50 text-ok rounded-lg py-1"><BadgeCheck className="size-3.5" />{tr('Compte Vérifié')}</span>}</span>
        <Rating r={s.rating} />
        {s.description && <p className="text-[13px] text-muted line-clamp-2">{s.description}</p>}
        <p className="mt-auto pt-1 text-[13px] flex items-center gap-1"><MapPin className="size-3.5" />{tr('{quarter} · {listings} annonce{s}', { quarter: s.quarter || pays, listings: s.listings, s: s.listings > 1 ? 's' : '' })}</p>
      </div>
    </Link>
  );
}

// Publicité payante, toujours signalée comme telle
export function AdBanner({ ads }: { ads: any[] }) {
  const { tr } = useTr();
  if (!ads?.length) return null;
  const a = ads[0];
  return (
    <Link reloadDocument to={`/pub/${a.id}`} className="card overflow-hidden grid grid-cols-[110px_1fr] md:grid-cols-[220px_1fr_auto] items-center gap-4 md:gap-6 md:pr-6 hover:border-accent transition-colors" data-reveal="">
      <img src={a.image_url} alt="" className="h-28 md:h-[150px] w-full object-cover" loading="lazy" decoding="async" />
      <span className="py-3 pr-3 md:pr-0 min-w-0"><span className="chip bg-sable-2 text-ink rounded-lg">{tr('Publicité')}</span>
        <b className="block font-display text-[15px] md:text-lg text-titre mt-2">{a.title}</b><span className="text-[13px] text-muted">{a.shop_name}</span></span>
      <span className="hidden md:inline-flex btn-ghost">{tr('Voir')}<ArrowRight className="size-4" /></span>
    </Link>
  );
}

export function Grid({ children }: { children: React.ReactNode }) {
  return <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-6">{children}</div>;
}

export function Alert({ tone = 'error', children }: { tone?: 'error' | 'info' | 'success'; children: React.ReactNode }) {
  const c = { error: 'bg-errf text-err border-err/40', info: 'bg-indigo-50 text-titre border-indigo-100', success: 'bg-turquoise-50 text-ok border-ok/25' }[tone];
  const { tr } = useTr();
  return <div role={tone === 'error' ? 'alert' : 'status'} className={`rounded-xl border px-4 py-3 text-sm ${c}`}>{tr(children)}</div>;
}

export function Field({ label, name, error, hint, children, ...p }: any) {
  const { tr } = useTr();
  return (
    <label className="block">
      <span className="label">{label}{p.required && <span className="text-accent" aria-hidden="true"> *</span>}</span>
      {children || <input name={name} className="input" aria-invalid={!!error} {...p} />}
      {hint && !error && <span className="mt-1 block text-xs text-muted">{hint}</span>}
      {error && <span className="mt-1 block text-xs text-err">{tr([].concat(error)[0])}</span>}
    </label>
  );
}

export function Empty({ title, text, action }: { title: string; text?: string; action?: React.ReactNode }) {
  const { tr } = useTr();
  return (
    <div className="card overflow-hidden text-center py-9">
      <p className="font-display font-bold text-titre text-lg px-5">{tr(title)}</p>
      {text && <p className="text-sm text-muted mt-2 max-w-md mx-auto px-5">{tr(text)}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function PageTitle({ title, sub, children }: { title: string; sub?: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3 mb-6">
      <div>
        <h1 className="font-display text-[22px] md:text-[28px] font-extrabold text-titre animate-fade-up">{title}</h1>
        {sub && <p className="text-sm text-muted mt-1">{sub}</p>}
      </div>
      {children}
    </div>
  );
}

export function Chip({ cls, children }: { cls: string; children: React.ReactNode }) {
  return <span className={`chip ${cls}`}>{children}</span>;
}

// Bascule segmentée (maquette « .seg ») : liens ou boutons, un seul actif
export function Seg({ items, className = '' }: { items: { label: React.ReactNode; to?: string; on: boolean; onClick?: () => void }[]; className?: string }) {
  return (
    <div className={`inline-flex bg-sable-2 rounded-xl p-1 gap-0.5 ${className}`}>
      {items.map((it, i) => {
        const cls = `h-11 md:h-[34px] px-3 rounded flex items-center justify-center gap-1 text-[13px] whitespace-nowrap transition-all ${it.on ? 'bg-surf text-ink font-semibold shadow-sm' : 'text-ink-2 font-medium hover:text-ink'}`;
        return it.to ? <Link key={i} prefetch="intent" to={it.to} className={cls} aria-current={it.on ? 'page' : undefined}>{it.label}</Link>
          : <button key={i} type="button" onClick={it.onClick} className={cls} aria-pressed={it.on}>{it.label}</button>;
      })}
    </div>
  );
}

// Filtres en pastilles (maquette : « Toutes », « En Cours »…)
export function TabChips({ items }: { items: { label: React.ReactNode; to: string; on: boolean }[] }) {
  return (
    <div className="flex gap-2 overflow-x-auto no-scrollbar">
      {items.map((it, i) => <Link key={i} prefetch="intent" to={it.to} className={`tabchip ${it.on ? '!bg-indigo !text-white !border-indigo font-semibold' : ''}`} aria-current={it.on ? 'page' : undefined}>{it.label}</Link>)}
    </div>
  );
}

// Ligne d'outils sous la barre haute des espaces Ma Boutique et Administrateur (le titre est dans la barre haute)
export function Toolbar({ sub, children }: { sub?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
      {sub ? <p className="text-[13px] text-muted max-w-3xl">{sub}</p> : <span />}
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </div>
  );
}
