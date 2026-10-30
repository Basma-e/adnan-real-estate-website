import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { areas, communityHasPhoto, getArea } from "@/lib/areas";
import { buttonLine, eyebrowClass, shell } from "@/lib/site";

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
  if (!area) return { title: "Area" };
  return {
    title: area.name,
    description: area.summary,
  };
}

export default function AreaPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<p className={`${shell} py-16 text-sm text-muted`}>Loading area</p>}>
      <AreaDetail params={params} />
    </Suspense>
  );
}

async function AreaDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const area = getArea(slug);
  if (!area) notFound();

  const photos = area.communities.filter(communityHasPhoto);

  return (
    <article className={`${shell} py-16 sm:py-24`}>
      <p className={eyebrowClass}>North Edmonton</p>
      <div className="mt-4 h-px w-12 bg-cyan" aria-hidden="true" />
      <h1 className="mt-4 text-4xl font-medium tracking-tight text-navy sm:text-5xl">
        {area.name}
      </h1>
      <p className="mt-6 max-w-2xl border-l-2 border-cyan pl-4 text-base leading-7 text-ink">
        {area.summary}
      </p>
      <div className="mt-8 max-w-2xl space-y-4 text-base leading-7 text-ink">
        {area.details.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>

      {photos.length > 0 ? (
        <ul className="mt-10 grid gap-6 sm:grid-cols-2">
          {photos.map((community) => (
            <li key={community.name} className="border border-line">
              <div className="relative aspect-[16/9] bg-mist">
                <Image
                  src={community.photo}
                  alt={`Home in ${community.name}, North Edmonton`}
                  fill
                  sizes="(min-width: 640px) 40vw, 100vw"
                  className="object-cover object-top"
                />
              </div>
              <p className="px-4 py-3 text-sm font-medium tracking-[0.14em] text-navy uppercase">
                {community.name}
              </p>
            </li>
          ))}
        </ul>
      ) : null}

      <h2 className="mt-12 text-2xl font-medium tracking-tight text-navy">Communities</h2>
      <ul className="mt-4 max-w-2xl divide-y divide-line border-y border-line">
        {area.communities.map((community) => (
          <li key={community.name} className="py-4">
            <p className="text-lg text-navy">{community.name}</p>
            {community.note ? (
              <p className="mt-1 text-sm leading-6 text-ink">{community.note}</p>
            ) : null}
          </li>
        ))}
      </ul>

      <div className="mt-10 flex flex-col gap-3 sm:flex-row">
        <Link href="/areas" className={buttonLine}>
          All areas
        </Link>
        <Link href="/listings" className={buttonLine}>
          Listings
        </Link>
      </div>
    </article>
  );
}
