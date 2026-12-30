import { ArrowUp } from "lucide-react";
import { company } from "../data/company";
import { Link } from "../router";
import { PATHS } from "../router/routes";
import { useDict } from "../i18n";
import { visibleNavLinks } from "../data/sections";
import { mainNav } from "../data/site";
import Logo from "./Logo";

/**
 * Corporate footer — quiet, dense with the useful facts only: identity,
 * navigation, contact. No newsletter mock, no social icons we cannot back,
 * no filler.
 *
 * V11: the sitemap, the legal link, the tagline and the copyright line follow
 * the active language; the address comes from the dictionary (place names are
 * translated, the registry values are not) and the logo switches to the
 * inverse lockup on the navy ground.
 *
 * V14: the two column headings carry the tick rule, so the device language
 * runs from the hero to the last line of the page instead of stopping at the
 * content sections. The `ArrowUp` on "back to top" stays — that one arrow
 * encodes a direction rather than decorating a label. The tracked-out capitals
 * are gone (sentence case, semibold, 12.5px).
 */
export default function Footer() {
  /* Phase 3 — the footer is the sitemap: the main-menu entries first, then the
     entries that left the rail (section anchors, FAQ, contact). Deduplicated by
     href, and still filtered by `visibleNavLinks`, so an anchor whose section
     carries no content is not a link — `/#equipement` and `/#demonstration`
     stay in the dictionaries and come back with their data. */
  const dict = useDict();
  const footerLinks = [
    ...mainNav(dict).map((entry) => ({ href: entry.href, label: entry.label })),
    ...visibleNavLinks(dict),
  ].filter((link, index, all) => all.findIndex((candidate) => candidate.href === link.href) === index);
  const t = dict.footer;

  return (
    <footer className="bg-navy-950 text-white/90">
      <div className="mx-auto max-w-[1400px] px-6 pt-16 pb-10 lg:px-12">
        <div className="grid grid-cols-1 gap-9 sm:grid-cols-2 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-4">
            <Link to={PATHS.home} aria-label={dict.nav.logoHome}>
              <Logo dark />
            </Link>
            <p className="mt-6 max-w-xs text-[13.5px] leading-relaxed text-white/85">
              {t.tagline}
            </p>
          </div>

          <nav aria-label={t.sitemap} className="lg:col-span-3 lg:col-start-6">
            <p className="flex items-center gap-3 text-[12.5px] font-semibold text-white/85">
              <span className="tick-rule text-signal-500" aria-hidden="true" />
              {t.sitemap}
            </p>
            <ul className="mt-4 space-y-2.5 sm:mt-5 sm:space-y-3">
              {footerLinks.map((link) => (
                <li key={link.href}>
                  <Link to={link.href} className="text-[13.5px] transition-colors hover:text-white">
                    {link.label}
                  </Link>
                </li>
              ))}
              <li>
                <a href="#mentions-legales" className="text-[13.5px]">
                  {t.legalLink}
                </a>
              </li>
            </ul>
          </nav>

          <div className="lg:col-span-4 lg:col-start-9">
            <p className="flex items-center gap-3 text-[12.5px] font-semibold text-white/85">
              <span className="tick-rule text-signal-500" aria-hidden="true" />
              {t.contactTitle}
            </p>
            <address className="mt-4 space-y-2 text-[13.5px] leading-relaxed not-italic text-white/90 sm:mt-5 sm:space-y-2.5">
              <p>{dict.place.seatLine}</p>
              <p>
                <a href={`mailto:${company.email}`}>
                  {company.email}
                </a>
              </p>
              <p>
                <a href={`tel:${company.phoneHref}`}>
                  <span dir="ltr" className="inline-block">{company.phone}</span>
                </a>
              </p>
            </address>
          </div>
        </div>

        <div className="mt-9 flex flex-col gap-4 border-t border-white/10 pt-6 sm:mt-14 sm:pt-7 text-[12.5px] text-white/85 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {company.legalName}. {t.rights}
          </p>
          <a
            href="#main"
            className="inline-flex items-center gap-2 self-start sm:self-auto"
          >
            {t.backToTop}
            <ArrowUp size={13} aria-hidden="true" />
          </a>
        </div>
      </div>
    </footer>
  );
}
