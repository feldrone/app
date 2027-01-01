import { linkLabel } from "../lib/linkLabel";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronDown, LogIn, Menu, User, X } from "lucide-react";
import Logo from "./Logo";
import LanguageSwitcher from "./LanguageSwitcher";
import { openWizard } from "../utils/wizard";
import { Link, useRouter } from "../router";
import { PATHS, legalPath, publishedServicePages, servicePath } from "../router/routes";
import { useDict } from "../i18n";
import { cn } from "../utils/cn";
import { mainNav } from "../data/site";
import { visibleSectors } from "../data/prestations";
import { prestationPath } from "../router/routes";
import { ACCOUNTS_ENABLED } from "../lib/accounts";
import { publishedLegalDocuments } from "../data/legal/documents";
import { signOut, useSession } from "../lib/supabase";

/**
 * Corporate header: fixed rail with a stable height (--header-h), quiet
 * borders instead of shadows, scroll-state tinting, a services menu, and a
 * full-height but uncluttered mobile sheet (Escape closes it, body scroll locks
 * while open).
 *
 * V12 — real routes. The rail renders `dict.nav.links`, which now carry route
 * paths (`/services`, `/a-propos`, `/contact`) as well as home-page anchors
 * addressed as `/#section`. Navigation uses the router's `<Link>`, so a plain
 * click is client-side while middle-click, ⌘/Ctrl-click and "copy link" keep
 * their native behaviour.
 *
 * The services entry opens a menu instead of being a bare link: the six service
 * detail pages are one click from any route — the requirement that mattered
 * most in V12. It is a button + `ul` pair (aria-expanded / aria-haspopup), not a
 * hover-only widget, and it closes on Escape, on an outside click and whenever
 * the route changes.
 *
 * Breakpoints (measured at 1024 / 1100 / 1280 / 1366 / 1440 in FR / EN / AR):
 * the full rail only fits from xl (1280 px), so below that the burger + sheet
 * takes over while the language selector stays visible in the header from lg.
 */
