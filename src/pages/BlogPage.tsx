import { useState } from "react";
import { ArrowRight, Clock } from "lucide-react";
import PageHeader from "../components/PageHeader";
import Reveal from "../components/Reveal";
import { Link } from "../router";
import { PATHS, postPath } from "../router/routes";
import { useDict } from "../i18n";
import { usePageMeta } from "../router/seo";
import { breadcrumbNode } from "../router/jsonld";
import { featuredPost, publishedPosts, visibleBlogCategories, type BlogCategory } from "../data/blog";

/**
 * `/blog` — the article list (phase 10).
 *
 * **Not published today**: `src/data/blog.ts` is empty, so the route is absent
 * from `allPaths()`, from the sitemap and from the menu, and `/blog` answers with
 * `/` while replacing the address. No article is invented — not a title, not a
 * date, not a reading time.
 *
 * The page is built so that writing one article publishes everything at once: the
 * featured block, the category filters (only the categories an article actually
 * carries), and the cards with exactly the fields the article has. A null removes
 * its line: no date, no reading time, no image.
 */
export default function BlogPage() {
  const dict = useDict();
  const b = dict.blog;
  const r = dict.routes.blog;
  const c = dict.routes.common;

  const posts = publishedPosts();
  const categories = visibleBlogCategories();
  const featured = featuredPost();
  const [filter, setFilter] = useState<BlogCategory | "all">("all");

  usePageMeta({
    title: r.meta.title,
    description: r.meta.description,
    path: PATHS.blog,
    jsonLd: [
      breadcrumbNode([
        { name: c.home, path: "/" },
        { name: r.title },
      ]),
    ],
  });

  const shown = filter === "all" ? posts : posts.filter((post) => post.category === filter);
  const categoryLabels = b.categories as Record<string, string>;

  function Card({ id, post, lead = false }: { id: string; post: (typeof posts)[number]; lead?: boolean }) {
    const copy = b.posts[id];
    if (!copy) return null;
    return (
      <Reveal
        as="li"
        className={`flex h-full flex-col border border-line bg-white transition-colors hover:border-navy-300 ${lead ? "lg:col-span-2" : ""}`}
      >
        {post.image ? (
          <img src={post.image.src} alt={post.image.alt} className="h-48 w-full object-cover" loading="lazy" />
        ) : null}
        <div className="flex flex-1 flex-col p-7">
          <p className="flex flex-wrap items-center gap-3 text-[12px] font-medium text-mute">
            <span className="border border-line px-2.5 py-1">{categoryLabels[post.category] ?? post.category}</span>
            {post.publishedAt ? (
              <time dateTime={post.publishedAt}>
                {new Intl.DateTimeFormat(dict.locale.tag, { dateStyle: "long" }).format(new Date(post.publishedAt))}
              </time>
            ) : null}
            {post.readingMinutes ? (
              <span className="inline-flex items-center gap-1.5">
                <Clock size={12} aria-hidden="true" />
                {b.readingTime(post.readingMinutes)}
              </span>
            ) : null}
          </p>

          <h3 className={`mt-4 font-display leading-snug font-medium tracking-tight text-navy-900 ${lead ? "text-[1.5rem]" : "text-[1.15rem]"}`}>
            {copy.title}
          </h3>
          {copy.summary ? <p className="mt-3 text-[13px] leading-relaxed text-ink-soft">{copy.summary}</p> : null}

          <div className="mt-auto pt-6">
            <Link
              to={postPath(post.id)}
              className="inline-flex min-h-11 items-center gap-2 border-b border-line-strong pb-0.5 text-[13px] font-semibold text-navy-900 transition-colors hover:border-navy-900 hover:text-navy-700"
            >
              {b.readCta}
              <ArrowRight size={14} aria-hidden="true" className="rtl:rotate-180" />
            </Link>
          </div>
        </div>
      </Reveal>
    );
  }

  return (
    <>
      <PageHeader eyebrow={r.eyebrow} title={r.title} lede={r.lede} crumbs={[{ label: r.title }]} />

      <section className="bg-white py-14 lg:py-20">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-12">
          {posts.length === 0 ? (
            /* Empty list: the route is not published, so this is only reachable in
               a build where an article was withdrawn. Say so, invent nothing. */
            <div className="max-w-2xl border border-line bg-paper/60 p-7">
              <p className="font-display text-[1.05rem] leading-snug font-medium tracking-tight text-navy-900">{b.emptyTitle}</p>
              <p className="mt-2 text-[13px] leading-relaxed text-ink-soft">{b.emptyBody}</p>
            </div>
          ) : (
            <>
              {/* The article put forward, when one is marked. */}
              {featured && filter === "all" ? (
                <div className="mb-12">
                  <h2 className="text-[12px] font-medium tracking-wide text-mute uppercase">{b.featuredTitle}</h2>
                  <ul className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-2" role="list">
                    <Card id={featured.id} post={featured} lead />
                  </ul>
                </div>
              ) : null}

              {/* Filters — only categories an article really carries. */}
              {categories.length > 1 ? (
                <div className="mb-8 flex flex-wrap items-center gap-2.5">
                  <span className="text-[12px] font-medium text-mute">{b.filtersTitle}</span>
                  <button
                    type="button"
                    onClick={() => setFilter("all")}
                    aria-pressed={filter === "all"}
                    className={`inline-flex min-h-11 items-center border px-4 text-[12.5px] font-medium transition-colors ${
                      filter === "all" ? "border-navy-900 bg-navy-900 text-white" : "border-line bg-white text-ink hover:border-navy-300"
                    }`}
                  >
                    {b.allCategories}
                  </button>
                  {categories.map((category) => (
                    <button
                      key={category}
                      type="button"
                      onClick={() => setFilter(category)}
                      aria-pressed={filter === category}
                      className={`inline-flex min-h-11 items-center border px-4 text-[12.5px] font-medium transition-colors ${
                        filter === category ? "border-navy-900 bg-navy-900 text-white" : "border-line bg-white text-ink hover:border-navy-300"
                      }`}
                    >
                      {categoryLabels[category] ?? category}
                    </button>
                  ))}
                </div>
              ) : null}

              <h2 className="text-[12px] font-medium tracking-wide text-mute uppercase">{b.latestTitle}</h2>
              <ul className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3" role="list">
                {shown
                  .filter((post) => !(featured && filter === "all" && post.id === featured.id))
                  .map((post) => (
                    <Card key={post.id} id={post.id} post={post} />
                  ))}
              </ul>
            </>
          )}
        </div>
      </section>
    </>
  );
}
