import type { Metadata } from "next";
import Link from "next/link";
import { notFound, unstable_rethrow } from "next/navigation";
import { Suspense } from "react";
import { LeadForm } from "@/components/lead-form";
import { BrowseGate } from "@/components/mls/browse-gate";
import { MlsCard, mlsFacts } from "@/components/mls/mls-card";
import { MlsDisclaimer } from "@/components/mls/mls-disclaimer";
import { MlsGallery } from "@/components/mls/mls-gallery";
import { ShowingRequest } from "@/components/showing-request";
import { formatNumber, formatPrice } from "@/lib/format";
import { getMlsListing, getSimilarMls, type MlsListing } from "@/lib/mls/queries";
import { buttonLine, eyebrowClass, focusRingOnNavy, shell, site } from "@/lib/site";

type Params = Promise<{ key: string }>;

async function load(key: string) {
  try {
    return await getMlsListing(decodeURIComponent(key));
  } catch (error) {
    unstable_rethrow(error);
    return null;
  }
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { key } = await params;
  const listing = await load(key);
  if (!listing) return { title: "Home for sale" };
  const facts = mlsFacts(listing);
  return {
    title: `${listing.address}, ${listing.city} | ${formatPrice(listing.price)}`,
    description: `${facts ? `${facts}. ` : ""}${listing.remarks.replace(/\s+/g, " ").slice(0, 140)}`,
    openGraph: listing.photos[0] ? { images: [{ url: listing.photos[0] }] } : undefined,
  };
}

export default function HomePage({ params }: { params: Params }) {
  return (
    <Suspense fallback={<p className={`${shell} py-16 text-sm text-muted`}>Loading home</p>}>
      <HomeDetail params={params} />
    </Suspense>
  );
}

function estimatePayment(price: number) {
  // Rough guide only: 20% down, 25 years, 4.5% (Canadian semi-annual compounding).
  const principal = price * 0.8;
  const monthlyRate = Math.pow(1 + 0.045 / 2, 1 / 6) - 1;
  const n = 25 * 12;
  return Math.round((principal * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -n)));
}

