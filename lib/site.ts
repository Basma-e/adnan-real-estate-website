export const site = {
  agentName: "Adnan Shaben",
  agentShortName: "Adnan",
  credentials: "B.Com., REALTOR®",
  brokerage: "Sable Realty",
  brokerageAddress: "102, 10350 124 St NW, Edmonton, AB T5N 3V9",
  city: "Edmonton",
  market: "North Edmonton, Alberta",
  phoneDisplay: "780-405-0030",
  phoneHref: "tel:+17804050030",
  email: "adnan@sablerealty.ca",
  instagram: "https://www.instagram.com/adnanshaben",
  facebook: "https://www.facebook.com/share/1CFRWvSPF8/",
  tagline: "Helping you buy, sell, and invest with confidence.",
  bio: "Hi, I’m Adnan Shaben. I’ve been a licensed REALTOR® with Sable Realty since 2021, and I hold a Bachelor of Commerce in Marketing and Finance. Whether you’re buying your first home, selling or investing, I’m here to help you make a confident move, with honest advice every step of the way.",
  description:
    "Adnan Shaben, B.Com., REALTOR® at Sable Realty. Helping you buy, sell, and invest with confidence in North Edmonton, Alberta.",
} as const;

export const listingsDatabaseMessage =
  "Listings will appear after the database is connected.";

export const navLinks = [
  { href: "/homes", label: "Search homes" },
  { href: "/listings", label: "My listings" },
  { href: "/buy", label: "Buy" },
  { href: "/sell", label: "Sell" },
  { href: "/areas", label: "Neighbourhoods" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
] as const;

export function getSiteUrl() {
  const value = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!value) return "http://localhost:3000";
  return value.replace(/\/$/, "");
}

export function getMetadataBase() {
  try {
    return new URL(getSiteUrl());
  } catch {
    return new URL("http://localhost:3000");
  }
}

export const shell = "mx-auto w-full max-w-6xl px-6 sm:px-10 lg:px-16";

export const focusRing =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy";

export const focusRingOnNavy =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

export const buttonCyan = `btn-lift inline-flex min-h-12 items-center justify-center rounded-full bg-navy px-7 font-heading text-sm font-bold text-white ${focusRing}`;

export const buttonOnNavy = `btn-lift inline-flex min-h-12 items-center justify-center rounded-full border-2 border-gold px-7 font-heading text-sm font-bold text-white ${focusRingOnNavy}`;

export const buttonLine = `btn-lift inline-flex min-h-12 items-center justify-center rounded-full border-2 border-gold px-7 font-heading text-sm font-bold text-navy ${focusRing}`;

export const fieldClass = `mt-2 w-full rounded-2xl border border-line bg-white px-4 py-3 text-base text-ink ${focusRing}`;

export const labelClass =
  "text-xs font-medium tracking-[0.16em] text-navy uppercase";

export const eyebrowClass =
  "text-xs font-medium tracking-[0.22em] text-navy uppercase";

export const eyebrowOnNavyClass =
  "text-xs font-medium tracking-[0.22em] text-white uppercase";
