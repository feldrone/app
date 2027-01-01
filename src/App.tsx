import { useEffect } from "react";
import { I18nProvider, useI18n } from "./i18n";
import { RouterProvider, useRouter } from "./router";
import { PATHS } from "./router/routes";
import Header from "./components/Header";
import LegalNoticePage from "./pages/LegalNoticePage";
import Footer from "./components/Footer";
import MobileActionDock from "./components/MobileActionDock";
import WizardHost from "./components/WizardHost";
import HomePage from "./pages/HomePage";
import ServicesIndexPage from "./pages/ServicesIndexPage";
import ServiceDetailPage from "./pages/ServiceDetailPage";
import DevisPage from "./pages/DevisPage";
import ContactPage from "./pages/ContactPage";
import AboutPage from "./pages/AboutPage";
import PrestationsPage from "./pages/PrestationsPage";
import PrestationSectorPage from "./pages/PrestationSectorPage";
import GuidePage from "./pages/GuidePage";
import ZonePage from "./pages/ZonePage";
import SupportPage from "./pages/SupportPage";
import RentalPage from "./pages/RentalPage";
import RentalDronesPage from "./pages/RentalDronesPage";
import RentalDronePage from "./pages/RentalDronePage";
import ShopPage from "./pages/ShopPage";
import ProductPage from "./pages/ProductPage";
import RegulationPage from "./pages/RegulationPage";
import TrainingPage from "./pages/TrainingPage";
import ConnexionPage from "./pages/ConnexionPage";
import MotDePasseOubliePage from "./pages/MotDePasseOubliePage";
import NouveauMotDePassePage from "./pages/NouveauMotDePassePage";
import MonEspacePage from "./pages/MonEspacePage";
import JoinPage from "./pages/JoinPage";
import JobsPage from "./pages/JobsPage";
import CookiesPage from "./pages/CookiesPage";
import BlogPage from "./pages/BlogPage";
import BlogPostPage from "./pages/BlogPostPage";
import LegalDocumentPage from "./pages/LegalDocumentPage";
import DataPage from "./pages/DataPage";
import AdminPage from "./pages/AdminPage";
import NotFoundPage from "./pages/NotFoundPage";

/**
 * V12 shell: provider → router → route view.
 *
 * The header, the legal notice and the footer are shared by every route, so
 * the language selector, the mobile sheet, the legal band and the sitemap
 * behave identically whether the visitor is on the landing page or on
 * `/services/vente-location`. The writing direction still comes from the
 * active dictionary, so Arabic is RTL on every route.
 *
 * Route resolution is a plain switch over the route table
 * (`src/router/routes.ts`) — no framework, no route configuration library.
 */
