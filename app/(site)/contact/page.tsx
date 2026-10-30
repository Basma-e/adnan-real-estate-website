import type { Metadata } from "next";
import Link from "next/link";
import { LeadForm } from "@/components/lead-form";
import { eyebrowClass, focusRing, shell, site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description: `Call or text Adnan Shaben at ${site.phoneDisplay}, or email ${site.email}. ${site.brokerage}, ${site.brokerageAddress}.`,
};

export default function ContactPage() {
  return (
    <div className={`${shell} py-16 sm:py-24`}>
      <div className="grid gap-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.1fr)]">
        <div>
          <p className={eyebrowClass}>Contact</p>
          <div className="mt-4 h-px w-12 bg-gold" aria-hidden="true" />
          <h1 className="mt-4 text-4xl tracking-tight text-navy sm:text-5xl">
            Talk with {site.agentShortName}
          </h1>
          <p className="mt-4 max-w-md text-base leading-7 text-ink">{site.tagline}</p>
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
                Social
              </dt>
              <dd className="mt-2 flex flex-col gap-2">
                <a
                  href={site.instagram}
                  className={`text-ink underline-offset-4 hover:underline ${focusRing}`}
                >
                  Instagram
                </a>
                <a
                  href={site.facebook}
                  className={`text-ink underline-offset-4 hover:underline ${focusRing}`}
                >
                  Facebook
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
            <div>
              <dt className="text-xs font-medium tracking-[0.16em] text-navy uppercase">
                Service area
              </dt>
              <dd className="mt-2 max-w-md leading-7 text-ink">
                {site.agentName} works with buyers, sellers, and investors in {site.market}.{" "}
                <Link href="/areas" className={`underline-offset-4 hover:underline ${focusRing}`}>
                  View areas
                </Link>
                .
              </dd>
            </div>
          </dl>
        </div>
        <div className="border border-line bg-white p-5 sm:p-6">
          <LeadForm type="contact" legend="Send a message" submitLabel="Send message" />
        </div>
      </div>
    </div>
  );
}
