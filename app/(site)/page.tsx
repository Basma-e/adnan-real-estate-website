import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { unstable_rethrow } from "next/navigation";
import { ListingCard } from "@/components/listing-card";
import { getFeaturedListings } from "@/lib/listings";
import type { Listing } from "@/lib/listings";
import {
  buttonCyan,
  buttonLine,
  buttonOnNavy,
  eyebrowClass,
  eyebrowOnNavyClass,
  focusRing,
  listingsDatabaseMessage,
  shell,
  site,
} from "@/lib/site";

export default function HomePage() {
  return (
    <>
      <section className="bg-ivory">
        <div
          className={`${shell} grid items-center gap-10 py-16 sm:py-24 lg:grid-cols-[minmax(0,1.15fr)_minmax(16rem,0.85fr)]`}
        >
          <div>
            <p className={eyebrowClass}>Sable Realty · Edmonton</p>
            <div className="mt-6 h-px w-16 bg-gold" aria-hidden="true" />
            <h1 className="mt-6 font-display text-4xl font-normal tracking-[0.12em] text-navy uppercase sm:text-5xl sm:tracking-[0.16em]">
              {site.agentName}
            </h1>
            <p className="mt-4 text-sm font-semibold tracking-[0.18em] text-navy uppercase">
              {site.credentials}
            </p>
            <p className="mt-6 max-w-xl text-lg leading-8 text-ink">{site.tagline}</p>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <a href={site.phoneHref} className={buttonCyan}>
                Call
              </a>
              <Link href="/contact" className={buttonLine}>
                Work with me
              </Link>
            </div>
          </div>
          <div className="relative mx-auto aspect-[4/5] w-full max-w-sm">
            <Image
              src="/images/adnan-shaben.jpg"
              alt="Adnan Shaben, REALTOR® at Sable Realty"
              fill
              priority
              sizes="(min-width: 1024px) 420px, 80vw"
              className="object-cover object-top"
            />
          </div>
        </div>
      </section>

      <Suspense fallback={<SectionFallback label="Loading featured listings" />}>
        <FeaturedListings />
      </Suspense>

      <section className="bg-ivory">
        <div className={`${shell} py-16 sm:py-24`}>
          <p className={eyebrowClass}>About</p>
          <div className="mt-4 h-px w-12 bg-gold" aria-hidden="true" />
          <h2 className="mt-4 text-3xl tracking-tight text-navy sm:text-4xl">
            Work with {site.agentShortName}
          </h2>
          <p className="mt-4 max-w-2xl text-base leading-7 text-ink">{site.bio}</p>
          <Link href="/about" className={`${buttonLine} mt-8`}>
            About {site.agentShortName}
          </Link>
        </div>
      </section>

      <section className="bg-navy text-white">
        <div className={`${shell} py-16 sm:py-24`}>
          <p className={eyebrowOnNavyClass}>Contact</p>
          <div className="mt-6 h-px w-16 bg-gold" aria-hidden="true" />
          <h2 className="mt-6 text-3xl tracking-tight sm:text-4xl">
            Talk with {site.agentShortName}
          </h2>
          <p className="mt-4 max-w-xl text-base leading-7 text-white">
            Call or text {site.phoneDisplay}, or send a note. {site.tagline}
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a href={site.phoneHref} className={buttonOnNavy}>
              Call
            </a>
            <Link href="/contact" className={buttonOnNavy}>
              Contact
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

async function FeaturedListings() {
  let listings: Listing[] = [];
  let unavailable = false;

  try {
    listings = (await getFeaturedListings()).filter((listing) => listing.published);
  } catch (error) {
    unstable_rethrow(error);
    unavailable = true;
  }

  return (
    <section className="bg-ivory">
      <div className={`${shell} py-16 sm:py-24`}>
        <p className={eyebrowClass}>Listings</p>
        <div className="mt-4 h-px w-12 bg-gold" aria-hidden="true" />
        <div className="mt-4 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <h2 className="text-3xl tracking-tight text-navy sm:text-4xl">
            Homes {site.agentShortName} has published
          </h2>
          <Link
            href="/listings"
            className={`text-sm font-medium tracking-[0.14em] text-navy uppercase ${focusRing}`}
          >
            All listings
          </Link>
        </div>
        <p className="mt-4 max-w-2xl text-base leading-7 text-muted">
          These cards show listings {site.agentShortName} publishes.
        </p>
        {listings.length > 0 ? (
          <ul className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {listings.map((listing) => (
              <li key={listing.id}>
                <ListingCard listing={listing} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-10 border border-line bg-white p-6">
            <p className="text-base leading-7 text-ink">No featured homes are published yet.</p>
            {unavailable ? (
              <p className="mt-2 text-sm leading-6 text-muted">{listingsDatabaseMessage}</p>
            ) : null}
          </div>
        )}
      </div>
    </section>
  );
}

function SectionFallback({ label }: { label: string }) {
  return (
    <div className={`${shell} py-16`}>
      <p className="text-sm text-muted">{label}</p>
    </div>
  );
}
