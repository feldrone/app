import { wilayaName } from "../lib/wilayaName";
import { linkLabel } from "../lib/linkLabel";
import { ArrowUp } from "lucide-react";
import { company } from "../data/company";
import { Link } from "../router";
import { PATHS, legalPath, prestationPath, zonePath } from "../router/routes";
import { useDict } from "../i18n";
import { visibleSectors } from "../data/prestations";
import { COVERAGE } from "../data/coverage";
import { publishedReviewLink, publishedSocial } from "../data/site";
import { publishedLegalDocuments } from "../data/legal/documents";
import { hasPosts } from "../data/blog";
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
 * V14: the column headings carry the tick rule, so the device language runs
 * from the hero to the last line of the page instead of stopping at the
 * content sections. The `ArrowUp` on "back to top" stays — that one arrow
 * encodes a direction rather than decorating a label.
 *
 * Phase 10 — four columns instead of two: **Prestations** (the sectors that
 * exist and the guide), **Location** (rental, shop, the covered wilayas),
 * **Société** (the company, the pilot network, careers, support, the
 * framework, contact) and **Informations légales** (whichever documents are
 * published, personal data, what the browser stores, the legal notice).
 *
 * Nothing here is asserted by hand. Every entry is derived from data, so the
 * footer cannot advertise a page the site does not serve: a sector with no
 * active capability, a legal document with neither text nor PDF, a blog with no
 * article, a social network with no address and a reviews link with no address
 * simply do not appear — and no sentence tells the visitor that a document is
 * missing: an absent document is simply not listed. The guarantee sentence is rendered only while
 * `dict.footer.guarantee` is not null — it is null today, because no commitment
 * has been written down yet.
 */

type Entry = { href: string; label: string; external?: boolean };

