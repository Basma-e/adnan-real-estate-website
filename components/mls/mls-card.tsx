/* eslint-disable @next/next/no-img-element -- DDF® photos are hot-linked from CREA's CDN as CREA recommends */
import Link from "next/link";
import { formatNumber, formatPrice } from "@/lib/format";
import type { MlsListing } from "@/lib/mls/queries";
import { focusRing } from "@/lib/site";

export function mlsFacts(listing: Pick<MlsListing, "beds" | "baths" | "halfBaths" | "sqft">) {
  const parts: string[] = [];
  if (listing.beds) parts.push(`${listing.beds} bd`);
  if (listing.baths || listing.halfBaths) {
    parts.push(
      `${listing.baths}${listing.halfBaths ? `.${listing.halfBaths > 1 ? listing.halfBaths : 5}` : ""} ba`,
    );
  }
  if (listing.sqft) parts.push(`${formatNumber(listing.sqft)} sqft`);
  return parts.join(" · ");
}

export function isNewListing(listing: Pick<MlsListing, "listedAt">) {
  return listing.listedAt
    ? Date.now() - new Date(listing.listedAt).getTime() < 7 * 86_400_000
    : false;
}

export function MlsCard({
  listing,
  priority = false,
}: {
  listing: MlsListing;
  priority?: boolean;
}) {
  const photo = listing.photos[0];
  const facts = mlsFacts(listing);
  return (
    <article className="h-full">
      <Link
        href={`/homes/${encodeURIComponent(listing.listingKey)}`}
        className={`group flex h-full flex-col overflow-hidden rounded-[1.75rem] bg-white shadow-[0_14px_40px_rgb(20_40_75/0.08)] ring-1 ring-navy/5 transition-shadow hover:shadow-[0_24px_60px_rgb(20_40_75/0.14)] ${focusRing}`}
      >
        <span className="relative block aspect-[4/3] overflow-hidden bg-mist">
          {photo ? (
            <img
              src={photo}
              alt={`${listing.address}, ${listing.city}`}
              loading={priority ? "eager" : "lazy"}
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
          ) : (
            <span className="flex h-full items-center justify-center text-sm text-muted">
              Photo coming soon
            </span>
          )}
          <span className="absolute top-3 left-3 flex gap-2">
            {isNewListing(listing) ? (
              <span className="rounded-full bg-gold px-3 py-1 font-heading text-[11px] font-semibold tracking-[0.14em] text-navy uppercase">
                New
              </span>
            ) : null}
            {listing.status && !/^active$/i.test(listing.status) ? (
              <span className="rounded-full bg-navy px-3 py-1 font-heading text-[11px] font-semibold tracking-[0.14em] text-white uppercase">
                {listing.status}
              </span>
            ) : null}
          </span>
          {listing.photos.length > 1 ? (
            <span className="absolute right-3 bottom-3 rounded-full bg-navy/80 px-3 py-1 text-xs text-white backdrop-blur-sm">
              {listing.photos.length} photos
            </span>
          ) : null}
        </span>
        <span className="flex flex-1 flex-col gap-1 p-6">
          <span className="font-heading text-2xl font-medium tracking-tight text-navy">
            {formatPrice(listing.price)}
          </span>
          {facts ? <span className="text-sm text-ink">{facts}</span> : null}
          <span className="mt-1 text-sm text-ink">{listing.address}</span>
          <span className="text-sm text-muted">
            {[listing.community, listing.city].filter(Boolean).join(", ")}
          </span>
          <span className="mt-auto pt-3 text-[11px] leading-4 text-muted">
            {listing.officeName ? `Listed by ${listing.officeName}` : "MLS® listing"}
            {listing.mlsNumber ? ` · MLS® ${listing.mlsNumber}` : ""}
          </span>
        </span>
      </Link>
    </article>
  );
}
