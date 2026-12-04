"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "@/context/cart-context";
import { ACCOUNT_URL } from "@/lib/site";

const NAV_LINKS = [
  { href: "/shop", label: "Shop" },
  { href: "/coffee-beans-raipur", label: "Coffee Beans" },
  { href: "/coffee-equipment-supplier", label: "Equipment" },
  { href: "/coffee-machine-rental", label: "Rent a Machine" },
  { href: "/wholesale", label: "Wholesale" },
  { href: "/contact", label: "Contact" },
];

function SearchIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="7" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  );
}

export function Header() {
  const { itemCount, openCart } = useCart();
  const router = useRouter();
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");

  function submitSearch(e: React.FormEvent) {
    e.preventDefault();
    const q = query.trim();
    if (!q) return;
    router.push(`/search?q=${encodeURIComponent(q)}`);
    setSearchOpen(false);
  }

  return (
    <header className="sticky top-0 z-40 border-b border-bone/10 bg-ink/90 backdrop-blur">
      {/* gap-6 is a floor, not the usual spacing — justify-between still
          pushes the logo and the trailing icons to the edges when there's
          room, but now that "Account" made the middle nav wider, this
          guarantees a real gap even when there's no leftover space left to
          share between the middle group and whatever comes after it. */}
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-5 py-4 sm:px-8">
        <Link href="/" className="flex items-baseline gap-2">
          <span className="font-display text-2xl tracking-wide text-bone sm:text-3xl">
            KRUPTOS
          </span>
          <span className="hidden font-mono text-[10px] uppercase tracking-[0.25em] text-crema sm:inline">
            Coffee Roasters
          </span>
        </Link>

        <nav className="hidden items-center gap-8 sm:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="font-mono text-xs uppercase tracking-[0.2em] text-bone-dim transition-colors hover:text-crema"
            >
              {link.label}
            </Link>
          ))}
          {/* Shopify's hosted account pages — order history for anyone who's
              checked out, separate from the 1DM membership check above. Kept
              inside this nav (not a separate flex sibling) so it gets the
              same gap-8 rhythm as the other links instead of whatever small
              leftover space justify-between happens to leave next to the
              icons that follow. */}
          <a
            href={ACCOUNT_URL}
            className="font-mono text-xs uppercase tracking-[0.2em] text-bone-dim transition-colors hover:text-crema"
          >
            Account
          </a>
        </nav>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setSearchOpen((v) => !v)}
            aria-label={searchOpen ? "Close search" : "Search coffee and equipment"}
            aria-expanded={searchOpen}
            className={`flex h-9 w-9 items-center justify-center rounded-full border transition-colors ${
              searchOpen
                ? "border-crema text-crema"
                : "border-bone/20 text-bone-dim hover:border-crema hover:text-crema"
            }`}
          >
            <SearchIcon />
          </button>

          <button
            onClick={openCart}
            aria-label="Open cart"
            className="group relative flex items-center gap-2 rounded-full border border-bone/20 px-4 py-2 font-mono text-xs uppercase tracking-[0.2em] text-bone transition-colors hover:border-crema hover:text-crema"
          >
            Cart
            {itemCount > 0 && (
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-crema font-mono text-[11px] font-bold text-ink">
                {itemCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {searchOpen && (
        <div className="border-t border-bone/10 px-5 py-3 sm:px-8">
          <form
            onSubmit={submitSearch}
            className="mx-auto flex max-w-6xl items-center gap-3"
          >
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              autoFocus
              placeholder="Search coffee or equipment — “grinder”, “Paradise”, “kettle”…"
              className="w-full rounded-full border border-bone/25 bg-transparent px-4 py-2 font-sans text-sm text-bone outline-none placeholder:text-bone-dim/60 focus:border-crema"
            />
            <button
              type="submit"
              className="whitespace-nowrap rounded-full bg-crema px-4 py-2 font-mono text-xs uppercase tracking-[0.2em] text-ink transition-opacity hover:opacity-90"
            >
              Search
            </button>
          </form>
        </div>
      )}

      <nav className="flex items-center gap-6 overflow-x-auto border-t border-bone/10 px-5 py-2 sm:hidden">
        {NAV_LINKS.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="whitespace-nowrap font-mono text-xs uppercase tracking-[0.2em] text-bone-dim hover:text-crema"
          >
            {link.label}
          </Link>
        ))}
        <a
          href={ACCOUNT_URL}
          className="whitespace-nowrap font-mono text-xs uppercase tracking-[0.2em] text-bone-dim hover:text-crema"
        >
          Account
        </a>
      </nav>
    </header>
  );
}
