import { Mail, MapPin, MessageCircle, Phone, PhoneCall } from "lucide-react";
import PageHeader from "../components/PageHeader";
import QuoteForm from "../components/QuoteForm";
import Faq from "../components/Faq";
import Reveal from "../components/Reveal";
import { openCallback, openWizard } from "../utils/wizard";
import { PATHS } from "../router/routes";
import { company } from "../data/company";
import { useDict } from "../i18n";
import { usePageMeta } from "../router/seo";
import { breadcrumbNode, faqPageNode } from "../router/jsonld";

/**
 * `/contact` — the contact route.
 *
 * Every value on this page is verified company data: the registry
 * (`src/data/company.ts`) for the seat, phone, e-mail and Plus Code, and the
 * same WhatsApp number the V11 contact section already used. Nothing is
 * invented — there are no opening hours, no coverage claims, no second phone
 * number, because the repository does not establish any.
 *
 * The quote form is the same component as `/devis`: one implementation, one
 * API contract.
 *
 * C4 — the FAQ accordion moved here from the landing page (owner's choice of
 * 2026-09-17): this route already answers those questions with a form, a phone
 * number, an e-mail and a map, so the ten questions belong beside them rather
 * than above the fold on `/`. `#faq` moved with the content and FAQPage moved
 * with it.
 */
export default function ContactPage() {
  const dict = useDict();
  const t = dict.routes.contact;
  const c = dict.routes.common;
  const ct = dict.contact;
  usePageMeta({
    title: t.meta.title,
    description: t.meta.description,
    path: PATHS.contact,
    // V13 — the route states its own position in the site: the same
    // trail PageHeader prints below (Home › this page).
    jsonLd: [
      breadcrumbNode([
        { name: dict.routes.common.home, path: "/" },
        { name: t.title },
      ]),
      /* C4 — FAQPage follows the accordion: the node is emitted by the route
         that renders the ten questions, never by one that does not. */
      faqPageNode(dict.faq.items),
    ],
  });

  const whatsappHref = `https://wa.me/${company.phoneHref.replace(/\+/g, "")}?text=${encodeURIComponent(
    ct.whatsappMessage("", ""),
  )}`;

  /* C2 — `note` is optional: a channel carries a second line only when there is
     something verified to put in it. The phone row's second line was a pending
     marker, so the row now shows the number and nothing else. */
  const channels: {
    icon: typeof Phone;
    label: string;
    note?: string;
    href?: string;
    dir?: "ltr";
    external?: boolean;
  }[] = [
    {
      icon: MapPin,
      label: dict.place.seatLine,
      note: ct.plusCode(company.plusCode),
      dir: undefined,
      href: undefined,
    },
    {
      icon: Phone,
      label: company.phone,
      href: `tel:${company.phoneHref}`,
      dir: "ltr" as const,
    },
    {
      icon: Mail,
      label: company.email,
      note: dict.footer.contactTitle,
      href: `mailto:${company.email}`,
      dir: undefined,
    },
    {
      icon: MessageCircle,
      label: company.phone,
      note: ct.whatsappNote,
      href: whatsappHref,
      dir: "ltr" as const,
      external: true,
    },
  ];

  return (
    <>
      <PageHeader
        eyebrow={t.eyebrow}
        title={t.title}
        lede={t.lede}
        crumbs={[{ label: t.title }]}
        className="bg-paper"
        tone="paper"
      >
        <div className="mt-9 flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={() => openWizard()}
            className="inline-flex items-center gap-2 bg-navy-900 px-6 py-3.5 text-[13px] font-medium tracking-wide text-white transition-[background-color,transform] duration-200 hover:bg-navy-800 active:translate-y-px"
          >
            {c.quoteCta}
          </button>
          <button
            type="button"
            onClick={() => openCallback()}
            className="inline-flex items-center gap-2 border border-line-strong px-6 py-3.5 text-[13px] font-medium text-navy-900 transition-colors hover:border-navy-900 hover:bg-white"
          >
            <PhoneCall size={15} aria-hidden="true" />
            {dict.wizard.callback.title}
          </button>
          <a
            href={`tel:${company.phoneHref}`}
            className="inline-flex items-center gap-2 border border-line-strong px-6 py-3.5 text-[13px] font-medium tracking-wide text-navy-900 transition-colors hover:border-navy-900 hover:bg-white"
          >
            <Phone size={15} aria-hidden="true" />
            {c.phoneCta}
          </a>
        </div>
      </PageHeader>

      <section aria-labelledby="contact-channels-heading" className="bg-white py-20 lg:py-24">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-12">
          <div className="grid grid-cols-1 gap-14 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-5">
              <h2 id="contact-channels-heading" className="font-display text-[1.4rem] font-medium tracking-tight text-navy-900">
                {t.channelsTitle}
              </h2>
              <ul className="mt-8 border-t border-line">
                {channels.map((channel) => {
                  const Icon = channel.icon;
                  const body = (
                    <>
                      <span className="block text-[14.5px] leading-snug text-ink">
                        <span dir={channel.dir} className="inline-block">
                          {channel.label}
                        </span>
                      </span>
                      {channel.note ? (
                        <span className="mt-1 block text-[12.5px] text-mute">{channel.note}</span>
                      ) : null}
                    </>
                  );
                  return (
                    <li key={channel.href ?? channel.label} className="border-b border-line">
                      <div className="flex items-start gap-4 py-6">
                        <Icon size={18} className="mt-0.5 shrink-0 text-signal-600" aria-hidden="true" />
                        {channel.href ? (
                          <a
                            href={channel.href}
                            target={channel.external ? "_blank" : undefined}
                            rel={channel.external ? "noopener noreferrer" : undefined}
                            className="transition-colors hover:text-navy-900"
                          >
                            {body}
                          </a>
                        ) : (
                          <span>{body}</span>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>

              <Reveal>
                <div className="no-print mt-10 aspect-[4/3] w-full overflow-hidden border border-line grayscale transition-[filter] duration-500 hover:grayscale-0">
                  <iframe
                    title={ct.mapTitle}
                    src="https://www.google.com/maps?q=Q9JM%2B542%20A%C3%AFn%20El%20Assel&output=embed"
                    className="h-full w-full border-0"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>
              </Reveal>
            </div>

            <div className="lg:col-span-7">
              <h2 className="font-display text-[1.4rem] font-medium tracking-tight text-navy-900">{t.quoteTitle}</h2>
              <p className="mt-4 max-w-2xl text-[14.5px] leading-relaxed text-ink-soft">{t.quoteBody}</p>
              <Reveal>
                <div className="mt-8">
                  <QuoteForm />
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* C4 — the FAQ closed the landing page; it closes this one, after the
          channels and the form, so a visitor who still has a question finds it
          here. `#faq` moved with the content (nav: `/contact#faq`). */}
      <Faq />
    </>
  );
}
