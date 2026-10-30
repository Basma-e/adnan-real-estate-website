import Image from "next/image";
import Link from "next/link";
import { focusRingOnNavy } from "@/lib/site";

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
      <span className="text-xs font-medium tracking-[0.32em] text-white sm:text-sm">
        ADNAN
      </span>
    </Link>
  );
}
