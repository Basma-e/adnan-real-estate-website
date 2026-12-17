import type { Metadata } from "next";
import Link from "next/link";
import { unstable_rethrow } from "next/navigation";
import { Suspense } from "react";
import { MlsCard } from "@/components/mls/mls-card";
import { MlsDisclaimer } from "@/components/mls/mls-disclaimer";
import { MlsFilters } from "@/components/mls/mls-filters";
import { formatNumber, queryValue } from "@/lib/format";
import { getMlsFacets, PAGE_SIZE, searchMls, type MlsFilters as Filters } from "@/lib/mls/queries";
import { MyListingCard } from "@/components/my-listing-card";
import { BookCallButton, HomeValueButton } from "@/components/site-modals";
import { SilkShader } from "@/components/silk-shader";
import { getMyListings, type MyListingCard as MyCard } from "@/lib/my-listings";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Listings: homes for sale in Edmonton",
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

const wrap = "mx-auto w-full max-w-[90rem] px-4 sm:px-8 lg:px-10";
const eyebrow =
  "flex items-center gap-3 font-heading text-xs font-medium tracking-[0.35em] uppercase";
const h2 = "text-balance font-heading text-3xl font-light tracking-[-0.01em] text-navy sm:text-4xl";
const pill =
  "inline-flex min-h-11 items-center rounded-full border px-4 font-heading text-xs font-semibold tracking-[0.12em] uppercase transition";

function isBrowsing(f: Filters) {
  return (
    !f.q &&
    !f.city &&
    !f.type &&
    !f.minPrice &&
    !f.maxPrice &&
    !f.beds &&
    !f.baths &&
    (f.page ?? 1) === 1
  );
}

async function loadMine(): Promise<{ forSale: MyCard[]; sold: MyCard[] }> {
  try {
    return await getMyListings();
  } catch (error) {
    unstable_rethrow(error);
    return { forSale: [], sold: [] };
  }
}

export default function HomesPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <>
      <section className="relative isolate overflow-hidden text-white">
        <SilkShader glow={0.5} />
        <div className={`${wrap} relative flex flex-col gap-5 pt-14 pb-28 sm:pt-20 sm:pb-32`}>
          <p className={`rise ${eyebrow} text-gold`}>
            <span className="h-px w-10 bg-gold" aria-hidden="true" />
            Listings
          </p>
          <h1 className="rise max-w-4xl text-balance font-heading text-[2.6rem] leading-[1.05] font-light tracking-[-0.02em] sm:text-6xl">
            Every home for sale in{" "}
            <span className="font-medium text-gold">Edmonton &amp; area.</span>
          </h1>
          <p className="rise-2 max-w-2xl text-lg leading-8 text-white/80">
            Every MLS® listing in Edmonton, St. Albert, Sherwood Park, Spruce Grove, Leduc and
            nearby, updated daily. See one you like? I&apos;ll take you through it.
          </p>
        </div>
      </section>
      <Suspense fallback={<p className={`${wrap} py-16 text-muted`}>Loading homes…</p>}>
        <Results searchParams={searchParams} />
      </Suspense>
      <section className="bg-navy text-white">
        <div
          className={`${wrap} flex flex-col items-start gap-6 py-14 lg:flex-row lg:items-center lg:justify-between`}
        >
          <div className="max-w-2xl">
            <h2 className="font-heading text-3xl font-light tracking-[-0.01em] sm:text-4xl">
              Thinking of <span className="font-medium text-gold">selling?</span>
            </h2>
            <p className="mt-3 text-lg leading-8 text-white/80">
              Get an instant price range for your home, then a full report from me.
            </p>
          </div>
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <HomeValueButton className="btn-lift min-h-14 rounded-full bg-gold px-8 font-heading text-sm font-semibold tracking-[0.18em] text-navy uppercase">
              What&apos;s my home worth?
            </HomeValueButton>
            <BookCallButton className="btn-lift min-h-14 rounded-full border border-white/45 px-8 font-heading text-sm font-semibold tracking-[0.18em] text-white uppercase hover:bg-white/10">
              Book a call
            </BookCallButton>
          </div>
        </div>
      </section>
      <div className={wrap}>
        <MlsDisclaimer className="py-10" />
      </div>
    </>
  );
}