export default function Header() {
  const dict = useDict();
  /* Phase 3 — the rail carries the main menu only: Prestations, Location,
     Boutique, Formation, Support, À propos. `mainNav()` derives it from the
     route table and from section 0, so an entry can never point at a page that
     does not exist, and it appears by itself the day its route is added. The
     anchored entries (méthode, démonstration, équipement, expertise, sécurité,
     FAQ, contact) keep working from the footer's sitemap. */
  /* Phase 9 — the account entry point. It exists only while the Supabase
     variables are set (`ACCOUNTS_ENABLED`); otherwise the header shows no
     « Se connecter » at all and every assistant still works anonymously. */
  const session = useSession();
  const navLinks = mainNav(dict);
  const prestationsHref = navLinks.find((link) => link.key === "prestations")?.href ?? PATHS.services;
  const { path, isActive } = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const servicesRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Body scroll lock + Escape-to-close for the mobile sheet.
  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // Escape + outside click for the services menu.
  useEffect(() => {
    if (!servicesOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setServicesOpen(false);
    };
    const onClick = (e: MouseEvent) => {
      if (servicesRef.current && !servicesRef.current.contains(e.target as Node)) setServicesOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("mousedown", onClick);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("mousedown", onClick);
    };
  }, [servicesOpen]);

  // Any navigation closes the menus (and the language switch closes the sheet).
  useEffect(() => {
    setServicesOpen(false);
    setOpen(false);
  }, [path, dict.locale.tag]);

  /* B3 kept, simplified: the rail and the sheet mark exactly one entry, and
     since phase 3 every entry is a real route (the anchored ones live in the
     footer), route matching is the whole rule — no scroll-spy, no hash. */
  const navActive = (href: string) => href !== PATHS.home && isActive(href);
  const navCurrent = (href: string): "page" | undefined => (navActive(href) ? "page" : undefined);

  /* Phase 4 — the dropdown carries the catalogue the "Prestations" entry now
     points at: the visible sectors first (a sector hidden for lack of three
     published prestations never appears), then the service pages that already
     existed. C6 still holds: only what the company can perform is offered. */
  const sectorItems = visibleSectors().map((sector) => ({
    to: prestationPath(sector.slug),
    label: dict.prestations.sectors[sector.slug].name,
  }));
  const serviceItems = publishedServicePages().map((page) => ({
    to: servicePath(page.slug),
    label: dict.routes.service[page.slug].label,
  }));

  const servicesMenu = (
    <div ref={servicesRef} className="relative">
      <button
        type="button"
        aria-expanded={servicesOpen}
        aria-haspopup="true"
        aria-controls="services-menu"
        aria-current={isActive(prestationsHref) ? "page" : undefined}
        onClick={() => setServicesOpen((v) => !v)}
        className={cn(
          "relative inline-flex items-center gap-1.5 py-1 text-[13px] font-medium tracking-wide transition-colors hover:text-navy-900",
          isActive(prestationsHref) ? "text-navy-900" : "text-ink-soft",
        )}
      >
        {dict.nav.main.prestations}
        <ChevronDown size={13} className={cn("transition-transform duration-200", servicesOpen && "rotate-180")} aria-hidden="true" />
        <span
          className={cn(
            "absolute right-0 -bottom-0.5 left-0 h-px origin-left scale-x-0 bg-signal-600 transition-transform duration-300 rtl:origin-right",
            isActive(prestationsHref) && "scale-x-100",
          )}
          aria-hidden="true"
        />
      </button>
      <ul
        id="services-menu"
        aria-label={dict.nav.servicesMenu}
        className={cn(
          "absolute start-0 top-full z-50 mt-3 w-[19rem] border border-line bg-white py-2 shadow-[0_28px_56px_-34px_rgba(14,31,48,0.5)]",
          servicesOpen ? "block" : "hidden",
        )}
      >
        {sectorItems.map((item, i) => (
          <li key={item.to} className={cn(i > 0 && "border-t border-line/70")}>
            <Link
              to={item.to}
              className="block px-5 py-3 text-[13px] leading-snug text-ink transition-colors hover:bg-paper hover:text-navy-900"
            >
              {linkLabel(item.label)}
            </Link>
          </li>
        ))}
        {sectorItems.length > 0 && serviceItems.length > 0 ? (
          <li className="border-t border-line" aria-hidden="true" />
        ) : null}
        {serviceItems.map((item) => (
          <li key={item.to}>
            <Link
              to={item.to}
              className="block px-5 py-3 text-[12.5px] leading-snug text-ink-soft transition-colors hover:bg-paper hover:text-navy-900"
            >
              {linkLabel(item.label)}
            </Link>
          </li>
        ))}
        <li className="border-t border-line">
          <Link
            to={PATHS.services}
            className="flex items-center justify-between gap-3 px-5 py-3 text-[12.5px] font-semibold text-navy-900 transition-colors hover:bg-paper"
          >
            {dict.routes.common.services}
          </Link>
        </li>
      </ul>
    </div>
  );

  // Mobile sheet — simple list, generous tap targets, no choreography.
  // Portal target: body (see class comment — never nest this inside the
  // filtered header, or `fixed` stops meaning "viewport").
  const mobileSheet = (
    <div
      id="mobile-menu"
      className={cn(
        "fixed inset-x-0 bottom-0 top-[var(--header-h)] z-40 flex flex-col bg-white transition-transform duration-300 ease-out xl:hidden",
        // V14: the sheet slides off the inline-end edge in both directions, so
        // an RTL visitor gets the same "comes from behind the reading edge"
        // movement instead of a mirror-image slide that reads as wrong.
        open ? "translate-x-0" : "invisible translate-x-full rtl:-translate-x-full",
      )}
      inert={!open}
    >
      <nav aria-label={dict.nav.mobileAria} className="sheet-scroll flex flex-col overflow-y-auto px-6 pt-2">
        {navLinks.map((link) => (
          <div key={link.key}>
            <Link
              to={link.href}
              onClick={() => setOpen(false)}
              aria-current={navCurrent(link.href)}
              className={cn(
                "block border-b border-line py-4.5 text-[17px] font-medium transition-colors",
                // B3: the sheet marks exactly the one item the rail marks. A
                // quiet paper ground and the deeper ink — no layout shift, so
                // opening the sheet mid-scroll cannot jump the list.
                navActive(link.href) ? "bg-paper text-navy-900" : "text-ink",
              )}
            >
              {linkLabel(link.label)}
            </Link>
            {link.key === "prestations" && (
              <ul className="border-b border-line bg-paper/60">
                {sectorItems.map((item) => (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      onClick={() => setOpen(false)}
                      className="block px-4 py-3 text-[14px] text-ink transition-colors hover:text-navy-900"
                    >
                      {linkLabel(item.label)}
                    </Link>
                  </li>
                ))}
                {serviceItems.map((item) => (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      onClick={() => setOpen(false)}
                      className="block px-4 py-3 text-[14px] text-ink-soft transition-colors hover:text-navy-900"
                    >
                      {linkLabel(item.label)}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}

        {/* Phase 10 — the sheet also carries the pilot network and whichever
            legal documents exist. The desktop rail keeps its compact links;
            phase 11 decides its final shape. */}
        <Link
          to={PATHS.join}
          onClick={() => setOpen(false)}
          aria-current={navCurrent(PATHS.join)}
          className={cn(
            "block border-b border-line py-4.5 text-[17px] font-medium transition-colors",
            navActive(PATHS.join) ? "bg-paper text-navy-900" : "text-ink",
          )}
        >
          {linkLabel(dict.routes.join.title)}
        </Link>
        {publishedLegalDocuments().map((document) => (
          <Link
            key={document.id}
            to={legalPath(document.slug)}
            onClick={() => setOpen(false)}
            className="block border-b border-line py-3.5 text-[15px] font-medium text-ink-soft transition-colors hover:text-navy-900"
          >
            {linkLabel(dict.legal.documents[document.id]?.title ?? dict.routes.legal.title)}
          </Link>
        ))}
      </nav>
      <div className="mt-auto border-t border-line px-6 py-6">
        {/* From lg up the header keeps a visible selector, so the sheet does not
            repeat it — one control, always in the same place. */}
        <div className="lg:hidden">
          <LanguageSwitcher variant="sheet" onSelect={() => setOpen(false)} className="mb-4" />
        </div>
        {/* Phase 1 — the CTA opens the project wizard where the visitor is,
            instead of sending them to another page first. */}
        <button
          type="button"
          onClick={() => {
            setOpen(false);
            openWizard();
          }}
          className="flex w-full items-center justify-center gap-2 bg-navy-900 px-5 py-4.5 text-[15px] font-medium tracking-wide text-white transition-colors hover:bg-navy-800"
        >
          {dict.nav.cta}
        </button>
        {/* Phase 9 — the account door, in the sheet too, and only with the keys. */}
        {ACCOUNTS_ENABLED ? (
          session ? (
            <div className="mt-3 flex flex-col gap-2">
              <Link
                to={PATHS.account}
                onClick={() => setOpen(false)}
                className="flex w-full items-center justify-center gap-2 border border-line-strong px-5 py-3.5 text-[14px] font-medium text-ink transition-colors hover:border-navy-900"
              >
                <User size={15} aria-hidden="true" />
                {dict.accounts.mySpace}
              </Link>
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  void signOut();
                }}
                className="flex w-full items-center justify-center px-5 py-2 text-[13px] font-medium text-mute transition-colors hover:text-navy-900"
              >
                {dict.accounts.signOut}
              </button>
            </div>
          ) : (
            <Link
              to={PATHS.login}
              onClick={() => setOpen(false)}
              className="mt-3 flex w-full items-center justify-center gap-2 border border-line-strong px-5 py-3.5 text-[14px] font-medium text-ink transition-colors hover:border-navy-900"
            >
              <LogIn size={15} aria-hidden="true" />
              {dict.accounts.signIn}
            </Link>
          )
        ) : null}
      </div>
    </div>
  );

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 border-b transition-colors duration-300",
          scrolled || open
            ? "border-line bg-white/95 backdrop-blur-sm"
            : "border-transparent bg-paper/80 backdrop-blur-[2px]",
        )}
      >
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-4 focus:z-[60] focus:bg-navy-900 focus:px-4 focus:py-2 focus:text-[13px] focus:font-medium focus:text-white"
        >
          {dict.nav.skip}
        </a>

        <div className="mx-auto flex h-[var(--header-h)] max-w-[1400px] items-center justify-between gap-4 px-6 lg:px-12">
          <Link to={PATHS.home} aria-label={dict.nav.logoHome} className="shrink-0">
            <Logo />
          </Link>

          <nav aria-label={dict.nav.aria} className="hidden items-center gap-4 xl:flex 2xl:gap-8">
            {navLinks.map((link) => {
              if (link.key === "prestations") return <div key={link.key}>{servicesMenu}</div>;
              const current = navActive(link.href);
              return (
                <Link
                  key={link.key}
                  to={link.href}
                  aria-current={navCurrent(link.href)}
                  className={cn(
                    "relative py-1 text-[13px] font-medium tracking-wide text-ink-soft transition-colors hover:text-navy-900",
                    current && "text-navy-900",
                  )}
                >
                  {linkLabel(link.label)}
                  <span
                    className={cn(
                      "absolute right-0 -bottom-0.5 left-0 h-px origin-left scale-x-0 bg-signal-600 transition-transform duration-300 rtl:origin-right",
                      current && "scale-x-100",
                    )}
                    aria-hidden="true"
                  />
                </Link>
              );
            })}
          </nav>

          <div className="hidden items-center gap-3 xl:flex">
            {ACCOUNTS_ENABLED ? (
              session ? (
                <Link
                  to={PATHS.account}
                  className={cn(
                    "inline-flex items-center gap-2 px-2 py-2.5 text-[12.5px] font-medium tracking-wide transition-colors",
                    path === PATHS.account ? "text-navy-900" : "text-ink-soft hover:text-navy-900",
                  )}
                >
                  <User size={15} aria-hidden="true" />
                  {dict.accounts.mySpace}
                </Link>
              ) : (
                <Link
                  to={PATHS.login}
                  className={cn(
                    "inline-flex items-center gap-2 px-2 py-2.5 text-[12.5px] font-medium tracking-wide transition-colors",
                    path === PATHS.login ? "text-navy-900" : "text-ink-soft hover:text-navy-900",
                  )}
                >
                  <LogIn size={15} aria-hidden="true" />
                  {dict.accounts.signIn}
                </Link>
              )
            ) : null}
            <LanguageSwitcher />
            <button
              type="button"
              onClick={() => openWizard()}
              className="inline-flex items-center gap-2 whitespace-nowrap bg-navy-900 px-4 py-2.5 text-[12.5px] font-medium tracking-wide text-white transition-[background-color,transform] duration-200 hover:bg-navy-800 active:translate-y-px 2xl:px-5 2xl:text-[13px]"
            >
              {dict.nav.cta}
            </button>
          </div>

          {/* Below xl the rail (9 links + selector + CTA) does not fit, so nav and
              CTA move into the sheet — but the language selector stays visible in
              the header from lg up, so a laptop user never has to open a menu to
              change language. */}
          <div className="flex items-center gap-1.5 xl:hidden">
            <div className="hidden lg:flex">
              <LanguageSwitcher />
            </div>
            <button
              type="button"
              className="inline-flex items-center justify-center p-2.5 text-navy-900"
              aria-label={open ? dict.nav.closeMenu : dict.nav.openMenu}
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen((v) => !v)}
            >
              {open ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </header>

      {createPortal(mobileSheet, document.body)}
    </>
  );
}
