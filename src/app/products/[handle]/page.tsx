import { notFound } from "next/navigation";
import { getAllProducts, getProduct } from "@/lib/products";
import { ProductSleeve } from "@/components/product-sleeve";
import { AddToCart } from "@/components/add-to-cart";
import { TributePlayer } from "@/components/tribute-player";
import { getVerifiedMember, isRentalEnabled } from "@/lib/membership/session";
import { siteUrl } from "@/lib/site";
import { findTributeTrack } from "@/lib/spotify";

export async function generateStaticParams() {
  const products = await getAllProducts();
  return products.map((p) => ({ handle: p.handle }));
}

export async function generateMetadata({
  params,
}: PageProps<"/products/[handle]">) {
  const { handle } = await params;
  const product = await getProduct(handle);
  if (!product) return { title: "Not found" };
  const kind = product.category === "coffee" ? "Specialty Coffee Beans" : product.category === "equipment" ? "Buy or Rent" : "Merch";
  const desc = (product.description || product.tagline).replace(/\s+/g, " ").trim().slice(0, 155);
  return {
    title: `${product.title} — ${kind}`,
    description: desc,
    alternates: { canonical: `/products/${product.handle}` },
    openGraph: {
      title: `${product.title} | Kruptos Coffee Roasters`,
      description: desc,
      url: `/products/${product.handle}`,
      images: product.image ? [product.image.url] : undefined,
    },
  };
}

export default async function ProductPage({
  params,
}: PageProps<"/products/[handle]">) {
  const { handle } = await params;
  const product = await getProduct(handle);

  if (!product) notFound();

  // Server-side so the API credentials never reach the browser — resolves
  // to null (hiding the embed, not the card) whenever Spotify isn't
  // configured yet or the lookup comes up empty. See src/lib/spotify.ts.
  const tributeTrack =
    product.category === "coffee" && product.tribute
      ? await findTributeTrack(product.tribute.song, product.tribute.artist)
      : null;

  const specEntries =
    product.category === "coffee"
      ? [
          ["Origin", product.specs.origin],
          ["Process", product.specs.process],
          ["Roast", product.specs.roast],
          ["Tasting Notes", product.specs.notes],
        ]
      : product.category === "equipment"
      ? [
          ["Material", product.specs.origin],
          ["Compatible Brew", product.specs.process],
          ["Capacity", product.specs.roast],
          ["Care", product.specs.notes],
        ]
      : [];

  // Merchant-listing friendly: a single Offer at the lowest "Buy" price (rent
  // variants are monthly prices, not purchase prices), and the real maker as
  // brand for equipment.
  const buyVariants = product.variants.filter(
    (v) => !v.selectedOptions.some((o) => o.name === "Type" && o.value === "Rent")
  );
  const priced = (buyVariants.length ? buyVariants : product.variants)
    .slice()
    .sort((a, b) => Number(a.price.amount) - Number(b.price.amount));
  const lowest = priced[0];
  const EQUIPMENT_BRANDS = [
    "Hario", "Timemore", "Fellow", "Comandante", "Mahlkönig", "Baratza", "DF64", "Meraki", "xBloom",
    "AeroPress", "Aeropress", "Brewista", "Flair", "Origami", "UFO", "Chemex", "Kalita", "Sibarist", "Subminimal", "Omni",
  ];
  const equipmentBrand = EQUIPMENT_BRANDS.find((b) => product.title.toLowerCase().includes(b.toLowerCase()));
  const brandName =
    product.category === "coffee" ? "Kruptos Coffee Roasters" : equipmentBrand ?? "Kruptos Coffee Roasters";

  const productSchema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: product.description || product.tagline,
    url: `${siteUrl}/products/${product.handle}`,
    image: product.image ? [product.image.url] : [`${siteUrl}/images/estate-banner.jpg`],
    brand: { "@type": "Brand", name: brandName },
    category: product.category === "coffee" ? "Coffee beans" : product.category === "equipment" ? "Coffee equipment" : "Merchandise",
    offers: {
      "@type": "Offer",
      url: `${siteUrl}/products/${product.handle}`,
      priceCurrency: (lowest ?? { price: product.priceRange.minVariantPrice }).price.currencyCode,
      price: (lowest ?? { price: product.priceRange.minVariantPrice }).price.amount,
      itemCondition: "https://schema.org/NewCondition",
      availability: !product.variants.some((v) => v.availableForSale)
        ? "https://schema.org/OutOfStock"
        : product.variants.some((v) => v.availableForSale && !v.currentlyNotInStock)
        ? "https://schema.org/InStock"
        : "https://schema.org/BackOrder",
      seller: { "@id": `${siteUrl}/#organization` },
    },
  };

  return (
    <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }} />
      <div className="grid gap-12 sm:grid-cols-2">
        <div className="sm:sticky sm:top-24 sm:self-start">
          <ProductSleeve
            title={product.title}
            accent={product.accent}
            category={product.category}
            equipmentCategory={product.equipmentCategory}
            image={product.image}
          />
        </div>

        <div>
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-crema">
            {product.category === "coffee"
              ? "Now Playing"
              : product.category === "equipment"
              ? "Equipment & Tools"
              : "Merch"}
          </p>
          <h1 className="mt-2 font-display text-5xl text-bone sm:text-6xl">
            {product.title}
          </h1>
          <p className="mt-3 font-sans text-base text-bone-dim">
            {product.tagline}
          </p>

          {product.announcement && (
            <div className="mt-6 rounded-lg border border-crema/40 bg-crema/10 px-4 py-3">
              <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-crema">
                Live Update
              </p>
              <p className="mt-1 font-sans text-sm font-semibold text-bone">
                {product.announcement}
              </p>
            </div>
          )}

          {product.tribute && (
            <TributePlayer
              tribute={product.tribute}
              accent={product.accent}
              trackId={tributeTrack?.id ?? null}
            />
          )}

          <div className="mt-8 space-y-2 whitespace-pre-line font-sans text-sm leading-relaxed text-bone-dim">
            {product.description}
          </div>

          {specEntries.length > 0 && (
            <dl className="mt-8 grid grid-cols-2 gap-x-4 gap-y-3 border-y border-bone/10 py-6 font-mono text-xs">
              {specEntries.map(([label, value]) => (
                <div key={label}>
                  <dt className="uppercase tracking-[0.2em] text-slate">
                    {label}
                  </dt>
                  <dd className="mt-1 text-bone">{value}</dd>
                </div>
              ))}
            </dl>
          )}

          <div className="mt-8">
            <AddToCart product={product} />
          </div>
        </div>
      </div>
    </div>
  );
}
