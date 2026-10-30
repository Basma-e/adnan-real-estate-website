import { Suspense } from "react";
import Link from "next/link";
import { unstable_rethrow } from "next/navigation";
import { ListingCard } from "@/components/listing-card";
import { getFeaturedListings, getTestimonials } from "@/lib/listings";
import type { Listing, Testimonial } from "@/lib/listings";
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
      <section className="bg-navy text-white">
        <div className={`${shell} py-20 sm:py-28`}>
          <p className={eyebrowOnNavyClass}>Sable Realty</p>
          <div className="mt-6 h-px w-16 bg-cyan" aria-hidden="true" />
          <h1 className="mt-6 text-5xl font-medium tracking-tight sm:text-7xl">Adnan</h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-white">
            A clear guide for buying and selling a home in {site.city}.
          </p>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <a href={site.phoneHref} className={buttonCyan}>
              Call
            </a>
            <Link href="/contact" className={buttonOnNavy}>
              Work with me
            </Link>
          </div>
        </div>
      </section>

      <Suspense fallback={<SectionFallback label="Loading featured listings" />}>
        <FeaturedListings />
      </Suspense>

      <section className="bg-mist">
        <div className={`${shell} py-16 sm:py-24`}>
          <p className={eyebrowClass}>About</p>
          <div className="mt-4 h-px w-12 bg-cyan" aria-hidden="true" />
          <h2 className="mt-4 text-3xl font-medium tracking-tight text-navy sm:text-4xl">
            Work with Adnan
          </h2>
          <p className="mt-4 max-w-2xl text-base leading-7 text-ink">
            Adnan helps people buy and sell homes in {site.city} at {site.brokerage}. The
            longer biography is sample copy and should be replaced before launch.
          </p>
          <Link href="/about" className={`${buttonLine} mt-8`}>
            About Adnan
          </Link>
        </div>
      </section>

      <Suspense fallback={<SectionFallback label="Loading client notes" />}>
        <TestimonialList />
      </Suspense>

      <section className="bg-navy text-white">
        <div className={`${shell} py-16 sm:py-24`}>
          <p className={eyebrowOnNavyClass}>Contact</p>
          <div className="mt-6 h-px w-16 bg-cyan" aria-hidden="true" />
          <h2 className="mt-6 text-3xl font-medium tracking-tight sm:text-4xl">
            Talk with Adnan
          </h2>
          <p className="mt-4 max-w-xl text-base leading-7 text-white">
            Call the sample line or send a note. The phone number and email on this site
            are placeholders.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a href={site.phoneHref} className={buttonCyan}>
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
    <section className="bg-white">
      <div className={`${shell} py-16 sm:py-24`}>
        <p className={eyebrowClass}>Listings</p>
        <div className="mt-4 h-px w-12 bg-cyan" aria-hidden="true" />
        <div className="mt-4 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <h2 className="text-3xl font-medium tracking-tight text-navy sm:text-4xl">
            Homes Adnan has published
          </h2>
          <Link
            href="/listings"
            className={`text-sm font-medium tracking-[0.14em] text-navy uppercase ${focusRing}`}
          >
            All listings
          </Link>
        </div>
        <p className="mt-4 max-w-2xl text-base leading-7 text-muted">
          These cards show listings Adnan publishes. A full market search is not connected yet.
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
          <div className="mt-10 border border-line bg-mist p-6">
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

async function TestimonialList() {
  let notes: Testimonial[] = [];
  let unavailable = false;

  try {
    notes = (await getTestimonials()).filter((note) => note.published);
  } catch (error) {
    unstable_rethrow(error);
    unavailable = true;
  }

  return (
    <section className="bg-white">
      <div className={`${shell} py-16 sm:py-24`}>
        <p className={eyebrowClass}>Notes</p>
        <div className="mt-4 h-px w-12 bg-cyan" aria-hidden="true" />
        <h2 className="mt-4 text-3xl font-medium tracking-tight text-navy sm:text-4xl">
          Sample client notes
        </h2>
        {notes.length > 0 ? (
          <ul className="mt-10 grid gap-6 lg:grid-cols-3">
            {notes.map((note) => (
              <li key={note.id} className="border border-line p-6">
                <span className="-mx-6 -mt-6 mb-6 block h-0.5 bg-cyan" aria-hidden="true" />
                <blockquote>
                  <p className="text-base leading-7 text-ink">&ldquo;{note.quote}&rdquo;</p>
                  <footer className="mt-4 text-sm text-navy">
                    <cite className="font-medium not-italic">{note.name}</cite>
                    {note.detail ? <span className="mt-1 block text-muted">{note.detail}</span> : null}
                  </footer>
                </blockquote>
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-10 border border-line bg-mist p-6">
            <p className="text-base leading-7 text-ink">No client notes are published yet.</p>
            {unavailable ? (
              <p className="mt-2 text-sm leading-6 text-muted">
                Client notes will appear after the database is connected.
              </p>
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
