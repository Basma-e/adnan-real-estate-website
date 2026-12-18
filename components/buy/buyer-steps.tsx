"use client";

import Link from "next/link";
import { useState } from "react";
import { BookCallButton } from "@/components/site-modals";
import { PhotoSlot } from "@/components/photo-slot";
import { SilkShader } from "@/components/silk-shader";
import { BUY_PHOTOS } from "@/lib/buy-photos";

// The buyer's guide: 7 steps from first call to keys. Click a step to open it.
const STEPS = [
  {
    title: "Book a call with me",
    time: "15 minutes",
    intro:
      "We talk about what you want, where, and when. I'll tell you honestly what your budget buys in the areas you like.",
    points: [
      "Your must-haves and nice-to-haves",
      "Neighbourhoods that fit your budget and commute",
      "Your timeline, whether that's next month or next year",
    ],
    tip: "Come with questions, not paperwork. This first call is free and there's no pressure.",
  },
  {
    title: "Get pre-approved",
    time: "A few days",
    intro:
      "A lender looks at your income, debts and credit and tells you how much they'll lend. Sellers take pre-approved buyers more seriously.",
    points: [
      "You qualify at the higher of 5.25% or your rate + 2% (the stress test)",
      "Bring pay stubs, a job letter, ID and proof of your down payment",
      "I can connect you with mortgage brokers I trust",
    ],
    tip: "Don't open new credit or finance a car until you have the keys. It can change your approval.",
  },
  {
    title: "Plan your down payment",
    time: "Before you shop",
    intro:
      "The minimum is 5% of the first $500,000 and 10% of the part above it (20% at $1.5 million or more). Under 20% down needs mortgage insurance.",
    points: [
      "First Home Savings Account (FHSA): save up to $8,000 a year, tax-free",
      "RRSP Home Buyers' Plan: borrow up to $60,000 from your RRSP",
      "Buying a new build? First-time buyers can get up to $50,000 of GST back",
    ],
    tip: "Keep the money in one account and leave a paper trail. Lenders ask where it came from.",
  },
  {
    title: "Search and tour homes",
    time: "Weeks to months",
    intro:
      "Search every home for sale in Edmonton and the area on this site. When one catches your eye, book a showing and we'll see it together.",
    points: [
      "Save time: I'll flag what to look out for before we go",
      "I'll pull recent sales so you know what homes are really worth",
      "New listings move fast, so we can tour the same day",
    ],
    tip: "Look past paint and furniture. Location, layout and the bones of the home matter most.",
  },
  {
    title: "Make an offer",
    time: "1 to 2 days",
    intro:
      "I write your offer and negotiate for you. We decide the price, the deposit and the conditions that protect you.",
    points: [
      "Your deposit is held in trust until the deal closes",
      "Common conditions: financing, home inspection, condo documents",
      "We set a possession date that works for your move",
    ],
    tip: "The best offer isn't always the highest one. Clean terms and the right timing win homes too.",
  },
  {
    title: "Remove your conditions",
    time: "Usually about a week",
    intro:
      "Once the seller accepts, you do your homework: the inspection, final mortgage approval and, for condos, a review of the documents.",
    points: [
      "Home inspection: you're there, and I help you read the report",
      "Your lender gives final approval on the home",
      "When everything checks out, we remove conditions and the deal is firm",
    ],
    tip: "If the inspection finds something, we can ask for a repair or a better price before going firm.",
  },
  {
    title: "Close and get your keys",
    time: "Usually 30 to 60 days",
    intro:
      "Your real estate lawyer handles the paperwork and money, and registers the home in your name with Alberta Land Titles.",
    points: [
      "Sign your mortgage and closing documents with your lawyer",
      "Bring the rest of your down payment and closing costs",
      "Possession day: final walk-through, then the keys are yours",
    ],
    tip: "Book movers and set up power, gas, internet and home insurance a few weeks ahead.",
  },
] as const;

