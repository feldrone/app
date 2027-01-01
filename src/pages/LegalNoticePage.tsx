import PageHeader from "../components/PageHeader";
import LegalNotice from "../components/LegalNotice";
import { PATHS } from "../router/routes";
import { useDict } from "../i18n";
import { usePageMeta } from "../router/seo";
import { breadcrumbNode } from "../router/jsonld";

/**
 * `/mentions-legales` — the full legal notice on its own page. It used to be a
 * band above the footer of every page; the footer now carries only the seat
 * line and a link here. The values still come from `data/company.ts`.
 */
export default function LegalNoticePage() {
  const dict = useDict();
  const r = dict.routes.legalNotice;

  usePageMeta({
    title: r.meta.title,
    description: r.meta.description,
    path: PATHS.legalNotice,
    jsonLd: [breadcrumbNode([{ name: dict.routes.common.home, path: "/" }, { name: r.title }])],
  });

  return (
    <>
      <PageHeader eyebrow={r.eyebrow} title={r.title} lede={r.lede} crumbs={[{ label: r.title }]} />
      <LegalNotice />
    </>
  );
}
