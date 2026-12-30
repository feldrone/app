import { publishedLogos } from "../data/site";
import { useDict } from "../i18n";
import Reveal from "./Reveal";

/**
 * Client logos (phase 3) — a ready component with nothing to show.
 *
 * `dict.site.logos` is empty, so this returns null: no frame, no grey
 * placeholder, no "coming soon" line. The day the owner supplies a name, a file
 * and an alt text per logo (and, optionally, a link), the band appears on its
 * own — the transparency band drops its "no client logo" line at the same
 * moment, because both read the same data (`src/data/site.ts`).
 *
 * Logos are supplied artwork, not stock photography: they carry their own alt
 * text and no "Photo d'illustration" caption.
 */
export default function ClientLogos() {
  const dict = useDict();
  const logos = publishedLogos(dict);
  if (logos.length === 0) return null;

  return (
    <section aria-labelledby="logos-heading" className="border-b border-line bg-paper py-10 lg:py-12">
      <div className="mx-auto max-w-[1400px] px-6 lg:px-12">
        <h2 id="logos-heading" className="text-[11.5px] font-medium text-mute">
          {dict.site.logosTitle}
        </h2>
        <Reveal>
          <ul className="mt-6 grid grid-cols-2 gap-px border border-line bg-line sm:grid-cols-3 lg:grid-cols-5" role="list">
            {logos.map((logo) => (
              <li key={logo.name} className="flex items-center justify-center bg-white px-4 py-6">
                {logo.url ? (
                  <a href={logo.url} target="_blank" rel="noreferrer" className="block">
                    <img src={logo.src} alt={logo.alt} loading="lazy" decoding="async" className="max-h-10 w-auto object-contain" />
                  </a>
                ) : (
                  <img src={logo.src} alt={logo.alt} loading="lazy" decoding="async" className="max-h-10 w-auto object-contain" />
                )}
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
