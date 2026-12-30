import Hero from "../components/Hero";
import AnnouncementBanner from "../components/AnnouncementBanner";
import IntentTiles from "../components/IntentTiles";
import TrustBar from "../components/TrustBar";
import Offers from "../components/Offers";
import ClientLogos from "../components/ClientLogos";
import Reviews from "../components/Reviews";
import Services from "../components/Services";
import Method from "../components/Method";
import Demonstration from "../components/Demonstration";
import Equipment from "../components/Equipment";
import Credentials from "../components/Credentials";
import Contact from "../components/Contact";
import { useDict } from "../i18n";
import { usePageMeta } from "../router/seo";

/**
 * The landing route — the narrative spine, shortened:
 * COMPANY (Hero) → SERVICES (the poles that can be ordered) → METHOD (eight
 * steps) → DEMONSTRATION → EQUIPMENT → TRANSPARENCY → ACTION (Contact).
 *
 * V12 kept every section and every anchor id exactly where it was, so
 * `#services`, `#contact`, `#mentions-legales` and the rest still resolve; the
 * section CTAs also lead to real routes (`/services`, `/devis`, `/contact`).
 *
 * C4 removed two bands from this page and moved one: DEMONSTRATION and
 * EQUIPMENT are withheld while they have no verified data (C2), and LEADERSHIP
 * lives only on `/a-propos`, which already carried the full version.
 *
 * C4 (second pass, owner's choice of 2026-09-17) moved three more bands off this
 * page rather than cutting them: EXPERTISE and SAFETY join the leadership band on
 * `/a-propos`, and FAQ joins the contact route, where the form already answers
 * those questions. Nothing was deleted — all eight method steps stay, the three
 * bands keep their anchor ids, and the nav entries now point at the route that
 * carries them (`/a-propos#expertise`, `/a-propos#securite`, `/contact#faq`).
 * FAQPage moved with the accordion: structured data always describes content a
 * crawler can see on the URL that emits it.
 */
export default function HomePage() {
  const dict = useDict();
  usePageMeta({
    title: dict.seo.title,
    description: dict.seo.description,
    path: "/",
  });

  return (
    <>
      <Hero />
      {/* Phase 3 — under the opening: the closable announcement (only with a
          supplied sentence), the intent tiles, the trust bar, the two offers,
          then the client logos and the reviews, both of which render nothing
          until the owner supplies them. */}
      <AnnouncementBanner />
      <IntentTiles />
      <TrustBar />
      <Offers />
      <ClientLogos />
      <Reviews />
      {/* Phase 3 — compacted: the landing page keeps every pole with its
          reference, title, coverage line and actions; the photograph, the
          bullet list and the unfoldable method stay on `/services` and on each
          service page, so the phone's home does not grow by three bands. */}
      <Services compact />
      <Method />
      <Demonstration />
      <Equipment />
      {/* C4 — the leadership band is no longer on the landing page. The owner's
          brief: "full leadership only on /a-propos". /a-propos already carried
          the complete version — every member, role, note and the footnote — so
          this removed a duplicate rather than content, and took the tallest
          single band off the phone's home page. The `#direction` anchor moved
          with it (see router/routes.ts). */}
      {/* V13 — transparency band: verified facts, and the claims we refuse to
          make without evidence. It now lands directly before the conversion
          zone, which is where a credibility statement does the most work. */}
      <Credentials />
      <Contact />
    </>
  );
}
