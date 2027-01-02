import PageHeader from "../components/PageHeader";
import IntentTiles from "../components/IntentTiles";
import ProductCard from "../components/ProductCard";
import PurchaseForm from "../components/PurchaseForm";
import Reveal from "../components/Reveal";
import { Link } from "../router";
import { PATHS } from "../router/routes";
import { useDict } from "../i18n";
import { usePageMeta } from "../router/seo";
import { breadcrumbNode, serviceListNode } from "../router/jsonld";
import { featuredProduct, productsOfCategory, publishedProducts, visibleProductCategories } from "../data/products";

/**
 * `/boutique` (phase 7).
 *
 * Three categories — Drones, Accessoires, Pièces de rechange — a card per product
 * (photograph, name, price when there is one, availability when it is stated),
 * and one action: "Demander ce produit", which posts `type: "purchase"`. There is
 * no basket and no online payment anywhere on this route, and the legal mention
 * the owner wrote sits under the title.
 *
 * The catalogue is empty today, so what the visitor gets is the honest version of
 * that fact: "Dites-nous ce que vous cherchez" and the request form. No card, no
 * empty category, no placeholder product.
 */
export default function ShopPage() {
  const dict = useDict();
  const t = dict.shop;
  const c = dict.routes.common;
  const products = publishedProducts();
  const categories = visibleProductCategories();
  const featured = featuredProduct();

  usePageMeta({
    title: t.meta.title,
    description: t.meta.description,
    path: PATHS.boutique,
    jsonLd: [
      ...(products.length > 0
        ? [
            serviceListNode(
              products.map((product) => ({
                name: t.products[product.id]?.name ?? product.label,
                description: t.products[product.id]?.description ?? "",
                path: `${PATHS.boutique}/${product.id}`,
              })),
            ),
          ]
        : []),
      breadcrumbNode([
        { name: c.home, path: "/" },
        { name: t.eyebrow },
      ]),
    ],
  });

  return (
    <>
      <PageHeader eyebrow={t.eyebrow} title={t.title} lede={t.lede} crumbs={[{ label: t.eyebrow }]}>
        <p className="mt-6 border-s-2 border-signal-600 ps-4 text-[13px] leading-relaxed text-mute">{t.legalNote}</p>
        <p className="mt-4 text-[12.5px] leading-relaxed text-mute">{t.noBasket}</p>
        <div className="mt-8">
          <IntentTiles variant="compact" />
        </div>
      </PageHeader>

      {products.length === 0 ? (
        <section aria-labelledby="shop-empty-heading" className="bg-paper py-14 lg:py-20">
          <div className="mx-auto max-w-[1400px] px-6 lg:px-12">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
              <div className="lg:col-span-7">
                <div className="mb-7 border border-line bg-white p-6">
                  <h2 id="shop-empty-heading" className="font-display text-[1.15rem] font-medium tracking-tight text-navy-900">
                    {t.emptyTitle}
                  </h2>
                  <p className="mt-3 text-[13.5px] leading-relaxed text-ink-soft">{t.emptyBody}</p>
                </div>
                <PurchaseForm />
              </div>
              <aside className="lg:col-span-4 lg:col-start-9">
                <Reveal>
                  <div className="border border-line bg-white p-7">
                    <h2 className="font-display text-[1.05rem] font-medium tracking-tight text-navy-900">
                      {t.categoriesTitle}
                    </h2>
                    {/* The three categories are named even while they are empty:
                        they say what the shop will carry, and the request form
                        below is how to ask for any of them today. */}
                    <ul className="mt-4 space-y-2.5" role="list">
                      {(["drones", "accessoires", "pieces"] as const).map((category) => (
                        <li key={category} className="flex items-baseline gap-2.5 text-[13.5px] text-ink">
                          <span className="datum mt-[7px]" aria-hidden="true" />
                          {t.categories[category]}
                        </li>
                      ))}
                    </ul>
                    <p className="mt-6 border-t border-line pt-5 text-[12.5px] leading-relaxed text-mute">
                      {t.legalNote}
                    </p>
                    <Link
                      to={PATHS.contact}
                      className="mt-5 inline-flex min-h-11 items-center border-b border-line-strong pb-0.5 text-[13px] font-semibold text-navy-900 transition-colors hover:border-navy-900 hover:text-navy-700"
                    >
                      {c.contactCta}
                    </Link>
                  </div>
                </Reveal>
              </aside>
            </div>
          </div>
        </section>
      ) : (
        <>
          {featured ? (
            <section aria-labelledby="featured-product-heading" className="border-b border-line bg-white py-14 lg:py-20">
              <div className="mx-auto max-w-[1400px] px-6 lg:px-12">
                <h2 id="featured-product-heading" className="font-display text-[1.3rem] font-medium tracking-tight text-navy-900">
                  {t.featuredTitle}
                </h2>
                <div className="mt-6 max-w-md border border-line">
                  <ProductCard product={featured} />
                </div>
              </div>
            </section>
          ) : null}

          {categories.map((category, index) => (
            <section
              key={category}
              aria-labelledby={`shop-${category}-heading`}
              className={index === 0 ? "bg-paper py-14 lg:py-20" : "border-t border-line bg-paper py-14 lg:py-20"}
            >
              <div className="mx-auto max-w-[1400px] px-6 lg:px-12">
                <h2 id={`shop-${category}-heading`} className="font-display text-[1.3rem] font-medium tracking-tight text-navy-900">
                  {t.categories[category]}
                </h2>
                <Reveal>
                  <ul className="mt-7 grid grid-cols-1 gap-px border border-line bg-line md:grid-cols-2 xl:grid-cols-3" role="list">
                    {productsOfCategory(category).map((product) => (
                      <li key={product.id}>
                        <ProductCard product={product} />
                      </li>
                    ))}
                  </ul>
                </Reveal>
              </div>
            </section>
          ))}

          <section aria-label={t.request.title} className="border-t border-line bg-white py-14 lg:py-20">
            <div className="mx-auto max-w-[1400px] px-6 lg:px-12">
              <div className="max-w-3xl">
                <PurchaseForm />
              </div>
            </div>
          </section>
        </>
      )}
    </>
  );
}
