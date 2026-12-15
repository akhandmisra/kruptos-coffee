import { getAllProducts } from "@/lib/products";
import { ProductGrid } from "@/components/product-grid";
import { CoffeeHero } from "@/components/coffee-hero";
import { COFFEE_HERO_HANDLE } from "@/lib/site";
import { EQUIPMENT_CATEGORIES } from "@/lib/products/equipment-categories";
import Link from "next/link";

// TEMP: while the catalog is intentionally limited to one current product,
// restrict the whole Shop page (every tab) down to just this handle —
// other products are untouched in Shopify and still work at their direct
// /products/<handle> link, they just don't show up in this listing. Set
// to null to bring the full catalog back into the Shop grid.
const SHOP_LIMITED_TO_HANDLE: string | null = null;

export const metadata = {
  title: "Shop Specialty Coffee Beans, Grinders & Brewing Gear",
  description:
    "Buy fresh-roasted specialty coffee beans online in India from Kruptos, plus grinders, drippers, kettles, scales and espresso machines — to buy outright or rent monthly.",
  alternates: { canonical: "/shop" },
};

export default async function ShopPage({
  searchParams,
}: PageProps<"/shop">) {
  const { category, type } = await searchParams;
  const equipmentType = category === "equipment" && typeof type === "string" ? type : undefined;
  const allProducts = await getAllProducts();
  const products = SHOP_LIMITED_TO_HANDLE
    ? allProducts.filter((p) => p.handle === SHOP_LIMITED_TO_HANDLE)
    : allProducts;
  const filtered =
    category === "merch"
      ? products.filter((p) => p.category === "merch")
      : category === "coffee"
      ? products.filter((p) => p.category === "coffee")
      : category === "equipment"
      ? products.filter(
          (p) =>
            p.category === "equipment" &&
            (!equipmentType || p.equipmentCategory === equipmentType)
        )
      : products;

  // The current 1st-drop/flagship gets a big spotlight above the grid on
  // the "All" tab and the Coffee tab — Equipment/Merch just show their
  // regular grid, unchanged.
  const heroProduct =
    category === "coffee" || !category
      ? filtered.find((p) => p.handle === COFFEE_HERO_HANDLE)
      : undefined;
  const gridProducts = heroProduct
    ? filtered.filter((p) => p.handle !== COFFEE_HERO_HANDLE)
    : filtered;

  const tabs = [
    { label: "All", value: undefined },
    { label: "Coffee", value: "coffee" },
    { label: "Equipment", value: "equipment" },
    { label: "Merch", value: "merch" },
  ];

  // Equipment sub-tabs — grinders, espresso machines, kettles, etc. Only
  // shown on the Equipment tab, and only for categories that actually have
  // a product in them, so narrowing never lands on a dead-end empty grid.
  const equipmentProducts = products.filter((p) => p.category === "equipment");
  const equipmentSubTabs =
    category === "equipment"
      ? EQUIPMENT_CATEGORIES.map((c) => ({
          ...c,
          count: equipmentProducts.filter((p) => p.equipmentCategory === c.value).length,
        })).filter((c) => c.count > 0)
      : [];

  return (
    <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
      <p className="font-mono text-xs uppercase tracking-[0.25em] text-crema">
        The Catalogue
      </p>
      <h1 className="mt-2 font-display text-5xl text-bone sm:text-6xl">Shop</h1>

      <div className="mt-8 flex gap-3">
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

      {equipmentSubTabs.length > 0 && (
        <div className="-mx-5 mt-4 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:px-0">
          <Link
            href="/shop?category=equipment"
            className={`shrink-0 rounded-full border px-3 py-1 font-mono text-[11px] uppercase tracking-[0.15em] ${
              !equipmentType
                ? "border-bone/40 text-bone"
                : "border-bone/10 text-slate hover:border-bone/30 hover:text-bone-dim"
            }`}
          >
            All equipment
          </Link>
          {equipmentSubTabs.map((sub) => {
            const isActive = equipmentType === sub.value;
            return (
              <Link
                key={sub.value}
                href={`/shop?category=equipment&type=${sub.value}`}
                className={`shrink-0 rounded-full border px-3 py-1 font-mono text-[11px] uppercase tracking-[0.15em] ${
                  isActive
                    ? "border-bone/40 text-bone"
                    : "border-bone/10 text-slate hover:border-bone/30 hover:text-bone-dim"
                }`}
              >
                {sub.label} <span className="text-slate">({sub.count})</span>
              </Link>
            );
          })}
        </div>
      )}

      <div className="mt-10">
        {heroProduct && (
          <CoffeeHero product={heroProduct} badge="2nd Drop · 30 Packets Only" />
        )}
        {(!heroProduct || gridProducts.length > 0) && (
          <ProductGrid products={gridProducts} />
        )}
      </div>
    </div>
  );
}
