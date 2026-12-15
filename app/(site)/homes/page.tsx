import type { Metadata } from "next";
import Link from "next/link";
import { unstable_rethrow } from "next/navigation";
import { Suspense } from "react";
import { MlsCard } from "@/components/mls/mls-card";
import { MlsDisclaimer } from "@/components/mls/mls-disclaimer";
import { MlsFilters } from "@/components/mls/mls-filters";
import { formatNumber, queryValue } from "@/lib/format";
import { getMlsFacets, PAGE_SIZE, searchMls, type MlsFilters as Filters } from "@/lib/mls/queries";
import { eyebrowClass, shell, site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Search homes for sale in Edmonton",
  description: `Search every MLS® home for sale in Edmonton and the surrounding area, updated daily. Book a showing with ${site.agentName}, REALTOR®.`,
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function toNumber(value?: string) {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : undefined;
}

function readFilters(params: Record<string, string | string[] | undefined>): Filters {
  const sort = queryValue(params.sort);
  return {
    q: queryValue(params.q)?.slice(0, 80),
    city: queryValue(params.city),
    type: queryValue(params.type),
    minPrice: toNumber(queryValue(params.minPrice)),
    maxPrice: toNumber(queryValue(params.maxPrice)),
    beds: toNumber(queryValue(params.beds)),
    baths: toNumber(queryValue(params.baths)),
    sort: sort === "price-asc" || sort === "price-desc" ? sort : "newest",
    page: toNumber(queryValue(params.page)) ?? 1,
  };
}

function hrefWith(filters: Filters, change: Partial<Filters>) {
  const merged = { ...filters, ...change };
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(merged)) {
    if (value === undefined || value === "" || (key === "page" && value === 1)) continue;
    if (key === "sort" && value === "newest") continue;
    params.set(key, String(value));
  }
  const query = params.toString();
  return query ? `/homes?${query}` : "/homes";
}

export default function HomesPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <div className={`${shell} py-12 sm:py-16`}>
      <p className={eyebrowClass}>MLS® search</p>
      <div className="mt-4 h-px w-12 bg-cyan" aria-hidden="true" />
      <h1 className="mt-4 text-4xl font-medium tracking-tight text-navy sm:text-5xl">
        Homes for sale in Edmonton &amp; area
      </h1>
      <p className="mt-3 max-w-2xl text-base leading-7 text-muted">
        Every MLS® listing in Edmonton, St. Albert, Sherwood Park, Spruce Grove, Leduc and nearby,
        updated daily. See one you like? Book a showing and I&rsquo;ll take you through it.
      </p>
      <Suspense fallback={<p className="mt-10 text-sm text-muted">Loading homes</p>}>
        <Results searchParams={searchParams} />
      </Suspense>
      <MlsDisclaimer className="mt-16 border-t border-line pt-6" />
    </div>
  );
}

async function Results({ searchParams }: { searchParams: SearchParams }) {
  const filters = readFilters(await searchParams);
  let data: Awaited<ReturnType<typeof searchMls>> | null = null;
  let facets: Awaited<ReturnType<typeof getMlsFacets>> = { cities: [], types: [] };
  try {
    [data, facets] = await Promise.all([searchMls(filters), getMlsFacets()]);
  } catch (error) {
    unstable_rethrow(error);
    console.error("MLS search failed:", error);
  }

  const total = data?.total ?? 0;
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(filters.page ?? 1, pages);
  const sorts: { value: NonNullable<Filters["sort"]>; label: string }[] = [
    { value: "newest", label: "Newest" },
    { value: "price-asc", label: "Price: low to high" },
    { value: "price-desc", label: "Price: high to low" },
  ];

  return (
    <div className="mt-10">
      <MlsFilters values={filters} cities={facets.cities} types={facets.types} />

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-ink" aria-live="polite">
          {data ? `${formatNumber(total)} ${total === 1 ? "home" : "homes"}` : ""}
        </p>
        <nav aria-label="Sort" className="flex flex-wrap gap-2 text-sm">
          {sorts.map((s) => (
            <Link
              key={s.value}
              href={hrefWith(filters, { sort: s.value, page: 1 })}
              aria-current={filters.sort === s.value ? "true" : undefined}
              className={`border px-3 py-2 ${filters.sort === s.value ? "border-navy bg-navy text-white" : "border-line bg-white text-navy"}`}
            >
              {s.label}
            </Link>
          ))}
        </nav>
      </div>

      {!data ? (
        <div className="mt-8 border border-line bg-mist p-6 text-base text-ink">
          The home search is being set up. Check back shortly, or{" "}
          <Link href="/contact" className="underline">
            tell me what you&rsquo;re looking for
          </Link>{" "}
          and I&rsquo;ll send you matching homes.
        </div>
      ) : data.listings.length === 0 ? (
        <div className="mt-8 border border-line bg-mist p-6 text-base text-ink">
          {total === 0 && !filters.q && !filters.city
            ? "New listings are loading. Check back in a few minutes."
            : "No homes match these filters. Try widening your price range or area."}
        </div>
      ) : (
        <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {data.listings.map((listing, i) => (
            <li key={listing.listingKey}>
              <MlsCard listing={listing} priority={i < 3} />
            </li>
          ))}
        </ul>
      )}

      {pages > 1 ? (
        <nav aria-label="Pages" className="mt-10 flex items-center justify-center gap-3 text-sm">
          {page > 1 ? (
            <Link href={hrefWith(filters, { page: page - 1 })} className="border border-navy px-4 py-3 text-navy">
              ← Previous
            </Link>
          ) : null}
          <span className="px-2 text-muted">
            Page {page} of {pages}
          </span>
          {page < pages ? (
            <Link href={hrefWith(filters, { page: page + 1 })} className="border border-navy px-4 py-3 text-navy">
              Next →
            </Link>
          ) : null}
        </nav>
      ) : null}
    </div>
  );
}