async function HomeDetail({ params }: { params: Params }) {
  const { key } = await params;
  const listing = await load(key);
  if (!listing) notFound();

  let similar: MlsListing[] = [];
  try {
    similar = await getSimilarMls(listing);
  } catch (error) {
    unstable_rethrow(error);
  }

  const place = [listing.community, listing.city, listing.province].filter(Boolean).join(", ");
  const facts = [
    { label: "Beds", value: listing.beds ? String(listing.beds) : "—" },
    {
      label: "Baths",
      value: listing.baths || listing.halfBaths ? `${listing.baths}${listing.halfBaths ? ` + ${listing.halfBaths} half` : ""}` : "—",
    },
    { label: "Square feet", value: listing.sqft ? formatNumber(listing.sqft) : "—" },
    { label: "Type", value: listing.propertyType || "—" },
  ];
  const details = [
    ["MLS® number", listing.mlsNumber],
    ["Status", listing.status],
    ["Neighbourhood", listing.community],
    ["Building style", listing.structureType],
    ["Year built", listing.yearBuilt ? String(listing.yearBuilt) : ""],
    ["Lot size", listing.lotSize],
    ["Parking", listing.parking],
    ["Annual taxes", listing.taxes ? formatPrice(listing.taxes) : ""],
    ["Postal code", listing.postalCode],
  ].filter(([, value]) => value);
  const mapUrl =
    listing.latitude && listing.longitude
      ? `https://www.google.com/maps/search/?api=1&query=${listing.latitude},${listing.longitude}`
      : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${listing.address}, ${listing.city}`)}`;
  const label = `${listing.address}, ${listing.city}${listing.mlsNumber ? ` (MLS® ${listing.mlsNumber})` : ""}`;
  const paragraphs = listing.remarks.split(/\n+/).map((p) => p.trim()).filter(Boolean);

  return (
    <article className={`${shell} py-10 sm:py-14`}>
      <BrowseGate listingKey={listing.listingKey} listingLabel={label} />
      <Link href="/homes" className="text-sm text-navy underline">
        ← Back to search
      </Link>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className={eyebrowClass}>{listing.status || "For sale"}</p>
          <h1 className="mt-2 text-3xl font-medium tracking-tight text-navy sm:text-4xl">{listing.address}</h1>
          {place ? <p className="mt-2 text-base text-muted">{place}</p> : null}
        </div>
        <div className="sm:text-right">
          <p className="text-3xl font-medium text-navy">{formatPrice(listing.price)}</p>
          <p className="mt-1 text-sm text-muted">
            Est. {formatPrice(estimatePayment(listing.price))}/mo*
          </p>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <a
          href="#book-showing"
          className={`inline-flex min-h-12 items-center justify-center border border-gold bg-gold px-6 text-sm font-semibold tracking-[0.14em] text-navy uppercase ${focusRingOnNavy}`}
        >
          Book a showing
        </a>
        <a
          href={site.phoneHref}
          className="inline-flex min-h-12 items-center justify-center border border-navy px-6 text-sm font-semibold tracking-[0.14em] text-navy uppercase"
        >
          Call or text {site.agentShortName}
        </a>
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1.5fr)_minmax(20rem,0.8fr)] lg:items-start">
        <div className="min-w-0">
          <MlsGallery photos={listing.photos} alt={`${listing.address}, ${listing.city}`} />

          <dl className="mt-8 grid grid-cols-2 gap-6 border border-line bg-white p-5 sm:grid-cols-4">
            {facts.map((f) => (
              <div key={f.label}>
                <dt className="text-xs font-medium tracking-[0.16em] text-muted uppercase">{f.label}</dt>
                <dd className="mt-2 text-lg text-navy">{f.value}</dd>
              </div>
            ))}
          </dl>

          {paragraphs.length > 0 ? (
            <section className="mt-8">
              <h2 className="text-xl font-medium text-navy">About this home</h2>
              <div className="mt-4 max-w-2xl space-y-4 text-base leading-7 text-ink">
                {paragraphs.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            </section>
          ) : null}

          {details.length > 0 ? (
            <section className="mt-8">
              <h2 className="text-xl font-medium text-navy">Details</h2>
              <dl className="mt-4 grid gap-x-8 border-t border-line sm:grid-cols-2">
                {details.map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-4 border-b border-line py-3 text-sm">
                    <dt className="text-muted">{k}</dt>
                    <dd className="text-right text-ink">{v}</dd>
                  </div>
                ))}
              </dl>
            </section>
          ) : null}

          <div className="mt-8 flex flex-wrap gap-3">
            <a href={mapUrl} target="_blank" rel="noopener noreferrer" className={buttonLine}>
              See on map
            </a>
            {listing.listingUrl ? (
              <a href={listing.listingUrl} target="_blank" rel="noopener noreferrer" className={buttonLine}>
                View on REALTOR.ca
              </a>
            ) : null}
            <Link href="/buy#payment-estimate" className={buttonLine}>
              Mortgage calculator
            </Link>
          </div>

          <p className="mt-8 border-l-2 border-gold pl-4 text-sm leading-6 text-ink">
            {listing.officeName ? (
              <>
                Listing provided by <strong>{listing.officeName}</strong>.
              </>
            ) : (
              "Listing provided through REALTOR.ca."
            )}{" "}
            {listing.mlsNumber ? `MLS® ${listing.mlsNumber}. ` : ""}
            {site.agentName} of {site.brokerage} can show you this home and represent you as your
            buyer&rsquo;s agent.
          </p>
          <p className="mt-3 text-xs leading-5 text-muted">
            *Estimated principal and interest with 20% down, a 25-year amortization and a 4.5% rate.
            For illustration only; not a loan offer.
          </p>
        </div>

        <aside
          id="book-showing"
          className="grid min-w-0 gap-6 border border-line bg-white p-5 lg:sticky lg:top-28"
        >
          <ShowingRequest listingSlug={`mls-${listing.listingKey}`} listingLabel={label} />
          <details className="border-t border-line pt-5">
            <summary className="cursor-pointer text-sm font-medium text-navy">Just have a question?</summary>
            <div className="mt-5">
              <LeadForm
                type="listing"
                listingSlug={`mls-${listing.listingKey}`}
                legend="Ask about this home"
                submitLabel="Send question"
              />
            </div>
          </details>
        </aside>
      </div>

      {similar.length > 0 ? (
        <section className="mt-16">
          <h2 className="text-2xl font-medium text-navy">Similar homes in {listing.city}</h2>
          <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {similar.map((s) => (
              <li key={s.listingKey}>
                <MlsCard listing={s} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <MlsDisclaimer className="mt-16 border-t border-line pt-6" />
    </article>
  );
}
