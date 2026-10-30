import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { areas, communityHasPhoto } from "@/lib/areas";
import { eyebrowClass, focusRing, shell } from "@/lib/site";

export const metadata: Metadata = {
  title: "Areas",
  description:
    "North Edmonton neighbourhood groups Adnan works in: Castle Downs, far-north new builds, and mature river valley communities.",
};

export default function AreasPage() {
  return (
    <div className={`${shell} py-16 sm:py-24`}>
      <p className={eyebrowClass}>Areas</p>
      <div className="mt-4 h-px w-12 bg-cyan" aria-hidden="true" />
      <h1 className="mt-4 text-4xl font-medium tracking-tight text-navy sm:text-5xl">
        North Edmonton neighbourhoods
      </h1>
      <p className="mt-4 max-w-2xl text-base leading-7 text-ink">
        Three groups Adnan uses for the communities he works in. Open a group to
        see the community names.
      </p>
      <ul className="mt-12 grid gap-6 lg:grid-cols-3">
        {areas.map((area) => {
          const photos = area.communities.filter(communityHasPhoto);
          return (
            <li key={area.slug} className="flex h-full flex-col border border-line">
              <span className="block h-0.5 bg-cyan" aria-hidden="true" />
              {photos.length > 0 ? (
                <ul className={`grid ${photos.length > 1 ? "grid-cols-2" : "grid-cols-1"}`}>
                  {photos.map((community) => (
                    <li key={community.name} className="relative aspect-[16/9] bg-mist">
                      <Image
                        src={community.photo}
                        alt={`Home in ${community.name}`}
                        fill
                        sizes={photos.length > 1 ? "(min-width: 1024px) 18vw, 50vw" : "(min-width: 1024px) 33vw, 100vw"}
                        className="object-cover object-top"
                      />
                      <span className="absolute inset-x-0 bottom-0 bg-navy/80 px-3 py-2 text-xs font-medium tracking-[0.14em] text-white uppercase">
                        {community.name}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : null}
              <div className="flex flex-1 flex-col p-6">
                <h2 className="text-2xl font-medium tracking-tight text-navy">{area.name}</h2>
                <p className="mt-3 text-base leading-7 text-ink">{area.summary}</p>
                <p className="mt-4 text-sm leading-6 text-ink">
                  {area.communities.map((community) => community.name).join(" · ")}
                </p>
                <Link
                  href={`/areas/${area.slug}`}
                  className={`mt-6 inline-flex text-sm font-medium tracking-[0.14em] text-navy uppercase ${focusRing}`}
                >
                  View area
                </Link>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
