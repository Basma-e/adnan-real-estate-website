import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { unstable_rethrow } from "next/navigation";
import { BudgetSlider } from "@/components/home/budget-slider";
import { ListingTabs } from "@/components/home/listing-tabs";
import { MovePaths } from "@/components/home/move-paths";
import { ListingCard } from "@/components/listing-card";
import { MortgageCalculator } from "@/components/mortgage-calculator";
import { BookCallButton, HomeValueButton } from "@/components/site-modals";
import { getPublishedListings, type Listing } from "@/lib/listings";
import { site } from "@/lib/site";

const wrap = "mx-auto w-full max-w-[90rem] px-4 sm:px-8 lg:px-10";
const eyebrow = "font-heading text-xs font-bold tracking-[0.2em] text-muted uppercase";

export default function HomePage() {
  return (
    <>
      {/* Hero */}
      <section
        className={`${wrap} grid items-center gap-12 pt-8 pb-16 sm:pt-12 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-14 lg:pb-24`}
      >
        <div className="flex min-w-0 flex-col gap-6 sm:gap-7">
          <span className="rise inline-flex w-fit items-center gap-2.5 rounded-full border border-gold px-4 py-2 font-heading text-xs font-semibold text-navy sm:text-sm">
            <span className="h-2 w-2 rounded-full bg-gold" aria-hidden="true" />
            REALTOR® · {site.brokerage} · Edmonton
          </span>
          <h1 className="rise font-heading text-[2.9rem] leading-[0.98] font-extrabold tracking-[-0.035em] text-navy sm:text-7xl xl:text-[5.75rem]">
            Here&apos;s the <span className="marker">number.</span>
            <br />
            Here&apos;s the plan.
          </h1>
          <p className="rise-2 max-w-xl text-lg leading-8 text-ink/85 sm:text-xl">
            I&apos;m Adnan, a data-driven REALTOR® who gives you straight answers on buying, selling
            and moving up in Edmonton. No fluff, just your options and a clear next step.
          </p>
          <div className="rise-2 flex flex-col gap-3 sm:flex-row">
            <BookCallButton className="btn-lift min-h-14 rounded-full bg-navy px-8 font-heading text-base font-bold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy">
              Book a call with me
            </BookCallButton>
            <HomeValueButton className="btn-lift min-h-14 rounded-full border-2 border-gold px-8 font-heading text-base font-bold text-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy">
              What&apos;s my home worth?
            </HomeValueButton>
          </div>
          <div className="rise-3 mt-1 max-w-2xl">
            <BudgetSlider />
          </div>
        </div>

        <div className="rise-2 relative mx-auto w-full max-w-md lg:max-w-none">
          <div className="relative ml-auto aspect-[4/5] w-[88%]">
            <div
              className="absolute inset-0 translate-x-3 translate-y-3 rounded-[2.5rem] border-2 border-gold sm:translate-x-8 sm:translate-y-8"
              aria-hidden="true"
            />
            <div className="absolute inset-0 rounded-[2.5rem] bg-navy" aria-hidden="true" />
            <div className="absolute inset-3 overflow-hidden rounded-[1.9rem] sm:inset-5">
              <Image
                src="/images/adnan-shaben.jpg"
                alt="Adnan Shaben, REALTOR® at Sable Realty"
                fill
                priority
                sizes="(min-width: 1024px) 34vw, 80vw"
                className="object-cover object-top"
              />
            </div>
          </div>
          <div className="lift absolute top-[12%] left-0 rounded-2xl bg-white px-4 py-3 shadow-[0_12px_30px_rgb(20_40_75/0.14)] sm:px-5 sm:py-4">
            <p className="font-heading text-[0.65rem] font-bold tracking-[0.16em] text-muted uppercase sm:text-xs">
              Lives in
            </p>
            <p className="font-heading text-base font-bold text-navy sm:text-lg">
              Chambery, NW Edmonton
            </p>
          </div>
          <div className="lift absolute bottom-[6%] left-[4%] rounded-2xl bg-white px-4 py-3 shadow-[0_12px_30px_rgb(20_40_75/0.14)] sm:px-5 sm:py-4">
            <p className="font-heading text-[0.65rem] font-bold tracking-[0.16em] text-muted uppercase sm:text-xs">
              B.Com · Marketing &amp; Finance
            </p>
            <p className="font-heading text-base font-bold text-navy sm:text-lg">
              Licensed since 2021
            </p>
          </div>
        </div>
      </section>

      {/* Where are you in your move? */}
      <section className="bg-navy text-white">
        <div className={`${wrap} py-16 sm:py-20`}>
          <h2 className="mb-8 font-heading text-3xl font-bold tracking-tight sm:text-4xl">
            Where are you in your move?
          </h2>
          <MovePaths />
        </div>
      </section>

      {/* Listings */}
      <Suspense fallback={<div className={`${wrap} py-20 text-muted`}>Loading homes…</div>}>
        <HomeListings />
      </Suspense>

      {/* Mortgage calculator */}
      <section className={`${wrap} pb-20 sm:pb-24`}>
        <p className={eyebrow}>Canadian mortgage calculator</p>
        <h2 className="mt-3 mb-8 font-heading text-3xl font-extrabold tracking-tight text-navy sm:text-4xl">
          What would my payment be?
        </h2>
        <MortgageCalculator />
      </section>

      {/* Closing call to action */}
      <section className="bg-mist">
        <div
          className={`${wrap} flex flex-col items-start gap-6 py-16 sm:py-20 lg:flex-row lg:items-center lg:justify-between`}
        >
          <div className="max-w-2xl">
            <h2 className="font-heading text-3xl font-extrabold tracking-tight text-navy sm:text-4xl">
              Not sure where to start?
            </h2>
            <p className="mt-3 text-lg leading-8 text-ink/85">
              Book a 15-minute call. You&apos;ll get honest numbers and a clear next step, whether
              you move next month or next year.
            </p>
          </div>
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <BookCallButton className="btn-lift min-h-14 rounded-full bg-navy px-8 font-heading text-base font-bold text-white">
              Book a call
            </BookCallButton>
            <a
              href={site.phoneHref}
              className="inline-flex min-h-14 items-center justify-center rounded-full border-2 border-gold px-8 font-heading text-base font-bold text-navy"
            >
              Call or text {site.phoneDisplay}
            </a>
          </div>
        </div>
      </section>
    </>
  );
}

async function HomeListings() {
  let listings: Listing[] = [];
  try {
    listings = (await getPublishedListings()).filter((listing) => listing.beds > 0);
  } catch (error) {
    unstable_rethrow(error);
  }

  const card = (listing: Listing) => (
    <li key={listing.id} className="lift rounded-[1.75rem]">
      <ListingCard listing={listing} />
    </li>
  );
  const sale = listings.filter((l) => l.status !== "sold");
  const sold = listings.filter((l) => l.status === "sold");
  const all = [...sale.slice(0, 3), ...sold.slice(0, 3)];

  return (
    <section className={`${wrap} py-20 sm:py-24`}>
      <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className={eyebrow}>Listings &amp; recent sales</p>
          <h2 className="mt-3 font-heading text-3xl font-extrabold tracking-tight text-navy sm:text-4xl">
            Homes I&apos;m representing
          </h2>
        </div>
        <Link
          href="/listings"
          className="font-heading text-base font-bold text-navy underline decoration-gold decoration-2 underline-offset-8"
        >
          See all →
        </Link>
      </div>
      <ListingTabs
        groups={{
          all: all.map(card),
          sale: sale.slice(0, 6).map(card),
          sold: sold.slice(0, 6).map(card),
        }}
      />
    </section>
  );
}