function RouteView() {
  const { match, path, navigate } = useRouter();

  /* C6 — `/services/thermographie` and `/services/agriculture` were withdrawn
     when the owner answered "no" on both sensors. `matchRoute` answers with the
     catalogue instead of a 404; this replaces the address so the withdrawn URL
     cannot be shared, bookmarked or indexed. */
  useEffect(() => {
    if (match.name === "services" && path !== PATHS.services) navigate(PATHS.services, { replace: true });
  }, [match.name, path, navigate]);

  useEffect(() => {
    /* Phase 9 — while the Supabase variables are missing, `/connexion`,
       `/mot-de-passe-oublie`, `/nouveau-mot-de-passe` and `/mon-espace` answer
       with `/`: the address is replaced so it cannot be shared or indexed. */
    if (match.name === "home" && path !== PATHS.home) navigate(PATHS.home, { replace: true });
    if (match.name === "prestations" && path !== PATHS.prestations) navigate(PATHS.prestations, { replace: true });
    /* Phase 6 — a drone that is not published, or the catalogue while the fleet
       is empty, answers with `/location` and the address is replaced. */
    if (match.name === "location" && path !== PATHS.location) navigate(PATHS.location, { replace: true });
    /* Phase 7 — a product that is not published answers with `/boutique`. */
    if (match.name === "boutique" && path !== PATHS.boutique) navigate(PATHS.boutique, { replace: true });
    /* Phase 10 — a withdrawn article answers with `/blog`, and `/blog` answers
       with `/` while no article exists. */
    if (match.name === "blog" && path !== PATHS.blog) navigate(PATHS.blog, { replace: true });
  }, [match.name, path, navigate]);

  switch (match.name) {
    case "home":
      return <HomePage />;
    case "services":
      return <ServicesIndexPage />;
    case "service":
      // `serviceSlug` is guaranteed by matchRoute; the fallback keeps TS honest.
      return match.serviceSlug ? <ServiceDetailPage slug={match.serviceSlug} /> : <NotFoundPage path={match.path} />;
    case "devis":
      return <DevisPage />;
    case "contact":
      return <ContactPage />;
    case "about":
      return <AboutPage />;
    case "prestations":
      return <PrestationsPage />;
    case "prestation":
      // `sectorSlug` is guaranteed by matchRoute for a visible sector.
      return match.sectorSlug ? <PrestationSectorPage slug={match.sectorSlug} /> : <NotFoundPage path={match.path} />;
    case "guide":
      return <GuidePage />;
    case "zone":
      return match.wilayaSlug ? <ZonePage slug={match.wilayaSlug} /> : <NotFoundPage path={match.path} />;
    case "support":
      return <SupportPage />;
    case "location":
      return <RentalPage />;
    case "locationDrones":
      return <RentalDronesPage />;
    case "locationDrone":
      return match.droneId ? <RentalDronePage id={match.droneId} /> : <NotFoundPage path={match.path} />;
    case "boutique":
      return <ShopPage />;
    case "product":
      return match.productId ? <ProductPage id={match.productId} /> : <NotFoundPage path={match.path} />;
    /* Phase 8 — the framework page is always reachable; the training page only
       while FORMATION is answered "oui" (see `matchRoute`). */
    case "regulation":
      return <RegulationPage />;
    case "training":
      return <TrainingPage />;
    /* Phase 9 — the account routes exist only with the Supabase variables; the
       addresses answer with `/` otherwise (see `matchRoute`). */
    /* Phase 10 — the pilot network, the careers page and the storage inventory
       are always published; the blog and a legal document exist only with their
       own data (see `matchRoute`). */
    case "join":
      return <JoinPage />;
    case "jobs":
      return <JobsPage />;
    case "cookies":
      return <CookiesPage />;
    case "blog":
      return <BlogPage />;
    case "post":
      return match.postId ? <BlogPostPage id={match.postId} /> : <NotFoundPage path={match.path} />;
    case "legal":
      return match.legalId ? <LegalDocumentPage id={match.legalId} /> : <NotFoundPage path={match.path} />;
    case "login":
      return <ConnexionPage />;
    case "forgot":
      return <MotDePasseOubliePage />;
    case "reset":
      return <NouveauMotDePassePage />;
    case "account":
      return <MonEspacePage />;
    case "data":
      return <DataPage />;
    case "legalNotice":
      return <LegalNoticePage />;
    case "admin":
      return <AdminPage />;
    case "notFound":
    default:
      return <NotFoundPage path={match.path} />;
  }
}

function Shell() {
  const { dir, locale } = useI18n();
  return (
    <div dir={dir} data-locale={locale} className="min-h-screen bg-paper">
      <Header />
      <main id="main" tabIndex={-1} className="outline-none">
        <RouteView />
      </main>
      <Footer />
      {/* V13 — the conversion action stays one tap away on a phone. Rendered
          after the footer and below the mobile sheet in stacking order
          (z-30 < z-40 < z-50), so opening the menu covers it instead of
          stacking two quote buttons. Desktop is untouched (`lg:hidden`). */}
      <MobileActionDock />
      {/* Phase 1 — one host for the request dialogs: every "Demander un devis"
          in the site dispatches `fel:wizard` (utils/wizard.ts) and this opens
          the project wizard or the callback modal above everything else. */}
      <WizardHost />
    </div>
  );
}

export default function App() {
  return (
    <I18nProvider>
      <RouterProvider>
        <Shell />
      </RouterProvider>
    </I18nProvider>
  );
}
