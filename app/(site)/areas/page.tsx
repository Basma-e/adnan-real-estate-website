import type { Metadata } from "next";
import Link from "next/link";
import { areas } from "@/lib/areas";
import { eyebrowClass, focusRing, shell, site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Areas",
  description: `Sample neighborhoods in ${site.city}. Replace this copy before launch.`,
};

export default function AreasPage() {
  return (
    <div className={`${shell} py-16 sm:py-24`}>
      <p className={eyebrowClass}>Areas</p>
      <div className="mt-4 h-px w-12 bg-cyan" aria-hidden="true" />
      <h1 className="mt-4 text-4xl font-medium tracking-tight text-navy sm:text-5xl">
        Sample neighborhoods
      </h1>
      <p className="mt-4 max-w-2xl text-base leading-7 text-ink">
        Three sample neighborhoods in {site.city}. The names and descriptions are
        placeholders for the areas Adnan will actually serve.
      </p>
      <ul className="mt-12 grid gap-6 lg:grid-cols-3">
        {areas.map((area) => (
          <li key={area.slug} className="border border-line">
            <span className="block h-0.5 bg-cyan" aria-hidden="true" />
            <div className="p-6">
              <h2 className="text-2xl font-medium tracking-tight text-navy">{area.name}</h2>
              <p className="mt-3 text-base leading-7 text-ink">{area.summary}</p>
              <Link
                href={`/areas/${area.slug}`}
                className={`mt-6 inline-flex text-sm font-medium tracking-[0.14em] text-navy uppercase ${focusRing}`}
              >
                View area
              </Link>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
