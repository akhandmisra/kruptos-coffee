// Single source of truth for the site's URL, contact details and shared SEO
// pieces (structured data), so every page and the sitemap agree.

export const siteUrl = "https://kruptoscoffee.com";
export const siteName = "Kruptos Coffee Roasters";
// Brewing Gadgets — Kruptos is their authorised dealer in Chhattisgarh.
export const BREWING_GADGETS_URL = "https://www.brewinggadgets.com";

export const defaultOgImage = "/images/estate-banner.jpg";

// Handle of the coffee that gets the big hero spotlight on the Shop page
// and the Coffee Beans landing page — change this when the current
// 1st-drop/flagship changes. Shared here so both pages always agree.
export const COFFEE_HERO_HANDLE = "paradise";

// Shopify's own hosted customer account pages (new-style, email-code login —
// already turned on for this store in Shopify admin). Anyone who's ever
// checked out can sign in here to see every past order, including pre-books,
// with zero extra backend work since Shopify already tracks all of that.
// This is separate from the 1DM membership check (src/lib/membership) —
// that one only verifies rental/discount eligibility, it was never meant to
// show order history. Not a Next.js route, so pages link to it with a plain
// <a>, not next/link. If the store's account URL ever changes (e.g. moving
// to a custom "account.kruptoscoffee.com" domain), update it only here.
export const ACCOUNT_URL = "https://shopify.com/85241725153/account";

// The single line that scrolls in the bold bar above the header on every
// page (see src/components/announcement-bar.tsx) — a Mokobara-style running
// ticker for whatever the current headline promo is. Swap this one string
// (and ANNOUNCEMENT_BAR_HREF below) when Paradise's second lot sells out or
// something else takes its spot; nothing else needs to change.
export const ANNOUNCEMENT_BAR_MESSAGE =
  "PARADISE — SECOND DROP: PRE-BOOKING LIVE  ▪  30 PACKETS ONLY  ▪  ROAST DATE TO BE ANNOUNCED";
export const ANNOUNCEMENT_BAR_HREF = "/products/paradise";

// Handles covered by the "First Order — 10% Off" automatic discount set up
// in Shopify (Discounts admin), scoped there to customers with 0 past
// orders — Shopify applies and shows it at checkout on its own, with no
// code needed for that part. This list only drives the heads-up note in
// the cart drawer/page below, so it stays in sync if the discount's
// product list ever changes. Each of these products also carries an
// "Announcement:" tag (see product page callout) advertising the same
// thing on its own page.
export const FIRST_ORDER_DISCOUNT_HANDLES = [
  "stairway-to-heaven",
  "little-wing",
  "thunderstruck",
];
export const FIRST_ORDER_DISCOUNT_NOTE =
  "First order? 10% off is applied automatically at checkout for new customers.";

export const contact = {
  phone: "+91 9179241042",
  phoneHref: "tel:+919179241042",
  whatsappHref: (text: string) => `https://wa.me/919179241042?text=${encodeURIComponent(text)}`,
  email: "hello@1dollarmoffee.com",
  cafesUrl: "https://www.1dm.coffee/locations",
};

export function organizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${siteUrl}/#organization`,
    name: siteName,
    alternateName: "Kruptos Coffee",
    url: siteUrl,
    logo: `${siteUrl}/apple-icon.png`,
    description:
      "Specialty coffee roastery from Chhattisgarh, India. Small-batch roasts with full traceability, coffee grown in Bastar, coffee machines, grinders and brewing equipment supplied to buy or rent (Hario, Timemore, Fellow, Comandante, Mahlkönig, Baratza and more; authorised Brewing Gadgets dealer in Chhattisgarh), and wholesale beans for cafes, hotels and offices.",
    areaServed: "IN",
    address: { "@type": "PostalAddress", addressRegion: "Chhattisgarh", addressCountry: "IN" },
    contactPoint: {
      "@type": "ContactPoint",
      telephone: contact.phone,
      email: contact.email,
      contactType: "sales",
      areaServed: "IN",
      availableLanguage: ["English", "Hindi"],
    },
    parentOrganization: { "@type": "Organization", name: "1DM", url: "https://www.1dm.coffee" },
    sameAs: ["https://www.1dm.coffee/kruptos"],
  };
}
