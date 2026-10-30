import Image from "next/image";
import Link from "next/link";
import type { Listing } from "@/lib/listings";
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
      className="object-cover"
    />
  );
}

export function ListingCard({ listing }: { listing: Listing }) {
  const location = [listing.city, listing.state].filter(Boolean).join(", ");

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
            alt={`${listing.title} at ${listing.address}, ${location}`}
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
          <span className="text-sm text-muted">
            {listing.address}
            {location ? ` · ${location}` : ""}
          </span>
          <span className="mt-auto pt-3 text-sm text-ink">
            {formatCount(listing.beds)} bd · {formatCount(listing.baths)} ba ·{" "}
            {formatNumber(listing.sqft)} sqft
          </span>
        </span>
      </Link>
    </article>
  );
}
