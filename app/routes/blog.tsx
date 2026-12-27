// Conseils du marché : liste des articles et lecture d'un article
import { titre, useTr } from '~/lib/i18n';
import { Link, useLoaderData, data } from 'react-router';
import { ArrowLeft } from 'lucide-react';
import { BLOG } from '~/lib/pages';
import { Banner } from '~/components/ui';

export function loader({ params }: any) {
  const post = params.id ? BLOG.find((b) => b.id === params.id) : null;
  if (params.id && !post) throw data('Article introuvable.', { status: 404 });
  return { post: post || null };
}
export const meta = (args: any) => titre(args.data?.post?.title || 'Conseils Du Marché', args.data?.post?.intro || 'Mieux vendre, mieux acheter, bien livrer.')(args);

export default function Blog() {
  const { tr } = useTr();
  const { post } = useLoaderData<typeof loader>();
  if (post) return (
    <>
      <Banner img={post.img} title={post.title} text={post.intro} />
      <article className="container-x py-10"><div className="max-w-[720px] mx-auto space-y-5">
        {post.body.map((p) => <p key={p} className="text-[15px] leading-relaxed">{tr(p)}</p>)}
        <img src={`/demo/${post.img2}`} alt="" className="w-full max-h-[400px] object-cover rounded-[14px]" loading="lazy" decoding="async" />
        <Link prefetch="intent" to="/blog" className="btn-ghost"><ArrowLeft className="size-4" />{tr('Tous Les Conseils')}</Link>
      </div></article>
    </>
  );
  return (
    <>
      <Banner img="bn_epices" title={tr('Conseils Du Marché')} text={tr('Mieux vendre, mieux acheter, bien livrer.')} />
      <section className="container-x py-10 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {BLOG.map((b) => (
          <Link prefetch="intent" key={b.id} to={`/blog/${b.id}`} className="card overflow-hidden hover:border-accent transition-colors">
            <img src={`/demo/${b.img}.webp`} alt="" className="h-52 w-full object-cover object-[50%_30%]" loading="lazy" decoding="async" />
            <div className="p-5 text-center"><h2 className="font-display font-bold text-[15px] text-titre">{tr(b.title)}</h2><p className="text-sm text-muted mt-2">{tr(b.intro)}</p></div>
          </Link>
        ))}
      </section>
    </>
  );
}