export function BuyerSteps() {
  const [active, setActive] = useState(0);
  const step = STEPS[active];

  // On phones the open step sits under its button, so changing steps moves the
  // page. Bring the chosen step back into view.
  function choose(i: number) {
    setActive(i);
    if (typeof window !== "undefined" && window.innerWidth < 1024) {
      requestAnimationFrame(() =>
        document
          .getElementById(`buy-step-${i}`)
          ?.scrollIntoView({ behavior: "smooth", block: "start" }),
      );
    }
  }
  const photo = BUY_PHOTOS.steps[active] ?? null;

  const panel = (
    <div
      key={active}
      className="modal-step overflow-hidden rounded-[1.75rem] bg-white shadow-[0_24px_60px_rgb(20_40_75/0.10)] ring-1 ring-navy/5"
    >
      <div className="relative aspect-[16/7] w-full overflow-hidden bg-navy">
        {photo ? (
          <PhotoSlot
            src={photo.src}
            alt={photo.alt}
            label=""
            position={photo.position}
            className="h-full w-full"
            sizes="(min-width: 1024px) 55vw, 100vw"
          />
        ) : (
          <>
            <SilkShader glow={0.7} />
            <div className="absolute inset-0 flex items-center gap-5 px-6 sm:px-9">
              <span className="font-heading text-6xl font-extralight text-gold sm:text-7xl">
                {String(active + 1).padStart(2, "0")}
              </span>
              <span className="h-12 w-px bg-gold/50" aria-hidden="true" />
              <span className="font-heading text-lg font-bold text-white sm:text-2xl">
                {step.title}
              </span>
            </div>
          </>
        )}
      </div>
      <div className="p-6 sm:p-9">
        <p className="font-heading text-xs font-medium tracking-[0.3em] text-muted uppercase">
          Step {active + 1} of {STEPS.length} · {step.time}
        </p>
        <h3 className="mt-2 font-heading text-2xl font-light tracking-[-0.01em] text-navy sm:text-3xl">
          {step.title}
        </h3>
        <p className="mt-4 text-lg leading-8 text-ink/85">{step.intro}</p>
        <ul className="mt-5 grid gap-3">
          {step.points.map((point) => (
            <li key={point} className="flex gap-3 text-base leading-7">
              <svg
                width="20"
                height="20"
                viewBox="0 0 20 20"
                aria-hidden="true"
                className="mt-1 shrink-0"
              >
                <circle cx="10" cy="10" r="9" fill="none" stroke="#c9a55c" strokeWidth="1.8" />
                <path d="m6 10.5 2.5 2.5L14 7.5" fill="none" stroke="#14284b" strokeWidth="1.8" />
              </svg>
              <span>{point}</span>
            </li>
          ))}
        </ul>
        <p className="mt-6 rounded-2xl bg-mist p-4 text-base leading-7 text-navy">
          <span className="font-heading font-bold">Adnan&apos;s tip: </span>
          {step.tip}
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          {active === 3 ? (
            <Link
              href="/homes"
              className="btn-lift inline-flex min-h-12 items-center justify-center rounded-full bg-navy px-6 font-heading text-sm font-bold text-white"
            >
              See listings
            </Link>
          ) : (
            <BookCallButton
              topic="buying"
              className="btn-lift min-h-12 rounded-full bg-navy px-6 font-heading text-sm font-bold text-white"
            >
              Book a call
            </BookCallButton>
          )}
          {active < STEPS.length - 1 ? (
            <button
              type="button"
              onClick={() => choose(active + 1)}
              className="min-h-12 rounded-full border-2 border-gold px-6 font-heading text-sm font-bold text-navy"
            >
              Next: {STEPS[active + 1].title} →
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.4fr)] lg:items-start lg:gap-10">
      <ol className="grid gap-2">
        {STEPS.map((s, i) => {
          const on = i === active;
          return (
            <li key={s.title} id={`buy-step-${i}`} className="scroll-mt-24">
              <button
                type="button"
                aria-expanded={on}
                onClick={() => choose(i)}
                className={`flex w-full items-center gap-4 rounded-2xl px-4 py-3.5 text-left transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy ${
                  on ? "bg-navy text-white" : "text-navy hover:bg-white"
                }`}
              >
                <span
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border font-heading text-sm font-extrabold ${
                    on
                      ? "border-gold bg-gold text-navy"
                      : i < active
                        ? "border-gold bg-gold/15 text-navy"
                        : "border-navy/20 bg-white text-navy"
                  }`}
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="flex flex-col">
                  <span className="font-heading text-base font-bold">{s.title}</span>
                  <span className={`text-sm ${on ? "text-white/75" : "text-muted"}`}>{s.time}</span>
                </span>
              </button>
              {on ? <div className="mt-3 lg:hidden">{panel}</div> : null}
            </li>
          );
        })}
      </ol>
      <div className="hidden lg:sticky lg:top-28 lg:block">{panel}</div>
    </div>
  );
}
