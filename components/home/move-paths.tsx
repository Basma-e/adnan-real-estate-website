"use client";

import Link from "next/link";
import { useState } from "react";
import { BookCallButton, HomeValueButton } from "@/components/site-modals";

const PATHS = [
  {
    id: "buying",
    num: "01",
    title: "Buying my first home",
    text: "A step-by-step guide, real payments in Canadian dollars, and what you need on closing day.",
    steps: ["Get pre-approved", "Set your search with me", "Tour homes and make an offer"],
    link: { href: "/buy", label: "Read the buyer's guide" },
  },
  {
    id: "selling",
    num: "02",
    title: "Selling my home",
    text: "An instant price range for your home, then a full report from me, with no obligation.",
    steps: ["Get your instant range", "Walk-through and full report", "Prepare, list and sell"],
    link: null,
  },
  {
    id: "moving-up",
    num: "03",
    title: "Moving up",
    text: "Sell and buy in the right order, with one plan that covers both sides.",
    steps: [
      "Know what your home is worth",
      "Get pre-approved for the next one",
      "Time the sale and the purchase",
    ],
    link: { href: "/sell", label: "How I sell homes" },
  },
] as const;

export function MovePaths() {
  const [active, setActive] = useState(0);
  const path = PATHS[active];
  return (
    <>
      <div
        role="tablist"
        aria-label="Where are you in your move?"
        className="grid gap-4 md:grid-cols-3 md:gap-5"
      >
        {PATHS.map((p, i) => {
          const on = i === active;
          return (
            <button
              key={p.id}
              type="button"
              role="tab"
              id={`move-tab-${p.id}`}
              aria-selected={on}
              aria-controls="move-panel"
              onClick={() => setActive(i)}
              className={`lift flex flex-col gap-3 rounded-[1.75rem] border p-6 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:p-8 ${
                on ? "border-gold bg-gold text-navy" : "border-gold/55 bg-transparent text-white"
              }`}
            >
              <span className={`font-heading text-sm font-bold ${on ? "text-navy" : "text-gold"}`}>
                {p.num}
              </span>
              <span className="font-heading text-2xl font-bold">{p.title}</span>
              <span className={`text-base leading-7 ${on ? "text-navy" : "text-white/85"}`}>
                {p.text}
              </span>
            </button>
          );
        })}
      </div>
      <div
        id="move-panel"
        role="tabpanel"
        aria-labelledby={`move-tab-${path.id}`}
        key={path.id}
        className="modal-step mt-5 flex flex-col gap-6 rounded-[1.75rem] bg-ivory p-6 text-navy sm:p-8 lg:flex-row lg:items-center"
      >
        <p className="font-heading text-xl font-extrabold lg:w-48 lg:shrink-0">Your next 3 steps</p>
        <ol className="grid flex-1 gap-4 sm:grid-cols-3">
          {path.steps.map((step, i) => (
            <li key={step} className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-gold font-heading font-extrabold">
                {i + 1}
              </span>
              <span className="text-base font-bold">{step}</span>
            </li>
          ))}
        </ol>
        <div className="flex flex-col gap-2 sm:flex-row lg:flex-col xl:flex-row">
          {path.id === "selling" ? (
            <HomeValueButton className="btn-lift min-h-12 rounded-full bg-navy px-6 font-heading text-sm font-bold whitespace-nowrap text-white">
              Get my instant range
            </HomeValueButton>
          ) : (
            <BookCallButton
              topic={path.id}
              className="btn-lift min-h-12 rounded-full bg-navy px-6 font-heading text-sm font-bold whitespace-nowrap text-white"
            >
              Start with a call
            </BookCallButton>
          )}
          {path.link ? (
            <Link
              href={path.link.href}
              className="inline-flex min-h-12 items-center justify-center rounded-full border-2 border-gold px-6 font-heading text-sm font-bold whitespace-nowrap"
            >
              {path.link.label}
            </Link>
          ) : null}
        </div>
      </div>
    </>
  );
}
