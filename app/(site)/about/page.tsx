import type { Metadata } from "next";
import Link from "next/link";
import { buttonCyan, buttonLine, eyebrowClass, shell, site } from "@/lib/site";

export const metadata: Metadata = {
  title: "About",
  description: `Sample biography for Adnan, a ${site.city} agent at ${site.brokerage}.`,
};

export default function AboutPage() {
  return (
    <article className={`${shell} py-16 sm:py-24`}>
      <p className={eyebrowClass}>About</p>
      <div className="mt-4 h-px w-12 bg-cyan" aria-hidden="true" />
      <h1 className="mt-4 text-4xl font-medium tracking-tight text-navy sm:text-5xl">Adnan</h1>
      <p className="mt-6 max-w-2xl border-l-2 border-cyan pl-4 text-base leading-7 text-ink">
        This biography is sample copy. Replace it before launch.
      </p>
      <div className="mt-8 max-w-2xl space-y-4 text-base leading-7 text-ink">
        <p>
          Adnan works with buyers and sellers in {site.city} through {site.brokerage}. This
          page is a placeholder for a short introduction, the kinds of homes Adnan focuses
          on, and how a first conversation usually goes.
        </p>
        <p>
          There is no company history here on purpose. Add only details Adnan wants on the
          public site, then remove the sample notice above.
        </p>
        <p>
          The phone number ({site.phoneDisplay}) and email ({site.email}) are placeholders.
        </p>
      </div>
      <div className="mt-10 flex flex-col gap-3 sm:flex-row">
        <Link href="/contact" className={buttonCyan}>
          Contact
        </Link>
        <Link href="/listings" className={buttonLine}>
          Listings
        </Link>
      </div>
    </article>
  );
}
