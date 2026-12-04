import { Product } from "./types";
import { EQUIPMENT_CATEGORIES } from "./equipment-categories";

// Reuse the same labels the Shop page's equipment sub-tabs already use
// ("Grinders", "Kettles", …), so "grinder" or "kettle" matches equipment by
// what it actually is, not just its product title, and the two never drift.
const EQUIPMENT_CATEGORY_LABELS: Record<NonNullable<Product["equipmentCategory"]>, string> =
  Object.fromEntries(EQUIPMENT_CATEGORIES.map((c) => [c.value, c.label])) as Record<
    NonNullable<Product["equipmentCategory"]>,
    string
  >;

/**
 * How well a product matches a search term, as a rough relevance score —
 * 0 means no match at all. Title matches rank above a hit buried in the
 * description or tasting notes, so searching "paradise" puts the coffee
 * called Paradise above some other coffee that merely mentions it.
 */
function relevance(product: Product, query: string): number {
  const title = product.title.toLowerCase();
  if (title === query) return 100;
  if (title.startsWith(query)) return 80;
  if (title.includes(query)) return 60;

  const haystack = [
    product.tagline,
    product.description,
    product.specs.origin,
    product.specs.process,
    product.specs.roast,
    product.specs.notes,
    product.category,
    product.equipmentCategory ? EQUIPMENT_CATEGORY_LABELS[product.equipmentCategory] : "",
  ]
    .join(" ")
    .toLowerCase();

  return haystack.includes(query) ? 30 : 0;
}

/** Every product whose title, description, specs or category mentions the
 * search term, best match first. Empty query returns no results — the
 * search page treats that as "nothing searched yet", not "show everything". */
export function searchProducts(products: Product[], rawQuery: string): Product[] {
  const query = rawQuery.trim().toLowerCase();
  if (!query) return [];

  return products
    .map((product) => ({ product, score: relevance(product, query) }))
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((r) => r.product);
}
