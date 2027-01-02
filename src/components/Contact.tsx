import { Mail, MessageCircle, Phone } from "lucide-react";
import { company } from "../data/company";
import { useDict } from "../i18n";
import { Link } from "../router";
import { PATHS } from "../router/routes";

/**
 * Contact section on the landing page. The form is no longer here: the page
 * links to `/devis` (the three-step request) and `/contact`, which carry the
 * one `QuoteForm` / wizard implementation. The section keeps `id="contact"`, so
 * `/#contact` still lands on it.
 */
export default function Contact() {
  const dict = useDict();
  const t = dict.contact;

  const whatsappHref = `https://wa.me/${company.phoneHref.replace(/\+/g, "")}?text=${encodeURIComponent(
    t.whatsappMessage("", ""),
  )}`;

  return (
    <section id="contact" aria-labelledby="contact-heading" className="bg-paper py-10 md:py-16 lg:py-24">
      <div className="mx-auto max-w-[1400px] px-6 lg:px-12">
        <div className="grid grid-cols-1 gap-7 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-5">
            <p className="mb-4 flex flex-wrap items-center gap-3 text-[13px] leading-snug font-medium text-navy-700">
              <span className="tick-rule text-signal-600" aria-hidden="true" />
              {t.eyebrow}
            </p>
            <h2 id="contact-heading" className="font-display text-[clamp(1.7rem,3.1vw,2.6rem)] leading-[1.08] font-medium tracking-[-0.022em] text-navy-900">
              {t.title}
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-ink-soft">{t.lede}</p>
            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Link
                to={PATHS.devis}
                className="inline-flex min-h-[3.25rem] items-center justify-center bg-navy-900 px-6 text-[14.5px] font-medium text-white transition-colors hover:bg-navy-800 active:translate-y-px"
              >
                {t.homeQuote}
              </Link>
              <Link
                to={PATHS.contact}
                className="inline-flex min-h-[3.25rem] items-center justify-center border border-navy-900/30 px-6 text-[14.5px] font-medium text-navy-900 transition-colors hover:border-navy-900 hover:bg-white active:translate-y-px"
              >
                {t.homeWrite}
              </Link>
            </div>
          </div>

          <ul className="space-y-4 lg:col-span-6 lg:col-start-7 lg:pt-10">
            <li className="flex items-start gap-4">
              <Phone size={18} className="mt-0.5 shrink-0 text-signal-600" aria-hidden="true" />
              <a href={`tel:${company.phoneHref}`} className="text-[14px] text-ink transition-colors hover:text-navy-900">
                <span dir="ltr" className="inline-block">{company.phone}</span>
              </a>
            </li>
            <li className="flex items-start gap-4">
              <Mail size={18} className="mt-0.5 shrink-0 text-signal-600" aria-hidden="true" />
              <a href={`mailto:${company.email}`} className="text-[14px] break-all text-ink transition-colors hover:text-navy-900">
                {company.email}
              </a>
            </li>
            <li className="flex items-start gap-4">
              <MessageCircle size={18} className="mt-0.5 shrink-0 text-signal-600" aria-hidden="true" />
              <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="text-[14px] text-ink transition-colors hover:text-navy-900">
                {dict.hero.whatsapp}
              </a>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}
