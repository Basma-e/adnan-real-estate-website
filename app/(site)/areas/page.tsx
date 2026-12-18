import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { unstable_rethrow } from "next/navigation";
import { Suspense } from "react";
import { CommunityChips } from "@/components/community-chips";
import { BookCallButton } from "@/components/site-modals";
import { SilkShader } from "@/components/silk-shader";
import { allCommunities, areas, searchTerm } from "@/lib/areas";
import { communityCounts } from "@/lib/mls/communities";

export const metadata: Metadata = {
  title: "Edmonton communities",
  description:
    "Edmonton communities across north, central, west and south Edmonton and the surrounding area, with live homes for sale in each. Adnan Shaben, REALTOR®, Sable Realty.",
};

const wrap = "mx-auto w-full max-w-[90rem] px-4 sm:px-8 lg:px-10";
const eyebrow =
  "flex items-center gap-3 font-heading text-xs font-medium tracking-[0.35em] uppercase";
const btnGold =
  "btn-lift inline-flex min-h-14 items-center justify-center rounded-full bg-gold px-9 font-heading text-sm font-semibold tracking-[0.18em] text-navy uppercase shadow-[0_10px_30px_rgb(201_165_92/0.35)]";

async function loadCounts() {
  try {
    return await communityCounts(
      areas.flatMap((a) => allCommunities(a).map((c) => ({ term: searchTerm(c), town: c.town }))),
    );
  } catch (error) {
    unstable_rethrow(error);
    return null;
  }
}

export default function AreasPage() {
  return (
    <>
      <section className="relative isolate overflow-hidden text-white">
        <SilkShader glow={0.5} />
        <div className={`${wrap} relative flex flex-col gap-5 pt-16 pb-20 sm:pt-20 sm:pb-24`}>
          <p className={`rise ${eyebrow} text-gold`}>
            <span className="h-px w-10 bg-gold" aria-hidden="true" />
            Communities
          </p>
          <h1 className="rise max-w-4xl text-balance font-heading text-[2.6rem] leading-[1.05] font-light tracking-[-0.02em] sm:text-6xl">
            Find the community that <span className="font-medium text-gold">fits your life.</span>
          </h1>
          <p className="rise-2 max-w-2xl text-lg leading-8 text-white/80">
            I work across all of Edmonton and the surrounding area, with a focus on north and
            central Edmonton. Tap any community to see what&apos;s for sale right now.
          </p>
          <nav aria-label="Community groups" className="rise-3 mt-2 flex flex-wrap gap-2">
            {areas.map((a) => (
              <a
                key={a.slug}
                href={`#${a.slug}`}
                className="inline-flex min-h-11 items-center rounded-full border border-white/15 bg-white/5 px-4 text-sm text-white/85 backdrop-blur-md transition hover:border-gold/60 hover:text-white"
              >
                {a.name}
              </a>
            ))}
          </nav>
        </div>
      </section>

      <Suspense fallback={<Groups counts={null} />}>
        <GroupsWithCounts />
      </Suspense>

      <section className="relative isolate overflow-hidden text-white">
        <SilkShader glow={0.6} />
        <div
          className={`${wrap} relative flex flex-col items-center gap-6 py-20 text-center sm:py-24`}
        >
          <h2 className="max-w-3xl text-balance font-heading text-4xl leading-tight font-light tracking-[-0.01em] sm:text-5xl">
            Not sure where to start? <span className="font-medium text-gold">Let&apos;s talk.</span>
          </h2>
          <p className="max-w-xl text-lg leading-8 text-white/80">
            Tell me what matters most, like your commute, schools, space or budget, and I&apos;ll
            show you the communities that fit.
          </p>
          <BookCallButton className={btnGold}>Book a call</BookCallButton>
        </div>
      </section>
    </>
  );
}

async function GroupsWithCounts() {
  return <Groups counts={await loadCounts()} />;
}

function Groups({ counts }: { counts: Map<string, number> | null }) {
  return (
    <div className={`${wrap} flex flex-col gap-20 py-20 sm:gap-28 sm:py-28`}>
      {areas.map((area, i) => {
        const total = counts
          ? allCommunities(area).reduce((sum, c) => sum + (counts.get(searchTerm(c)) ?? 0), 0)
          : null;
        return (
          <section
            key={area.slug}
            id={area.slug}
            aria-labelledby={`${area.slug}-title`}
            className="grid scroll-mt-28 items-start gap-8 lg:grid-cols-2 lg:gap-16"
          >
            <div
              className={`relative aspect-[4/3] overflow-hidden rounded-[2rem] bg-navy shadow-[0_24px_60px_rgb(20_40_75/0.14)] lg:sticky lg:top-28 ${i % 2 ? "lg:order-2" : ""}`}
            >
              {area.photo ? (
                <Image
                  src={area.photo}
                  alt={area.photoAlt}
                  fill
                  sizes="(min-width: 1024px) 45vw, 100vw"
                  className="object-cover"
                />
              ) : (
                <>
                  <SilkShader glow={0.7} />
                  <span className="absolute inset-0 flex items-center justify-center px-6 text-center font-heading text-3xl font-light text-white">
                    {area.name}
                  </span>
                </>
              )}
              <span className="absolute top-4 left-4 flex flex-wrap gap-2">
                {area.focus ? (
                  <span className="rounded-full bg-gold px-4 py-2 font-heading text-xs font-semibold tracking-[0.14em] text-navy uppercase">
                    Focus area
                  </span>
                ) : null}
                {total !== null ? (
                  <span className="rounded-full bg-navy/85 px-4 py-2 font-heading text-xs font-semibold tracking-[0.14em] text-white uppercase backdrop-blur-sm">
                    {total} homes for sale
                  </span>
                ) : null}
              </span>
            </div>
            <div className="flex flex-col gap-5">
              <p className={`${eyebrow} ${area.focus ? "text-navy" : "text-muted"}`}>
                <span className="h-px w-10 bg-gold" aria-hidden="true" />
                {area.tagline}
              </p>
              <h2
                id={`${area.slug}-title`}
                className="font-heading text-3xl font-light tracking-[-0.01em] text-navy sm:text-4xl"
              >
                {area.name}
              </h2>
              <p className="max-w-xl text-lg leading-8 text-ink/80">{area.summary}</p>
              <CommunityChips area={area} counts={counts} />
              <Link
                href={`/areas/${area.slug}`}
                className="inline-flex min-h-11 w-fit items-center font-heading text-sm font-semibold tracking-[0.16em] text-navy uppercase underline decoration-gold decoration-2 underline-offset-8"
              >
                Explore {area.name} →
              </Link>
            </div>
          </section>
        );
      })}
    </div>
  );
}
