import { useI18n } from "../i18n";
import { PORTFOLIO } from "../data/portfolio";

/** `portfolio/x.webp` → served under the deployment base (`/` or `/app/`). */
function assetUrl(src: string): string {
  if (/^https?:\/\//.test(src)) return src;
  const base = import.meta.env.BASE_URL || "/";
  return `${base.endsWith("/") ? base : `${base}/`}${src.replace(/^\/+/, "")}`;
}

/**
 * « Nos réalisations » — real FEL DRONE work only (src/data/portfolio.ts).
 * Hidden entirely while the list is empty: it returns nothing, so the home page
 * carries no empty heading and no placeholder.
 */
export default function Portfolio() {
  const { dict, locale } = useI18n();
  const t = dict.portfolio;

  if (PORTFOLIO.length === 0) return null;

  return (
    <section id="realisations" aria-labelledby="realisations-heading" className="bg-white py-14 md:py-24">
      <div className="mx-auto max-w-[1400px] px-6 lg:px-12">
        <p className="text-[12px] font-medium tracking-[0.14em] text-signal-600 uppercase">{t.eyebrow}</p>
        <h2 id="realisations-heading" className="mt-3 font-display text-[1.75rem] font-medium tracking-tight text-navy-900 md:text-[2.25rem]">
          {t.title}
        </h2>
        <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {PORTFOLIO.map((item) => (
            <li key={item.id} className="border border-line bg-white">
              <div className="aspect-[16/10] w-full overflow-hidden bg-paper">
                <img
                  src={assetUrl(item.image.src)}
                  width={item.image.width}
                  height={item.image.height}
                  alt={item.image.alt[locale]}
                  className="h-full w-full object-cover"
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <div className="p-5">
                <h3 className="font-display text-[1.1rem] font-medium text-navy-900">{item.title[locale]}</h3>
                {item.place || item.year ? (
                  <p className="mt-1 text-[12.5px] text-mute">
                    {[item.place?.[locale], item.year].filter(Boolean).join(" · ")}
                  </p>
                ) : null}
                <p className="mt-3 text-[14px] leading-relaxed text-ink-soft">{item.description[locale]}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
