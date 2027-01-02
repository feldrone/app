import PageHeader from "../components/PageHeader";
import IntentTiles from "../components/IntentTiles";
import ProductCard from "../components/ProductCard";
import PurchaseForm from "../components/PurchaseForm";
import Reveal from "../components/Reveal";
import { IllustrationTag } from "../components/IllustrationTag";
import { Link } from "../router";
import { PATHS } from "../router/routes";
import { useDict } from "../i18n";
import { usePageMeta } from "../router/seo";
import { breadcrumbNode } from "../router/jsonld";
import { productsOfCategory, productById } from "../data/products";
import { cn } from "../utils/cn";

/**
 * `/boutique/[id]` — one product sheet (phase 7).
 *
 * Photograph, name, price when there is one, availability when it is stated, the
 * characteristics the owner supplied, the description, and one action: "Demander
 * ce produit" — the request form pre-filled with this product. No basket, no
 * payment, no delivery promise, no stock figure: the sheet says only what the
 * data says, and a value that was not supplied is not drawn.
 *
 * The route exists only while the catalogue carries this id, so with the empty
 * catalogue `matchRoute` answers with `/boutique` and this component is never
 * reached — the safety net below covers a direct mount.
 */
export default function ProductPage({ id }: { id: string }) {
  const dict = useDict();
  const t = dict.shop;
  const c = dict.routes.common;
  const product = productById(id);

  if (!product) return null;

  const copy = t.products[product.id];
  const name = copy?.name ?? product.label;
  const path = `${PATHS.boutique}/${product.id}`;
  const locale = dict.locale.tag;
  const price =
    product.price === null
      ? null
      : `${new Intl.NumberFormat(locale).format(product.price)} ${dict.routes.prestations.currency}`;
  const specs = Object.entries(product.specs).filter(([, value]) => value && value.trim().length > 0);
  const others = productsOfCategory(product.category)
    .filter((entry) => entry.id !== product.id)
    .slice(0, 3);

  usePageMeta({
    title: `${name} — ${t.eyebrow}`,
    description: t.sheetMeta(name),
    path,
    jsonLd: [
      breadcrumbNode([
        { name: c.home, path: "/" },
        { name: t.eyebrow, path: PATHS.boutique },
        { name },
      ]),
    ],
  });

  return (
    <>
      <PageHeader
        eyebrow={t.categories[product.category]}
        title={name}
        lede={copy?.description ?? t.lede}
        crumbs={[{ label: t.eyebrow, to: PATHS.boutique }, { label: name }]}
      >
        <p className="mt-6 border-s-2 border-signal-600 ps-4 text-[13px] leading-relaxed text-mute">{t.legalNote}</p>
        <div className="mt-8">
          <IntentTiles variant="compact" />
        </div>
      </PageHeader>

      <section aria-labelledby="product-heading" className="bg-paper py-14 lg:py-20">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-12">
          <h2 id="product-heading" className="sr-only">
            {name}
          </h2>
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-7">
              {product.image ? (
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-navy-900">
                  <img
                    src={product.image.src}
                    srcSet={product.image.srcSet}
                    sizes="(max-width: 1023px) 92vw, 58vw"
                    width={product.image.width}
                    height={product.image.height}
                    alt={product.image.alt}
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                  <IllustrationTag label={dict.media.caption} />
                </div>
              ) : null}

              {copy?.description ? (
                <div className="mt-8">
                  <h3 className="font-display text-[1.05rem] font-medium tracking-tight text-navy-900">
                    {t.categories[product.category]}
                  </h3>
                  <p className="mt-3 text-[14px] leading-relaxed text-ink-soft">{copy.description}</p>
                </div>
              ) : null}

              {specs.length > 0 ? (
                <div className="mt-8 border border-line bg-white">
                  <h3 className="border-b border-line px-6 py-4 font-display text-[1.05rem] font-medium tracking-tight text-navy-900">
                    {t.specsTitle}
                  </h3>
                  <dl>
                    {specs.map(([key, value]) => (
                      <div
                        key={key}
                        className="flex items-baseline justify-between gap-6 border-b border-line px-6 py-3.5 last:border-b-0"
                      >
                        <dt className="text-[12.5px] text-mute">{t.specLabels[key] ?? key}</dt>
                        <dd className="text-[13px] text-ink">
                          <span dir="ltr" className="inline-block">{value}</span>
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              ) : null}
            </div>

            <aside className="lg:col-span-4 lg:col-start-9">
              <Reveal>
                <div className={cn("border border-line bg-white p-6")}>
                  <p className="text-[11.5px] font-medium text-mute">{t.categories[product.category]}</p>
                  <p className="mt-2 font-display text-[1.2rem] leading-snug font-medium tracking-tight text-navy-900">
                    {name}
                  </p>
                  {price ? (
                    <p className="mt-4 border-t border-line pt-4 text-[13px] text-mute">
                      {t.priceLabel}{" "}
                      <span dir="ltr" className="inline-block font-display text-[15px] font-semibold text-navy-900 tabular-nums">
                        {price}
                      </span>
                    </p>
                  ) : null}
                  {product.availability ? (
                    <p className="mt-3 text-[12.5px] font-semibold text-signal-700">
                      {t.availability[product.availability]}
                    </p>
                  ) : null}
                  <p className="mt-4 border-t border-line pt-4 text-[12px] leading-relaxed text-mute">{t.noBasket}</p>
                  <a
                    href="#boutique-form"
                    className="mt-5 inline-flex min-h-11 w-full items-center justify-center bg-navy-900 px-5 py-3 text-[13px] font-medium text-white transition-colors hover:bg-navy-800 active:translate-y-px"
                  >
                    {t.askCta}
                  </a>
                </div>

                <div className="mt-7">
                  <PurchaseForm productId={product.id} />
                </div>
              </Reveal>
            </aside>
          </div>
        </div>
      </section>

      {others.length > 0 ? (
        <section aria-labelledby="other-products-heading" className="border-t border-line bg-white py-14 lg:py-20">
          <div className="mx-auto max-w-[1400px] px-6 lg:px-12">
            <div className="flex flex-wrap items-baseline justify-between gap-4">
              <h2 id="other-products-heading" className="font-display text-[1.3rem] font-medium tracking-tight text-navy-900">
                {t.otherProducts}
              </h2>
              <Link
                to={PATHS.boutique}
                className="inline-flex min-h-11 items-center border-b border-line-strong pb-0.5 text-[13px] font-semibold text-navy-900 transition-colors hover:border-navy-900 hover:text-navy-700"
              >
                {t.eyebrow}
              </Link>
            </div>
            <ul className="mt-7 grid grid-cols-1 gap-px border border-line bg-line md:grid-cols-2 xl:grid-cols-3" role="list">
              {others.map((other) => (
                <li key={other.id}>
                  <ProductCard product={other} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}
    </>
  );
}
