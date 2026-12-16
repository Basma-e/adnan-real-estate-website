"use client";

import Link from "next/link";
import { useState } from "react";
import { formatPrice } from "@/lib/format";

// "What does your budget buy?" — drag, then see every home for sale at or under that price.
export function BudgetSlider() {
  const [budget, setBudget] = useState(450000);
  return (
    <div className="flex flex-col gap-5 rounded-[1.75rem] bg-white p-5 shadow-[0_14px_40px_rgb(20_40_75/0.09)] sm:flex-row sm:items-center sm:p-7">
      <label htmlFor="budget" className="flex min-w-0 flex-1 flex-col gap-2">
        <span className="font-heading text-xs font-bold tracking-[0.18em] text-muted uppercase">
          What does your budget buy?
        </span>
        <span className="font-heading text-4xl font-extrabold tracking-tight text-navy">
          {formatPrice(budget)}
        </span>
        <input
          id="budget"
          type="range"
          min={200000}
          max={1500000}
          step={25000}
          value={budget}
          onChange={(e) => setBudget(Number(e.target.value))}
          className="h-11 w-full cursor-pointer"
        />
      </label>
      <Link
        href={`/homes?maxPrice=${budget}&sort=price-desc`}
        className="btn-lift inline-flex min-h-14 shrink-0 items-center justify-center rounded-2xl bg-gold px-6 font-heading text-base font-bold whitespace-nowrap text-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
      >
        Show me the homes →
      </Link>
    </div>
  );
}
