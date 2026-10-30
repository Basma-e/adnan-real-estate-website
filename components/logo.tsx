import Image from "next/image";
import Link from "next/link";
import { focusRingOnNavy, site } from "@/lib/site";

export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link
      href="/"
      className={`flex items-center gap-3 sm:gap-4 ${focusRingOnNavy} ${className}`}
    >
      <span className="relative block h-14 w-[7.9rem] overflow-hidden sm:h-16 sm:w-[9.04rem]">
        <Image
          src="/sable-realty.png"
          alt="Sable Realty"
          fill
          priority
          sizes="160px"
          className="origin-center scale-[1.28] object-cover object-center"
        />
      </span>
      <span className="font-display text-sm tracking-[0.22em] text-white uppercase sm:text-base sm:tracking-[0.28em]">
        {site.agentShortName}
      </span>
    </Link>
  );
}
