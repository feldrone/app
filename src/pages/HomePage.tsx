import Hero from "../components/Hero";
import AnnouncementBanner from "../components/AnnouncementBanner";
import Services from "../components/Services";
import Method from "../components/Method";
import Demonstration from "../components/Demonstration";
import Equipment from "../components/Equipment";
import FactsLine from "../components/FactsLine";
import Contact from "../components/Contact";
import Portfolio from "../components/Portfolio";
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
      {/* The home page, kept short (at most eight phone screens): the opening
          and the quote button, the services (three priority cards and a short
          list of the others), the method in four phases with a link to the
          eight steps, then contact and one line of verifiable facts. The other
          bands live on their own pages (`/services`, `/a-propos`, `/contact`,
          `/mentions-legales`); none was deleted from the site. */}
      <Hero />
      <AnnouncementBanner />
      <Services />
      <Method variant="summary" />
      {/* Both render nothing until verified data exists (C2); they stay here so
          the gated anchors `/#demonstration` and `/#equipement` keep their target. */}
      <Demonstration />
      <Equipment />
      {/* Real FEL DRONE work only; renders nothing while src/data/portfolio.ts is empty. */}
      <Portfolio />
      <Contact />
      <FactsLine />
    </>
  );
}
