import Link from "next/link";
import { Logo } from "@/components/logo";
import { BookCallButton, HomeValueButton } from "@/components/site-modals";
import { focusRingOnNavy, navLinks, site } from "@/lib/site";

const footerLink = `text-white/90 underline-offset-4 hover:text-white hover:underline ${focusRingOnNavy}`;

export function Footer() {
  return (
    <footer className="border-t-2 border-gold bg-navy text-white">
      <div className="mx-auto grid w-full max-w-[90rem] gap-10 px-4 py-14 sm:grid-cols-2 sm:px-8 lg:grid-cols-[1.4fr_1fr_1fr] lg:px-10">
        <div>
          <Logo onNavy />
          <p className="mt-5 max-w-sm text-base leading-7 text-white/85">
            Refined guidance and honest numbers on buying, selling and moving up in Edmonton and the
            surrounding area.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <BookCallButton className="btn-lift inline-flex min-h-12 items-center rounded-full bg-gold px-6 font-heading text-sm font-bold text-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
              Book a call
            </BookCallButton>
            <HomeValueButton className="btn-lift inline-flex min-h-12 items-center rounded-full border-2 border-white/80 px-6 font-heading text-sm font-bold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
              What&apos;s my home worth?
            </HomeValueButton>
          </div>
        </div>
        <div>
          <p className="font-heading text-xs font-bold tracking-[0.2em] text-gold uppercase">
            Contact
          </p>
          <ul className="mt-4 space-y-3 text-base">
            <li>
              <a href={site.phoneHref} className={footerLink}>
                {site.phoneDisplay}
              </a>
              <span className="text-white/70"> · call or text</span>
            </li>
            <li>
              <a href={`mailto:${site.email}`} className={footerLink}>
                {site.email}
              </a>
            </li>
            <li className="flex gap-5">
              <a href={site.instagram} className={footerLink}>
                Instagram
              </a>
              <a href={site.facebook} className={footerLink}>
                Facebook
              </a>
            </li>
            <li className="pt-2 text-sm leading-6 text-white/75">
              {site.brokerage}
              <br />
              {site.brokerageAddress}
            </li>
          </ul>
        </div>
        <nav aria-label="Footer">
          <p className="font-heading text-xs font-bold tracking-[0.2em] text-gold uppercase">
            Explore
          </p>
          <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-3 text-base lg:grid-cols-1">
            {navLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className={footerLink}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="border-t border-white/15">
        <p className="mx-auto w-full max-w-[90rem] px-4 py-5 text-xs leading-5 text-white/70 sm:px-8 lg:px-10">
          © {new Date().getFullYear()} {site.agentName}, {site.credentials}, {site.brokerage}. The
          trademarks REALTOR®, REALTORS® and the REALTOR® logo are controlled by The Canadian Real
          Estate Association (CREA) and identify real estate professionals who are members of CREA.
        </p>
      </div>
    </footer>
  );
}
