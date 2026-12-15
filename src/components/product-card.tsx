import Link from "next/link";
import { Product } from "@/lib/products/types";
import { ProductSleeve } from "./product-sleeve";
import { formatMoney } from "@/lib/format";

export function ProductCard({ product }: { product: Product }) {
  const buyVariant = product.variants.find((v) =>
    v.selectedOptions.some((o) => o.name === "Type" && o.value === "Buy")
  );
  const rentVariant = product.variants.find((v) =>
    v.selectedOptions.some((o) => o.name === "Type" && o.value === "Rent")
  );

  return (
    <Link
      href={`/products/${product.handle}`}
      className="group block transition-transform duration-300 ease-out hover:-translate-y-1"
    >
      <div className="relative transition-shadow duration-300 group-hover:shadow-[0_18px_28px_-16px_rgba(0,0,0,0.6)]">
        {/* A thin "spine" along the left edge — the one detail that reads as
            a sleeve standing in a crate rather than a flat product photo. */}
        <div className="absolute inset-y-0 -left-1.5 w-1.5 rounded-sm bg-ink-raised" aria-hidden />
        <ProductSleeve
          title={product.title}
          accent={product.accent}
          category={product.category}
          equipmentCategory={product.equipmentCategory}
          image={product.image}
        />
      </div>
      <div className="mt-4 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="font-sans text-base font-semibold text-bone group-hover:text-crema">
            {product.title}
          </h3>
          <p className="mt-1 line-clamp-2 font-sans text-sm text-bone-dim">
            {product.tagline}
          </p>
          {product.tribute && (
            <p className="mt-1.5 truncate font-mono text-[11px] uppercase tracking-[0.1em] text-slate">
              ♪ {product.tribute.song} — {product.tribute.artist}
            </p>
          )}
        </div>
        {product.category === "equipment" && buyVariant ? (
          <div className="whitespace-nowrap text-right">
            <span className="block font-mono text-sm text-crema">
              {formatMoney(buyVariant.price.amount, buyVariant.price.currencyCode)}
            </span>
            {rentVariant && (
              <span className="block font-mono text-[11px] text-bone-dim">
                or {formatMoney(rentVariant.price.amount, rentVariant.price.currencyCode)}/mo
              </span>
            )}
          </div>
        ) : (
          <span className="whitespace-nowrap font-mono text-sm text-crema">
            {formatMoney(
              product.priceRange.minVariantPrice.amount,
              product.priceRange.minVariantPrice.currencyCode
            )}
          </span>
        )}
      </div>
    </Link>
  );
}
