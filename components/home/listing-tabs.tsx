"use client";

import { useState, type ReactNode } from "react";

// All / For sale / Sold tabs over cards the server already rendered.
export function ListingTabs({
  groups,
}: {
  groups: { all: ReactNode[]; sale: ReactNode[]; sold: ReactNode[] };
}) {
  const [tab, setTab] = useState<"all" | "sale" | "sold">("all");
  const tabs = [
    { id: "all", label: "All" },
    { id: "sale", label: "For sale" },
    { id: "sold", label: "Sold" },
  ] as const;
  const cards = groups[tab];
  return (
    <>
      <div
        role="tablist"
        aria-label="Filter homes"
        className="flex w-fit gap-1 rounded-full border border-line bg-white p-1.5"
      >
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`min-h-10 rounded-full px-5 font-heading text-sm font-bold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy ${
              tab === t.id ? "bg-navy text-white" : "text-navy hover:bg-mist"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>
      {cards.length > 0 ? (
        <ul key={tab} className="modal-step mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {cards}
        </ul>
      ) : (
        <p
          key={tab}
          className="modal-step mt-8 rounded-3xl border border-line bg-white p-6 text-base text-muted"
        >
          Nothing here right now. Check back soon.
        </p>
      )}
    </>
  );
}
