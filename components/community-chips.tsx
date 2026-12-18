import Link from "next/link";
import { searchTerm, type Area } from "@/lib/areas";

// One chip per community, linking to the MLS® search with a live "for sale" count.
export function CommunityChips({
  area,
  counts,
  dark = false,
}: {
  area: Area;
  counts: Map<string, number> | null;
  dark?: boolean;
}) {
  return (
    <ul className="flex flex-wrap gap-2">
      {area.communities.map((c) => {
        const term = searchTerm(c);
        const n = counts?.get(term);
        return (
          <li key={c.name}>
            <Link
              href={`/homes?q=${encodeURIComponent(term)}`}
              title={c.note}
              className={`group inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm transition ${
                dark
                  ? "border-white/20 text-white hover:border-gold hover:bg-white/10"
                  : "border-line bg-white text-navy hover:border-gold hover:bg-mist"
              }`}
            >
              <span className="font-heading font-medium">{c.name}</span>
              {typeof n === "number" ? (
                <span className={`text-xs ${dark ? "text-white/60" : "text-muted"}`}>
                  {n === 0 ? "none listed" : `${n} for sale`}
                </span>
              ) : null}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
