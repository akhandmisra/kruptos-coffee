import Link from "next/link";
import { getAllProducts } from "@/lib/products";
import { ProductGrid } from "@/components/product-grid";
import { searchProducts } from "@/lib/products/search";
import { siteUrl } from "@/lib/site";

export const metadata = {
  title: "Search Coffee & Equipment",
  description:
    "Search Kruptos Coffee Roasters' full catalogue — specialty coffee beans, grinders, kettles, espresso machines and brewing equipment.",
  alternates: { canonical: "/search" },
  robots: { index: false }, // a results page is for the visitor, not for Google
};

export default async function SearchPage({
  searchParams,
}: PageProps<"/search">) {
  const { q: qParam } = await searchParams;
  const q = (Array.isArray(qParam) ? qParam[0] : qParam ?? "").trim();

  const allProducts = await getAllProducts();
  const results = searchProducts(allProducts, q);

  return (
    <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
      <p className="font-mono text-xs uppercase tracking-[0.25em] text-crema">Search</p>
      <h1 className="mt-2 font-display text-5xl text-bone sm:text-6xl">
        {q ? `Results for “${q}”` : "Search the catalogue"}
      </h1>

      {/* Same search box as the header dropdown, so landing here directly
          (a shared link, or JS-disabled fallback) still lets you search —
          this form works with no client JS since it's a plain GET. */}
      <form action="/search" method="GET" className="mt-8 flex max-w-lg gap-3">
        <input
          type="search"
          name="q"
          defaultValue={q}
          autoFocus={!q}
          placeholder="Coffee, grinder, kettle…"
          className="w-full rounded-full border border-bone/25 bg-transparent px-5 py-3 font-sans text-sm text-bone outline-none placeholder:text-bone-dim/60 focus:border-crema"
        />
        <button
          type="submit"
          className="whitespace-nowrap rounded-full bg-crema px-6 py-3 font-mono text-xs uppercase tracking-[0.2em] text-ink transition-opacity hover:opacity-90"
        >
          Search
        </button>
      </form>

      <div className="mt-12">
        {!q && (
          <p className="font-sans text-sm text-bone-dim">
            Search across every coffee and every piece of equipment we carry —
            by name, origin, tasting notes, or what it is (try "grinder" or
            "kettle").
          </p>
        )}

        {q && results.length === 0 && (
          <p className="font-sans text-sm text-bone-dim">
            Nothing matched “{q}”. Try a shorter word, or{" "}
            <Link
              href="/shop"
              className="underline decoration-dotted underline-offset-4 hover:text-crema"
            >
              browse the full shop
            </Link>
            .
          </p>
        )}

        {results.length > 0 && (
          <>
            <p className="font-sans text-xs text-bone-dim">
              {results.length} {results.length === 1 ? "result" : "results"}
            </p>
            <div className="mt-6">
              <ProductGrid products={results} />
            </div>
          </>
        )}
      </div>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "SearchResultsPage",
            url: `${siteUrl}/search${q ? `?q=${encodeURIComponent(q)}` : ""}`,
          }),
        }}
      />
    </div>
  );
}