export default function Footer() {
  const dict = useDict();
  const t = dict.footer;
  const main = dict.nav.main;
  const social = publishedSocial();
  const reviewLink = publishedReviewLink();
  const documents = publishedLegalDocuments();

  /* Prestations — the sector pages that are actually published, plus the guide. */
  const prestations: Entry[] = [
    ...visibleSectors().map((sector) => ({
      href: prestationPath(sector.slug),
      /* `dict.prestations.sectors` is keyed by slug. */
      label: dict.prestations.sectors[sector.slug]?.name ?? sector.slug,
    })),
    { href: PATHS.guide, label: dict.routes.guide.title },
  ];

  /* Location — rental and shop are routes; `/location/drones` is data-gated and
     not linked here while the fleet is empty (it is not in the sitemap). */
  const location: Entry[] = [
    { href: PATHS.location, label: main.location },
    { href: PATHS.boutique, label: main.boutique },
    /* One line per covered wilaya — the coverage data is the source. */
    ...COVERAGE.map((zone) => ({ href: zonePath(zone.slug), label: wilayaName(zone.name, dict.place.city) })),
  ];

  /* Société — who the company is and how to reach it. */
  const societe: Entry[] = [
    { href: PATHS.about, label: main.about },
    { href: PATHS.support, label: main.support },
    { href: PATHS.join, label: dict.routes.join.title },
    { href: PATHS.jobs, label: dict.routes.jobs.title },
    { href: PATHS.regulation, label: dict.routes.regulation.title },
    /* The blog is listed only once an article exists. */
    ...(hasPosts() ? [{ href: PATHS.blog, label: dict.routes.blog.title }] : []),
    { href: PATHS.contact, label: dict.routes.contact.title },
  ];

  /* Informations légales — only documents that exist. */
  const juridique: Entry[] = [
    ...documents.map((document) => ({
      href: legalPath(document.slug),
      label: dict.legal.documents[document.id]?.title ?? t.columns.legal,
    })),
    { href: PATHS.data, label: t.legalLinks.data },
    { href: PATHS.cookies, label: t.legalLinks.cookies },
  ];

  const columns: { title: string; aria: string; entries: Entry[] }[] = [
    { title: t.columns.prestations, aria: t.columns.prestations, entries: prestations },
    { title: t.columns.location, aria: t.columns.location, entries: location },
    { title: t.columns.company, aria: t.columns.company, entries: societe },
    { title: t.columns.legal, aria: t.columns.legal, entries: juridique },
  ];

  return (
    <footer className="bg-navy-950 text-white/90">
      {/* Phase 10 — the sentence the company stands behind, only while it has
          been written down. */}
      {t.guarantee !== null ? (
        <div className="border-b border-white/10">
          <div className="mx-auto max-w-[1400px] px-6 py-7 lg:px-12">
            <p className="max-w-3xl text-[13.5px] leading-relaxed text-white/85">{t.guarantee}</p>
          </div>
        </div>
      ) : null}

      <div className="mx-auto max-w-[1400px] px-6 pt-16 pb-10 lg:px-12">
        <div className="grid grid-cols-1 gap-9 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-3">
            <Link to={PATHS.home} aria-label={dict.nav.logoHome}>
              <Logo dark />
            </Link>
            <p className="mt-6 max-w-xs text-[13.5px] leading-relaxed text-white/85">{t.tagline}</p>

            {/* Social networks and reviews — only the addresses that exist. */}
            {social.length > 0 || reviewLink ? (
              <div className="mt-7">
                <p className="flex items-center gap-3 text-[12.5px] font-semibold text-white/85">
                  <span className="tick-rule text-signal-500" aria-hidden="true" />
                  {t.socialTitle}
                </p>
                <ul className="mt-4 space-y-2.5" role="list">
                  {social.map((link) => (
                    <li key={link.id}>
                      <a
                        href={link.href}
                        rel="noreferrer noopener"
                        className="text-[13.5px] transition-colors hover:text-white"
                      >
                        {linkLabel(link.label)}
                      </a>
                    </li>
                  ))}
                  {reviewLink ? (
                    <li>
                      <a
                        href={reviewLink.href}
                        rel="noreferrer noopener"
                        className="text-[13.5px] transition-colors hover:text-white"
                      >
                        {t.reviewLinkLabel}
                      </a>
                    </li>
                  ) : null}
                </ul>
              </div>
            ) : null}
          </div>

          {/* The four columns */}
          <section
            aria-label={t.sitemap}
            className="grid grid-cols-1 gap-9 sm:grid-cols-2 lg:col-span-8 lg:col-start-5 lg:grid-cols-4 lg:gap-8"
          >
            {columns.map((column) => (
              <nav key={column.aria} aria-label={column.title}>
                <p className="flex items-center gap-3 text-[12.5px] font-semibold text-white/85">
                  <span className="tick-rule text-signal-500" aria-hidden="true" />
                  {column.title}
                </p>
                <ul className="mt-4 space-y-2.5 sm:mt-5 sm:space-y-3">
                  {column.entries.map((entry) => (
                    <li key={entry.href}>
                      {entry.external ? (
                        <a href={entry.href} rel="noreferrer noopener" className="text-[13.5px] transition-colors hover:text-white">
                          {linkLabel(entry.label)}
                        </a>
                      ) : (
                        <Link to={entry.href} className="text-[13.5px] transition-colors hover:text-white">
                          {linkLabel(entry.label)}
                        </Link>
                      )}
                    </li>
                  ))}
                  {/* The full legal notice has its own page. */}
                  {column.title === t.columns.legal ? (
                    <li>
                      <Link to={PATHS.legalNotice} className="text-[13.5px] transition-colors hover:text-white">
                        {t.legalLink}
                      </Link>
                    </li>
                  ) : null}
                </ul>
              </nav>
            ))}
          </section>
        </div>

        <div className="mt-9 flex flex-col gap-4 border-t border-white/10 pt-6 text-[12.5px] text-white/85 sm:mt-14 sm:flex-row sm:items-center sm:justify-between sm:pt-7">
          <p>
            © {new Date().getFullYear()} {company.legalName}. {t.rights}
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 self-start sm:self-auto">
            {/* Contact facts stay reachable from every page. */}
            <a href={`mailto:${company.email}`} className="transition-colors hover:text-white">
              {company.email}
            </a>
            <a href={`tel:${company.phoneHref}`} className="transition-colors hover:text-white">
              <span dir="ltr" className="inline-block">
                {company.phone}
              </span>
            </a>
            <a href="#main" className="inline-flex items-center gap-2 transition-colors hover:text-white">
              {t.backToTop}
              <ArrowUp size={13} aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* The seat address is a fact of the registry, not a column of links. */}
        <address className="mt-6 text-[12.5px] leading-relaxed text-white/70 not-italic">
          <p>{dict.place.seatLine}</p>
        </address>
      </div>
    </footer>
  );
}
