export const site = {
  agentName: "Adnan",
  brokerage: "Sable Realty",
  city: "Sample City",
  phoneDisplay: "(000) 000-0000",
  phoneHref: "tel:+10000000000",
  email: "hello@example.com",
  license: "License # SAMPLE",
  description:
    "Adnan is a Sample City real estate agent at Sable Realty, helping people buy and sell homes.",
} as const;

export const listingsDatabaseMessage =
  "Listings will appear after the database is connected.";

export const navLinks = [
  { href: "/listings", label: "Listings" },
  { href: "/buy", label: "Buy" },
  { href: "/sell", label: "Sell" },
  { href: "/areas", label: "Areas" },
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

export const buttonCyan = `inline-flex min-h-12 items-center justify-center bg-cyan px-6 text-sm font-semibold tracking-[0.14em] text-navy uppercase ${focusRing}`;

export const buttonOnNavy = `inline-flex min-h-12 items-center justify-center border border-white px-6 text-sm font-semibold tracking-[0.14em] text-white uppercase ${focusRingOnNavy}`;

export const buttonLine = `inline-flex min-h-12 items-center justify-center border border-navy px-6 text-sm font-semibold tracking-[0.14em] text-navy uppercase ${focusRing}`;

export const fieldClass = `mt-2 w-full border border-line bg-white px-3 py-3 text-base text-ink ${focusRing}`;

export const labelClass =
  "text-xs font-medium tracking-[0.16em] text-navy uppercase";

export const eyebrowClass =
  "text-xs font-medium tracking-[0.22em] text-navy uppercase";

export const eyebrowOnNavyClass =
  "text-xs font-medium tracking-[0.22em] text-white uppercase";
