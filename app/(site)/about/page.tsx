import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { buttonCyan, buttonLine, eyebrowClass, focusRing, shell, site } from "@/lib/site";

export const metadata: Metadata = {
  title: "About",
  description: site.bio,
};

export default function AboutPage() {
  return (
    <article className={`${shell} py-16 sm:py-24`}>
      <div className="grid items-start gap-10 lg:grid-cols-[minmax(16rem,0.7fr)_minmax(0,1.3fr)]">
        <div className="relative mx-auto aspect-[4/5] w-full max-w-sm">
          <Image
            src="/images/adnan-shaben.jpg"
            alt="Adnan Shaben, REALTOR® at Sable Realty"
            fill
            priority
            sizes="(min-width: 1024px) 360px, 80vw"
            className="object-cover object-top"
          />
        </div>
        <div>
          <p className={eyebrowClass}>About</p>
          <div className="mt-4 h-px w-12 bg-gold" aria-hidden="true" />
          <h1 className="mt-4 font-display text-4xl font-normal tracking-[0.12em] text-navy uppercase sm:text-5xl sm:tracking-[0.14em]">
            {site.agentName}
          </h1>
          <p className="mt-4 text-sm font-semibold tracking-[0.18em] text-navy uppercase">
            {site.credentials}
          </p>
          <p className="mt-6 max-w-2xl border-l-2 border-gold pl-4 text-base leading-7 text-ink">
            {site.bio}
          </p>
          <dl className="mt-8 space-y-5 text-base">
            <div>
              <dt className="text-xs font-medium tracking-[0.16em] text-navy uppercase">
                Phone
              </dt>
              <dd className="mt-2">
                <a
                  href={site.phoneHref}
                  className={`text-ink underline-offset-4 hover:underline ${focusRing}`}
                >
                  {site.phoneDisplay}
                </a>
                <span className="mt-1 block text-muted">Call or text</span>
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium tracking-[0.16em] text-navy uppercase">
                Email
              </dt>
              <dd className="mt-2">
                <a
                  href={`mailto:${site.email}`}
                  className={`text-ink underline-offset-4 hover:underline ${focusRing}`}
                >
                  {site.email}
                </a>
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium tracking-[0.16em] text-navy uppercase">
                Brokerage
              </dt>
              <dd className="mt-2 max-w-md leading-7 text-ink">
                {site.brokerage}
                <span className="mt-1 block">{site.brokerageAddress}</span>
              </dd>
            </div>
          </dl>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <Link href="/contact" className={buttonCyan}>
              Contact
            </Link>
            <Link href="/listings" className={buttonLine}>
              Listings
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
