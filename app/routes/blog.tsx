// Conseils du marché : liste des articles, puis lecture (résumé, parties, conseils, conclusion, invitation)
import { langueMeta, titre, traduire, useTr } from '~/lib/i18n';
import { Link, useLoaderData, useSearchParams, data } from 'react-router';
import { ArrowLeft, ArrowRight, Lightbulb, ListChecks, Megaphone } from 'lucide-react';
import { BLOG } from '~/lib/blog';
import { Banner, BlockTitle } from '~/components/ui';

export function loader({ params }: any) {
  const post = params.id ? BLOG.find((b) => b.id === params.id) : null;
  if (params.id && !post) throw data('Article introuvable.', { status: 404 });
  return { post: post || null };
}
export const meta = (args: any) => {
  const p = args.data?.post;
  return [...titre(p?.title || 'Conseils Du Marché', p?.intro || 'Mieux vendre, mieux acheter, bien livrer.')(args), ...(p ? [{ property: 'og:title', content: traduire(p.title, langueMeta(args)) }, { property: 'og:image', content: `${args.matches?.[0]?.data?.origine || ''}/photos/${p.img}.webp` }] : [])];
};

export default function Blog() {
  const { tr } = useTr();
  const { post } = useLoaderData<typeof loader>();
  const [sp] = useSearchParams();
  if (post) return <Lecture p={post} />;
  const theme = sp.get('theme'), themes = [...new Set(BLOG.map((b) => b.theme))];
  const liste = BLOG.filter((b) => !theme || b.theme === theme);
  return (
    <>
      <Banner img="bn_epices" title={tr('Conseils Du Marché')} text={tr('Mieux vendre, mieux acheter, bien livrer.')} />
      <section className="container-x py-8">
        <div className="flex gap-2 overflow-x-auto no-scrollbar mb-6">
          {[['', 'Tous'], ...themes.map((t) => [t, t])].map(([k, l]) => <Link key={k} prefetch="intent" preventScrollReset to={k ? `?theme=${encodeURIComponent(k)}` : '?'} aria-current={(theme || '') === k ? 'page' : undefined} className={`tabchip ${(theme || '') === k ? '!bg-indigo !text-white !border-indigo' : ''}`}>{tr(l)}</Link>)}
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">{liste.map((b) => <Vignette key={b.id} b={b} />)}</div>
      </section>
    </>
  );
}
function Vignette({ b }: { b: (typeof BLOG)[number] }) {
  const { tr } = useTr();
  return (
    <Link prefetch="intent" to={`/blog/${b.id}`} className="card overflow-hidden flex flex-col hover:border-accent transition-colors" data-reveal="">
      <img src={`/photos/${b.img}.webp`} alt="" className="h-48 w-full object-cover object-[50%_30%]" loading="lazy" decoding="async" />
      <div className="p-5 flex-1 flex flex-col items-start"><span className="text-xs font-bold text-accent">{tr(b.theme)}</span><h2 className="font-display font-bold text-[17px] text-titre mt-1">{tr(b.title)}</h2><p className="text-sm text-muted mt-2 mb-3">{tr(b.intro)}</p>
        <span className="mt-auto inline-flex items-center gap-1 text-sm font-bold text-titre underline underline-offset-4">{tr('Lire L’Article')}<ArrowRight className="size-4" /></span></div>
    </Link>
  );
}

function Lecture({ p }: { p: (typeof BLOG)[number] }) {
  const { tr } = useTr();
  const autres = [...BLOG.filter((b) => b.id !== p.id && b.theme === p.theme), ...BLOG.filter((b) => b.id !== p.id && b.theme !== p.theme)].slice(0, 3);
  const h = 'font-display text-xl font-extrabold text-titre';
  return (
    <>
      <Banner img={p.img} title={p.title} text={p.intro} />
      <div className="container-x py-8 grid lg:grid-cols-[1fr_300px] gap-8 items-start">
        <article className="max-w-[760px] space-y-7 text-[15px] leading-relaxed">
          <section className="rounded bg-indigo-50 p-5"><h2 className="font-display font-bold text-titre flex items-center gap-2"><ListChecks className="size-5 text-accent" />{tr('En Résumé')}</h2><ul className="mt-2 list-disc pl-5 space-y-1">{p.resume.map((x) => <li key={x}>{tr(x)}</li>)}</ul></section>
          {p.parties.map((x, i) => (
            <section key={x.titre} id={`partie-${i + 1}`} className="space-y-3 scroll-mt-36">
              <h2 className={h}>{tr(x.titre)}</h2>
              {x.textes.map((t) => <p key={t}>{tr(t)}</p>)}
              {i < 2 && <img src={`/photos/${i ? p.img3 : p.img2}.webp`} alt="" className="w-full h-[240px] md:h-[360px] object-cover object-[50%_25%] rounded" loading="lazy" decoding="async" />}
            </section>
          ))}
          <section className="rounded bg-orange-50 p-5"><h2 className="font-display font-bold text-titre flex items-center gap-2"><Lightbulb className="size-5 text-accent" />{tr('Nos Conseils')}</h2><ul className="mt-2 list-disc pl-5 space-y-1">{p.conseils.map((x) => <li key={x}>{tr(x)}</li>)}</ul></section>
          <section className="space-y-3"><h2 className={h}>{tr('Conclusion')}</h2><p>{tr(p.conclusion)}</p>
            <div className="flex flex-wrap gap-3 pt-2"><Link prefetch="intent" to={p.cta[1]} className="btn-primary">{tr(p.cta[0])}</Link><Link prefetch="intent" to={p.cta2[1]} className="btn-ghost">{tr(p.cta2[0])}</Link></div></section>
          <Link prefetch="intent" to="/blog" className="inline-flex items-center gap-2 min-h-11 font-bold text-titre underline underline-offset-4"><ArrowLeft className="size-4" />{tr('Tous Les Conseils')}</Link>
        </article>
        <aside className="lg:sticky lg:top-40 space-y-4">
          <nav aria-label={tr('Dans Cet Article')} className="card p-5 max-lg:hidden"><p className="font-display font-bold text-titre mb-2">{tr('Dans Cet Article')}</p><ol className="text-sm space-y-1">{p.parties.map((x, i) => <li key={x.titre}><a href={`#partie-${i + 1}`} className="block py-1 hover:text-accent hover:underline">{i + 1}. {tr(x.titre)}</a></li>)}</ol></nav>
          <Link prefetch="intent" to="/ma-boutique/visibilite" className="block card p-5 border-dashed text-center hover:border-accent"><Megaphone className="size-6 text-accent mx-auto" /><b className="block mt-2 text-sm text-titre">{tr('Votre Publicité Ici')}</b><span className="text-[13px] text-muted">{tr('{jour} par jour.')}</span></Link>
        </aside>
      </div>
      <section className="bg-sable py-8"><div className="container-x"><BlockTitle icon={ListChecks} title={tr('À Lire Ensuite')} to="/blog" /><div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">{autres.map((b) => <Vignette key={b.id} b={b} />)}</div></div></section>
    </>
  );
}
