import type { Metadata } from "next";
import { LeadForm } from "@/components/lead-form";
import { areas } from "@/lib/areas";
import { eyebrowClass, focusRing, shell, site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description: `Contact Adnan at ${site.brokerage}. Sample phone and email for ${site.city}.`,
};

export default function ContactPage() {
  return (
    <div className={`${shell} py-16 sm:py-24`}>
      <div className="grid gap-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.1fr)]">
        <div>
          <p className={eyebrowClass}>Contact</p>
          <div className="mt-4 h-px w-12 bg-cyan" aria-hidden="true" />
          <h1 className="mt-4 text-4xl font-medium tracking-tight text-navy sm:text-5xl">
            Talk with Adnan
          </h1>
          <dl className="mt-8 space-y-5 text-base">
            <div>
              <dt className="text-xs font-medium tracking-[0.16em] text-navy uppercase">Phone</dt>
              <dd className="mt-2">
                <a href={site.phoneHref} className={`text-ink underline-offset-4 hover:underline ${focusRing}`}>
                  {site.phoneDisplay}
                </a>
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium tracking-[0.16em] text-navy uppercase">Email</dt>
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
                Service area
              </dt>
              <dd className="mt-2 max-w-md leading-7 text-ink">
                Adnan serves {site.city}. Sample neighborhood pages:{" "}
                {areas.map((area) => area.name).join(", ")}. Those names are placeholders.
              </dd>
            </div>
          </dl>
        </div>
        <div className="border border-line p-5 sm:p-6">
          <LeadForm type="contact" legend="Send a message" submitLabel="Send message" />
        </div>
      </div>
    </div>
  );
}
