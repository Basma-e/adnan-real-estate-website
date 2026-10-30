import Link from "next/link";
import { focusRingOnNavy, navLinks, shell, site } from "@/lib/site";

export function Footer() {
  return (
    <footer className="border-t-2 border-cyan bg-navy text-white">
      <div className={`${shell} grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4`}>
        <div>
          <p className="text-sm font-medium tracking-[0.18em] uppercase">
            Adnan at Sable Realty
          </p>
          <p className="mt-3 text-sm text-white">{site.license}</p>
          <p className="mt-2 text-sm text-white">{site.city}</p>
        </div>
        <div>
          <p className="text-xs font-medium tracking-[0.18em] uppercase">Contact</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <a href={site.phoneHref} className={`text-white underline-offset-4 hover:underline ${focusRingOnNavy}`}>
                {site.phoneDisplay}
              </a>
            </li>
            <li>
              <a
                href={`mailto:${site.email}`}
                className={`text-white underline-offset-4 hover:underline ${focusRingOnNavy}`}
              >
                {site.email}
              </a>
            </li>
          </ul>
        </div>
        <nav aria-label="Footer">
          <p className="text-xs font-medium tracking-[0.18em] uppercase">Pages</p>
          <ul className="mt-3 space-y-2 text-sm">
            {navLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className={`text-white underline-offset-4 hover:underline ${focusRingOnNavy}`}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-3">
          <HouseIcon />
          <p className="text-sm text-white">Equal Housing Opportunity</p>
        </div>
      </div>
    </footer>
  );
}

function HouseIcon() {
  return (
    <svg
      viewBox="0 0 32 32"
      aria-hidden="true"
      className="h-9 w-9 shrink-0 text-white"
    >
      <path
        d="M5 14.5 16 5l11 9.5V27H5V14.5Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M13 27v-8h6v8"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      />
    </svg>
  );
}
