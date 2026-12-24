import Hero from "../components/Hero";
import Expertise from "../components/Expertise";
import Services from "../components/Services";
import Method from "../components/Method";
import Demonstration from "../components/Demonstration";
import Equipment from "../components/Equipment";
import Safety from "../components/Safety";
import Credentials from "../components/Credentials";
import Faq from "../components/Faq";
import Contact from "../components/Contact";
import { useDict } from "../i18n";
import { usePageMeta } from "../router/seo";
import { faqPageNode } from "../router/jsonld";

/**
 * The landing route — the narrative spine:
 * COMPANY (Hero) → CAPABILITY (Expertise) → SERVICES (7 poles, 3 primary)
 * → METHOD (eight steps) → DEMONSTRATION → EQUIPMENT → TRUST (Safety)
 * → TRANSPARENCY → FAQ → ACTION (Contact).
 *
 * V12 kept every section and every anchor id exactly where it was, so
 * `#services`, `#contact`, `#mentions-legales` and the rest still resolve; the
 * section CTAs also lead to real routes (`/services`, `/devis`, `/contact`).
 *
 * C4 removed two bands from this page and moved one: DEMONSTRATION and
 * EQUIPMENT are withheld while they have no verified data (C2), and LEADERSHIP
 * lives only on `/a-propos`, which already carried the full version. The spine
 * above is what is actually rendered today.
 */
export default function HomePage() {
  const dict = useDict();
  // V13 — the landing page is the only route that renders the FAQ accordion, so
  // it is the only one that may emit FAQPage: the structured data always
  // describes content a crawler can actually see on this URL.
  usePageMeta({
    title: dict.seo.title,
    description: dict.seo.description,
    path: "/",
    jsonLd: [faqPageNode(dict.faq.items)],
  });

  return (
    <>
      <Hero />
      <Expertise />
      <Services />
      <Method />
      <Demonstration />
      <Equipment />
      <Safety />
      {/* C4 — the leadership band is no longer on the landing page. The owner's
          brief: "full leadership only on /a-propos". /a-propos already carried
          the complete version — every member, role, note and the footnote — so
          this removed a duplicate rather than content, and took the tallest
          single band off the phone's home page. The `#direction` anchor moved
          with it (see router/routes.ts). */}
      {/* V13 — transparency band: verified facts, and the claims we refuse to
          make without evidence. Placed between Direction and FAQ so the
          paper/white alternation of the page is preserved and the credibility
          statement lands just before the conversion zone. */}
      <Credentials />
      <Faq />
      <Contact />
    </>
  );
}
