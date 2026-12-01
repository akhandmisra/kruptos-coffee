import { getAllProducts } from "@/lib/products";
import { ProductGrid } from "@/components/product-grid";
import { EQUIPMENT_CATEGORIES } from "@/lib/products/equipment-categories";
import Link from "next/link";

export const metadata = { title: "Shop — Kruptos Coffee Roasters" };

export default async function ShopPage({
  searchParams,
}: PageProps<"/shop">) {
  const { category, type } = await searchParams;
  const products = await getAllProducts();

  const byCategory =
    category === "merch"
      ? products.filter((p) => p.category === "merch")
      : category === "coffee"
      ? products.filter((p) => p.category === "coffee")
      : category === "equipment"
      ? products.filter((p) => p.category === "equipment")
      : products;

  // Equipment-only sub-filter (espresso machines / grinders / kettles /
  // brewing equipment / accessories), so the equipment tab isn't one
  // undifferentiated pile of 80+ products.
  const isEquipmentTab = category === "equipment";
  const filtered =
    isEquipmentTab && typeof type === "string"
      ? byCategory.filter((p) => p.equipmentCategory === type)
      : byCategory;

  const tabs = [
    { label: "All", value: undefined },
    { label: "Coffee", value: "coffee" },
    { label: "Equipment", value: "equipment" },
    { label: "Merch", value: "merch" },
  ];

  // Only show sub-tabs for equipment groups that actually have products,
  // so an empty bucket never renders a dead-end tab.
  const equipmentSubTabs = EQUIPMENT_CATEGORIES.filter((c) =>
    byCategory.some((p) => p.equipmentCategory === c.value)
  );

  return (
    <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
      <p className="font-mono text-xs uppercase tracking-[0.25em] text-crema">
        The Catalogue
      </p>
      <h1 className="mt-2 font-display text-5xl text-bone sm:text-6xl">Shop</h1>

      <div className="mt-8 flex flex-wrap gap-3">
        {tabs.map((tab) => {
          const isActive = category === tab.value || (!category && !tab.value);
          const href = tab.value ? `/shop?category=${tab.value}` : "/shop";
          return (
            <Link
              key={tab.label}
              href={href}
              className={`rounded-full border px-4 py-1.5 font-mono text-xs uppercase tracking-[0.2em] ${
                isActive
                  ? "border-crema bg-crema text-ink"
                  : "border-bone/20 text-bone-dim hover:border-bone/50 hover:text-bone"
              }`}
            >
              {tab.label}
            </Link>
          );
        })}
      </div>

      {isEquipmentTab && equipmentSubTabs.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2 border-t border-bone/10 pt-4">
          <Link
            href="/shop?category=equipment"
            className={`rounded-full border px-3.5 py-1 font-mono text-[11px] uppercase tracking-[0.18em] ${
              !type
                ? "border-crema/70 bg-crema/10 text-crema"
                : "border-bone/15 text-bone-dim/80 hover:border-bone/40 hover:text-bone"
            }`}
          >
            All Equipment
          </Link>
          {equipmentSubTabs.map((sub) => {
            const isActive = type === sub.value;
            return (
              <Link
                key={sub.value}
                href={`/shop?category=equipment&type=${sub.value}`}
                className={`rounded-full border px-3.5 py-1 font-mono text-[11px] uppercase tracking-[0.18em] ${
                  isActive
                    ? "border-crema/70 bg-crema/10 text-crema"
                    : "border-bone/15 text-bone-dim/80 hover:border-bone/40 hover:text-bone"
                }`}
              >
                {sub.label}
              </Link>
            );
          })}
        </div>
      )}

      <div className="mt-10">
        <ProductGrid products={filtered} />
      </div>
    </div>
  );
}
