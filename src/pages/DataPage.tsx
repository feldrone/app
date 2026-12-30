import PageHeader from "../components/PageHeader";
import { PATHS } from "../router/routes";
import { useDict } from "../i18n";
import { usePageMeta } from "../router/seo";

/**
 * `/donnees-personnelles` — the factual privacy page.
 *
 * Everything stated here is verifiable from the repository: the fields the
 * intake API accepts (`lib/quote-core.mjs`), the providers the backend really
 * talks to (Vercel, Upstash, Resend, Supabase when keyed), the two browser
 * stores the front end uses (`fel-drone:locale`, the wizard session draft) and
 * the law named by the owner. No tracker, no cookie banner needed: there is
 * nothing to disclose beyond this list.
 */
export default function DataPage() {
  const dict = useDict();
  const t = dict.routes.data;
  usePageMeta({ title: t.meta.title, description: t.meta.description, path: PATHS.data });

  const blocks: { title: string; items?: string[]; body?: string }[] = [
    { title: t.collectedTitle, items: t.collected },
    { title: t.purposeTitle, body: t.purpose },
    { title: t.providersTitle, items: t.providers },
    { title: t.deletionTitle, body: t.deletion },
    { title: t.storageTitle, items: t.storage },
    { title: t.lawTitle, body: t.law },
  ];

  return (
    <>
      <PageHeader eyebrow={t.eyebrow} title={t.title} lede={t.lede} />
      <div className="mx-auto w-full max-w-3xl px-5 pb-20 sm:px-8">
        {blocks.map((b) => (
          <section key={b.title} className="border-t border-line py-8 first:border-t-0">
            <h2 className="font-display text-lg font-semibold text-ink">{b.title}</h2>
            {b.body ? <p className="mt-3 text-[15px] leading-7 text-ink/80">{b.body}</p> : null}
            {b.items ? (
              <ul className="mt-3 space-y-2">
                {b.items.map((it) => (
                  <li key={it} className="border-s-2 border-line ps-4 text-[15px] leading-7 text-ink/80">
                    {it}
                  </li>
                ))}
              </ul>
            ) : null}
          </section>
        ))}
      </div>
    </>
  );
}
