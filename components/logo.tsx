import Link from "next/link";
import { Keyhole } from "@/components/site-modals";
import { focusRing } from "@/lib/site";

// Adnan's wordmark: his name in Marcellus with the champagne-gold keyhole.
// Sable Realty is named under it, as the brokerage must be shown.
export function Logo({ onNavy = false }: { onNavy?: boolean }) {
  return (
    <Link
      href="/"
      aria-label="Adnan Shaben, REALTOR®, Sable Realty: home"
      className={`flex min-w-0 items-center gap-2.5 rounded-md ${focusRing}`}
    >
      <Keyhole className="h-7 w-5 shrink-0" />
      <span className="flex flex-col">
        <span
          className={`font-display text-[0.95rem] leading-none tracking-[0.15em] whitespace-nowrap sm:text-xl sm:tracking-[0.2em] ${onNavy ? "text-white" : "text-navy"}`}
        >
          ADNAN SHABEN
        </span>
        <span
          className={`mt-1.5 font-heading text-[0.55rem] font-bold tracking-[0.22em] sm:text-[0.6rem] sm:tracking-[0.3em] whitespace-nowrap ${onNavy ? "text-gold" : "text-navy"}`}
        >
          REALTOR® · SABLE REALTY
        </span>
      </span>
    </Link>
  );
}
