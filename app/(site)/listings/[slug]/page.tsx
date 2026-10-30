import type { Metadata } from "next";
import Link from "next/link";
import { notFound, unstable_rethrow } from "next/navigation";
import { Suspense } from "react";
import { LeadForm } from "@/components/lead-form";
import { ListingPhoto } from "@/components/listing-card";
import { formatCount, formatNumber, formatPrice, formatStatus } from "@/lib/format";
import { getListingBySlug } from "@/lib/listings";
import type { Listing } from "@/lib/listings";
import { buttonLine, eyebrowClass, listingsDatabaseMessage, shell } from "@/lib/site";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;

  try {
    const listing = await getListingBySlug(slug);
    if (!listing || !listing.published) {
      return { title: "Listing" };
    }
    return {
      title: listing.title,
      description: listing.description.replace(/\s+/g, " ").slice(0, 160),
    };
  } catch (error) {
    unstable_rethrow(error);
    return { title: "Listing" };
  }
}

export default function ListingPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<p className={`${shell} py-16 text-sm text-muted`}>Loading listing</p>}>
      <ListingDetail params={params} />
    </Suspense>
  );
}

async function ListingDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  let listing: Listing | null = null;
  let unavailable = false;

  try {
    listing = await getListingBySlug(slug);
  } catch (error) {
    unstable_rethrow(error);
    unavailable = true;
  }

  if (unavailable) {
    return (
      <div className={`${shell} py-16 sm:py-24`}>
        <p className={eyebrowClass}>Listings</p>
        <h1 className="mt-4 text-4xl font-medium tracking-tight text-navy">Listing</h1>
        <div className="mt-8 border border-line bg-mist p-6">
          <p className="text-base leading-7 text-ink">This listing cannot be loaded right now.</p>
          <p className="mt-2 text-sm leading-6 text-muted">{listingsDatabaseMessage}</p>
        </div>
      </div>
    );
  }

  if (!listing || !listing.published) {
    notFound();
  }

  const location = [listing.city, listing.state, listing.zip].filter(Boolean).join(", ");
  const images = uniqueImages(listing);
  const paragraphs = listing.description
    .split(/\n+/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  return (
    <article className={`${shell} py-16 sm:py-24`}>
      <p className={eyebrowClass}>{formatStatus(listing.status)}</p>
      <div className="mt-4 h-px w-12 bg-cyan" aria-hidden="true" />
      <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <h1 className="text-4xl font-medium tracking-tight text-navy sm:text-5xl">
          {listing.title}
        </h1>
        <p className="text-2xl font-medium text-navy">{formatPrice(listing.price)}</p>
      </div>
      <p className="mt-3 text-base text-muted">
        {listing.address}
        {location ? `, ${location}` : ""}
      </p>

      <div className="mt-10 grid gap-12 lg:grid-cols-[minmax(0,1.4fr)_minmax(18rem,0.8fr)] lg:items-start">
        <div>
          <div className="grid gap-3">
            <div className="relative aspect-[16/10] bg-mist">
              <ListingPhoto
                src={images[0] ?? ""}
                alt={`${listing.title} at ${listing.address}`}
                sizes="(min-width: 1024px) 720px, 100vw"
                priority
              />
            </div>
            {images.length > 1 ? (
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {images.slice(1).map((src, index) => (
                  <li key={src} className="relative aspect-[4/3] bg-mist">
                    <ListingPhoto
                      src={src}
                      alt={`${listing.title}, photo ${index + 2}`}
                      sizes="(min-width: 1024px) 240px, 50vw"
                    />
                  </li>
                ))}
              </ul>
            ) : null}
          </div>

          <dl className="mt-8 grid grid-cols-2 gap-6 border border-line p-5 sm:grid-cols-4">
            <Fact label="Beds" value={formatCount(listing.beds)} />
            <Fact label="Baths" value={formatCount(listing.baths)} />
            <Fact label="Square feet" value={formatNumber(listing.sqft)} />
            <Fact label="Status" value={formatStatus(listing.status)} />
          </dl>

          <div className="mt-8 max-w-2xl space-y-4 text-base leading-7 text-ink">
            {paragraphs.length > 0 ? (
              paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)
            ) : (
              <p>A description will be added for this home.</p>
            )}
          </div>

          <Link href="/listings" className={`${buttonLine} mt-8`}>
            All listings
          </Link>
        </div>

        <aside className="border border-line p-5 lg:sticky lg:top-28">
          <LeadForm
            type="listing"
            listingSlug={listing.slug}
            legend="Ask about this home"
            submitLabel="Send inquiry"
          />
        </aside>
      </div>
    </article>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs font-medium tracking-[0.16em] text-muted uppercase">{label}</dt>
      <dd className="mt-2 text-lg text-navy">{value}</dd>
    </div>
  );
}

function uniqueImages(listing: Listing) {
  const seen = new Set<string>();
  const images: string[] = [];
  for (const src of [listing.imageUrl, ...listing.gallery]) {
    if (!src || seen.has(src)) continue;
    seen.add(src);
    images.push(src);
  }
  return images;
}
