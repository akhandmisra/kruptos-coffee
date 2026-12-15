import { Tribute } from "./tribute";

export type { Tribute };

export type Money = {
  amount: string;
  currencyCode: string;
};

export type ProductVariant = {
  id: string;
  title: string;
  price: Money;
  availableForSale: boolean;
  /**
   * True when the variant is sold out but still purchasable — Shopify's
   * "continue selling when out of stock" backorder state. The product page
   * shows a "Pre-book" button instead of "Add to crate" when this is set
   * (and "Sold out" stays reserved for availableForSale === false, i.e.
   * truly unavailable). Optional so existing demo-data variants don't need
   * updating; absent/undefined is treated the same as false.
   */
  currentlyNotInStock?: boolean;
  selectedOptions: { name: string; value: string }[];
  /**
   * Set on "Rent" variants only. In demo mode this drives the deposit note
   * on the product page and cart. In live mode, a Shopify Storefront
   * variant doesn't have a native "deposit" concept — carry it over via a
   * variant metafield and map it in `src/lib/products/index.ts` when this
   * store goes live with rentable equipment.
   */
  rentalDeposit?: Money;
  /** Billing period for a "Rent" variant's price. Defaults to "month" when a rentalDeposit is present but this isn't set. */
  rentalPeriod?: "week" | "month";
};

export type ProductOption = {
  name: string;
  values: string[];
};

/**
 * Sub-grouping shown only within the "equipment" category tab on /shop, so
 * espresso machines, grinders, kettles, brewing equipment, and accessories
 * don't all pile into one undifferentiated grid. Derived from the Shopify
 * product's `productType` — see `equipmentCategoryFromProductType()` in
 * `equipment-categories.ts`.
 */
export type EquipmentCategory =
  | "espresso-machine"
  | "grinder"
  | "kettle"
  | "brewing-equipment"
  | "accessories";

export type Product = {
  id: string;
  handle: string;
  title: string;
  /** Short line used on cards / hero */
  tagline: string;
  /** Full description, plain text with paragraphs separated by \n\n */
  description: string;
  /** Liner-notes style spec sheet */
  specs: {
    origin: string;
    process: string;
    roast: string;
    notes: string; // tasting notes
  };
  /** Hex accent used for the "sleeve" art when there's no real product photo yet */
  accent: string;
  /** Real product photo from Shopify, when one has been uploaded */
  image: { url: string; alt: string } | null;
  category: "coffee" | "merch" | "equipment";
  /** Only set when category is "equipment". */
  equipmentCategory?: EquipmentCategory;
  /**
   * Set from a "PreBookRoast:<date>" Shopify tag (e.g. "30 Nov 2026") on a
   * coffee that's set to pre-book/backorder — shown in the explainer under
   * the Pre-book button on the product page. Undefined for everything else.
   */
  preBookRoastDate?: string;
  /**
   * Set from an "Announcement:<text>" Shopify tag — a short, time-sensitive
   * line (a drop, a restock, a limited run) shown in a highlighted callout
   * right at the top of the product page, instead of being buried inside
   * the full description paragraph. Undefined for everything else.
   */
  announcement?: string;
  /**
   * Set from a "Tribute:<Song> — <Artist> (<Year>)" Shopify tag — every
   * Kruptos coffee is named after and roasted as a tribute to a song, and
   * this is the structured form of that (see src/lib/products/tribute.ts).
   * Drives the "Now Playing" tribute card on the product page. Undefined
   * for equipment/merch and for any coffee that hasn't been tagged yet.
   */
  tribute?: Tribute;
  priceRange: { minVariantPrice: Money; maxVariantPrice: Money };
  options: ProductOption[];
  variants: ProductVariant[];
};

export type CartLine = {
  id: string; // line id (variant id for demo cart)
  variantId: string;
  productHandle: string;
  title: string;
  variantTitle: string;
  price: Money;
  accent: string;
  quantity: number;
  /** Carried over from the variant when it's a rental — see ProductVariant. */
  rentalDeposit?: Money;
  rentalPeriod?: "week" | "month";
};
