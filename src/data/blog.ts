/**
 * FEL DRONE — the blog (phase 10, `/blog`).
 *
 * **There is no article, and none is invented.** An empty list means the route
 * is not published at all: `/blog` is absent from `allPaths()`, from the sitemap
 * and from the menu, and an old address answers with `/` and is replaced. The
 * page and the article view are built, because writing an article is a data
 * entry, not a release.
 *
 * The card shows exactly what an article carries: image, category, date, reading
 * time and summary. A field left null removes its line — no date means no date,
 * and a summary is never generated from the body.
 */

export type BlogCategory = "technique" | "reglementation" | "chantier" | "societe";

export type BlogPost = {
  /** URL fragment and key of `dict.blog.posts[id]`. */
  id: string;
  category: BlogCategory;
  /** ISO date the owner states — never today's date, never inferred. */
  publishedAt: string | null;
  /** Reading time in minutes; null = not shown (never computed from a guess). */
  readingMinutes: number | null;
  /** Illustration, only when a real file exists. */
  image: { src: string; alt: string } | null;
  /** True for the one article the page puts forward. */
  featured: boolean;
};

/** The categories `/blog` filters on — derived from the articles, so a category
 *  with no article is never offered. */
export const BLOG_CATEGORIES: BlogCategory[] = ["technique", "reglementation", "chantier", "societe"];

/* ------------------------------------------------------------------ */
/* The articles — none written                                         */
/* ------------------------------------------------------------------ */

export const POSTS: BlogPost[] = [];

/*
 * EXAMPLE (commented on purpose — uncomment only with a written article)
 *
 * export const POSTS: BlogPost[] = [
 *   {
 *     id: "jo-72-ce-que-ca-change",
 *     category: "reglementation",
 *     publishedAt: "2027-01-20",     // null = pas de date affichée
 *     readingMinutes: 4,             // null = pas de temps de lecture
 *     image: { src: "/brand/blog/jo-72.jpg", alt: "…" },  // null = pas d'image
 *     featured: true,                // un seul article à la une
 *   },
 * ];
 *
 * Le titre, le résumé et le corps vont dans `dict.blog.posts[id]`
 * (`{ title, summary, body: string[] }`) dans les trois langues : un article
 * n'est publié que s'il est traduit, comme tout le reste du site.
 */

/* ------------------------------------------------------------------ */
/* Derivations                                                         */
/* ------------------------------------------------------------------ */

/** The articles `/blog` may show, newest first when a date exists. */
export const publishedPosts = (): BlogPost[] =>
  [...POSTS].sort((a, b) => (a.publishedAt && b.publishedAt ? (a.publishedAt < b.publishedAt ? 1 : -1) : 0));

/** The article put forward at the top of `/blog`, if any is marked. */
export const featuredPost = (): BlogPost | null => publishedPosts().find((post) => post.featured) ?? publishedPosts()[0] ?? null;

/** One article by id, or null. */
export const postById = (id: string): BlogPost | null => POSTS.find((post) => post.id === id) ?? null;

/** Ids of the published articles, for `allPaths()` and the sitemap. */
export const postSlugs = (): string[] => publishedPosts().map((post) => post.id);

/** Categories that carry at least one article — the only filters offered. */
export const visibleBlogCategories = (): BlogCategory[] =>
  BLOG_CATEGORIES.filter((category) => POSTS.some((post) => post.category === category));

/** The route is published only once an article exists. */
export const hasPosts = (): boolean => POSTS.length > 0;
