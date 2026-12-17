import Link from "next/link";
import { Keyhole } from "@/components/site-modals";
import { formatPrice } from "@/lib/format";
import type { MyListingCard as Card } from "@/lib/my-listings";
import { focusRing } from "@/lib/site";

const BADGE: Record<Card["status"], string> = {
  "For sale": "bg-navy text-white",
  Pending: "bg-white text-navy",
  Sold: "bg-gold text-navy",
};

export function MyListingCard({ card }: { card: Card }) {
  const sold = card.status === "Sold";
  const role = sold
    ? card.side === "buyer"
      ? "Represented the buyer"
      : "Listed & sold by Adnan"
    : card.status === "Pending"
      ? "Conditionally sold"
      : "Listed by Adnan";

  const body = (
    <>
      <span className="relative block aspect-[4/3] overflow-hidden bg-navy">
        {card.photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={card.photo}
            alt={`${card.street}${card.place ? `, ${card.place}` : ""}`}
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : (
          <span className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-6 text-center text-white">
            <Keyhole className="h-10 w-7" />
            <span className="font-heading text-3xl font-light tracking-[0.3em]">SOLD</span>
            <span className="font-display text-sm tracking-[0.18em] text-white/80 uppercase">
              {card.place || "Edmonton"}
            </span>
          </span>
        )}
        {card.photo ? (
          <span
            className={`absolute top-4 left-4 rounded-full px-3.5 py-1.5 font-heading text-[11px] font-semibold tracking-[0.14em] uppercase shadow-sm ${BADGE[card.status]}`}
          >
            {card.status}
          </span>
        ) : null}
      </span>
      <span className="flex flex-1 flex-col gap-1.5 p-6">
        <span className="font-heading text-xs font-medium tracking-[0.2em] text-muted uppercase">
          {role}
        </span>
        <span className="font-heading text-2xl font-medium tracking-tight text-navy">
          {sold ? "Sold" : card.price ? formatPrice(card.price) : card.status}
        </span>
        <span className="text-base text-ink">{card.street}</span>
        {card.place ? <span className="text-sm text-muted">{card.place}</span> : null}
        {card.facts ? <span className="mt-auto pt-3 text-sm text-ink/80">{card.facts}</span> : null}
      </span>
    </>
  );

  return (
    <article className="h-full overflow-hidden rounded-[1.75rem] bg-white shadow-[0_14px_40px_rgb(20_40_75/0.08)] ring-1 ring-navy/5">
      {card.href ? (
        <Link href={card.href} className={`flex h-full flex-col rounded-[1.75rem] ${focusRing}`}>
          {body}
        </Link>
      ) : (
        <div className="flex h-full flex-col">{body}</div>
      )}
    </article>
  );
}
