"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/logo";
import { buttonOnNavy, focusRingOnNavy, navLinks, shell } from "@/lib/site";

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
    <header className="sticky top-0 z-40 bg-navy text-white">
      <div className={`${shell} flex items-center justify-between gap-4 py-3`}>
        <Logo />
        <nav className="hidden items-center gap-6 lg:flex" aria-label="Primary">
          {navLinks.map((link) => (
            <NavLink
              key={link.href}
              href={link.href}
              label={link.label}
              active={isActive(pathname, link.href)}
            />
          ))}
        </nav>
        <button
          type="button"
          className={`inline-flex min-h-11 items-center px-2 text-xs font-medium tracking-[0.18em] text-white uppercase lg:hidden ${focusRingOnNavy}`}
          aria-expanded={open}
          aria-controls="mobile-navigation"
          onClick={() => setOpen((value) => !value)}
        >
          {open ? "Close" : "Menu"}
        </button>
      </div>
      <nav
        id="mobile-navigation"
        aria-label="Mobile"
        hidden={!open}
        className="border-t border-white/25 lg:hidden"
      >
        <ul className={`${shell} flex flex-col gap-1 py-4`}>
          {navLinks.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                aria-current={isActive(pathname, link.href) ? "page" : undefined}
                className={`flex min-h-11 items-center text-sm font-medium tracking-[0.18em] text-white uppercase ${focusRingOnNavy}`}
                onClick={() => setOpen(false)}
              >
                {link.label}
              </Link>
            </li>
          ))}
          <li className="pt-3">
            <Link href="/contact" className={buttonOnNavy} onClick={() => setOpen(false)}>
              Work with me
            </Link>
          </li>
        </ul>
      </nav>
    </header>
  );
}

function NavLink({
  href,
  label,
  active,
}: {
  href: string;
  label: string;
  active: boolean;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`text-xs font-medium tracking-[0.18em] text-white uppercase ${focusRingOnNavy} ${
        active ? "underline decoration-gold decoration-2 underline-offset-8" : ""
      }`}
    >
      {label}
    </Link>
  );
}
