import type { Product } from "../data/products";
import { useDict } from "../i18n";
import { Link } from "../router";
import { IllustrationTag } from "./IllustrationTag";
import { cn } from "../utils/cn";

/**
 * One product card (phase 7) — photograph, name, price when there is one, and
 * availability when the owner states it.
 *
 * A value that was not supplied is not drawn: no price means no price line (never
 * "0 DA", never an estimate), no photograph means no frame, and an unknown
 * availability means the card simply says nothing about stock. There is no basket
 * and no payment: the only action is the sheet, which carries "Demander ce
 * produit".
 */
export default function ProductCard({ product }: { product: Product }) {
  const dict = useDict();
  const t = dict.shop;
  const copy = t.products[product.id];
  const name = copy?.name ?? product.label;
  const price =
    product.price === null
      ? null
      : `${new Intl.NumberFormat(dict.locale.tag).format(product.price)} ${dict.routes.prestations.currency}`;

  return (
    <article
      className={cn(
        "flex h-full flex-col bg-white transition-colors duration-300 hover:bg-paper",
        product.availability === "unavailable" && "opacity-70",
      )}
    >
      {product.image ? (
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-navy-900">
          <img
            src={product.image.src}
            srcSet={product.image.srcSet}
            sizes="(max-width: 767px) 92vw, (max-width: 1279px) 46vw, 29vw"
            width={product.image.width}
            height={product.image.height}
            alt={product.image.alt}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover"
          />
          <IllustrationTag label={dict.media.caption} />
        </div>
      ) : null}

      <div className="flex flex-1 flex-col p-6 lg:p-7">
        <p className="text-[11.5px] font-medium text-mute">{t.categories[product.category]}</p>
        <h3 className="mt-3 font-display text-[1.1rem] leading-snug font-medium tracking-tight text-navy-900">
          <Link to={`/boutique/${product.id}`} className="transition-colors hover:text-navy-700">
            {name}
          </Link>
        </h3>
        {copy?.description ? (
          <p className="mt-2.5 text-[13px] leading-relaxed text-ink-soft">{copy.description}</p>
        ) : null}

        <dl className="mt-5 border-t border-line">
          {price ? (
            <div className="flex items-baseline justify-between gap-4 border-b border-line py-2.5">
              <dt className="text-[12px] text-mute">{t.priceLabel}</dt>
              <dd className="font-display text-[13.5px] font-semibold text-navy-900 tabular-nums">
                <span dir="ltr" className="inline-block">{price}</span>
              </dd>
            </div>
          ) : null}
          {product.availability ? (
            <div className="flex items-baseline justify-between gap-4 py-2.5">
              <dt className="sr-only">{t.availability[product.availability]}</dt>
              <dd
                className={cn(
                  "border px-2.5 py-1 text-[11px] font-semibold",
                  product.availability === "unavailable"
                    ? "border-line-strong text-mute"
                    : "border-signal-600/40 text-signal-700",
                )}
              >
                {t.availability[product.availability]}
              </dd>
            </div>
          ) : null}
        </dl>

        <div className="mt-auto pt-6">
          <Link
            to={`/boutique/${product.id}`}
            className="inline-flex min-h-11 items-center border-b border-line-strong pb-0.5 text-[13px] font-semibold text-navy-900 transition-colors hover:border-navy-900 hover:text-navy-700"
          >
            {t.sheetCta}
          </Link>
        </div>
      </div>
    </article>
  );
}
