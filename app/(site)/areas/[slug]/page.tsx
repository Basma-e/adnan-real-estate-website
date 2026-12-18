import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, unstable_rethrow } from "next/navigation";
import { Suspense } from "react";
import { CommunityChips } from "@/components/community-chips";
import { MlsCard } from "@/components/mls/mls-card";
import { MlsDisclaimer } from "@/components/mls/mls-disclaimer";
import { BookCallButton } from "@/components/site-modals";
import { SilkShader } from "@/components/silk-shader";
import { allCommunities, areas, getArea, searchTerm, type Area } from "@/lib/areas";
import { communityCounts, latestInCommunities } from "@/lib/mls/communities";

export function generateStaticParams() {
  return areas.map((area) => ({ slug: area.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const area = getArea(slug);
  if (!area) return { title: "Community" };
  return { title: `${area.name}, Edmonton: homes for sale`, description: area.summary };
}

const wrap = "mx-auto w-full max-w-[90rem] px-4 sm:px-8 lg:px-10";
const eyebrow =
  "flex items-center gap-3 font-heading text-xs font-medium tracking-[0.35em] uppercase";

export default function AreaPage({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <Suspense fallback={<p className={`${wrap} py-16 text-muted`}>Loading…</p>}>
      <AreaDetail params={params} />
    </Suspense>
  );
}

async function AreaDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const area = getArea(slug);
  if (!area) notFound();

  return (
    <>
      <section className="relative isolate overflow-hidden bg-navy text-white">
        {area.photo ? (
          <>
            <Image
              src={area.photo}
              alt=""
              fill
              priority
              sizes="100vw"
              className="-z-10 object-cover"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 -z-10 bg-navy/72 lg:bg-transparent lg:bg-gradient-to-r lg:from-navy/95 lg:via-navy/65 lg:to-navy/20"
            />
          </>
        ) : (
          <SilkShader glow={0.5} />
        )}
        <div className={`${wrap} relative flex flex-col gap-5 pt-16 pb-20 sm:pt-20 sm:pb-24`}>
          <Link
            href="/areas"
            className="w-fit font-heading text-xs font-medium tracking-[0.3em] text-white/70 uppercase hover:text-white"
          >
            ← All communities
          </Link>
          <p className={`${eyebrow} text-gold`}>
            <span className="h-px w-10 bg-gold" aria-hidden="true" />
            {area.tagline}
          </p>
          <h1 className="max-w-4xl text-balance font-heading text-[2.6rem] leading-[1.05] font-light tracking-[-0.02em] sm:text-6xl">
            {area.name}
          </h1>
          <p className="max-w-2xl text-lg leading-8 text-white/85">{area.summary}</p>
        </div>
      </section>

      <Suspense fallback={<p className={`${wrap} py-16 text-muted`}>Loading homes…</p>}>
        <AreaListings area={area} />
      </Suspense>

      <section className="bg-navy text-white">
        <div
          className={`${wrap} flex flex-col items-start gap-6 py-14 lg:flex-row lg:items-center lg:justify-between`}
        >
          <div className="max-w-2xl">
            <h2 className="font-heading text-3xl font-light tracking-[-0.01em] sm:text-4xl">
              Thinking about <span className="font-medium text-gold">{area.name}?</span>
            </h2>
            <p className="mt-3 text-lg leading-8 text-white/80">
              Buying or selling here, I&apos;ll walk you through the real numbers.
            </p>
          </div>
          <BookCallButton className="btn-lift inline-flex min-h-14 items-center justify-center rounded-full bg-gold px-9 font-heading text-sm font-semibold tracking-[0.18em] text-navy uppercase">
            Book a call
          </BookCallButton>
        </div>
      </section>
      <div className={wrap}>
        <MlsDisclaimer className="py-10" />
      </div>
    </>
  );
}

async function AreaListings({ area }: { area: Area }) {
  const terms = allCommunities(area).map((c) => ({ term: searchTerm(c), town: c.town }));
  let counts: Map<string, number> | null = null;
  let latest: Awaited<ReturnType<typeof latestInCommunities>> = [];
  try {
    [counts, latest] = await Promise.all([communityCounts(terms), latestInCommunities(terms, 6)]);
  } catch (error) {
    unstable_rethrow(error);
  }
  return (
    <>
      <section className={`${wrap} pt-16 sm:pt-20`}>
        <p className={`${eyebrow} text-muted`}>
          <span className="h-px w-10 bg-gold" aria-hidden="true" />
          Communities
        </p>
        <h2 className="mt-4 mb-6 font-heading text-3xl font-light tracking-[-0.01em] text-navy sm:text-4xl">
          Pick a <span className="font-medium">community</span>
        </h2>
        <CommunityChips area={area} counts={counts} />
      </section>
      {latest.length > 0 ? (
        <section className={`${wrap} pt-16 pb-20 sm:pt-20`}>
          <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className={`${eyebrow} text-muted`}>
                <span className="h-px w-10 bg-gold" aria-hidden="true" />
                Just listed
              </p>
              <h2 className="mt-4 font-heading text-3xl font-light tracking-[-0.01em] text-navy sm:text-4xl">
                Newest homes in <span className="font-medium">{area.name}</span>
              </h2>
            </div>
          </div>
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {latest.map((listing, i) => (
              <li key={listing.listingKey} className="lift rounded-[1.75rem]">
                <MlsCard listing={listing} priority={i < 3} />
              </li>
            ))}
          </ul>
        </section>
      ) : (
        <div className="pb-20" />
      )}
    </>
  );
}
