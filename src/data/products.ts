/**
 * FEL DRONE — the shop catalogue (phase 7).
 *
 * **The catalogue is empty.** The owner supplied no product, no photograph, no
 * price and no stock, so nothing here invents one: `PRODUCTS` is an empty array,
 * every band that needs a product is derived from it, and `/boutique` opens with
 * "Dites-nous ce que vous cherchez" and the request form instead of a grid of
 * cards nobody can order.
 *
 * Adding a product is data entry, not code:
 *  1. add an entry to `PRODUCTS` (the id is the URL — `/boutique/[id]`);
 *  2. add its copy — name, description — to `dict.shop.products[id]` in
 *     `src/data/content.{fr,en,ar}.ts`;
 *  3. the card, the sheet, the category band, the sitemap entry and the menu all
 *     appear by themselves (`publishedProducts()`, `allPaths()`).
 *
 * There is no basket and no online payment anywhere in this module: a product is
 * requested (`type: "purchase"`), never bought on the site. A `null` price means
 * no price line — never "0 DA", never "free", never a rounded estimate.
 */

/** The three categories named by the owner. */
export type ProductCategoryId = "drones" | "accessoires" | "pieces";

export const PRODUCT_CATEGORIES: ProductCategoryId[] = ["drones", "accessoires", "pieces"];

export type ProductImage = { src: string; srcSet?: string; width: number; height: number; alt: string };

export type Product = {
  /** URL slug — `/boutique/[id]`, and the key of `dict.shop.products`. */
  id: string;
  /**
   * Canonical French name: the value sent to `POST /api/quote` in the existing
   * free-text `prestation` field, and the fallback label when the dictionary
   * carries no entry for this id.
   */
  label: string;
  category: ProductCategoryId;
  /** Price in dinars; null = not supplied, so no price line is drawn. */
  price: number | null;
  /**
   * Availability, stated only as far as the owner states it. `null` means the
   * site says nothing about stock — which is honest, and is not the same as
   * "available".
   */
  availability: "in_stock" | "on_request" | "unavailable" | null;
  image: ProductImage | null;
  /** Optional characteristics, already formatted with their unit. */
  specs: Record<string, string>;
  /** True while the product is the one highlighted on `/boutique`. */
  featured?: boolean;
};

/* ------------------------------------------------------------------ */
/* The catalogue — empty                                               */
/* ------------------------------------------------------------------ */

export const PRODUCTS: Product[] = [];

/** One highlighted product, only when the owner marked one. */
export const featuredProduct = (): Product | null => PRODUCTS.find((product) => product.featured) ?? null;

/** Every product, in catalogue order. */
export const publishedProducts = (): Product[] => PRODUCTS;

/** The products of one category — an empty category is not rendered. */
export const productsOfCategory = (category: ProductCategoryId): Product[] =>
  PRODUCTS.filter((product) => product.category === category);

/** The categories that have at least one product. */
export const visibleProductCategories = (): ProductCategoryId[] =>
  PRODUCT_CATEGORIES.filter((category) => productsOfCategory(category).length > 0);

/** A product by id, or null — an unknown id is a 404, never a blank sheet. */
export const productById = (id: string): Product | null => PRODUCTS.find((product) => product.id === id) ?? null;

/** Slugs for `allPaths()` and the sitemap. */
export const productSlugs = (): string[] => PRODUCTS.map((product) => product.id);

/** True once the shop has something to show — feeds the transparency band. */
export const hasProducts = (): boolean => PRODUCTS.length > 0;
