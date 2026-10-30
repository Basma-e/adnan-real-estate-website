import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { areas, getArea } from "@/lib/areas";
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

  return (
    <article className={`${shell} py-16 sm:py-24`}>
      <p className={eyebrowClass}>Sample neighborhood</p>
      <div className="mt-4 h-px w-12 bg-cyan" aria-hidden="true" />
      <h1 className="mt-4 text-4xl font-medium tracking-tight text-navy sm:text-5xl">
        {area.name}
      </h1>
      <p className="mt-6 max-w-2xl border-l-2 border-cyan pl-4 text-base leading-7 text-ink">
        {area.summary} This copy is a sample.
      </p>
      <div className="mt-8 max-w-2xl space-y-4 text-base leading-7 text-ink">
        {area.details.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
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
