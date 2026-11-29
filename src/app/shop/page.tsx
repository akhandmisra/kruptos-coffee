import { getAllProducts } from "@/lib/products";
import { ProductGrid } from "@/components/product-grid";
import { CoffeeHero } from "@/components/coffee-hero";
import Link from "next/link";

// Handle of the coffee that gets the big hero spot on the Coffee tab —
// change this when the current 1st-drop/flagship changes.
const COFFEE_HERO_HANDLE = "paradise";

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
  const { category } = await searchParams;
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
      ? products.filter((p) => p.category === "equipment")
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

      <div className="mt-10">
        {heroProduct && (
          <CoffeeHero product={heroProduct} badge="1st Drop · 30 Packets Only" />
        )}
        {(!heroProduct || gridProducts.length > 0) && (
          <ProductGrid products={gridProducts} />
        )}
      </div>
    </div>
  );
}
