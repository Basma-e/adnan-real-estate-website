import Image from "next/image";
import Link from "next/link";
import { isDevelopmentSite, type Listing } from "@/lib/listings";
import { formatCount, formatNumber, formatPrice, formatStatus } from "@/lib/format";
import { focusRing } from "@/lib/site";

export function isRenderableImage(src: string) {
  return (
    src.startsWith("/") ||
    src.startsWith("https://") ||
    src.startsWith("http://")
  );
}

export function ListingPhoto({
  src,
  alt,
  sizes,
  priority = false,
}: {
  src: string;
  alt: string;
  sizes: string;
  priority?: boolean;
}) {
  if (!src || !isRenderableImage(src)) {
    return (
      <div className="flex h-full items-center justify-center bg-mist px-4 text-center text-sm text-muted">
        Photo coming soon
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      className="object-cover object-top"
    />
  );
}

const lotSizePattern = /(\d[\d,]*)\s*m²/;

export function lotSizeFromDescription(description: string) {
  const match = description.match(lotSizePattern);
  return match ? `${match[1]} m²` : null;
}

export function bathsWereSpecified(description: string) {
  return !/baths were not specified/i.test(description);
}

export function listingSummary(listing: Listing) {
  if (isDevelopmentSite(listing)) {
    const lot = lotSizeFromDescription(listing.description);
    return lot ? `${lot} lot` : "Development site";
  }

  const parts = [`${formatCount(listing.beds)} bd`];
  if (bathsWereSpecified(listing.description)) {
    parts.push(`${formatCount(listing.baths)} ba`);
  }
  if (listing.sqft > 0) {
    parts.push(`${formatNumber(listing.sqft)} sqft`);
  }
  return parts.join(" · ");
}

export function listingFactItems(listing: Listing) {
  if (isDevelopmentSite(listing)) {
    return [
      {
        label: "Lot",
        value: lotSizeFromDescription(listing.description) ?? "Development site",
      },
      { label: "Status", value: formatStatus(listing.status) },
    ];
  }

  return [
    { label: "Beds", value: formatCount(listing.beds) },
    {
      label: "Baths",
      value: bathsWereSpecified(listing.description)
        ? formatCount(listing.baths)
        : "Not specified",
    },
    {
      label: "Square feet",
      value: listing.sqft > 0 ? formatNumber(listing.sqft) : "Not specified",
    },
    { label: "Status", value: formatStatus(listing.status) },
  ];
}

function cardPlace(listing: Listing) {
  const region = [listing.city, listing.state].filter(Boolean).join(", ");
  const street = listing.address.trim();
  if (!street || street.toLowerCase() === listing.city.trim().toLowerCase()) {
    return region;
  }
  return region ? `${street} · ${region}` : street;
}

export function ListingCard({ listing }: { listing: Listing }) {
  const place = cardPlace(listing);

  return (
    <article className="h-full bg-white">
      <Link
        href={`/listings/${listing.slug}`}
        className={`flex h-full flex-col border border-line ${focusRing}`}
      >
        <span className="block h-0.5 bg-cyan" aria-hidden="true" />
        <span className="relative block aspect-[4/3] bg-mist">
          <ListingPhoto
            src={listing.imageUrl}
            alt={place ? `${listing.title} in ${place}` : listing.title}
            sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw"
          />
        </span>
        <span className="flex flex-1 flex-col gap-2 p-5">
          <span className="text-xs font-medium tracking-[0.18em] text-navy uppercase">
            {formatStatus(listing.status)}
          </span>
          <span className="text-xl font-medium tracking-tight text-navy">
            {listing.title}
          </span>
          <span className="text-lg text-ink">{formatPrice(listing.price)}</span>
          {place ? <span className="text-sm text-muted">{place}</span> : null}
          <span className="mt-auto pt-3 text-sm text-ink">{listingSummary(listing)}</span>
        </span>
      </Link>
    </article>
  );
}
