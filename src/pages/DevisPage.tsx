import { useEffect, useState } from "react";
import { Mail, MessageCircle, Phone, PhoneCall } from "lucide-react";
import PageHeader from "../components/PageHeader";
import ProjectWizard from "../components/ProjectWizard";
import Reveal from "../components/Reveal";
import { Link } from "../router";
import { PATHS } from "../router/routes";
import { company } from "../data/company";
import { useDict } from "../i18n";
import { usePageMeta } from "../router/seo";
import { breadcrumbNode } from "../router/jsonld";
import { PENDING_SERVICE_KEY } from "../utils/quote";
import { openCallback } from "../utils/wizard";

/**
 * `/devis` — the quote route.
 *
 * It mounts the one and only quote form (same component as the home page and
 * `/contact`), so `POST /api/quote`, its payload contract, its validation and
 * its honest success state are exactly the V11 ones. The page adds what the
 * inline section could not: the process, and the direct channels for a visitor
 * who would rather talk than type.
 */
export default function DevisPage() {
  const dict = useDict();
  const t = dict.routes.devis;
  const ct = dict.contact;
  usePageMeta({
    title: t.meta.title,
    description: t.meta.description,
    path: PATHS.devis,
    // V13 — the route states its own position in the site: the same
    // trail PageHeader prints below (Home › this page).
    jsonLd: [
      breadcrumbNode([
        { name: dict.routes.common.home, path: "/" },
        { name: t.title },
      ]),
    ],
  });

  /* Phase 1 — the page embeds the project wizard instead of the flat form, so
     there is one request journey everywhere. A service page that still hands
     over its canonical `apiValue` through sessionStorage pre-selects step 1. */
  const [pendingService, setPendingService] = useState<string | undefined>(undefined);
  useEffect(() => {
    try {
      const value = window.sessionStorage.getItem(PENDING_SERVICE_KEY);
      if (!value) return;
      window.sessionStorage.removeItem(PENDING_SERVICE_KEY);
      setPendingService(value);
    } catch {
      /* storage unavailable — the visitor picks the service on step 1 */
    }
  }, []);

  const whatsappHref = `https://wa.me/${company.phoneHref.replace(/\+/g, "")}?text=${encodeURIComponent(
    ct.whatsappMessage("", ""),
  )}`;

  return (
    <>
      <PageHeader
        eyebrow={t.eyebrow}
        title={t.title}
        lede={t.lede}
        crumbs={[{ label: t.title }]}
        className="bg-paper"
        tone="paper"
      />

      {/* B5: the form band had no top padding, so the form started immediately
          under the header. ServicesIndexPage and ServiceDetailPage both use
          `py-20 lg:py-28` for their first band; this matches them. */}
      <section aria-labelledby="devis-form-heading" className="bg-paper py-20 lg:py-28">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-12">
          <div className="grid grid-cols-1 gap-14 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-7">
              <h2 id="devis-form-heading" className="sr-only">
                {t.title}
              </h2>
              <Reveal>
                <ProjectWizard inline open initialService={pendingService} />
              </Reveal>
            </div>

            <aside className="lg:col-span-4 lg:col-start-9">
              <Reveal>
                <div className="border border-line bg-white p-8">
                  <h2 className="font-display text-[1.2rem] leading-snug font-medium tracking-tight text-navy-900">
                    {t.asideTitle}
                  </h2>
                  <p className="mt-4 text-[13.5px] leading-relaxed text-ink-soft">{t.asideBody}</p>
                  <div className="mt-7 flex flex-col gap-3">
                    {/* Phase 1 — the callback request is a `type: "callback"`
                        record in the same register, with a morning/afternoon
                        slot. It sits with the direct channels because that is
                        what it is: another way to be reached. */}
                    <button
                      type="button"
                      onClick={() => openCallback()}
                      className="inline-flex items-center justify-center gap-2 border border-navy-900 bg-navy-900 px-5 py-3 text-[13px] font-medium text-white transition-colors hover:bg-navy-800"
                    >
                      <PhoneCall size={15} aria-hidden="true" />
                      {dict.wizard.callback.title}
                    </button>
                    <a
                      href={`tel:${company.phoneHref}`}
                      className="inline-flex items-center justify-center gap-2 border border-line-strong px-5 py-3 text-[13px] font-medium text-navy-900 transition-colors hover:border-navy-900 hover:bg-paper"
                    >
                      <Phone size={15} aria-hidden="true" />
                      <span dir="ltr" className="inline-block">{company.phone}</span>
                    </a>
                    <a
                      href={`mailto:${company.email}`}
                      className="inline-flex items-center justify-center gap-2 border border-line-strong px-5 py-3 text-[13px] font-medium text-navy-900 transition-colors hover:border-navy-900 hover:bg-paper"
                    >
                      <Mail size={15} aria-hidden="true" />
                      <span className="break-all">{company.email}</span>
                    </a>
                    <a
                      href={whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 border border-line-strong px-5 py-3 text-[13px] font-medium text-navy-900 transition-colors hover:border-navy-900 hover:bg-paper"
                    >
                      <MessageCircle size={15} aria-hidden="true" />
                      WhatsApp
                    </a>
                  </div>
                  <p className="mt-6 text-[12px] leading-relaxed text-mute">{t.asideNote}</p>
                </div>
              </Reveal>

              <Reveal>
                <ol className="mt-10 border-t border-line pt-8" role="list">
                  <p className="text-[12.5px] font-medium text-mute">{t.processTitle}</p>
                  {t.process.map((step, i) => (
                    <li key={step.title} className="mt-6 flex gap-5">
                      <span className="w-6 shrink-0 font-display text-[12px] font-semibold text-signal-700 tabular-nums">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span>
                        <span className="block text-[14px] font-semibold tracking-tight text-navy-900">{step.title}</span>
                        <span className="mt-1.5 block text-[13.5px] leading-relaxed text-ink-soft">{step.body}</span>
                      </span>
                    </li>
                  ))}
                </ol>
              </Reveal>

              <Link
                to={PATHS.services}
                className="mt-10 inline-flex items-center gap-2 text-[13.5px] font-medium text-navy-900"
              >
                {t.backToServices}
              </Link>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
