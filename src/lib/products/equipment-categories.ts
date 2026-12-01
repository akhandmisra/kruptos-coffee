import { EquipmentCategory } from "./types";

/**
 * Display config for the equipment sub-tabs on /shop?category=equipment,
 * in the order they should appear. `label` is the tab text; `shortLabel` is
 * the compact tag shown on the product sleeve (ProductSleeve).
 */
export const EQUIPMENT_CATEGORIES: {
  value: EquipmentCategory;
  label: string;
  shortLabel: string;
}[] = [
  { value: "espresso-machine", label: "Espresso Machines", shortLabel: "Espresso Machine" },
  { value: "grinder", label: "Grinders", shortLabel: "Grinder" },
  { value: "kettle", label: "Kettles", shortLabel: "Kettle" },
  { value: "brewing-equipment", label: "Brewing Equipment", shortLabel: "Brewing Kit" },
  { value: "accessories", label: "Accessories", shortLabel: "Accessory" },
];

/**
 * Maps a Shopify product's `productType` string to one of our five
 * equipment sub-categories. Matches loosely (case-insensitive substring)
 * so near-variants of the expected productType strings ("Espresso Machine",
 * "Coffee Grinder", "Kettle", "Accessories", "Brewing Equipment") still land
 * in the right bucket instead of silently falling through. Anything that
 * doesn't match a more specific bucket falls back to "brewing-equipment" —
 * the catch-all for drippers, presses, and servers, which is also Shopify's
 * literal productType string for that bucket today.
 */
export function equipmentCategoryFromProductType(
  productType: string | null | undefined
): EquipmentCategory {
  const t = (productType ?? "").toLowerCase();
  if (t.includes("espresso machine")) return "espresso-machine";
  if (t.includes("grinder")) return "grinder";
  if (t.includes("kettle")) return "kettle";
  if (t.includes("accessor")) return "accessories";
  return "brewing-equipment";
}
