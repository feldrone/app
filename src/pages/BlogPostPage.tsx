import { ArrowLeft, Clock } from "lucide-react";
import PageHeader from "../components/PageHeader";
import { Link } from "../router";
import { PATHS, postPath } from "../router/routes";
import { useDict } from "../i18n";
import { usePageMeta } from "../router/seo";
import { breadcrumbNode } from "../router/jsonld";
import { postById } from "../data/blog";
import NotFoundPage from "./NotFoundPage";

/**
 * `/blog/[id]` — one article (phase 10).
 *
 * Published only while the article is in `src/data/blog.ts`: an unknown or
 * withdrawn id answers with `/blog`, exactly like a withdrawn drone or product
 * answers with its catalogue. The body is the owner's own text, paragraph by
 * paragraph, translated in the three dictionaries — nothing is generated, cut or
 * summarised here.
 */
export default function BlogPostPage({ id }: { id: string }) {
  const dict = useDict();
  const b = dict.blog;
  const r = dict.routes.post;
  const c = dict.routes.common;
  const post = postById(id);
  const copy = post ? b.posts[post.id] : undefined;
  const categoryLabels = b.categories as Record<string, string>;

  usePageMeta({
    /* `usePageMeta` adds the site name, so the article's own title is enough. */
    title: copy?.title ?? r.meta.title,
    description: copy?.summary ?? r.meta.description,
    path: post ? postPath(post.id) : PATHS.blog,
    jsonLd: [
      breadcrumbNode([
        { name: c.home, path: "/" },
        { name: dict.routes.blog.title, path: PATHS.blog },
        ...(copy ? [{ name: copy.title }] : []),
      ]),
    ],
  });

  /* An id that is not in the list is not an article: the blog answers instead,
     and `App` replaces the address. */
  if (!post || !copy) return <NotFoundPage path={postPath(id)} />;

  return (
    <>
      <PageHeader
        eyebrow={categoryLabels[post.category] ?? post.category}
        title={copy.title}
        lede={copy.summary}
        crumbs={[{ label: dict.routes.blog.title, to: PATHS.blog }, { label: copy.title }]}
      >
        {/* Only the facts the article carries: no date and no reading time appear
            unless the owner stated them. */}
        <p className="mt-6 flex flex-wrap items-center gap-4 text-[12.5px] text-mute">
          {post.publishedAt ? (
            <time dateTime={post.publishedAt}>
              {new Intl.DateTimeFormat(dict.locale.tag, { dateStyle: "long" }).format(new Date(post.publishedAt))}
            </time>
          ) : null}
          {post.readingMinutes ? (
            <span className="inline-flex items-center gap-1.5">
              <Clock size={13} aria-hidden="true" />
              {b.readingTime(post.readingMinutes)}
            </span>
          ) : null}
        </p>
      </PageHeader>

      <article className="bg-white py-14 lg:py-20">
        <div className="mx-auto max-w-[760px] px-6 lg:px-12">
          {post.image ? (
            <img src={post.image.src} alt={post.image.alt} className="mb-10 w-full object-cover" loading="lazy" />
          ) : null}

          {copy.body.map((paragraph, index) => (
            <p key={index} className="mb-6 text-[15px] leading-[1.85] text-ink">
              {paragraph}
            </p>
          ))}

          <Link
            to={PATHS.blog}
            className="mt-8 inline-flex min-h-11 items-center gap-2 border-b border-line-strong pb-0.5 text-[13px] font-semibold text-navy-900 transition-colors hover:border-navy-900 hover:text-navy-700"
          >
            <ArrowLeft size={14} aria-hidden="true" className="rtl:rotate-180" />
            {b.backToBlog}
          </Link>
        </div>
      </article>
    </>
  );
}
