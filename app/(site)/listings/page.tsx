import type { Metadata } from "next";
import { Suspense } from "react";
import { unstable_rethrow } from "next/navigation";
import { ListingCard } from "@/components/listing-card";
import { ListingFilters } from "@/components/listing-filters";
import { queryValue } from "@/lib/format";
import { getListingCities, getPublishedListings } from "@/lib/listings";
import type { Listing, ListingFilters as Filters } from "@/lib/listings";
import { eyebrowClass, listingsDatabaseMessage, shell, site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Listings",
  description: `Homes Adnan publishes in ${site.city}.`,
};

export default function ListingsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <div className={`${shell} py-16 sm:py-24`}>
      <p className={eyebrowClass}>Listings</p>
      <div className="mt-4 h-px w-12 bg-cyan" aria-hidden="true" />
      <h1 className="mt-4 text-4xl font-medium tracking-tight text-navy sm:text-5xl">
        Published homes
      </h1>
      <Suspense fallback={<p className="mt-10 text-sm text-muted">Loading listings</p>}>
        <ListingResults searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function ListingResults({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const filters: Filters = {};
  const city = queryValue(params.city);
  const status = queryValue(params.status);
  const beds = queryValue(params.beds);
  const maxPrice = queryValue(params.maxPrice);
  if (city) filters.city = city;
  if (status) filters.status = status;
  if (beds) filters.beds = beds;
  if (maxPrice) filters.maxPrice = maxPrice;

  let listings: Listing[] = [];
  let cities: string[] = [];
  let unavailable = false;

  try {
    listings = (await getPublishedListings(filters)).filter((listing) => listing.published);
  } catch (error) {
    unstable_rethrow(error);
    unavailable = true;
  }

  try {
    cities = await getListingCities();
  } catch (error) {
    unstable_rethrow(error);
    cities = [];
  }

  const hasFilters = Boolean(filters.city || filters.status || filters.beds || filters.maxPrice);

  return (
    <div className="mt-10">
      <ListingFilters
        key={`${filters.city ?? ""}-${filters.status ?? ""}-${filters.beds ?? ""}-${filters.maxPrice ?? ""}`}
        cities={cities}
        values={filters}
      />
      {listings.length > 0 ? (
        <ul className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {listings.map((listing) => (
            <li key={listing.id}>
              <ListingCard listing={listing} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-10 border border-line bg-mist p-6">
          <p className="text-base leading-7 text-ink">
            {hasFilters ? "No homes match these filters." : "No published homes yet."}
          </p>
          {unavailable ? (
            <p className="mt-2 text-sm leading-6 text-muted">{listingsDatabaseMessage}</p>
          ) : null}
        </div>
      )}
    </div>
  );
}
