import Link from "next/link";
import { searchTerm, type Area } from "@/lib/areas";

// Community buttons, grouped, each linking to the MLS® search with a live "for sale" count.
export function CommunityChips({
  area,
  counts,
}: {
  area: Area;
  counts: Map<string, number> | null;
}) {
  return (
    <div className="flex flex-col gap-5">
      {area.groups.map((group, i) => (
        <div key={group.label ?? i} className="flex flex-col gap-2.5">
          {group.label ? (
            <p className="font-heading text-[11px] font-medium tracking-[0.25em] text-muted uppercase">
              {group.label}
            </p>
          ) : null}
          <ul className="flex flex-wrap gap-2">
            {group.communities.map((c) => {
              const term = searchTerm(c);
              const n = counts?.get(term) ?? 0;
              return (
                <li key={c.name}>
                  <Link
                    href={`/homes?q=${encodeURIComponent(term)}`}
                    className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line bg-white px-4 text-sm text-navy transition hover:border-gold hover:bg-mist"
                  >
                    <span className="font-heading font-medium">{c.name}</span>
                    {n > 0 ? <span className="text-xs text-muted">{n} for sale</span> : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}
