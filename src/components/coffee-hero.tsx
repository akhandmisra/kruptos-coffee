import Image from "next/image";
import Link from "next/link";
import { Product } from "@/lib/products/types";
import { formatMoney } from "@/lib/format";

/**
 * Big spotlight card for the Coffee tab's current flagship/limited drop —
 * sits above the regular grid so the Coffee tab opens with one coffee's
 * actual story (origin, process, notes) instead of a wall of cards. The
 * featured product itself is picked in src/app/shop/page.tsx; this
 * component just renders whichever one it's handed.
 */
export function CoffeeHero({
  product,
  badge,
}: {
  product: Product;
  /** Short eyebrow line, e.g. a limited-drop callout. Optional. */
  badge?: string;
}) {
  const ink = product.image ? "#F5F1E8" : undefined;

  return (
    <section className="mb-14 overflow-hidden rounded-sm border border-bone/10 bg-ink-raised">
      <div className="grid sm:grid-cols-2">
        <div
          className="relative aspect-square sm:aspect-auto sm:min-h-[420px]"
          style={{ background: product.accent }}
        >
          {product.image ? (
            <Image
              src={product.image.url}
              alt={product.image.alt}
              fill
              sizes="(min-width: 640px) 50vw, 100vw"
              className="object-cover"
              priority
            />
          ) : (
            <div className="flex h-full items-center justify-center p-10 text-center">
              <span className="font-display text-4xl leading-[0.95] text-ink/85">
                {product.title}
              </span>
            </div>
          )}
        </div>

        <div className="flex flex-col justify-center gap-5 p-8 sm:p-12">
          {badge && (
            <span className="font-mono text-xs uppercase tracking-[0.25em] text-rust">
              {badge}
            </span>
          )}
          <h2
            className="font-display text-4xl leading-[0.95] text-bone sm:text-5xl"
            style={ink ? { color: ink } : undefined}
          >
            {product.title}
          </h2>
          {product.tribute && (
            <p className="-mt-2 font-mono text-xs uppercase tracking-[0.15em] text-slate">
              ♪ A tribute to &ldquo;{product.tribute.song}&rdquo; — {product.tribute.artist}
            </p>
          )}
          <p className="max-w-sm font-sans text-sm text-bone-dim">
            {product.tagline}
          </p>

          <dl className="grid grid-cols-2 gap-x-6 gap-y-3 font-mono text-[11px] uppercase tracking-[0.15em] text-bone-dim">
            <div>
              <dt className="text-crema">Origin</dt>
              <dd className="mt-1 normal-case tracking-normal text-bone">
                {product.specs.origin}
              </dd>
            </div>
            <div>
              <dt className="text-crema">Notes</dt>
              <dd className="mt-1 normal-case tracking-normal text-bone">
                {product.specs.notes}
              </dd>
            </div>
          </dl>

          <div className="mt-2 flex items-center gap-5">
            <span className="font-mono text-lg text-bone">
              {formatMoney(
                product.priceRange.minVariantPrice.amount,
                product.priceRange.minVariantPrice.currencyCode
              )}
            </span>
            <Link
              href={`/products/${product.handle}`}
              className="rounded-full bg-crema px-6 py-2.5 font-mono text-xs uppercase tracking-[0.25em] text-ink transition-opacity hover:opacity-90"
            >
              Shop {product.title}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
