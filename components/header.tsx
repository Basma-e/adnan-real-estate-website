"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/logo";
import { BookCallButton } from "@/components/site-modals";
import { focusRing, navLinks, site } from "@/lib/site";

function isActive(pathname: string | null, href: string) {
  if (!pathname) return false;
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Header() {
  const pathname = usePathname();
  return <HeaderBar pathname={pathname} />;
}

export function HeaderFallback() {
  return <HeaderBar pathname={null} />;
}

const callButton =
  "btn-lift min-h-11 items-center justify-center rounded-full bg-navy px-5 font-heading text-xs font-semibold tracking-[0.16em] whitespace-nowrap text-white uppercase focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy";

function HeaderBar({ pathname }: { pathname: string | null }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-ivory/90 backdrop-blur-md supports-[backdrop-filter]:bg-ivory/80">
      <div className="mx-auto flex w-full max-w-[90rem] items-center justify-between gap-2 px-4 py-3 sm:gap-4 sm:px-8 lg:px-10">
        <Logo />
        <nav
          aria-label="Primary"
          className="hidden items-center gap-1 rounded-full border border-line bg-white p-1.5 lg:flex"
        >
          {navLinks.map((link) => {
            const active = isActive(pathname, link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`rounded-full px-3.5 py-2.5 font-heading text-sm xl:px-4 font-semibold whitespace-nowrap transition ${focusRing} ${
                  active ? "bg-navy text-white" : "text-navy hover:bg-mist"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>
        <div className="flex items-center gap-3">
          <a
            href={site.phoneHref}
            className={`hidden font-heading text-sm font-semibold whitespace-nowrap text-navy 2xl:inline ${focusRing}`}
          >
            {site.phoneDisplay}
          </a>
          <BookCallButton className={`${callButton} hidden sm:inline-flex`}>
            Book a call
          </BookCallButton>
          <button
            type="button"
            className={`inline-flex min-h-11 items-center gap-2 rounded-full border border-line bg-white px-4 font-heading text-sm font-bold text-navy lg:hidden ${focusRing}`}
            aria-expanded={open}
            aria-controls="mobile-navigation"
            onClick={() => setOpen((value) => !value)}
          >
            <svg width="18" height="12" viewBox="0 0 18 12" aria-hidden="true">
              {open ? (
                <path d="M3 0 15 12M15 0 3 12" stroke="currentColor" strokeWidth="1.8" />
              ) : (
                <path d="M0 1h18M0 6h18M0 11h18" stroke="currentColor" strokeWidth="1.8" />
              )}
            </svg>
            {open ? "Close" : "Menu"}
          </button>
        </div>
      </div>
      <nav
        id="mobile-navigation"
        aria-label="Mobile"
        hidden={!open}
        className="max-h-[calc(100dvh_-_4.5rem)] overflow-y-auto border-t border-line lg:hidden"
      >
        <ul className="mx-auto flex w-full max-w-[90rem] flex-col gap-1 px-4 py-4 sm:px-8">
          {navLinks.map((link) => {
            const active = isActive(pathname, link.href);
            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={`flex min-h-12 items-center rounded-2xl px-4 font-heading text-base font-semibold ${focusRing} ${
                    active ? "bg-navy text-white" : "text-navy hover:bg-mist"
                  }`}
                  onClick={() => setOpen(false)}
                >
                  {link.label}
                </Link>
              </li>
            );
          })}
          <li className="grid gap-2 pt-3 sm:grid-cols-2">
            <BookCallButton className={`${callButton} inline-flex min-h-12 w-full`}>
              Book a call
            </BookCallButton>
            <a
              href={site.phoneHref}
              className={`inline-flex min-h-12 items-center justify-center rounded-full border-2 border-gold font-heading text-sm font-bold text-navy ${focusRing}`}
            >
              Call or text {site.phoneDisplay}
            </a>
          </li>
        </ul>
      </nav>
    </header>
  );
}
