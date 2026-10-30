import type { Metadata } from "next";
import Link from "next/link";
import { buttonCyan, buttonLine, shell } from "@/lib/site";

export const metadata: Metadata = {
  title: "Page not found",
  description: "That page is not on this sample site.",
};

export default function NotFound() {
  return (
    <div className={`${shell} flex flex-1 flex-col justify-center py-24`}>
      <p className="text-xs font-medium tracking-[0.22em] text-navy uppercase">Sable Realty</p>
      <div className="mt-4 h-px w-12 bg-cyan" aria-hidden="true" />
      <h1 className="mt-4 text-4xl font-medium tracking-tight text-navy sm:text-5xl">
        Page not found
      </h1>
      <p className="mt-4 max-w-xl text-base leading-7 text-ink">
        That address is not on this sample site.
      </p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Link href="/" className={buttonCyan}>
          Home
        </Link>
        <Link href="/listings" className={buttonLine}>
          Listings
        </Link>
      </div>
    </div>
  );
}
