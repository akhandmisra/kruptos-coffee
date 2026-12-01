import Image from "next/image";
import Link from "next/link";
import { getAllProducts } from "@/lib/products";
import { ProductGrid } from "@/components/product-grid";
import { formatMoney } from "@/lib/format";

export const metadata = { alternates: { canonical: "/" } };

// Handle of the current limited drop to spotlight on the homepage. Set to
// null once there's nothing this exclusive to call out.
const LAUNCH_SPOTLIGHT_HANDLE = "paradise";

export default async function HomePage() {
  const products = await getAllProducts();
  const launch = LAUNCH_SPOTLIGHT_HANDLE
    ? products.find((p) => p.handle === LAUNCH_SPOTLIGHT_HANDLE)
    : undefined;
  // Excluded from "Now Playing" below so it isn't shown twice — it already
  // gets the big spotlight.
  const featured = products
    .filter((p) => p.category === "coffee" && p.handle !== LAUNCH_SPOTLIGHT_HANDLE)
    .slice(0, 3);
  const gear = products.filter((p) => p.category === "equipment").slice(0, 3);

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-bone/10">
        <div className="absolute inset-0 z-0">
          <video
            className="h-full w-full object-cover"
            autoPlay
            muted
            loop
            playsInline
            poster="/images/estate-journey-poster.jpg"
          >
            <source src="/videos/estate-journey.webm" type="video/webm" />
            <source src="/videos/estate-journey.mp4" type="video/mp4" />
          </video>
          <div className="absolute inset-0 bg-ink/70" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-ink/10" />
        </div>
        <div className="relative z-10 mx-auto max-w-6xl px-5 py-24 sm:px-8 sm:py-32">
          <p className="animate-in font-mono text-xs uppercase tracking-[0.3em] text-crema">
            Chhattisgarh&apos;s First Specialty Roastery
          </p>
          <h1
            className="animate-in mt-4 font-display text-6xl leading-[0.85] text-bone sm:text-8xl md:text-9xl"
            style={{ animationDelay: "80ms" }}
          >
            COFFEE,
            <br />
            PRESSED LIKE
            <br />
            A RECORD.
          </h1>
          <p
            className="animate-in mt-6 max-w-lg font-sans text-base text-bone-dim sm:text-lg"
            style={{ animationDelay: "160ms" }}
          >
            Every Kruptos roast ships with a QR code straight to the playlist
            we roasted it to. Micro-lots sourced direct from planters across
            India and beyond, fully traceable, hand-processed, hand-roasted.
          </p>
          <div
            className="animate-in mt-8 flex flex-wrap gap-4"
            style={{ animationDelay: "220ms" }}
          >
            <Link
              href="/shop"
              className="rounded-full bg-crema px-6 py-3 font-mono text-xs uppercase tracking-[0.25em] text-ink hover:opacity-90"
            >
              Shop the roasts
            </Link>
            <Link
              href="/about"
              className="rounded-full border border-bone/25 px-6 py-3 font-mono text-xs uppercase tracking-[0.25em] text-bone hover:border-crema hover:text-crema"
            >
              The Genesis
            </Link>
          </div>
        </div>
      </section>

      {/* Launch spotlight */}
      {launch && (
        <section className="border-b border-bone/10 bg-ink-raised">
          <div className="mx-auto grid max-w-6xl gap-10 px-5 py-20 sm:grid-cols-2 sm:px-8 sm:py-24">
            <div
              className="relative aspect-square overflow-hidden rounded-sm sm:aspect-auto sm:min-h-[420px]"
              style={{ background: launch.accent }}
            >
              {launch.image ? (
                <Image
                  src={launch.image.url}
                  alt={launch.image.alt}
                  fill
                  sizes="(min-width: 640px) 50vw, 100vw"
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center p-10 text-center">
                  <span className="font-display text-5xl leading-[0.9] text-ink/85">
                    {launch.title}
                  </span>
                </div>
              )}
            </div>

            <div className="flex flex-col justify-center gap-5">
              <p className="font-mono text-xs uppercase tracking-[0.25em] text-rust">
                The 1st Drop · Strictly 30 Packets
              </p>
              <h2 className="font-display text-5xl leading-[0.9] text-bone sm:text-6xl">
                {launch.title}.
              </h2>
              <p className="max-w-md font-sans text-base text-bone-dim sm:text-lg">
                A Coldplay tribute and Kruptos&apos;s first exclusive
                competition lot — an 86.25-cup, 100% Arabica Selection 13
                from Mooleh Manay Estate, Coorg, natural process with
                carbonic maceration, roasted light. Strawberry, guava, melon
                and lychee up front; cranberry and bubblegum as it cools.
              </p>
              <p className="max-w-md font-sans text-sm text-bone-dim">
                This is the rarest thing we&apos;ve ever bagged — thirty
                packets, 250&nbsp;g whole beans only. Once they&apos;re gone,
                the next drop opens as a waitlist, first come, first served.
              </p>
              <div className="mt-2 flex items-center gap-5">
                <span className="font-mono text-lg text-bone">
                  {formatMoney(
                    launch.priceRange.minVariantPrice.amount,
                    launch.priceRange.minVariantPrice.currencyCode
                  )}
                </span>
                <Link
                  href={`/products/${launch.handle}`}
                  className="rounded-full bg-crema px-6 py-3 font-mono text-xs uppercase tracking-[0.25em] text-ink hover:opacity-90"
                >
                  Shop {launch.title}
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Featured roasts */}
      <section className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
        <div className="mb-10 flex items-end justify-between">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.25em] text-crema">
              The Debut Drops
            </p>
            <h2 className="mt-2 font-display text-4xl text-bone sm:text-5xl">
              Now Playing
            </h2>
          </div>
          <Link
            href="/shop"
            className="hidden font-mono text-xs uppercase tracking-[0.2em] text-bone-dim hover:text-crema sm:block"
          >
            View all →
          </Link>
        </div>
        <ProductGrid products={featured} />
      </section>

      {/* Pairing note */}
      <section className="border-y border-bone/10 bg-ink-raised">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-20 sm:grid-cols-2 sm:px-8">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.25em] text-crema">
              Side A / Side B
            </p>
            <h2 className="mt-2 font-display text-4xl text-bone sm:text-5xl">
              A playlist in every bag.
            </h2>
          </div>
          <p className="self-center font-sans text-base text-bone-dim sm:text-lg">
            Five years of R&amp;D, direct training with the Coffee Board of
            India, and a habit of pairing every roast profile with the music
            we drank it to while dialling it in. Scan the code on the bag,
            press play, brew.
          </p>
        </div>
      </section>

      {/* Equipment & Tools */}
      {gear.length > 0 && (
        <section className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
          <div className="mb-10 flex items-end justify-between">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.25em] text-crema">
                Buy Or Rent
              </p>
              <h2 className="mt-2 font-display text-4xl text-bone sm:text-5xl">
                Equipment &amp; Tools
              </h2>
              <p className="mt-3 max-w-md font-sans text-sm text-bone-dim">
                Everything to brew like the bar does — own it outright, or
                rent it monthly with a refundable deposit while you figure
                out what you like.{" "}
                <Link href="/coffee-machine-rental" className="text-crema underline">
                  Coffee machines on rent in Raipur →
                </Link>{" "}
                <Link href="/espresso-machines-chhattisgarh" className="text-crema underline">
                  Espresso machines →
                </Link>
              </p>
            </div>
            <Link
              href="/coffee-equipment-supplier"
              className="hidden font-mono text-xs uppercase tracking-[0.2em] text-bone-dim hover:text-crema sm:block"
            >
              View all →
            </Link>
          </div>
          <ProductGrid products={gear} />
        </section>
      )}

      {/* Wholesale + Visit */}
      <section className="mx-auto grid max-w-6xl gap-6 px-5 py-20 sm:grid-cols-2 sm:px-8">
        <div className="rounded-sm border border-bone/10 bg-ink-raised p-8 sm:p-10">
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-crema">For Cafes, Hotels &amp; Offices</p>
          <h2 className="mt-2 font-display text-3xl text-bone sm:text-4xl">Wholesale specialty coffee.</h2>
          <p className="mt-3 max-w-xl font-sans text-sm text-bone-dim">
            Fresh roasts, recipes, barista training and equipment on rent — for your menu.
          </p>
          <Link
            href="/wholesale"
            className="mt-6 inline-block rounded-full bg-crema px-6 py-3 font-mono text-xs uppercase tracking-[0.25em] text-ink hover:opacity-90"
          >
            Get wholesale pricing
          </Link>
        </div>
        <div className="rounded-sm border border-bone/10 bg-ink-raised p-8 sm:p-10">
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-crema">Also Pouring At</p>
          <h2 className="mt-2 font-display text-3xl text-bone sm:text-4xl">1DM cafes in Raipur, Bhilai &amp; Bilaspur.</h2>
          <p className="mt-3 max-w-xl font-sans text-sm text-bone-dim">
            Can&apos;t wait for shipping? Kruptos roasts are on the bar at every 1DM specialty coffee cafe.
          </p>
          <a
            href="https://www.1dm.coffee/locations"
            className="mt-6 inline-block rounded-full border border-bone/25 px-6 py-3 font-mono text-xs uppercase tracking-[0.25em] text-bone hover:border-crema hover:text-crema"
          >
            Find a 1DM cafe
          </a>
        </div>
      </section>
    </div>
  );
}