async function Results({ searchParams }: { searchParams: SearchParams }) {
  const filters = readFilters(await searchParams);
  const browsing = isBrowsing(filters);
  let data: Awaited<ReturnType<typeof searchMls>> | null = null;
  let facets: Awaited<ReturnType<typeof getMlsFacets>> = { cities: [], types: [] };
  const minePromise = browsing ? loadMine() : Promise.resolve({ forSale: [], sold: [] });
  try {
    [data, facets] = await Promise.all([searchMls(filters), getMlsFacets()]);
  } catch (error) {
    unstable_rethrow(error);
    console.error("MLS search failed:", error);
  }
  const mine = await minePromise;

  const total = data?.total ?? 0;
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(filters.page ?? 1, pages);
  const sorts: { value: NonNullable<Filters["sort"]>; label: string }[] = [
    { value: "newest", label: "Newest" },
    { value: "price-asc", label: "Price ↑" },
    { value: "price-desc", label: "Price ↓" },
  ];

  return (
    <>
      <div className={`${wrap} relative -mt-20 sm:-mt-24`}>
        <MlsFilters values={filters} cities={facets.cities} types={facets.types} />
      </div>

      {browsing && mine.forSale.length > 0 ? (
        <section aria-labelledby="mine" className={`${wrap} pt-16 sm:pt-20`}>
          <p className={`${eyebrow} text-muted`}>
            <span className="h-px w-10 bg-gold" aria-hidden="true" />
            Featured
          </p>
          <h2 id="mine" className={`mt-4 mb-8 ${h2}`}>
            Homes I&apos;m <span className="font-medium">representing</span>
          </h2>
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {mine.forSale.map((card) => (
              <li key={card.id} className="lift rounded-[1.75rem]">
                <MyListingCard card={card} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section aria-labelledby="all" className={`${wrap} pt-16 pb-20 sm:pt-20`}>
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className={`${eyebrow} text-muted`}>
              <span className="h-px w-10 bg-gold" aria-hidden="true" />
              MLS® search
            </p>
            <h2 id="all" className={`mt-4 ${h2}`}>
              {data ? (
                <>
                  <span className="font-medium">{formatNumber(total)}</span>{" "}
                  {total === 1 ? "home" : "homes"} for sale
                </>
              ) : (
                "Homes for sale"
              )}
            </h2>
          </div>
          <nav aria-label="Sort" className="flex flex-wrap gap-2">
            {sorts.map((s) => (
              <Link
                key={s.value}
                href={hrefWith(filters, { sort: s.value, page: 1 })}
                aria-current={filters.sort === s.value ? "true" : undefined}
                className={`${pill} ${filters.sort === s.value ? "border-navy bg-navy text-white" : "border-line bg-white text-navy hover:bg-mist"}`}
              >
                {s.label}
              </Link>
            ))}
          </nav>
        </div>

        {!data ? (
          <div className="mt-8 rounded-3xl border border-line bg-white p-6 text-base text-ink">
            The home search is being set up. Check back shortly, or{" "}
            <Link href="/contact" className="underline">
              tell me what you&rsquo;re looking for
            </Link>{" "}
            and I&rsquo;ll send you matching homes.
          </div>
        ) : data.listings.length === 0 ? (
          <div className="mt-8 rounded-3xl border border-line bg-white p-6 text-base text-ink">
            {total === 0 && browsing
              ? "New listings are loading. Check back in a few minutes."
              : "No homes match these filters. Try widening your price range or area."}
          </div>
        ) : (
          <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {data.listings.map((listing, i) => (
              <li key={listing.listingKey} className="lift rounded-[1.75rem]">
                <MlsCard listing={listing} priority={i < 3} />
              </li>
            ))}
          </ul>
        )}

        {pages > 1 ? (
          <nav aria-label="Pages" className="mt-12 flex items-center justify-center gap-3">
            {page > 1 ? (
              <Link
                href={hrefWith(filters, { page: page - 1 })}
                className={`${pill} border-navy text-navy hover:bg-mist`}
              >
                ← Previous
              </Link>
            ) : null}
            <span className="px-2 text-sm text-muted">
              Page {page} of {pages}
            </span>
            {page < pages ? (
              <Link
                href={hrefWith(filters, { page: page + 1 })}
                className={`${pill} border-navy text-navy hover:bg-mist`}
              >
                Next →
              </Link>
            ) : null}
          </nav>
        ) : null}
      </section>

      {browsing && mine.sold.length > 0 ? (
        <section aria-labelledby="sold" className="bg-mist/60">
          <div className={`${wrap} py-16 sm:py-20`}>
            <p className={`${eyebrow} text-muted`}>
              <span className="h-px w-10 bg-gold" aria-hidden="true" />
              Track record
            </p>
            <h2 id="sold" className={`mt-4 mb-8 ${h2}`}>
              Recently <span className="font-medium">sold</span>
            </h2>
            <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {mine.sold.slice(0, 6).map((card) => (
                <li key={card.id} className="lift rounded-[1.75rem]">
                  <MyListingCard card={card} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}
    </>
  );
}
