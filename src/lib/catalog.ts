// Catalogue types and pure helpers, with no DOM or database access so they can be
// unit-tested with `npm test`. Prices are in paise (integers), as in cart.ts.
// Keep this file to erasable TypeScript so Node can run the tests directly.

export interface Product {
  /** Unique code, also used in the URL (/product/<code>) and in the order text. */
  code: string;
  name: string;
  /** Category slug, e.g. "keychains". */
  category: string;
  /** Anime/theme slug, e.g. "demon-slayer". Null when the product has none. */
  theme: string | null;
  price: number; // paise: what the customer pays
  /** Original price in paise, shown struck through. Only meaningful when higher than `price`. */
  compareAtPrice: number | null;
  description: string;
  /** Sizes to choose from. Empty when the product has a single size. */
  sizes: string[];
  images: { url: string; alt: string }[];
  soldOut: boolean;
}

export interface Label { slug: string; name: string }

export type SortKey = 'newest' | 'price-asc' | 'price-desc';

/** Whole-number percent off, or null when there is no genuine discount. */
export function discountPercent(p: Pick<Product, 'price' | 'compareAtPrice'>): number | null {
  if (p.compareAtPrice === null || p.compareAtPrice <= p.price || p.compareAtPrice <= 0) return null;
  return Math.round(((p.compareAtPrice - p.price) / p.compareAtPrice) * 100);
}

export function findProduct(products: Product[], code: string): Product | undefined {
  return products.find((p) => p.code === code);
}

export function productsIn(products: Product[], filter: { category?: string; theme?: string }): Product[] {
  return products.filter(
    (p) =>
      (filter.category === undefined || p.category === filter.category) &&
      (filter.theme === undefined || p.theme === filter.theme),
  );
}

/** Returns a sorted copy. "newest" keeps the data order, where the newest product is listed first. */
export function sortProducts(products: Product[], key: SortKey): Product[] {
  const copy = [...products];
  if (key === 'price-asc') copy.sort((a, b) => a.price - b.price);
  if (key === 'price-desc') copy.sort((a, b) => b.price - a.price);
  return copy;
}

/** Slugs actually in use, with display names from `labels`, in label order. Unused labels are dropped. */
export function usedLabels(labels: Label[], used: (string | null)[]): Label[] {
  const set = new Set(used);
  return labels.filter((l) => set.has(l.slug));
}

/** Catches data mistakes at build time: duplicate codes, bad prices, unknown categories or themes. */
export function validateCatalogue(
  products: Product[],
  categories: Label[],
  themes: Label[],
): string[] {
  const errors: string[] = [];
  const seen = new Set<string>();
  const cats = new Set(categories.map((c) => c.slug));
  const thms = new Set(themes.map((t) => t.slug));
  for (const p of products) {
    if (!/^[A-Za-z0-9-]+$/.test(p.code)) errors.push(`${p.code}: code must be letters, digits and dashes only`);
    if (seen.has(p.code)) errors.push(`${p.code}: duplicate code`);
    seen.add(p.code);
    if (!Number.isInteger(p.price) || p.price <= 0) errors.push(`${p.code}: price must be a positive whole number of paise`);
    if (p.compareAtPrice !== null && (!Number.isInteger(p.compareAtPrice) || p.compareAtPrice <= 0)) {
      errors.push(`${p.code}: compareAtPrice must be a positive whole number of paise or null`);
    }
    if (!cats.has(p.category)) errors.push(`${p.code}: unknown category "${p.category}"`);
    if (p.theme !== null && !thms.has(p.theme)) errors.push(`${p.code}: unknown theme "${p.theme}"`);
  }
  return errors;
}
