import type { Metadata } from "next";
import { Suspense } from "react";
import { MyListingCard } from "@/components/my-listing-card";
import { BookCallButton, HomeValueButton } from "@/components/site-modals";
import { getMyListings } from "@/lib/my-listings";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "My listings & recent sales",
  description: `Homes ${site.agentName}, REALTOR® with ${site.brokerage}, has for sale now and has recently sold in Edmonton.`,
};

const wrap = "mx-auto w-full max-w-[90rem] px-4 sm:px-8 lg:px-10";
const eyebrow = "font-heading text-xs font-bold tracking-[0.2em] text-muted uppercase";

export default function ListingsPage() {
  return (
    <>
      <section className={`${wrap} pt-10 pb-6 sm:pt-14`}>
        <p className={`rise ${eyebrow}`}>Listings &amp; recent sales</p>
        <h1 className="rise mt-3 font-heading text-4xl leading-tight font-extrabold tracking-tight text-navy sm:text-6xl">
          Homes I&apos;m representing
        </h1>
        <p className="rise-2 mt-4 max-w-2xl text-lg leading-8 text-ink/85">
          My current listings and the homes I&apos;ve helped clients sell and buy this year. This
          page updates itself as homes list and sell.
        </p>
      </section>
      <Suspense fallback={<p className={`${wrap} py-16 text-muted`}>Loading homes…</p>}>
        <Results />
      </Suspense>
      <section className="bg-navy text-white">
        <div
          className={`${wrap} flex flex-col items-start gap-6 py-14 lg:flex-row lg:items-center lg:justify-between`}
        >
          <div className="max-w-2xl">
            <h2 className="font-heading text-3xl font-extrabold tracking-tight">
              Thinking of selling?
            </h2>
            <p className="mt-3 text-lg leading-8 text-white/85">
              Get an instant price range for your home, then a full report from me.
            </p>
          </div>
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <HomeValueButton className="btn-lift min-h-14 rounded-full bg-gold px-8 font-heading text-base font-bold text-navy">
              What&apos;s my home worth?
            </HomeValueButton>
            <BookCallButton
              topic="selling"
              className="btn-lift min-h-14 rounded-full border-2 border-white/80 px-8 font-heading text-base font-bold text-white"
            >
              Book a call
            </BookCallButton>
          </div>
        </div>
      </section>
    </>
  );
}

async function Results() {
  const { forSale, sold } = await getMyListings();
  return (
    <div className={`${wrap} flex flex-col gap-16 pt-8 pb-20`}>
      <section aria-labelledby="for-sale">
        <h2
          id="for-sale"
          className="mb-6 font-heading text-2xl font-extrabold text-navy sm:text-3xl"
        >
          For sale now
        </h2>
        {forSale.length > 0 ? (
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {forSale.map((card) => (
              <li key={card.id} className="lift rounded-[1.75rem]">
                <MyListingCard card={card} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-3xl border border-line bg-white p-6 text-base text-muted">
            No homes listed right now. New listings show up here automatically.
          </p>
        )}
      </section>
      {sold.length > 0 ? (
        <section aria-labelledby="sold">
          <h2 id="sold" className="mb-6 font-heading text-2xl font-extrabold text-navy sm:text-3xl">
            Recently sold
          </h2>
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {sold.map((card) => (
              <li key={card.id} className="lift rounded-[1.75rem]">
                <MyListingCard card={card} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
