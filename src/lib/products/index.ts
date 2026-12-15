import { isShopifyConfigured, shopifyFetch } from "@/lib/shopify/client";
import {
  GET_ALL_PRODUCTS_QUERY,
  GET_PRODUCT_BY_HANDLE_QUERY,
} from "@/lib/shopify/queries";
import { demoProducts, getDemoProduct } from "./demo-data";
import { Product } from "./types";
import { accentFor } from "./accent";
import { equipmentCategoryFromProductType } from "./equipment-categories";
import { parseTribute } from "./tribute";

export { isShopifyConfigured };
export type { Product };

// Shape returned by the Shopify Storefront API (see queries.ts fragment).
type ShopifyProductNode = {
  id: string;
  handle: string;
  title: string;
  description: string;
  productType: string;
  tags: string[];
  priceRange: Product["priceRange"];
  featuredImage: { url: string; altText: string | null } | null;
  options: { name: string; values: string[] }[];
  variants: { nodes: Product["variants"] };
};

// Case-insensitive "key:value" tag lookup — some batches tagged products as
// "origin:..." and others as "Origin:..." (or "Notes:..."), and the old
// exact-prefix match silently showed "—" for every spec whenever the casing
// didn't match exactly (e.g. Paradise's "Origin:"/"Process:"/"Roast:"/
// "Notes:" tags). This matches either casing and returns just the value.
function findTagValue(tags: string[], key: string): string {
  const prefix = `${key}:`.toLowerCase();
  const tag = tags.find((t) => t.toLowerCase().startsWith(prefix));
  return tag ? tag.slice(prefix.length) : "—";
}

// Shopify product descriptions are full marketing copy, not card captions —
// the card tagline is an excerpt of the first line. A plain character slice
// can land mid-word ("...with a refu"), which reads as broken rather than
// trimmed. This backs off to the last whole word and marks the cut with an
// ellipsis, so a long description always excerpts cleanly.
function excerptTagline(text: string, maxLen = 100): string {
  const firstLine = text.split("\n")[0]?.trim() ?? "";
  if (firstLine.length <= maxLen) return firstLine;
  const cut = firstLine.slice(0, maxLen);
  const lastSpace = cut.lastIndexOf(" ");
  const trimmed = lastSpace > maxLen * 0.4 ? cut.slice(0, lastSpace) : cut;
  return `${trimmed.replace(/[\s,;:.\-–—]+$/, "")}…`;
}

function mapShopifyProduct(node: ShopifyProductNode): Product {
  const category = node.tags.includes("equipment")
    ? "equipment"
    : node.tags.includes("merch")
    ? "merch"
    : "coffee";

  // Optional "PreBookRoast:<date>" tag — shown in the pre-book explainer on
  // the product page (see add-to-cart.tsx) so the roast date is set per
  // product in Shopify rather than hardcoded in the component. Absent for
  // every product that isn't currently in a pre-book/backorder state.
  const preBookRoastDate = findTagValue(node.tags, "prebookroast");

  // Optional "Announcement:<text>" tag — a highlighted callout at the top of
  // the product page (see the product page component) for anything
  // time-sensitive: a new drop, a restock, a limited run. Separate from the
  // description so it doesn't need parsing out of a paragraph of prose.
  const announcement = findTagValue(node.tags, "announcement");

  // Optional "Tribute:<Song> — <Artist> (<Year>)" tag — see tribute.ts.
  const tributeRaw = findTagValue(node.tags, "tribute");
  const tribute = tributeRaw !== "—" ? parseTribute(tributeRaw) : undefined;

  return {
    id: node.id,
    handle: node.handle,
    title: node.title,
    tagline: excerptTagline(node.description),
    description: node.description,
    specs: {
      origin: findTagValue(node.tags, "origin"),
      process: findTagValue(node.tags, "process"),
      roast: findTagValue(node.tags, "roast"),
      notes: findTagValue(node.tags, "notes"),
    },
    accent: accentFor(node.handle),
    image: node.featuredImage
      ? { url: node.featuredImage.url, alt: node.featuredImage.altText ?? node.title }
      : null,
    category,
    equipmentCategory:
      category === "equipment"
        ? equipmentCategoryFromProductType(node.productType)
        : undefined,
    preBookRoastDate: preBookRoastDate !== "—" ? preBookRoastDate : undefined,
    announcement: announcement !== "—" ? announcement : undefined,
    tribute,
    priceRange: node.priceRange,
    options: node.options,
    variants: node.variants.nodes,
  };
}

export async function getAllProducts(): Promise<Product[]> {
  if (!isShopifyConfigured) return demoProducts;

  const data = await shopifyFetch<{
    products: { nodes: ShopifyProductNode[] };
  }>({ query: GET_ALL_PRODUCTS_QUERY });

  return data.products.nodes.map(mapShopifyProduct);
}

export async function getProduct(handle: string): Promise<Product | undefined> {
  if (!isShopifyConfigured) return getDemoProduct(handle);

  const data = await shopifyFetch<{ product: ShopifyProductNode | null }>({
    query: GET_PRODUCT_BY_HANDLE_QUERY,
    variables: { handle },
  });

  return data.product ? mapShopifyProduct(data.product) : undefined;
}
